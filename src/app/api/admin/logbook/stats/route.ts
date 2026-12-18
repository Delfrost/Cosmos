import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  startOfWeek.setHours(0, 0, 0, 0);

  try {
    const [total, newThisWeek, followUpsPending, closedDeals, statusBreakdown, sourceBreakdown] = await Promise.all([
      db.logbookEntry.count(),
      db.logbookEntry.count({
        where: { createdAt: { gte: startOfWeek } },
      }),
      db.logbookEntry.count({
        where: { status: 'Follow-up' },
      }),
      db.logbookEntry.count({
        where: { status: 'Closed' },
      }),
      db.logbookEntry.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      db.logbookEntry.groupBy({
        by: ['source'],
        _count: { source: true },
      }),
    ]);

    return NextResponse.json({
      total,
      newThisWeek,
      followUpsPending,
      closedDeals,
      statusBreakdown: Object.fromEntries(statusBreakdown.map(s => [s.status, s._count.status])),
      sourceBreakdown: Object.fromEntries(sourceBreakdown.map(s => [s.source, s._count.source])),
    });
  } catch {
    return NextResponse.json({ error: 'Database operation failed. Please retry.' }, { status: 503 });
  }
}
