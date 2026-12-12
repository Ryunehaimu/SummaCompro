import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Board of Directors & Commissioners - PT Summa Investment Fund',
  description: 'Meet the leadership team of PT Summa Investment Fund — Board of Directors and Board of Commissioners.',
};

// CMS content lives in the database — render at request time.
export const dynamic = 'force-dynamic';

interface BoardMember {
  id: string;
  name: string;
  title: string;
  description: string;
  image?: string;
}

function MemberList({ members }: { members: BoardMember[] }) {
  return (
    <div className="space-y-8 md:space-y-16">
      {members.map((person, idx) => (
        <div key={person.id || person.name} className={`grid lg:grid-cols-5 gap-6 md:gap-12 items-start ${idx !== members.length - 1 ? 'pb-8 md:pb-16 border-b border-[#E5DEC9]' : ''}`}>
          <div className="lg:col-span-1">
            <div className="w-20 h-20 md:w-28 md:h-28 rounded-2xl bg-[#F5F0E6] border border-[#E5DEC9] overflow-hidden flex items-center justify-center">
              {person.image ? (
                <img src={person.image} alt={person.name} className="w-full h-full object-cover" />
              ) : (
                <svg viewBox="0 0 100 100" fill="none" className="w-12 h-12 md:w-16 md:h-16 opacity-30">
                  <circle cx="50" cy="35" r="22" fill="#9A7B4F"/>
                  <ellipse cx="50" cy="90" rx="38" ry="28" fill="#9A7B4F"/>
                </svg>
              )}
            </div>
          </div>
          <div className="lg:col-span-4">
            <div className="flex flex-wrap items-start gap-4 mb-3 md:mb-4">
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-[#1C1917]">{person.name}</h3>
                <p className="text-primary font-medium mt-1 text-sm md:text-base">{person.title}</p>
              </div>
            </div>
            <RichText html={person.description} className="text-[#57534E] leading-relaxed text-sm md:text-base space-y-3 md:space-y-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function BoardPage() {
  const cms = await getCmsData();
  const page = cms.boardPage;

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

      {/* Board of Directors */}
      <section className="py-16 md:py-24 border-t border-[#E5DEC9] bg-white">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.directorsSection.label}</span>
          <h2 className="text-2xl md:text-4xl font-bold mb-8 md:mb-16 tracking-tight text-[#1C1917]">{page.directorsSection.title}</h2>
          <MemberList members={page.directors} />
        </div>
      </section>

      {/* Board of Commissioners */}
      <section className="py-16 md:py-24 bg-[#FAF7F2] border-t border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.commissionersSection.label}</span>
          <h2 className="text-2xl md:text-4xl font-bold mb-8 md:mb-16 tracking-tight text-[#1C1917]">{page.commissionersSection.title}</h2>
          <MemberList members={page.commissioners} />
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 border-t border-[#E5DEC9] bg-white">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 text-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6 text-[#1C1917]">{page.cta.title}</h2>
          <RichText html={page.cta.description} className="text-[#57534E] text-sm md:text-lg mb-6 md:mb-10" />
          <div className="flex justify-center gap-3 md:gap-4 flex-wrap">
            {page.cta.button1 && (
              <Link href={page.cta.button1Link || '/#contact'} className="bg-primary hover:bg-primary-dark text-white px-8 md:px-10 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-sm">
                {page.cta.button1}
              </Link>
            )}
            {page.cta.button2 && (
              <Link href={page.cta.button2Link || '/foreword'} className="bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E5DEC9] text-[#1C1917] px-8 md:px-10 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all">
                {page.cta.button2}
              </Link>
            )}
          </div>
        </div>
      </section>

    </main>
  );
}
