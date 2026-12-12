import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { apiHandler } from '@/lib/api-handler';
import { generateInvitationPdf } from '@/lib/invitation';

// Generates an invitation-letter PDF for an investor announcement.
// Admin-only.
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return apiHandler(request, async () => {
    const body = await request.json();
    const a = body?.announcement ?? body ?? {};
    const url = await generateInvitationPdf({
      type: a.type,
      title: a.title,
      date: a.date,
      time: a.time,
      location: a.location,
      meetingType: a.meetingType,
    });
    return NextResponse.json({ success: true, url });
  });
}
