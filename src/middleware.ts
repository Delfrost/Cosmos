import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

/* Routes that require authentication */
const protectedPaths = ['/api/admin'];

/* Rate limit: basic in-memory (use Redis in production) */
const rateMap = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT = 20; // requests per window
const RATE_WINDOW = 60_000; // 1 minute

function checkRate(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now > entry.reset) {
    rateMap.set(ip, { count: 1, reset: now + RATE_WINDOW });
    return true;
  }

  entry.count++;
  return entry.count <= RATE_LIMIT;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  /* ── Rate limiting for API routes ── */
  if (pathname.startsWith('/api/')) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      ?? req.headers.get('x-real-ip')
      ?? 'unknown';

    if (!checkRate(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }
  }

  /* ── Auth for protected routes ── */
  if (protectedPaths.some(p => pathname.startsWith(p))) {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
