import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cmsPayloadSchema } from '@/lib/validations';
import { apiHandler } from '@/lib/api-handler';
import cmsFallback from '@/data/cms.json';

export async function GET(request: NextRequest) {
  return apiHandler(request, async () => {
    // Merge DB rows over the cms.json defaults so the admin panel always
    // shows every section, even before anything has been saved.
    const data: Record<string, unknown> = { ...(cmsFallback as object) };

    try {
      const contents = await prisma.cmsContent.findMany();
      contents.forEach((item: { key: string; data: unknown }) => {
        const fallback = data[item.key];
        // Shallow-merge so newly added default keys still appear when the
        // stored section object predates them (e.g. new CMS fields).
        data[item.key] =
          fallback && item.data && typeof fallback === 'object' && typeof item.data === 'object' && !Array.isArray(fallback) && !Array.isArray(item.data)
            ? { ...fallback, ...item.data }
            : item.data;
      });
    } catch (error) {
      console.error('Error fetching CMS data from DB:', error);
    }

    return NextResponse.json(data);
  });
}

export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    const rawBody = await request.json();

    // 🔒 SECURITY: Validate entire payload against Zod schema
    const parsed = cmsPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid request payload.',
          details: parsed.error.flatten().fieldErrors,
          // Full issue paths so the admin UI can point at the exact field
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const newData = parsed.data;

    // 🔒 SECURITY: Only iterate over validated, known keys (prevents prototype pollution)
    for (const [key, value] of Object.entries(newData)) {
      if (value === undefined) continue;
      await prisma.cmsContent.upsert({
        where: { key },
        update: { data: value as object },
        create: { key, data: value as object },
      });
    }

    return NextResponse.json({ success: true });
  });
}
