import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiHandler } from '@/lib/api-handler';
import { auth } from '@/auth';

export async function GET(request: NextRequest) {
  return apiHandler(request, async () => {
    // 🔒 SECURITY: Analytics is admin-only — never expose visitor data publicly.
    const session = await auth();
    if (!session?.user || (session.user as { role?: string }).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const onlineCutoff = new Date(now.getTime() - 5 * 60 * 1000);

    const [totalViews, viewsToday, views7d, onlineNow, topPagesRaw, uniqueToday] =
      await Promise.all([
        prisma.pageView.count(),
        prisma.pageView.count({ where: { createdAt: { gte: startOfToday } } }),
        prisma.pageView.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
        prisma.visitorPing.count({ where: { lastSeen: { gte: onlineCutoff } } }),
        prisma.pageView.groupBy({
          by: ['path'],
          where: { createdAt: { gte: sevenDaysAgo } },
          _count: { path: true },
          orderBy: { _count: { path: 'desc' } },
          take: 8,
        }),
        prisma.pageView.findMany({
          where: { createdAt: { gte: startOfToday } },
          select: { visitorId: true },
          distinct: ['visitorId'],
        }),
      ]);

    const recentViews = await prisma.pageView.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: { path: true, createdAt: true },
    });

    // Daily pageviews for the last 7 days (for the mini bar chart).
    const dailyCounts: { date: string; count: number }[] = [];
    const viewsLast7d = await prisma.pageView.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    });
    const byDay = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      byDay.set(d.toISOString().slice(0, 10), 0);
    }
    for (const v of viewsLast7d) {
      const key = v.createdAt.toISOString().slice(0, 10);
      if (byDay.has(key)) byDay.set(key, (byDay.get(key) ?? 0) + 1);
    }
    for (const [date, count] of byDay) dailyCounts.push({ date, count });

    return NextResponse.json({
      totalViews,
      viewsToday,
      views7d,
      onlineNow,
      uniqueVisitorsToday: uniqueToday.length,
      topPages: topPagesRaw.map((p) => ({ path: p.path, views: p._count.path })),
      recentViews,
      dailyCounts,
    });
  });
}
