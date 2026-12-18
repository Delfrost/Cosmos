import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function POST() {
  if (!await getSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // Settlement must only be recorded by a verified payment-provider webhook.
  return NextResponse.json({ error: 'Online payments are not configured. Contact the studio to arrange payment.' }, { status: 503 });
}
