import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendContactNotification, sendAutoReply } from '@/lib/email';
import { z } from 'zod';

const schema = z.object({
  name:    z.string().min(2).max(80),
  email:   z.string().email(),
  company: z.string().max(80).optional(),
  service: z.enum(['Gaming & Interactive', 'AI & Automation', 'Fullstack & Mobile', 'Enterprise & ERP', 'Other']),
  budget:  z.enum(['< ₹5L', '₹5L–₹15L', '₹15L–₹50L', '₹50L+', 'Not sure']),
  message: z.string().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const submittedAt = new Date().toISOString();
    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown';
    const ua = req.headers.get('user-agent') ?? '';

    /* 1 — Save to DB */
    let submission;
    try {
      submission = await db.contactSubmission.create({
        data: {
          ...data,
          ipAddress: ip,
          userAgent: ua,
        },
      });
    } catch (dbErr) {
      console.warn('[contact/route] Database connection failed, saving to local fallback file...', dbErr);
      const fs = require('fs');
      const path = require('path');
      const fallbackDir = path.join(process.cwd(), 'prisma');
      const fallbackPath = path.join(fallbackDir, 'submissions_fallback.json');
      
      // Ensure directory exists
      if (!fs.existsSync(fallbackDir)) {
        fs.mkdirSync(fallbackDir, { recursive: true });
      }
      
      let existingFallback = [];
      try {
        if (fs.existsSync(fallbackPath)) {
          existingFallback = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
        }
      } catch (readErr) {
        console.error('Failed to read fallback submissions', readErr);
      }
      
      const newRecord = {
        id: 'fallback_' + Math.random().toString(36).substring(2, 11),
        ...data,
        ipAddress: ip,
        userAgent: ua,
        createdAt: new Date().toISOString(),
      };
      existingFallback.push(newRecord);
      
      try {
        fs.writeFileSync(fallbackPath, JSON.stringify(existingFallback, null, 2), 'utf8');
      } catch (writeErr) {
        console.error('Failed to write fallback submissions', writeErr);
      }
      
      submission = newRecord;
    }

    /* 2 — Send emails (fire-and-forget; don't fail the request if email fails) */
    const emailPayload = { ...data, submittedAt };
    await Promise.allSettled([
      sendContactNotification(emailPayload),
      sendAutoReply(emailPayload),
    ]);

    return NextResponse.json({ success: true, id: submission.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: err.issues }, { status: 422 });
    }
    console.error('[contact/route]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}