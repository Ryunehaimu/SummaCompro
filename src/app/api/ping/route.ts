import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiHandler } from '@/lib/api-handler';

const MAX_ID_LENGTH = 64;

export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    let body: { visitorId?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const { visitorId } = body;

    if (typeof visitorId !== 'string' || visitorId.length === 0 || visitorId.length > MAX_ID_LENGTH) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    await prisma.visitorPing.upsert({
      where: { visitorId },
      update: {},
      create: { visitorId },
    });

    return NextResponse.json({ success: true });
  });
}
