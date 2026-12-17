import { NextRequest, NextResponse } from 'next/server';
import { getCmsData } from '@/lib/cms';

export const dynamic = 'force-dynamic';

const stripHtml = (s = '') => String(s).replace(/<[^>]+>/g, '').trim();

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get('path') || '/';
  const cms = await getCmsData();
  const assets = cms?.exploration?.blocks || [];
  const projects = cms?.strategy?.milestones || [];
  const board = cms?.board?.members || [];
  const email = cms?.footer?.form?.recipientEmail || 'info@summafund.co.id';

  let md = '';

  if (path === '/about') {
    md = [
      `# About PT Summa Investment Fund`,
      '',
      stripHtml(cms?.aboutPage?.hero?.subtitle || cms?.about?.description || ''),
      '',
      `## ${cms?.aboutPage?.definition?.word || 'Summa'} — ${cms?.aboutPage?.definition?.meaning || ''}`,
      stripHtml(cms?.aboutPage?.definition?.description || ''),
      '',
      `## Vision & Mission`,
      `-${cms?.aboutPage?.vision?.text ? ` ${stripHtml(cms.aboutPage.vision.text)}` : ` ${stripHtml(cms?.mission?.text || '')}`}`,
    ].join('\n');
  } else if (path === '/assets') {
    md = [
      `# Our Strategic Assets — PT Summa Investment Fund`,
      '',
      stripHtml(cms?.assetsPage?.hero?.subtitle || cms?.exploration?.description || ''),
      '',
      ...assets.flatMap((a: any) => [
        `## ${a.number}. ${a.name} (${a.status})`,
        stripHtml(a.description),
        `- Details: ${a.details || ''}`,
        ...(a.mapsLink ? [`- Map: ${a.mapsLink}`] : []),
        '',
      ]),
    ].join('\n');
  } else if (path.startsWith('/projects')) {
    const slug = path.replace(/^\/projects\/?/, '');
    const project = slug ? projects.find((p: any) => (p.slug || p.id) === slug) : null;
    if (project) {
      md = [
        `# ${project.title}`,
        `**${project.subtitle}** — ${project.location || ''}`,
        '',
        stripHtml(project.overview || project.description),
        '',
        '## Key Metrics',
        ...(project.metrics || []).map((m: any) => `- **${m.label}**: ${m.value}`),
        '',
        '## Highlights',
        ...(project.highlights || []).map((h: string) => `- ${stripHtml(h)}`),
        '',
        ...(project.link ? [`## Documentation\n- [Project Deck](${project.link})`] : []),
      ].join('\n');
    } else {
      md = [
        `# Landmark Projects — PT Summa Investment Fund`,
        '',
        stripHtml(cms?.strategy?.description || ''),
        '',
        ...projects.flatMap((p: any) => [
          `## ${p.year}. ${p.title} (${p.subtitle})`,
          stripHtml(p.description),
          `- Details: https://summainvestment.co/projects/${p.slug || p.id}`,
          '',
        ]),
      ].join('\n');
    }
  } else if (path === '/board') {
    md = [
      `# Board of Directors & Commissioners — PT Summa Investment Fund`,
      '',
      stripHtml(cms?.board?.description || ''),
      '',
      ...board.map((m: any) => `- **${m.name}** — ${m.title}: ${stripHtml(m.description || '')}`),
    ].join('\n');
  } else {
    md = [
      `# PT Summa Investment Fund`,
      '',
      stripHtml(cms?.hero?.subtitle || ''),
      '',
      `## Vision & Mission`,
      stripHtml(cms?.mission?.text || ''),
      '',
      stripHtml(cms?.about?.description || ''),
      '',
      `## Strategic Assets`,
      ...assets.map((a: any) => `- **${a.name}** (${a.status}): ${stripHtml(a.description)} (${a.details || ''})`),
      '',
      `## Landmark Projects`,
      ...projects.map(
        (p: any) => `- [${p.title}](https://summainvestment.co/projects/${p.slug || p.id}) (${p.subtitle}): ${stripHtml(p.description)}`
      ),
      '',
      `## Board of Directors & Commissioners`,
      ...board.map((m: any) => `- **${m.name}** — ${m.title}`),
      '',
      `## Contact & Legal`,
      `- Head Office: ${stripHtml(cms?.footer?.headOffice || 'Jakarta, Indonesia')}`,
      `- Email: mailto:${email}`,
      `- [Contact](https://summainvestment.co/contact) | [Terms of Use](https://summainvestment.co/terms) | [Privacy Policy](https://summainvestment.co/privacy)`,
    ].join('\n');
  }

  return new NextResponse(md, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
