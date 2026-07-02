import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'astra-dev-secret-change-in-production'
);

export const SESSION_COOKIE = 'astra_session';

export interface SessionPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user';
  exp?: number;
}

/* ── Sign a JWT ──────────────────────────────── */
export async function signToken(payload: Omit<SessionPayload, 'exp'>) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET);
}

/* ── Verify a JWT ────────────────────────────── */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/* ── Get current session from cookie ────────── */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/* ── Hash password (SHA-256 based, use bcrypt in prod) ── */
export async function hashPassword(password: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(password + (process.env.PASSWORD_SALT ?? 'astra-salt'))
  );
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return (await hashPassword(password)) === hash;
}