import { readJson, requestBodyError } from '@/lib/request-body';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signToken, hashPassword, verifyPassword, signingKey, getSession, SESSION_COOKIE } from '@/lib/auth';
import { z } from 'zod';
const loginSchema = z.object({
  action:   z.literal('login'),
  email:    z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(8).max(256),
});

const registerSchema = z.object({
  action:      z.literal('register'),
  email:       z.string().trim().toLowerCase().max(254).email(),
  password:    z.string().min(8).max(256),
  name:        z.string().trim().min(2).max(100),
  companyName: z.string().max(200).optional(),
});

const schema = z.discriminatedUnion('action', [loginSchema, registerSchema]);

export async function POST(req: NextRequest) {
  try {
    const body  = await readJson(req);
    const input = schema.parse(body);
    try {
      signingKey();
    } catch {
      return NextResponse.json({ error: 'Authentication temporarily unavailable' }, { status: 503 });
    }

    /* ── REGISTER ───────────────────────────── */
    if (input.action === 'register') {
      const passwordHash = await hashPassword(input.password);
      try {
        const existing = await db.user.findUnique({ where: { email: input.email } });
        if (existing) {
          return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
        }
        const user = await db.user.create({
          data: {
            email: input.email,
            name: input.name,
            companyName: input.companyName ?? null,
            passwordHash,
            role: 'user',
          },
        });
        const token = await signToken({ userId: user.id, email: user.email, role: 'user' });
        const res = NextResponse.json(
          { success: true, user: { id: user.id, email: user.email, name: user.name, role: 'user' } },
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
      } catch (dbErr) {
        console.error('[auth/register] Persistence failed', dbErr instanceof Error ? dbErr.name : 'unknown');
        return NextResponse.json({ error: 'Account could not be created. Please try again later.' }, { status: 503 });
      }
    }

    /* ── LOGIN ──────────────────────────────── */

    // 2. Check Database Users
    try {
      const user = await db.user.findUnique({ where: { email: input.email } });
      if (user && (await verifyPassword(input.password, user.passwordHash))) {
        const token = await signToken({
          userId: user.id,
          email: user.email,
          role: user.role as 'admin' | 'user',
        });
        const res = NextResponse.json({
          success: true,
          user: { id: user.id, email: user.email, name: user.name, role: user.role },
        });
        res.cookies.set(SESSION_COOKIE, token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7,
          path: '/',
        });
        return res;
      }
    } catch (dbErr) {
      console.error('[auth/login] Authentication unavailable', dbErr instanceof Error ? dbErr.name : 'unknown');
      return NextResponse.json({ error: 'Authentication temporarily unavailable' }, { status: 503 });
    }

    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: err.issues }, { status: 422 });
    }
    console.error('[auth/route] Authentication request failed');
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
export async function GET() {
  const session = await getSession();
  return NextResponse.json({
    user: session ? { userId: session.userId, email: session.email, role: session.role } : null,
  });
}
