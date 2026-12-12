import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiHandler } from '@/lib/api-handler';

const MAX_PATH_LENGTH = 200;
const MAX_ID_LENGTH = 64;

export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    let body: { path?: unknown; visitorId?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const { path, visitorId } = body;

    if (
      typeof path !== 'string' ||
      typeof visitorId !== 'string' ||
      !path.startsWith('/') ||
      path.length > MAX_PATH_LENGTH ||
      visitorId.length === 0 ||
      visitorId.length > MAX_ID_LENGTH ||
      path.startsWith('/admin') ||
      path.startsWith('/api')
    ) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    // Same visitor on the same page counts once per day — repeat navigation
    // within the day is deduped so "views" reflects distinct visits.
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const already = await prisma.pageView.findFirst({
      where: { path, visitorId, createdAt: { gte: dayStart } },
      select: { id: true },
    });

    if (!already) {
      await prisma.pageView.create({ data: { path, visitorId } });
    }

    return NextResponse.json({ success: true });
  });
}
