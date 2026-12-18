import { readJson, requestBodyError } from '@/lib/request-body';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await readJson(req);
    const { email } = schema.parse(body);

    await db.newsletterSubscriber.upsert({ where: { email }, create: { email }, update: {} });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 422 });
    }
    console.error('[newsletter/route] Request failed');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
