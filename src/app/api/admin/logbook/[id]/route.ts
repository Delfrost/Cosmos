import { readJson, requestBodyError } from '@/lib/request-body';
import { logbookSchema } from '@/lib/logbook-schema';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
/* ── GET /api/admin/logbook/[id] ────────────── */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  try {
    const entry = await db.logbookEntry.findUnique({ where: { id } });
    if (!entry) {
      return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    }
    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
}

/* ── PATCH /api/admin/logbook/[id] ──────────── */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  try {
    const body = logbookSchema.partial().parse(await readJson(req));
    const entry = await db.logbookEntry.update({
      where: { id },
      data: {
        ...(body.companyName && { companyName: body.companyName }),
        ...(body.contactName && { contactName: body.contactName }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.businessType && { businessType: body.businessType }),
        ...(body.projectInterest && { projectInterest: body.projectInterest }),
        ...(body.status && { status: body.status }),
        ...(body.source && { source: body.source }),
        ...(body.notes !== undefined && { notes: body.notes }),
      },
    });

    return NextResponse.json({ success: true, entry });
  } catch (error) {
    const badRequest = requestBodyError(error);
    if (badRequest) return badRequest;
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid input', issues: error.issues }, { status: 422 });
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
}

/* ── DELETE /api/admin/logbook/[id] ─────────── */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  try {
    await db.logbookEntry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
}
