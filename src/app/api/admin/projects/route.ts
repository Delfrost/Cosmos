import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { readJson, requestBodyError } from '@/lib/request-body';
import { isProjectUrl } from '@/lib/project-url';

const stages = z.enum(['Discovery', 'Architecture & Design', 'Development', 'Testing & QA', 'Live Deployment']);
const date = z.union([z.iso.datetime(), z.iso.date()]);
const fields = {
  stage: stages.optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  liveUrl: z.union([z.string().max(2048).refine(isProjectUrl), z.literal('')]).optional(),
  targetDate: z.union([date, z.literal('')]).optional(),
};
const projectSchema = z.object({
  userId: z.string().min(1).max(100),
  title: z.string().trim().min(1).max(200),
  serviceType: z.string().trim().min(1).max(100),
  description: z.string().max(10000).optional(),
  ...fields,
});
const invoiceSchema = z.object({
  projectId: z.string().min(1).max(100),
  amount: z.union([z.number(), z.string().regex(/^\d+(?:\.\d{1,2})?$/).transform(Number)])
    .pipe(z.number().positive().max(1e9).refine(value => Math.abs(value * 100 - Math.round(value * 100)) < .00001)),
  description: z.string().trim().min(1).max(2000),
  dueDate: date,
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).default('INR'),
});
const updateSchema = z.object({ id: z.string().min(1).max(100), ...fields });

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

function operationError(error: unknown) {
  return requestBodyError(error) ?? (
    error instanceof z.ZodError
      ? NextResponse.json({ error: 'Invalid input', issues: error.issues }, { status: 422 })
      : NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 })
  );
}

export async function GET() {
  if ((await getSession())?.role !== 'admin') return unauthorized();

  try {
    const projects = await db.project.findMany({
      include: { user: { select: { id: true, name: true, email: true, companyName: true } }, invoices: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({
      projects: projects.map(project => ({ ...project, invoices: project.invoices.map(invoice => ({ ...invoice, amount: Number(invoice.amount) })) })),
    });
  } catch (error) {
    return operationError(error);
  }
}

export async function POST(request: Request) {
  if ((await getSession())?.role !== 'admin') return unauthorized();

  try {
    const body = await readJson(request);
    if (body && typeof body === 'object' && 'action' in body && body.action === 'create_invoice') {
      const input = invoiceSchema.parse(body);
      const invoice = await db.invoice.create({
        data: {
          ...input,
          amount: input.amount.toFixed(2),
          dueDate: new Date(input.dueDate),
          invoiceNo: 'INV-' + new Date().getFullYear() + '-' + crypto.randomUUID(),
          status: 'Pending',
        },
      });
      return NextResponse.json({ success: true, invoice }, { status: 201 });
    }

    const { userId, title, serviceType, description, stage, progress, targetDate, liveUrl } = projectSchema.parse(body);
    const project = await db.project.create({
      data: {
        user: { connect: { id: userId, role: 'user' } },
        title,
        serviceType,
        description: description || null,
        stage: stage ?? 'Discovery',
        progress: progress ?? 15,
        targetDate: targetDate ? new Date(targetDate) : null,
        liveUrl: liveUrl || null,
      },
    });
    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error) {
    return operationError(error);
  }
}

export async function PATCH(request: Request) {
  if ((await getSession())?.role !== 'admin') return unauthorized();

  try {
    const { id, stage, progress, liveUrl, targetDate } = updateSchema.parse(await readJson(request));
    const project = await db.project.update({
      where: { id },
      data: {
        stage,
        progress,
        liveUrl: liveUrl === '' ? null : liveUrl,
        targetDate: targetDate === undefined ? undefined : targetDate ? new Date(targetDate) : null,
      },
    });
    return NextResponse.json({ success: true, project });
  } catch (error) {
    return operationError(error);
  }
}
