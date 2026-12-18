import { createHash } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

// Fingerprint of the signing key previously committed to this repository.
const exposedKey = '9bc9af86aeaac9671792079c19c19ff20509a4bf653407ad9f2069efbe5d83e7';

export function signingKey() {
  const value = process.env.JWT_SECRET;
  if (!value || value.trim().length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  if (value === 'replace-with-at-least-32-random-characters' || createHash('sha256').update(value).digest('hex') === exposedKey) {
    throw new Error('JWT_SECRET must be rotated');
  }
  return new TextEncoder().encode(value);
}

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
    .sign(signingKey());
}

/* ── Verify a JWT ────────────────────────────── */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, signingKey(), { algorithms: ['HS256'], requiredClaims: ['iat', 'exp'] });
    if (typeof payload.userId !== 'string' || typeof payload.email !== 'string' || !['admin', 'user'].includes(String(payload.role))) return null;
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
  const session = await verifyToken(token);
  if (!session || session.role !== 'admin') return session;

  try {
    const { db } = await import('@/lib/db');
    const user = await db.user.findUnique({ where: { id: session.userId }, select: { role: true, email: true } });
    return user?.role === 'admin' && user.email === session.email ? session : null;
  } catch {
    return null;
  }
}

/* PBKDF2 with a unique salt; legacy hashes require an explicit password reset. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, key, 256);
  const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `pbkdf2$600000$${hex(salt)}$${hex(new Uint8Array(bits))}`;
}
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const parts = hash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2' || parts[1] !== '600000' || !/^[a-f0-9]{32}$/.test(parts[2]) || !/^[a-f0-9]{64}$/.test(parts[3])) return false;
  const salt = Uint8Array.from(parts[2].match(/../g)!, b => parseInt(b, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, key, 256));
  const expected = Uint8Array.from(parts[3].match(/../g)!, b => parseInt(b, 16));
  return bits.reduce((diff, byte, i) => diff | (byte ^ expected[i]), 0) === 0;
}
