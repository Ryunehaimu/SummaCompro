import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { draftMode } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { apiHandler } from '@/lib/api-handler';
import { auth } from '@/auth';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== 'ADMIN') {
    return false;
  }
  return true;
}

const DRAFT_ID = 1;

// Save the current editor state as a preview draft and enable draft mode.
export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const draft = body?.data;
    if (!draft || typeof draft !== 'object') {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    await prisma.cmsDraft.upsert({
      where: { id: DRAFT_ID },
      update: { data: draft },
      create: { id: DRAFT_ID, data: draft },
    });

    (await draftMode()).enable();

    return NextResponse.json({ success: true });
  });
}

// Discard the draft and leave draft mode.
export async function DELETE(request: NextRequest) {
  return apiHandler(request, async () => {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.cmsDraft.deleteMany({ where: { id: DRAFT_ID } });
    (await draftMode()).disable();

    return NextResponse.json({ success: true });
  });
}
