function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}
export interface ContactEmailData {
  name: string;
  email: string;
  company?: string;
  service: string;
  budget: string;
  message: string;
  submittedAt: string;
}

/* Generic Resend call — no SDK needed */
async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error('Configure RESEND_API_KEY before sending email');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL ?? 'Kestro Studios <hello@kestro.studio>',
      to,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    throw new Error('Resend delivery failed with status ' + res.status);
  }
  return res.json();
}

/* ── Notify team of new inquiry ──────────────── */
export async function sendContactNotification(data: ContactEmailData) {
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#09090b;color:#ededef;padding:32px;border-radius:12px;max-width:600px">
      <div style="border-bottom:1px solid rgba(99,102,241,0.3);padding-bottom:16px;margin-bottom:24px">
        <h2 style="margin:0;color:#818cf8;font-size:20px;letter-spacing:.05em">NEW INQUIRY — KESTRO</h2>
        <p style="margin:6px 0 0;color:#55555e;font-size:12px">${data.submittedAt}</p>
      </div>
      <table style="width:100%;border-collapse:collapse">
        ${[
          ['Name',    data.name],
          ['Email',   data.email],
          ['Company', data.company || '—'],
          ['Service', data.service],
          ['Budget',  data.budget],
        ].map(([k,v]) => `
          <tr>
            <td style="padding:8px 0;color:#55555e;font-size:11px;letter-spacing:.05em;width:100px">${(k as string).toUpperCase()}</td>
            <td style="padding:8px 0;color:#ededef;font-size:13px">${escapeHtml(v)}</td>
          </tr>
        `).join('')}
      </table>
      <div style="margin-top:24px;padding:16px;background:rgba(99,102,241,0.07);border:1px solid rgba(99,102,241,0.2);border-radius:8px">
        <p style="margin:0 0 8px;color:#55555e;font-size:11px;letter-spacing:.05em">MESSAGE</p>
        <p style="margin:0;color:#ededef;font-size:13px;line-height:1.7">${escapeHtml(data.message).replace(/\n/g,'<br>')}</p>
      </div>
    </div>
  `;
  return sendEmail(
    process.env.NOTIFY_EMAIL ?? 'kestro2026@gmail.com',
    `New inquiry from ${escapeHtml(data.name)} · ${escapeHtml(data.service)}`,
    html
  );
}

/* ── Auto-reply to the sender ────────────────── */
export async function sendAutoReply(data: ContactEmailData) {
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#09090b;color:#ededef;padding:32px;border-radius:12px;max-width:600px">
      <h2 style="color:#818cf8;font-size:18px;letter-spacing:.02em;margin:0 0 8px">Thanks, ${escapeHtml(data.name)}.</h2>
      <p style="color:#8b8b96;font-size:13px;line-height:1.7;margin:0 0 24px">
        We received your inquiry about <strong style="color:#ededef">${escapeHtml(data.service)}</strong> and will review your project details.
      </p>
      <div style="padding:16px;background:rgba(99,102,241,0.05);border:1px solid rgba(99,102,241,0.15);border-radius:8px;margin-bottom:24px">
        <p style="margin:0 0 8px;color:#55555e;font-size:11px;letter-spacing:.05em">YOUR MESSAGE</p>
        <p style="margin:0;color:#ededef;font-size:12px;line-height:1.6">${escapeHtml(data.message).replace(/\n/g,'<br>')}</p>
      </div>
      <p style="color:#55555e;font-size:11px;margin:0">— Kestro Studios · kestro.studio</p>
    </div>
  `;
  return sendEmail(data.email, 'We got your message — Kestro Studios', html);
}