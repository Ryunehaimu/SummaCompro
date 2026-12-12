import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import ProjectGallery from '@/components/ProjectGallery';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cms = await getCmsData();
  const project = (cms.strategy?.milestones || []).find(
    (m: any) => (m.slug || m.id) === slug
  );

  if (!project) {
    return { title: 'Project Not Found - PT Summa Investment Fund' };
  }

  return {
    title: `${project.title} - PT Summa Investment Fund`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const cms = await getCmsData();
  const projects = cms.strategy?.milestones || [];
  const project = projects.find((m: any) => (m.slug || m.id) === slug);

  if (!project) {
    notFound();
  }

  const otherProjects = projects.filter((m: any) => (m.slug || m.id) !== slug);

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#18181B]">
      {/* Top Hero */}
      <section className="pt-28 pb-14 md:pt-36 md:pb-20 bg-white border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold tracking-widest uppercase text-[#786F5E] mb-6">
            <Link href="/projects" className="hover:text-[#18181B] transition-colors">
              ← ALL PROJECTS
            </Link>
            <span className="text-[#D9CFBB]">/</span>
            <span>{project.subtitle}</span>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F0E6] border border-[#E5DEC9] text-[#786F5E] text-[10px] font-bold tracking-[0.2em] uppercase mb-4">
                PROJECT {project.year} // {project.subtitle}
              </div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#18181B] mb-4">
                {project.title}
              </h1>
              {project.location && (
                <p className="text-sm md:text-base font-semibold text-[#786F5E] mb-6">
                  {project.location}
                </p>
              )}
              <RichText
                html={project.overview || project.description}
                className="text-[#52525B] text-base md:text-lg leading-relaxed space-y-4"
              />
            </div>

            {/* Action / Deck Card */}
            <div className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-6 md:p-8 shadow-sm">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#786F5E] mb-2">
                INVESTMENT & PROJECT OVERVIEW
              </p>
              <h2 className="text-lg font-bold text-[#18181B] mb-4">
                Project Documentation
              </h2>
              <p className="text-xs md:text-sm text-[#52525B] leading-relaxed mb-6">
                Access the full presentation deck or connect with PT Summa Investment Fund to discuss partnership and co-investment opportunities.
              </p>
              <div className="space-y-3">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#968C78] hover:bg-[#786F5E] text-white px-6 py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition-colors shadow-sm"
                  >
                    {project.linkLabel || 'OPEN PROJECT DECK ↗'}
                  </a>
                )}
                <Link
                  href="/#contact"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white border border-[#D9CFBB] hover:border-[#968C78] text-[#18181B] px-6 py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition-colors"
                >
                  DISCUSS THIS PROJECT
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      {Array.isArray(project.metrics) && project.metrics.length > 0 && (
        <section className="py-12 md:py-16 border-b border-[#E5DEC9] bg-[#FAF7F2]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {project.metrics.map((m: { label: string; value: string }, idx: number) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E5DEC9] rounded-2xl p-5 md:p-6 shadow-sm"
                >
                  <p className="text-[10px] font-bold tracking-widest uppercase text-[#786F5E] mb-2">
                    {m.label}
                  </p>
                  <p className="text-lg md:text-2xl font-black text-[#18181B] tracking-tight">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Visuals & Masterplan Gallery */}
      {Array.isArray(project.gallery) && project.gallery.length > 0 && (
        <section className="py-14 md:py-20 bg-[#FAF8F5] border-b border-[#E5DEC9]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="mb-8 md:mb-10">
              <p className="inline-flex items-center gap-2 text-[#6E685F] font-semibold text-xs tracking-wider uppercase mb-2">
                <span className="text-[#968C78] text-[10px]">✦</span>
                PROJECT VISUALS &amp; MASTERPLAN
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-[#18181B]">
                Architectural Concepts &amp; Site Overview
              </h2>
            </div>
            <ProjectGallery items={project.gallery} projectTitle={project.title} />
          </div>
        </section>
      )}

      {/* Highlights & Phasing */}
      <section className="py-16 md:py-24 bg-white border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Key Highlights */}
            {Array.isArray(project.highlights) && project.highlights.length > 0 && (
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-2">
                  STRATEGIC HIGHLIGHTS
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-[#18181B] mb-6">
                  Key Components & Value Drivers
                </h2>
                <div className="space-y-4">
                  {project.highlights.map((item: string, idx: number) => (
                    <div
                      key={idx}
                      className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-5 flex items-start gap-4"
                    >
                      <span className="w-7 h-7 rounded-full bg-[#968C78] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <RichText
                        html={item}
                        className="text-[#52525B] text-sm md:text-[15px] leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Development Phasing */}
            {Array.isArray(project.phases) && project.phases.length > 0 && (
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-2">
                  ROADMAP & PHASING
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-[#18181B] mb-6">
                  Development Phases
                </h2>
                <div className="space-y-4">
                  {project.phases.map(
                    (phase: { title: string; period: string; summary: string }, idx: number) => (
                      <div
                        key={idx}
                        className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <h3 className="font-bold text-[#18181B] text-base">
                            {phase.title}
                          </h3>
                          <span className="bg-white border border-[#E5DEC9] text-[#786F5E] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                            {phase.period}
                          </span>
                        </div>
                        <p className="text-[#52525B] text-sm leading-relaxed">
                          {phase.summary}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Other Projects */}
      {otherProjects.length > 0 && (
        <section className="py-16 md:py-20 bg-[#FAF7F2]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-1">
                  PORTFOLIO CONTINUITY
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-[#18181B]">
                  Other Landmark Projects
                </h2>
              </div>
              <Link
                href="/projects"
                className="text-xs font-bold tracking-widest uppercase text-[#786F5E] hover:text-[#18181B] transition-colors"
              >
                VIEW ALL PROJECTS →
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {otherProjects.map((op: any) => (
                <Link
                  key={op.id}
                  href={`/projects/${op.slug || op.id}`}
                  className="bg-white border border-[#E5DEC9] hover:border-[#968C78] rounded-2xl p-6 transition-all shadow-sm hover:shadow-md block"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[#968C78] font-black text-2xl">{op.year}</span>
                    <span className="text-[9px] font-bold tracking-widest uppercase text-[#786F5E] bg-[#F5F0E6] px-2.5 py-1 rounded-full">
                      {op.subtitle}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#18181B] mb-2">{op.title}</h3>
                  <p className="text-xs text-[#52525B] line-clamp-2">{op.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
