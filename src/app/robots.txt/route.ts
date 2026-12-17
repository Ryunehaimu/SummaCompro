import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

export async function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    '',
    'Content-Signal: search=yes, ai-train=no',
    '',
    'Sitemap: https://summainvestment.co/sitemap.xml',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
