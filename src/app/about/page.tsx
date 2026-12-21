import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us - PT Summa Investment Fund',
  description: 'Learn about PT Summa Investment Fund — our heritage, philosophy, vision, and institutional governance.',
};

// CMS content lives in the database — render at request time.
export const dynamic = 'force-dynamic';

// Milestone dates are stored as "YYYY-MM" from the month picker — display them
// as "March 1990". Legacy free-text values pass through unchanged.
function formatMonthYear(v: string): string {
  const m = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(v || '');
  if (!m) return v;
  return new Date(Number(m[1]), Number(m[2]) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default async function AboutPage() {
  const cms = await getCmsData();
  const page = cms.aboutPage;

  return (
    <main className="bg-white min-h-screen text-[#1C1917] pt-28">

      {/* Hero */}
      <section className="pt-12 md:pt-16 pb-16 md:pb-24 bg-[#FAF7F2] border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.hero.label}</span>
          <h1 className="text-3xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[0.95] mb-6 md:mb-8 max-w-3xl text-[#1C1917]">
            {page.hero.title1}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9A7B4F] to-[#C2A378]">{page.hero.title2}</span>
          </h1>
          <RichText html={page.hero.subtitle} className="text-base md:text-xl text-[#57534E] max-w-2xl leading-relaxed" />
        </div>
      </section>

      {/* Definition */}
      <section className="py-16 md:py-24 bg-white border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-center">
            <div>
              <div className="inline-block bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl px-6 md:px-8 py-4 md:py-6 mb-6 md:mb-8">
                <p className="text-primary font-black text-xl md:text-2xl tracking-tight">{page.definition.word}</p>
                <p className="text-[#57534E] text-lg md:text-xl italic mt-1">&ldquo;{page.definition.meaning}&rdquo;</p>
              </div>
              <RichText html={page.definition.description} className="text-[#57534E] text-base md:text-lg leading-relaxed" />
            </div>
            <div className="flex flex-col gap-4 md:gap-6">
              {page.stats.map((item: { id: string; label: string; value: string; description: string }) => (
                <div key={item.id} className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                  <div className="sm:w-[155px] md:w-[180px] shrink-0">
                    <span className="text-[#6B655E] text-[10px] md:text-xs uppercase tracking-wider block mb-0.5 sm:mb-1">{item.label}</span>
                    <span className="text-primary font-black text-xl md:text-2xl leading-tight block break-words">{item.value}</span>
                  </div>
                  <RichText html={item.description} className="text-[#57534E] text-sm leading-relaxed min-w-0 flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* History */}
      <section className="py-16 md:py-24 bg-[#FAF7F2] border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.history.label}</span>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-6 md:mb-8 tracking-tight text-[#1C1917]">{page.history.title}</h2>
          <div className="grid lg:grid-cols-2 gap-8 md:gap-16 mb-8 md:mb-16">
            <div className="space-y-4 md:space-y-6">
              {page.history.paragraphs.map((p: string, i: number) => (
                <RichText key={i} html={p} className="text-[#57534E] leading-relaxed text-sm md:text-lg" />
              ))}
            </div>
            <div>
              <div className="relative pl-4 md:pl-6 border-l border-[#D9CFBB]">
                {page.history.milestones.map((m: { id: string; date: string; text: string }) => (
                  <div key={m.id} className="relative mb-6 md:mb-8 last:mb-0">
                    <div className="absolute -left-[21.5px] md:-left-[30.5px] top-1 w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-primary border-2 border-[#FAF7F2]" />
                    <span className="text-primary text-[10px] md:text-xs font-bold uppercase tracking-wider block mb-1">{formatMonthYear(m.date)}</span>
                    <RichText html={m.text} className="text-[#1C1917] leading-relaxed text-sm md:text-base" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-16 md:py-24 bg-white border-b border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-center">
            <div>
              <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.philosophy.label}</span>
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-6 md:mb-8 tracking-tight text-[#1C1917]">{page.philosophy.title}</h2>
              <RichText html={page.philosophy.text} className="text-[#57534E] text-base md:text-lg leading-relaxed" />
            </div>
            <div className="flex justify-center">
              <div className="w-48 h-48 md:w-64 md:h-64 rounded-full border-2 border-primary/30 bg-[#FAF7F2] flex items-center justify-center relative">
                <div className="w-36 h-36 md:w-48 md:h-48 rounded-full border border-primary/20 bg-white flex items-center justify-center">
                  <span className="text-[80px] md:text-[100px] font-black text-primary/70 leading-none">∞</span>
                </div>
                <div className="absolute top-3 md:top-4 left-1/2 -translate-x-1/2 text-[10px] md:text-xs text-[#6B655E] uppercase tracking-widest">Discipline</div>
                <div className="absolute bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 text-[10px] md:text-xs text-[#6B655E] uppercase tracking-widest">Prosperity</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section id="vision" className="py-16 md:py-24 bg-[#FAF7F2]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.vision.label}</span>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-8 md:mb-12 tracking-tight max-w-2xl text-[#1C1917]">{page.vision.title}</h2>
          <div className="max-w-3xl bg-white border border-[#E5DEC9] rounded-3xl p-6 md:p-10 shadow-sm">
            <RichText html={page.vision.text} className="text-[#1C1917] text-base md:text-xl leading-relaxed" />
          </div>
          <div className="flex gap-3 md:gap-4 mt-8 md:mt-12 flex-wrap">
            {page.vision.button && (
              <Link href={page.vision.buttonLink || '/assets'} className="bg-primary hover:bg-primary-dark text-white px-6 md:px-8 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-sm">
                {page.vision.button}
              </Link>
            )}
            {page.vision.button2 && (
              <Link href={page.vision.button2Link || '/board'} className="bg-white hover:bg-[#F5F0E6] border border-[#E5DEC9] text-[#1C1917] px-6 md:px-8 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all">
                {page.vision.button2}
              </Link>
            )}
          </div>
        </div>
      </section>

    </main>
  );
}
