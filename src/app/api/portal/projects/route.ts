import { isProjectUrl } from '@/lib/project-url';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const projects = await db.project.findMany({ where: { userId: session.userId }, include: { invoices: { orderBy: { createdAt: 'desc' } } }, orderBy: { createdAt: 'desc' } });
    return NextResponse.json({
      success: true,
      projects: projects.map(project => ({
        ...project,
        liveUrl: project.liveUrl && isProjectUrl(project.liveUrl) ? project.liveUrl : null,
        invoices: project.invoices.map(invoice => ({ ...invoice, amount: Number(invoice.amount) })),
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Projects are temporarily unavailable' }, { status: 503 });
  }
}
