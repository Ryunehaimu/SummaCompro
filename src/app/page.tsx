import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import BoardCarousel from '@/components/BoardCarousel';
import Link from 'next/link';
import React from 'react';

export default async function Home() {
  const cms = await getCmsData();

  if (!cms) {
    return <div className="p-8 text-center text-[#1C1A17]">Failed to load CMS data.</div>;
  }

  const iconMap: Record<string, React.ReactElement> = {
    building: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M3 21h18M9 3h6v18H9V3zM3 9h6v12H3V9zM15 9h6v12h-6V9z" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    lightning: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    chart: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M18 20V10M12 20V4M6 20v-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    triangle: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M12 2l10 18H2L12 2z" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    globe: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    shield: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
    users: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round"/></svg>
    ),
  };

  const email = cms.footer?.form?.recipientEmail || 'info@summafund.co.id';
  const telephone = cms.footer?.telephone?.trim();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://summainvestment.co/#organization',
        name: 'PT Summa Investment Fund',
        url: 'https://summainvestment.co',
        logo: 'https://summainvestment.co/logo-summa.png',
        description:
          'Indonesian asset management and strategic real-estate investment firm dedicated to disciplined capital stewardship and long-term value creation.',
        email,
        ...(telephone ? { telephone } : {}),
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Jakarta',
          addressCountry: 'ID',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'investor relations',
            email,
            ...(telephone ? { telephone } : {}),
            url: 'https://summainvestment.co/contact',
            areaServed: 'ID',
            availableLanguage: ['en', 'id'],
          },
        ],
        sameAs: [
          'https://www.linkedin.com/company/pt-summa-investment-fund',
          'https://github.com/Ryunehaimu/SummaCompro',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://summainvestment.co/#website',
        url: 'https://summainvestment.co',
        name: 'PT Summa Investment Fund',
        publisher: { '@id': 'https://summainvestment.co/#organization' },
      },
      {
        '@type': 'WebPage',
        '@id': 'https://summainvestment.co/#webpage',
        url: 'https://summainvestment.co',
        name: 'PT Summa Investment Fund - Strategic Capital & Asset Management',
        isPartOf: { '@id': 'https://summainvestment.co/#website' },
        about: { '@id': 'https://summainvestment.co/#organization' },
      },
      {
        '@type': 'ItemList',
        '@id': 'https://summainvestment.co/#projects',
        name: 'Landmark Projects',
        itemListElement: (cms.strategy?.milestones || []).map((p: any, idx: number) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: p.title,
          url: `https://summainvestment.co/projects/${p.slug || p.id}`,
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-[#1C1A17]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ─── Hero ─── */}
      {cms.hero?.visible !== false && (
        <section className="relative min-h-0 md:min-h-[88vh] flex items-center md:items-end pb-16 pt-32 md:pt-0 md:pb-28 justify-center overflow-hidden bg-[#18181B]">
          <div className="absolute inset-0 z-0 pointer-events-none">
            {cms.hero.video ? (
              <>
                <video autoPlay loop muted playsInline className="w-full h-full object-cover object-top md:object-center scale-[2.4] sm:scale-[1.7] md:scale-105 origin-top md:origin-center" src={cms.hero.video} />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
              </>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#27272A] via-[#18181B] to-[#09090B]" />
            )}
          </div>
          <div className="relative z-10 max-w-[90%] xl:max-w-[88%] mx-auto px-5 md:px-6 w-full">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 border border-[#E8E2D7]/40 bg-black/35 backdrop-blur-md px-3.5 py-1.5 md:px-4 md:py-2 rounded-full mb-5 md:mb-8">
                <div className="w-2 h-2 rounded-full bg-[#D6CBB5]" />
                <span className="text-[#E8E2D7] text-[10px] md:text-xs font-bold tracking-widest uppercase">PT SUMMA INVESTMENT FUND</span>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-8xl font-black mb-4 md:mb-6 tracking-tighter leading-[0.95] md:leading-[0.9]">
                <span className="block text-white">{cms.hero.title1}</span>
                <span className="block text-[#D6CBB5]">{cms.hero.title2}</span>
              </h1>
              <RichText html={cms.hero.subtitle} className="text-sm sm:text-base md:text-lg text-zinc-200 mb-7 md:mb-10 max-w-xl leading-relaxed" />
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                {cms.hero.button1 && (
                  <Link href={cms.hero.button1Link || '/about'} className="bg-[#968C78] hover:bg-[#786F5E] text-white px-7 py-3 rounded-full font-bold tracking-wider text-sm transition-all shadow-lg text-center">
                    {cms.hero.button1}
                  </Link>
                )}
                {cms.hero.button2 && (
                  <Link href={cms.hero.button2Link || '/foreword'} className="bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/30 px-7 py-3 rounded-full font-bold tracking-wider text-sm transition-all text-center">
                    {cms.hero.button2}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Mission Quote ─── */}
      {cms.mission?.visible !== false && cms.mission?.text && (
        <section className="py-24 md:py-32 bg-white text-[#1C1A17] border-t border-[#E8E2D7]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 border border-[#968C78]/30 bg-[#FAF8F5] px-4 py-2 rounded-full mb-10">
              <span className="text-[#968C78] text-[10px] font-bold tracking-[0.2em] uppercase">OUR VISION</span>
            </div>
            <RichText
              html={cms.mission.text}
              className="text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.2] mb-12 max-w-5xl mx-auto tracking-tight text-[#1C1A17]"
            />
            <div className="flex justify-center flex-wrap gap-4">
              {cms.mission.button1 && (
                <Link href={cms.mission.button1Link || '/about'} className="bg-[#968C78] hover:bg-[#786F5E] text-white px-8 py-3.5 rounded-full font-bold tracking-wider text-xs transition-all shadow-sm">
                  {cms.mission.button1}
                </Link>
              )}
              {cms.mission.button2 && (
                <Link href={cms.mission.button2Link || '/foreword'} className="bg-[#FAF8F5] border border-[#E8E2D7] hover:bg-[#F3EDE2] text-[#1C1A17] px-8 py-3.5 rounded-full font-bold tracking-wider text-xs transition-all">
                  {cms.mission.button2}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ─── About ─── */}
      {cms.about?.visible !== false && (
        <section id="about" className="py-24 bg-[#FAF8F5] text-[#1C1A17] border-t border-[#E8E2D7]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
              <div>
                <span className="inline-flex items-center gap-2 text-[#6E685F] font-semibold text-xs tracking-wider uppercase mb-4">
                  <span className="text-[#968C78] text-[10px]">✦</span>
                  VISION &amp; MISSION
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium mb-6 tracking-tight leading-[1.12]">
                  <span className="text-[#8C857C] block">{cms.about.title1}</span>
                  <span className="text-[#1C1A17] font-semibold block">{cms.about.title2}</span>
                </h2>
                <RichText html={cms.about.description} className="text-[#6E685F] leading-relaxed mb-8" />
                {cms.about.button && (
                  <Link href={cms.about.buttonLink || '/about'} className="inline-flex items-center gap-2 bg-[#1C1A17] hover:bg-[#3F3F46] text-white px-7 py-3.5 rounded-full font-bold tracking-wider text-xs transition-all mb-12 shadow-sm">
                    {cms.about.button}
                  </Link>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {(cms.about.cards || []).map((card: any) => (
                    <div key={card.id} className="bg-white border border-[#E8E2D7] rounded-xl p-5 sm:p-6 shadow-sm">
                      <div className="w-10 h-10 bg-[#968C78]/10 rounded-lg flex items-center justify-center mb-4 text-[#968C78]">
                        {iconMap[card.icon] ?? null}
                      </div>
                      <h4 className="font-bold text-sm mb-2 text-[#1C1A17]">{card.title}</h4>
                      <RichText html={card.description} className="text-[#6E685F] text-xs sm:text-[11px] leading-relaxed" />
                    </div>
                  ))}
                </div>
              </div>

              {/* right: institutional card (soft beige & white) */}
              <div className="flex items-center justify-center lg:justify-end">
                <div className="w-full max-w-lg bg-white border border-[#E8E2D7] rounded-3xl overflow-hidden shadow-lg text-[#18181B] relative">
                  <div className="absolute top-0 right-10 w-2 h-6 bg-[#968C78]"></div>
                  <div className="p-6 md:p-10 pt-8 md:pt-12">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-10 sm:mb-12 md:mb-16 text-[9px] md:text-[10px] font-bold tracking-widest text-[#71717A]">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#968C78] shrink-0"></div>
                        <span className="text-[8px] md:text-[10px]">FUND SERIES // JAKARTA</span>
                      </div>
                      <div className="border border-[#E8E2D7] bg-[#FAF8F5] px-2 py-1 rounded-sm text-[7px] md:text-[8px] text-[#52525B] whitespace-nowrap">
                        INSTITUTIONAL GRADE
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-3 sm:gap-4 md:gap-6 mb-10 sm:mb-14 md:mb-24">
                      <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D7] p-2 flex items-center justify-center relative shrink-0">
                         <img src="/logo-summa.png" alt="PT Summa Investment Fund" className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight mb-1 text-[#18181B]">PT SUMMA INVESTMENT FUND</h3>
                        <p className="text-[#71717A] text-[8px] md:text-[9px] tracking-[0.15em] sm:tracking-[0.2em] md:tracking-[0.25em]">STRATEGIC CAPITAL &amp; ASSET MANAGEMENT</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 md:gap-4 border-t border-[#E8E2D7] pt-6 md:pt-8 pb-2 md:pb-4">
                      <div className="min-w-0">
                        <p className="text-[#71717A] text-[7px] md:text-[8px] tracking-[0.12em] md:tracking-[0.2em] mb-1 md:mb-2 uppercase">Region</p>
                        <p className="font-bold text-[9px] md:text-[10px] leading-tight uppercase text-[#18181B]">INDONESIA</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[#71717A] text-[7px] md:text-[8px] tracking-[0.12em] md:tracking-[0.2em] mb-1 md:mb-2 uppercase">Sector</p>
                        <p className="font-bold text-[9px] md:text-[10px] leading-tight uppercase text-[#18181B]">INVESTMENT FUND</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[#71717A] text-[7px] md:text-[8px] tracking-[0.12em] md:tracking-[0.2em] mb-1 md:mb-2 uppercase">Mandate</p>
                        <p className="font-bold text-[9px] md:text-[10px] leading-tight uppercase text-[#968C78]">MULTI-ASSET</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Portfolio ─── */}
      {cms.exploration?.visible !== false && (
        <section id="exploration" className="py-16 md:py-24 bg-white text-[#1C1A17] border-t border-[#E8E2D7]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-start">
              <div className="order-2 lg:order-1 relative rounded-3xl overflow-hidden shadow-lg border border-[#E8E2D7] self-stretch min-h-[400px] md:min-h-[600px] bg-[#FAF8F5]">
                <div className="absolute inset-0">
                  {cms.exploration.image ? (
                    <img src={cms.exploration.image} alt="Asset portfolio" className="absolute inset-0 w-full h-full object-cover object-center scale-105" />
                  ) : (
                   <div className="absolute inset-0 bg-gradient-to-br from-[#EFE9DE] via-[#FAF8F5] to-[#E5DEC9] flex items-center justify-center p-12">
                     <img src="/logo-summa.png" alt="PT Summa Investment Fund" className="w-40 h-40 object-contain opacity-20" />
                   </div>
                  )}
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 bg-gradient-to-t from-[#1C1A17]/80 via-[#1C1A17]/40 to-transparent">
                  {cms.exploration.overlayBadge && (
                    <span className="bg-[#968C78] text-white text-[8px] md:text-[9px] font-bold tracking-widest px-2 md:px-3 py-1 md:py-1.5 rounded-sm inline-block mb-2 md:mb-4 uppercase">{cms.exploration.overlayBadge}</span>
                  )}
                  <h3 className="text-white font-bold text-lg md:text-2xl mb-1 md:mb-2 tracking-tight">{cms.exploration.overlayTitle || 'Strategic Asset Allocation'}</h3>
                  <RichText html={cms.exploration.overlayText || 'Disciplined underwriting, active portfolio monitoring, and value-creation partnerships.'} className="text-[#F3EFE7] text-xs md:text-sm max-w-sm leading-relaxed" />
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <span className="inline-flex items-center gap-2 text-[#6E685F] font-semibold text-xs tracking-wider uppercase mb-4">
                  <span className="text-[#968C78] text-[10px]">✦</span>
                  OUR ASSETS
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4 md:mb-6 tracking-tight text-[#1C1A17] leading-[1.12]">
                  {cms.exploration.title}
                </h2>
                <RichText html={cms.exploration.description} className="text-[#6E685F] text-sm md:text-base leading-relaxed mb-6 md:mb-8" />
                {cms.exploration.button && (
                  <Link href={cms.exploration.buttonLink || '/assets'} className="inline-flex items-center gap-2 bg-[#968C78] hover:bg-[#786F5E] text-white px-6 md:px-8 py-3 md:py-3.5 rounded-full font-bold tracking-wider text-xs transition-all mb-6 md:mb-10 shadow-sm">
                    {cms.exploration.button}
                  </Link>
                )}

                <div className="space-y-4 md:space-y-6">
                  {(cms.exploration.blocks || []).map((block: any) => (
                    <div key={block.id} className="bg-[#FAF8F5] border border-[#E8E2D7] rounded-xl p-4 md:p-6 hover:shadow-md transition-shadow hover:border-[#968C78]/50">
                      <div className="flex items-start gap-3 md:gap-5">
                        <span className="text-[#968C78] font-black text-2xl md:text-3xl shrink-0 leading-none">{block.number}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row justify-between items-start mb-2 md:mb-3 gap-2">
                            <h4 className="font-bold text-[#1C1A17] text-base md:text-lg">{block.name}</h4>
                            <span className="bg-[#EDE6D8] text-[#786F5E] text-[8px] font-bold tracking-widest px-2 md:px-2.5 py-1 rounded-sm uppercase max-w-full break-words leading-snug sm:whitespace-nowrap">{block.status}</span>
                          </div>
                          <RichText html={block.description} className="text-[#6E685F] text-xs md:text-[13px] leading-relaxed mb-3 md:mb-4" />
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[9px] md:text-[10px] font-bold text-[#6B655E] tracking-wider uppercase">
                            <div className="flex flex-wrap items-center gap-1 md:gap-2">
                              <span>{block.details?.split('|')[0]?.trim()}</span>
                              {block.details?.split('|').length > 1 && (
                                <>
                                  <span className="w-1 h-1 rounded-full bg-[#DFD8CB]"></span>
                                  <span>{block.details.split('|')[1].trim()}</span>
                                </>
                              )}
                            </div>
                            {block.mapsLink && (
                              <a
                                href={block.mapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#968C78] hover:text-[#18181B] underline underline-offset-2 transition-colors whitespace-nowrap"
                              >
                                VIEW LOCATION ↗
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Our Projects (Glassmorphism Showcase) ─── */}
      {cms.strategy?.visible !== false && (
        <section id="strategy" className="relative border-t border-[#E8E2D7] overflow-hidden">
          {/* Top Off-White Header Band */}
          <div className="bg-[#FAF8F5] py-12 md:py-16">
            <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4">
                  {(cms.strategy.label ?? 'OUR PROJECTS') && (
                    <span className="inline-flex items-center gap-2 text-[#6E685F] font-semibold text-xs tracking-wider uppercase">
                      <span className="text-[#968C78] text-[10px]">✦</span>
                      {cms.strategy.label ?? 'OUR PROJECTS'}
                    </span>
                  )}
                </div>
                <div className="lg:col-span-8">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.12] mb-4">
                    {(cms.strategy.titlePrefix ?? 'Strategic Real-Asset &') && (
                      <span className="text-[#8C857C] block">{cms.strategy.titlePrefix ?? 'Strategic Real-Asset &'}</span>
                    )}
                    <span className="text-[#1C1A17] font-semibold block">{cms.strategy.title}</span>
                  </h2>
                  <RichText
                    html={cms.strategy.description}
                    className="text-[#6E685F] text-sm md:text-base leading-relaxed max-w-2xl"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Atmospheric Backdrop with 3 Frosted Glass Cards */}
          <div
            className="relative py-16 md:py-24 bg-cover bg-center"
            style={{ backgroundImage: `url(${JSON.stringify(cms.strategy.backdropImage || '/projects-backdrop.jpg')})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/60" />

            <div className="relative z-10 max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
              <div className="grid md:grid-cols-3 gap-5 md:gap-6">
                {(cms.strategy.milestones || []).map((m: any) => (
                  <div
                    key={m.id}
                    className="backdrop-blur-md bg-white/10 hover:bg-white/15 border border-white/25 hover:border-white/45 rounded-2xl p-6 md:p-8 min-h-[320px] md:min-h-[380px] flex flex-col justify-between text-white transition-all shadow-lg"
                  >
                    <div>
                      <p className="text-white/70 font-medium text-xs md:text-sm tracking-widest mb-2">
                        {m.year}
                      </p>
                      <Link href={`/projects/${m.slug || m.id}`} className="group block">
                        <h3 className="text-white group-hover:text-[#F3EFE7] font-semibold text-xl md:text-2xl tracking-tight mb-2 transition-colors">
                          {m.title}
                        </h3>
                      </Link>
                      <p className="text-white/65 text-[10px] font-bold tracking-widest uppercase">
                        {m.subtitle}
                      </p>
                    </div>

                    <div className="mt-8">
                      <RichText
                        html={m.description}
                        className="text-white/85 text-xs md:text-[13px] leading-relaxed mb-5"
                      />
                      <div className="pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/projects/${m.slug || m.id}`}
                          className="text-white hover:text-[#F3EFE7] text-[10px] font-bold tracking-widest uppercase underline underline-offset-4 transition-colors whitespace-nowrap"
                        >
                          VIEW DETAILS →
                        </Link>
                        {m.link && (
                          <a
                            href={m.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white/75 hover:text-white text-[10px] font-bold tracking-widest uppercase transition-colors whitespace-nowrap"
                          >
                            {m.linkLabel || 'VIEW DECK ↗'}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Centered White Pill CTA */}
              <div className="mt-10 md:mt-14 flex flex-wrap items-center justify-center gap-3">
                {(cms.strategy.exploreButton ?? 'EXPLORE ALL PROJECTS →') && (
                  <Link
                    href={cms.strategy.exploreButtonLink || '/projects'}
                    className="inline-flex items-center gap-2 bg-white hover:bg-[#FAF8F5] text-[#1C1A17] px-7 py-3 rounded-full font-bold tracking-wider text-xs transition-all shadow-md"
                  >
                    {cms.strategy.exploreButton ?? 'EXPLORE ALL PROJECTS →'}
                  </Link>
                )}
                {cms.strategy.button && (
                  <Link
                    href={cms.strategy.buttonLink || '/#contact'}
                    className="inline-flex items-center gap-2 backdrop-blur-md bg-white/15 hover:bg-white/25 text-white border border-white/35 px-7 py-3 rounded-full font-bold tracking-wider text-xs transition-all"
                  >
                    {cms.strategy.button}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Board ─── */}
      {cms.board?.visible !== false && (
        <section id="board" className="py-16 md:py-24 bg-[#FAF8F5] text-[#1C1A17] border-t border-[#E8E2D7]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-start mb-10 md:mb-14">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 text-[#6E685F] font-semibold text-xs tracking-wider uppercase mb-3">
                  <span className="text-[#968C78] text-[10px]">✦</span>
                  BOARD OF DIRECTORS &amp; COMMISSIONERS
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#1C1A17] leading-[1.12]">
                  {cms.board.title}
                </h2>
              </div>
              <div className="lg:col-span-6 lg:pt-8">
                <RichText html={cms.board.description} className="text-[#6E685F] text-sm md:text-base leading-relaxed max-w-xl" />
              </div>
            </div>

            <BoardCarousel members={cms.board.members || []} />
          </div>
        </section>
      )}

      {/* ─── Foreword ─── */}
      {cms.foreword?.visible !== false && (
        <section id="foreword" className="py-14 md:py-24 bg-[#FAF8F5] border-t border-[#E8E2D7] text-[#1C1A17]">
          <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-5 md:px-6">
            <div className="bg-white rounded-[2rem] p-6 sm:p-8 lg:p-16 shadow-sm border border-[#E8E2D7] flex flex-col lg:flex-row lg:items-center gap-8 md:gap-12 lg:gap-16">
              
              <div className="shrink-0 flex justify-center lg:justify-start">
                <div className="w-[240px] sm:w-[280px] aspect-[4/5] rounded-2xl bg-[#F3EFE7] border border-[#E8E2D7] relative overflow-hidden flex items-end">
                   {cms.foreword.profileImage ? (
                     <img src={cms.foreword.profileImage} alt={cms.foreword.profileName} className="absolute inset-0 w-full h-full object-cover" />
                   ) : (
                     <div className="absolute inset-0 flex items-center justify-center pb-14 opacity-20">
                       <svg viewBox="0 0 120 120" fill="#968C78" className="w-32 h-32">
                         <circle cx="60" cy="42" r="22"/>
                         <ellipse cx="60" cy="96" rx="38" ry="26"/>
                       </svg>
                     </div>
                   )}
                   <div className="relative z-10 w-full bg-white/95 backdrop-blur-sm border-t border-[#E8E2D7] p-5">
                      <p className="text-[#1C1A17] font-bold text-sm mb-1">{cms.foreword.profileName}</p>
                      <p className="text-[#968C78] font-bold text-[9px] uppercase tracking-wider">{cms.foreword.profileTitle}</p>
                   </div>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between py-4">
                <div>
                  <div className="text-[#968C78] mb-5 md:mb-8">
                     <svg width="40" height="30" viewBox="0 0 40 30" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11.6667 30C5.22335 30 0 24.7766 0 18.3333C0 12.3937 4.43799 7.4912 10.1873 6.78659L11.6667 0L17.5 1.66667L15.3409 11.5178C16.7323 13.0645 17.5 15.1124 17.5 18.3333C17.5 24.7766 12.2766 30 5.83333 30H11.6667ZM34.1667 30C27.7234 30 22.5 24.7766 22.5 18.3333C22.5 12.3937 26.938 7.4912 32.6873 6.78659L34.1667 0L40 1.66667L37.8409 11.5178C39.2323 13.0645 40 15.1124 40 18.3333C40 24.7766 34.7766 30 28.3333 30H34.1667Z"/>
                     </svg>
                  </div>
                  <RichText html={cms.foreword.text} className="text-xl sm:text-2xl md:text-4xl font-bold mb-6 md:mb-8 tracking-tight max-w-2xl leading-snug md:leading-tight text-[#1C1A17]" />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-[#E8E2D7] mt-8 pt-6 md:mt-12 md:pt-8 gap-5 md:gap-6">
                   <div>
                      <p className="text-[#968C78] text-[10px] font-bold tracking-widest uppercase mb-1.5">{cms.foreword.footerTitle}</p>
                      <p className="font-bold text-[#1C1A17] text-sm">{cms.foreword.footerSubtitle}</p>
                   </div>
                   {cms.foreword.button && (
                     <Link href={cms.foreword.buttonLink || '/foreword'} className="inline-flex items-center justify-center gap-2 bg-[#968C78] hover:bg-[#786F5E] text-white px-8 py-3.5 rounded-full font-bold tracking-wider text-xs transition-all shrink-0 w-full sm:w-auto shadow-sm">
                       {cms.foreword.button}
                     </Link>
                   )}
                </div>
              </div>
              
            </div>
          </div>
        </section>
      )}

      {/* ─── Pre-Contact Atmospheric CTA Banner ─── */}
      <section
        className="relative min-h-[420px] md:min-h-[520px] flex flex-col justify-between bg-cover bg-center text-white overflow-hidden"
        style={{ backgroundImage: "url('/cta-backdrop.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/65" />

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 md:px-8 pt-16 pb-10">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.1] max-w-3xl mb-5">
            <span className="text-white block">Partner With Us for</span>
            <span className="text-white/75 block">Enduring Capital Growth</span>
          </h2>
          <p className="text-white/80 text-xs sm:text-sm md:text-base max-w-lg leading-relaxed mb-8">
            Our investment team is ready to discuss strategic co-investment, asset partnerships, and long-term value creation.
          </p>
          <Link
            href="/#contact"
            className="inline-flex items-center justify-center bg-white hover:bg-[#FAF8F5] text-[#1C1A17] px-8 py-3.5 rounded-full font-semibold text-xs md:text-sm tracking-wide transition-all shadow-lg"
          >
            Connect With Our Team
          </Link>
        </div>

        <div className="relative z-10 max-w-[90%] xl:max-w-[88%] w-full mx-auto px-4 md:px-6 pb-6 md:pb-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/75">
          <span>Interested in our real-asset holdings?</span>
          <span>
            Take a look through our{' '}
            <Link
              href="/assets"
              className="text-white font-semibold underline underline-offset-4 hover:text-[#F3EFE7] transition-colors"
            >
              Assets &amp; Projects
            </Link>
          </span>
        </div>
      </section>

    </main>
  );
}
