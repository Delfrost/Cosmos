import { readJson, requestBodyError } from '@/lib/request-body';
import { logbookSchema } from '@/lib/logbook-schema';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
/* ── GET /api/admin/logbook ─────────────────── */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const url = new URL(req.url);
  const search = url.searchParams.get('search') ?? '';
  const status = url.searchParams.get('status') ?? '';
  const source = url.searchParams.get('source') ?? '';
  const page   = Math.max(1, (parseInt(url.searchParams.get('page') ?? '1') || 1));
  const limit  = Math.min(50, Math.max(1, (parseInt(url.searchParams.get('limit') ?? '15') || 15)));
  const sort   = url.searchParams.get('sort') === 'asc' ? 'asc' : 'desc';

  try {
    const where: Prisma.LogbookEntryWhereInput = {};

    if (search) {
      where.OR = [
        { companyName:  { contains: search, mode: 'insensitive' } },
        { contactName:  { contains: search, mode: 'insensitive' } },
        { notes:        { contains: search, mode: 'insensitive' } },
        { email:        { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) where.status = status;
    if (source) where.source = source;

    const [entries, total] = await Promise.all([
      db.logbookEntry.findMany({
        where,
        orderBy: { createdAt: sort },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.logbookEntry.count({ where }),
    ]);

    return NextResponse.json({
      entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
}

/* ── POST /api/admin/logbook ────────────────── */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = logbookSchema.parse(await readJson(req));
    const { companyName, contactName, phone, email, businessType, projectInterest, status, source, notes } = body;

    if (!companyName || !contactName || !businessType || !projectInterest) {
      return NextResponse.json(
        { error: 'Missing required fields: companyName, contactName, businessType, projectInterest' },
        { status: 400 }
      );
    }


    try {
      const entry = await db.logbookEntry.create({
        data: {
          companyName,
          contactName,
          phone:           phone ?? null,
          email:           email ?? null,
          businessType,
          projectInterest,
          status:          status ?? 'Follow-up',
          source:          source ?? 'Manual',
          notes:           notes ?? null,
        },
      });
      return NextResponse.json({ success: true, entry }, { status: 201 });
    } catch {
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    if (err instanceof z.ZodError) return NextResponse.json({ error: 'Invalid input', issues: err.issues }, { status: 422 });
    console.error('[logbook/POST] Request failed');
    return NextResponse.json({ error: 'Failed to create entry' }, { status: 500 });
  }
}
