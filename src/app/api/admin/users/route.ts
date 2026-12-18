import { readJson, requestBodyError } from '@/lib/request-body';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, getSession } from '@/lib/auth';
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(8).max(256),
  name: z.string().trim().min(2).max(100),
  role: z.enum(['admin', 'user']).default('user'),
});

/* ── GET /api/admin/users ───────────────────── */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdBy: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ users });
  } catch {
    console.error('[admin/users/GET] Request failed');
    return NextResponse.json({ error: 'Failed to fetch admin users' }, { status: 500 });
  }
}

/* ── POST /api/admin/users ──────────────────── */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Only logged-in admin can create new admin accounts' }, { status: 403 });
    }

    const body = await readJson(req);
    const input = createUserSchema.parse(body);

    const existing = await db.user.findUnique({ where: { email: input.email } });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const passwordHash = await hashPassword(input.password);
    const newAdmin = await db.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        role: input.role,
        createdBy: session.userId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, user: newAdmin }, { status: 201 });
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: err.issues }, { status: 422 });
    }
    console.error('[admin/users/POST] Request failed');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
