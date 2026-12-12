import { getCmsData } from '@/lib/cms';
import RichText from '@/components/RichText';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Investor Portal - PT Summa Investment Fund',
  description: 'Official stakeholder announcements, notices, and disclosures for PT Summa Investment Fund.',
};

// CMS content lives in the database — render at request time.
export const dynamic = 'force-dynamic';

export default async function InvestorPage() {
  const cms = await getCmsData();
  const page = cms.investorPage;

  if (!page || page.visible === false) {
    return <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] pt-28 px-6">Page not available.</div>;
  }

  return (
    <main className="bg-white min-h-screen text-[#1C1917] pt-28">

      {/* Hero */}
      <section className="pt-12 md:pt-16 pb-16 md:pb-24 bg-[#FAF7F2]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <span className="text-primary font-bold text-xs md:text-sm tracking-widest uppercase mb-4 block">{page.hero.label}</span>
          <h1 className="text-2xl md:text-4xl lg:text-6xl xl:text-7xl font-black tracking-tighter leading-[0.95] mb-6 md:mb-8 max-w-3xl text-[#1C1917]">
            {page.hero.title1}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9A7B4F] to-[#C2A378]">{page.hero.title2}</span>
          </h1>
          <RichText html={page.hero.subtitle} className="text-base md:text-lg lg:text-xl text-[#57534E] max-w-2xl leading-relaxed" />
        </div>
      </section>

      {/* Announcements List */}
      <section className="py-12 md:py-16 bg-white border-y border-[#E5DEC9]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          {(() => {
            const anns: any[] = page.announcements || [];
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const upcoming = anns
              .filter((a) => a.date && !isNaN(Date.parse(a.date)) && new Date(a.date) >= today)
              .sort((a, b) => +new Date(a.date) - +new Date(b.date));
            const featured = upcoming[0] || null;
            const rest = featured ? anns.filter((a) => a.id !== featured.id) : anns;

            return (
              <>
                {/* Featured nearest event — invitation letter style */}
                {featured && (
                  <div className="relative mb-10 md:mb-16 mt-4">
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 bg-primary text-white text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] px-5 py-1.5 rounded-full shadow-lg shadow-primary/40 whitespace-nowrap">
                      Upcoming Event
                    </div>
                    <div className="bg-[#FAF7F0] text-gray-900 rounded-3xl border border-[#E8E0D0] shadow-2xl shadow-black/40 p-3 md:p-5">
                      <div className="border border-[#D9CFBB] rounded-2xl px-6 py-10 md:px-14 md:py-14 text-center">
                        <p className="text-[#8B7355] text-[10px] md:text-xs font-bold uppercase tracking-[0.35em] mb-4 md:mb-6">
                          {featured.type}
                        </p>
                        <h3 className="text-xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-tight max-w-2xl mx-auto mb-6 md:mb-8">
                          {featured.title}
                        </h3>

                        <div className="flex items-center justify-center gap-3 md:gap-4 mb-6 md:mb-8">
                          <span className="h-px w-12 md:w-20 bg-[#D9CFBB]" />
                          <svg className="w-4 h-4 md:w-5 md:h-5 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" /></svg>
                          <span className="h-px w-12 md:w-20 bg-[#D9CFBB]" />
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mb-6 md:mb-8 text-sm md:text-base font-medium text-gray-700">
                          <span className="flex items-center gap-2">
                            <svg className="w-4 h-4 md:w-5 md:h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            {featured.date}
                          </span>
                          {featured.time && (
                            <span className="flex items-center gap-2">
                              <svg className="w-4 h-4 md:w-5 md:h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              {featured.time}
                            </span>
                          )}
                          {featured.location && (
                            <span className="flex items-center gap-2">
                              <svg className="w-4 h-4 md:w-5 md:h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              {featured.location}
                            </span>
                          )}
                        </div>

                        {featured.meetingType && (
                          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 md:mb-8 ${featured.meetingType === 'online' ? 'bg-blue-100 text-blue-700 border border-blue-200' : featured.meetingType === 'hybrid' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                            {featured.meetingType === 'online' ? 'Online Meeting' : featured.meetingType === 'hybrid' ? 'Hybrid Meeting' : 'Offline Meeting'}
                          </div>
                        )}

                        <RichText html={featured.description} className="text-gray-600 leading-relaxed max-w-xl mx-auto mb-8 md:mb-10 text-sm md:text-base" />

                        <div className="flex flex-wrap items-center justify-center gap-3">
                          {featured.documentUrl && (
                            <a
                              href={featured.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 md:px-8 py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-primary/25"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                              {featured.documentLabel || 'Download Document'}
                            </a>
                          )}
                          {(featured.meetingType === 'online' || featured.meetingType === 'hybrid') && featured.zoomLink && (
                            <a href={featured.zoomLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 md:px-8 py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-blue-500/25">
                              Join Zoom
                            </a>
                          )}
                          {(featured.meetingType === 'offline' || featured.meetingType === 'hybrid') && featured.mapsLink && (
                            <a href={featured.mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 md:px-8 py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-green-500/25">
                              View Location
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4 md:space-y-6">
                  {rest.map((announcement: { id: string; type: string; title: string; date: string; time?: string; location?: string; description: string; documentUrl?: string; documentLabel?: string; meetingType?: string; zoomLink?: string; mapsLink?: string }) => (
                <div key={announcement.id} className="bg-[#FAF7F2] border border-[#E5DEC9] rounded-2xl p-4 md:p-6 lg:p-8 hover:border-primary/40 transition-all">
                  <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
                    <div className="shrink-0 flex flex-col items-start gap-2">
                      <div className="bg-primary/10 border border-primary/20 rounded-xl px-3 md:px-4 py-1.5 md:py-2">
                        <span className="text-primary font-bold text-[10px] md:text-xs uppercase tracking-wider">{announcement.type}</span>
                      </div>
                      {announcement.meetingType && (
                        <div className={`inline-flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1 rounded-full text-[9px] md:text-xs font-medium ${announcement.meetingType === 'online' ? 'bg-blue-50 text-blue-700 border border-blue-200' : announcement.meetingType === 'hybrid' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                          {announcement.meetingType === 'online' ? (
                            <>
                              <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                              ONLINE
                            </>
                          ) : announcement.meetingType === 'hybrid' ? (
                            <>
                              <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              HYBRID
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              OFFLINE
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg md:text-xl lg:text-2xl font-bold mb-2 md:mb-3 text-[#1C1917]">{announcement.title}</h3>
                      <div className="flex flex-wrap gap-2 md:gap-4 mb-3 md:mb-4 text-xs md:text-sm text-[#57534E]">
                        <span className="flex items-center gap-1 md:gap-2">
                          <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          {announcement.date}
                        </span>
                        {announcement.time && (
                          <span className="flex items-center gap-1 md:gap-2">
                            <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {announcement.time}
                          </span>
                        )}
                        {announcement.location && (
                          <span className="flex items-center gap-1 md:gap-2">
                            <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            {announcement.location}
                          </span>
                        )}
                      </div>
                      <RichText html={announcement.description} className="text-[#57534E] leading-relaxed mb-4 md:mb-6 text-sm md:text-base" />
                      
                      <div className="flex flex-wrap gap-2 md:gap-3">
                        {announcement.documentUrl && (
                          <a
                            href={announcement.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 md:px-6 py-2 md:py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-primary/25"
                          >
                            <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            {announcement.documentLabel || 'Download Document'}
                          </a>
                        )}
                        {(announcement.meetingType === 'online' || announcement.meetingType === 'hybrid') && announcement.zoomLink && (
                          <a
                            href={announcement.zoomLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-blue-500/25"
                          >
                            <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            Join Zoom
                          </a>
                        )}
                        {(announcement.meetingType === 'offline' || announcement.meetingType === 'hybrid') && announcement.mapsLink && (
                          <a
                            href={announcement.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-lg shadow-green-500/25"
                          >
                            <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            View Location
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                  ))}
                </div>
              </>
            );
          })()}
          {(!page.announcements || page.announcements.length === 0) && (
            <div className="text-center py-12 md:py-16">
              <RichText html={page.emptyText || 'No announcements have been published yet. Please check back soon.'} className="text-[#57534E] text-sm md:text-lg" />
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-[#FAF7F2]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-6 text-[#1C1917]">{page.cta.title}</h2>
          <RichText html={page.cta.description} className="text-[#57534E] text-sm md:text-lg mb-6 md:mb-10 max-w-2xl mx-auto" />
          {page.cta.button && (
            <Link href={page.cta.buttonLink || '/#contact'} className="bg-primary hover:bg-primary-dark text-white px-8 md:px-10 py-3 md:py-4 rounded-full font-bold tracking-wider text-xs md:text-sm transition-all shadow-sm">
              {page.cta.button}
            </Link>
          )}
        </div>
      </section>

    </main>
  );
}