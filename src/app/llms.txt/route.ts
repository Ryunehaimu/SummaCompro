import { NextResponse } from 'next/server';
import { getCmsData } from '@/lib/cms';

export const dynamic = 'force-dynamic';

const stripHtml = (s = '') => String(s).replace(/<[^>]+>/g, '').trim();

export async function GET() {
  const cms = await getCmsData();
  const assets = cms?.exploration?.blocks || [];
  const projects = cms?.strategy?.milestones || [];
  const board = cms?.board?.members || [];
  const email = cms?.footer?.form?.recipientEmail || 'info@summafund.co.id';

  const lines = [
    '# PT Summa Investment Fund',
    '',
    `> ${stripHtml(cms?.hero?.subtitle || 'Indonesian asset management and strategic real-estate investment firm.')}`,
    '',
    '## Key Pages',
    '- [Home](https://summainvestment.co/): Corporate overview, vision, mission, assets, and projects',
    '- [About Us](https://summainvestment.co/about): Heritage, philosophy, and corporate vision',
    '- [Our Assets](https://summainvestment.co/assets): Detailed specifications for 6 strategic land & property assets',
    '- [Our Projects](https://summainvestment.co/projects): Landmark real-estate and integrated city developments',
    '- [Board & Governance](https://summainvestment.co/board): Board of Directors and Commissioners',
    '- [Chairman\'s Foreword](https://summainvestment.co/foreword): Message from the Chairman',
    '- [Contact](https://summainvestment.co/contact): Head office and investor relations contact',
    '- [Terms of Use](https://summainvestment.co/terms): Website terms of use',
    '- [Privacy Policy](https://summainvestment.co/privacy): Privacy and data protection notice',
    '',
    '## Strategic Assets',
    ...assets.map(
      (a: any) =>
        `- **${a.name}** (${a.status}): ${stripHtml(a.description)} [${a.details || ''}]${a.mapsLink ? ` — Map: ${a.mapsLink}` : ''}`
    ),
    '',
    '## Landmark Projects',
    ...projects.map(
      (p: any) =>
        `- [${p.title}](https://summainvestment.co/projects/${p.slug || p.id}) (${p.subtitle}): ${stripHtml(p.description)}`
    ),
    '',
    '## Leadership',
    ...board.map((m: any) => `- **${m.name}** — ${m.title}`),
    '',
    '## Contact',
    `- Head Office: ${stripHtml(cms?.footer?.headOffice || 'Jakarta, Indonesia')}`,
    `- Email: ${email}`,
    '',
    '## Machine-Readable Endpoints',
    '- [MCP Server Card](https://summainvestment.co/.well-known/mcp/server-card.json)',
    '- [Sitemap](https://summainvestment.co/sitemap.xml)',
  ];

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
