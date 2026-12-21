import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Projects - PT Summa Investment Fund',
  description: 'Explore landmark real estate, integrated city, and hospitality projects developed and managed by PT Summa Investment Fund.',
};

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const cms = await getCmsData();
  const strategy = cms.strategy;
  const projects = strategy?.milestones || [];

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#18181B]">
      {/* Hero */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 bg-white border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="max-w-3xl">
            {(strategy?.label ?? 'OUR PROJECTS') && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F0E6] border border-[#E5DEC9] text-[#786F5E] text-[10px] font-bold tracking-[0.2em] uppercase mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#968C78]" />
                {strategy?.label ?? 'OUR PROJECTS'}
              </div>
            )}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#18181B] mb-6">
              {strategy?.title || 'Our Landmark Projects'}
            </h1>
            <RichText
              html={strategy?.description || ''}
              className="text-[#52525B] text-base md:text-xl leading-relaxed"
            />
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {projects.map((p: any, idx: number) => {
              const slug = p.slug || p.id;
              return (
                <div
                  key={p.id}
                  className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#968C78]/60 transition-all"
                >
                  <div>
                    {p.heroImage && (
                      <Link href={`/projects/${slug}`} className="block w-full aspect-[16/9] bg-[#F3EFE7] overflow-hidden border-b border-[#E5DEC9]">
                        <img
                          src={p.heroImage}
                          alt={p.title}
                          className="w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-500"
                        />
                      </Link>
                    )}
                    <div className="p-6 md:p-8 pb-0">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="text-[#968C78] font-black text-4xl leading-none">
                        {p.year || `0${idx + 1}`}
                      </span>
                      <span className="bg-[#F5F0E6] text-[#786F5E] border border-[#E5DEC9] text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase">
                        {p.subtitle}
                      </span>
                    </div>

                    <h2 className="text-xl md:text-2xl font-bold text-[#18181B] tracking-tight mb-2">
                      {p.title}
                    </h2>

                    {p.location && (
                      <p className="text-[11px] font-semibold text-[#786F5E] uppercase tracking-wider mb-4">
                        {p.location}
                      </p>
                    )}

                    <RichText
                      html={p.description}
                      className="text-[#52525B] text-sm leading-relaxed mb-6"
                    />

                    {Array.isArray(p.metrics) && p.metrics.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 mb-6 pt-4 border-t border-[#F0EAE0]">
                        {p.metrics.slice(0, 2).map((m: { label: string; value: string }, i: number) => (
                          <div key={i} className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl p-3">
                            <p className="text-[9px] font-bold tracking-widest uppercase text-[#786F5E] mb-1">
                              {m.label}
                            </p>
                            <p className="text-xs font-bold text-[#18181B]">{m.value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    </div>
                  </div>

                  <div className="px-6 md:px-8 pb-6 md:pb-8 pt-4 border-t border-[#F0EAE0] flex flex-wrap items-center justify-between gap-3 mt-auto">
                    <Link
                      href={`/projects/${slug}`}
                      className="inline-flex items-center gap-2 bg-[#18181B] hover:bg-[#3F3F46] text-white px-5 py-2.5 rounded-full text-[11px] font-bold tracking-widest uppercase transition-colors"
                    >
                      PROJECT DETAILS →
                    </Link>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#968C78] hover:text-[#18181B] text-[10px] font-bold tracking-widest uppercase transition-colors"
                      >
                        {p.linkLabel || 'VIEW DECK ↗'}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
