import { isIP } from 'node:net';
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, SESSION_COOKIE } from '@/lib/auth';

const rateMap = new Map<string, { count: number; expires: number }>();
const windowMs = 60_000;
let nextSweep = 0;

function rateLimited(key: string, limit: number) {
  const now = Date.now();
  if (now >= nextSweep) {
    for (const [address, entry] of rateMap) {
      if (entry.expires <= now) rateMap.delete(address);
    }
    nextSweep = now + windowMs;
  }

  const entry = rateMap.get(key);
  if (entry && entry.expires > now) return ++entry.count > limit;
  if (!entry && rateMap.size >= 10_000) return true;

  rateMap.set(key, { count: 1, expires: now + windowMs });
  return false;
}

export async function proxy(request: NextRequest) {
  const { pathname, origin: serverOrigin } = request.nextUrl;
  const safeMethod = ['GET', 'HEAD', 'OPTIONS'].includes(request.method);

  if (pathname.startsWith('/api/') && !safeMethod) {
    const origin = request.headers.get('origin');
    const originAllowed = process.env.APP_ORIGIN || serverOrigin;
    const fetchSite = request.headers.get('sec-fetch-site');
    if ((origin && origin !== originAllowed) || (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none')) {
      return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
    }

    if (request.method === 'POST' && ['/api/auth', '/api/contact', '/api/newsletter'].includes(pathname)) {
      const forwarded = process.env.TRUST_PROXY_HEADERS === 'true' ? request.headers.get('x-real-ip')?.trim() : undefined;
      const ip = forwarded && isIP(forwarded) ? forwarded : 'shared';
      const limit = pathname === '/api/auth' && ip !== 'shared' ? 8 : 20;
      if (rateLimited(pathname + ':' + ip, limit)) {
        return NextResponse.json({ error: 'Too many requests. Try again in a minute.' }, { status: 429, headers: { 'Retry-After': '60' } });
      }
    }
  }

  if ((pathname === '/admin' || pathname.startsWith('/admin/')) && pathname !== '/admin/login') {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token || (await verifyToken(token))?.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = { matcher: ['/api/:path*', '/admin/:path*'] };
