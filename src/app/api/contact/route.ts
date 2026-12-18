import { isIP } from 'node:net';
import { readJson, requestBodyError } from '@/lib/request-body';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendContactNotification, sendAutoReply } from '@/lib/email';
import { z } from 'zod';

const schema = z.object({
  name:    z.string().trim().min(2).max(80),
  email:   z.string().trim().max(254).email(),
  company: z.string().max(80).optional(),
  service: z.enum(['Gaming & Interactive', 'AI & Automation', 'Fullstack & Mobile', 'Enterprise & ERP', 'Other']),
  budget:  z.enum(['< ₹5L', '₹5L–₹15L', '₹15L–₹50L', '₹50L+', 'Not sure']),
  message: z.string().trim().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await readJson(req);
    const data = schema.parse(body);

    const submittedAt = new Date().toISOString();
    const reportedIp = process.env.TRUST_PROXY_HEADERS === 'true' ? req.headers.get('x-real-ip') : null;
    const ip = reportedIp && isIP(reportedIp) ? reportedIp : null;
    const ua = (req.headers.get('user-agent') ?? '').slice(0, 500);

    /* 1 — Save to ContactSubmissions DB + Auto-populate Logbook Entry */
    const submission = await db.$transaction(async tx => {
      const record = await tx.contactSubmission.create({ data: { ...data, ipAddress: ip, userAgent: ua } });
      await tx.logbookEntry.create({ data: {
        companyName: data.company?.trim() || `${data.name}'s Inquiry`, contactName: data.name,
        email: data.email, businessType: 'Web Inquiry', projectInterest: data.service,
        status: 'Web Inquiry', source: 'Web Inquiry', notes: `Budget: ${data.budget}\nMessage: ${data.message}`,
      } });
      return record;
    });

    // The inquiry remains available in the CRM if delivery fails.
    const emailPayload = { ...data, submittedAt };
    const deliveries = await Promise.allSettled([
      sendContactNotification(emailPayload),
      sendAutoReply(emailPayload),
    ]);

    if (deliveries.some(result => result.status === 'rejected')) console.error('[contact] Email delivery failed; inquiry retained in database');
    return NextResponse.json({ success: true, id: submission.id }, { status: 201 });
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: err.issues }, { status: 422 });
    }
    console.error('[contact/route] Request failed');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}