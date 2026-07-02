import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signToken, hashPassword, verifyPassword, SESSION_COOKIE } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  action:   z.literal('login'),
  email:    z.string().email(),
  password: z.string().min(8),
});

const registerSchema = z.object({
  action:   z.literal('register'),
  email:    z.string().email(),
  password: z.string().min(8),
  name:     z.string().min(2),
});

const schema = z.discriminatedUnion('action', [loginSchema, registerSchema]);

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json();
    const input = schema.parse(body);

    /* ── REGISTER ───────────────────────────── */
    if (input.action === 'register') {
      const existing = await db.user.findUnique({ where: { email: input.email } });
      if (existing) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
      }
      const passwordHash = await hashPassword(input.password);
      const user = await db.user.create({
        data: { email: input.email, name: input.name, passwordHash, role: 'user' },
      });
      const token = await signToken({ userId: user.id, email: user.email, role: 'user' });
      const res = NextResponse.json(
        { success: true, user: { id: user.id, email: user.email, name: user.name } },
        { status: 201 }
      );
      res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
      return res;
    }

    /* ── LOGIN ──────────────────────────────── */
    const user = await db.user.findUnique({ where: { email: input.email } });
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'admin' | 'user',
    });
    const res = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });
    return res;
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: err.issues }, { status: 422 });
    }
    console.error('[auth/route]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/* ── LOGOUT ─────────────────────────────────── */
export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

/* ── GET SESSION ────────────────────────────── */
export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ user: null });
  const { verifyToken } = await import('@/lib/auth');
  const session = await verifyToken(token);
  if (!session) return NextResponse.json({ user: null });
  return NextResponse.json({
    user: { userId: session.userId, email: session.email, role: session.role },
  });
}