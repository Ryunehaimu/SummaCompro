import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Assets - PT Summa Investment Fund',
  description: 'Explore PT Summa Investment Fund’s strategic real estate and landbank assets across Jakarta, Greater Jakarta, and Makassar.',
};

// CMS content lives in the database — render at request time.
export const dynamic = 'force-dynamic';

// Badge color classes by color name (CMS-selectable) or legacy block id.
const BADGE_COLORS: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  amber: 'bg-[#F5F0E6] text-[#7D623D] border-[#D9CFBB]',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  gray: 'bg-[#FAF7F2] text-[#57534E] border-[#E5DEC9]',
};

const statusColor: Record<string, string> = {
  lemang: BADGE_COLORS.green,
  kalyani: BADGE_COLORS.blue,
  'selat-panjang': BADGE_COLORS.amber,
};

interface AssetBlock {
  id: string;
  name: string;
  location: string;
  color?: string;
  description: string;
  highlights: string[];
  participation: { name: string; percentage: string }[];
  note?: string;
  mapsLink?: string;
}

export default async function AssetsPage() {
  const cms = await getCmsData();
  const page = cms.assetsPage;

  return (
    <main className="bg-white min-h-screen text-[#1C1917] pt-28">

      {/* Hero */}
      <section className="pt-12 md:pt-16 pb-16 md:pb-24 bg-[#FAF7F2]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.hero.label}</span>
          <h1 className="text-3xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[0.95] mb-6 md:mb-8 max-w-3xl text-[#1C1917]">
            {page.hero.title1}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9A7B4F] to-[#C2A378]">{page.hero.title2}</span>
          </h1>
          <RichText html={page.hero.subtitle} className="text-base md:text-xl text-[#57534E] max-w-2xl leading-relaxed" />
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-8 md:py-10 bg-[#F5F0E6] border-y border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {page.stats.map((s: { id: string; value: string; label: string }) => (
              <div key={s.id} className="text-center min-w-0">
                <p className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black text-primary mb-1 leading-tight break-words">{s.value}</p>
                <p className="text-[#57534E] text-xs md:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
          {page.statsNote && <p className="text-[#6B655E] text-[10px] md:text-xs mt-4 md:mt-6 text-center">{page.statsNote}</p>}
        </div>
      </section>

      {/* Blocks detail */}
      {page.blocks.map((block: AssetBlock, idx: number) => (
        <section
          key={block.id}
          id={block.id}
          className={`py-16 md:py-24 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF7F2]'} border-b border-[#E5DEC9]`}
        >
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-5 gap-8 md:gap-16">
              {/* Left */}
              <div className="lg:col-span-2">
                <div className={`inline-flex items-center gap-2 border rounded-full px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-bold uppercase tracking-wider mb-4 md:mb-6 ${BADGE_COLORS[block.color ?? ''] ?? statusColor[block.id] ?? BADGE_COLORS.gray}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {block.name.toUpperCase()}
                </div>
                <h2 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight mb-2 md:mb-3 text-[#1C1917]">{block.name}</h2>
                <p className="text-primary font-medium mb-4 md:mb-8 text-sm md:text-base">{block.location}</p>

                {/* Participation table */}
                {block.participation.length > 0 && (
                  <div className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-4 md:p-6 mb-4 md:mb-6">
                    <h5 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#6B655E] mb-3 md:mb-4">ASSET DETAILS</h5>
                    <div className="space-y-2 md:space-y-3">
                      {block.participation.map((p: { name: string; percentage: string }, i: number) => (
                        <div key={i} className="flex flex-wrap justify-between items-baseline gap-x-3 gap-y-1">
                          <span className="text-[#1C1917] text-xs md:text-sm">{p.name}</span>
                          <span className="text-primary font-bold text-xs md:text-sm text-right">{p.percentage}</span>
                        </div>
                      ))}
                    </div>
                    {block.note && (
                      <p className="text-[#6B655E] text-[10px] md:text-xs mt-3 md:mt-4 border-t border-[#E5DEC9] pt-3 md:pt-4">{block.note}</p>
                    )}
                  </div>
                )}
                {block.mapsLink && (
                  <a
                    href={block.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#D9CFBB] hover:border-[#968C78] text-[#18181B] text-[10px] md:text-xs font-bold tracking-widest uppercase transition-colors shadow-sm"
                  >
                    VIEW ON GOOGLE MAPS ↗
                  </a>
                )}
              </div>

              {/* Right */}
              <div className="lg:col-span-3">
                <RichText html={block.description} className="text-[#57534E] leading-relaxed text-sm md:text-base space-y-4 md:space-y-5" />

                {block.highlights.length > 0 && (
                  <div className="mt-6 md:mt-10 bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-4 md:p-6">
                    <h5 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#6B655E] mb-3 md:mb-4">KEY HIGHLIGHTS</h5>
                    <ul className="space-y-3 md:space-y-4">
                      {block.highlights.map((h: string, i: number) => (
                        <li key={i} className="flex gap-2 md:gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2 md:mt-2.5" />
                          <RichText html={h} className="text-[#57534E] leading-relaxed text-xs md:text-[15px]" />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 text-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6 text-[#1C1917]">{page.cta.title}</h2>
          <RichText html={page.cta.description} className="text-[#57534E] text-sm md:text-lg mb-6 md:mb-10" />
          <Link href={page.cta.buttonLink || '/#contact'} className="bg-primary hover:bg-primary-dark text-white px-8 md:px-10 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-sm">
            {page.cta.button}
          </Link>
        </div>
      </section>

    </main>
  );
}
