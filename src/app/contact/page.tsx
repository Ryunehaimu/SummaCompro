import { getCmsData } from '@/lib/cms';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact - PT Summa Investment Fund',
  description: 'Contact PT Summa Investment Fund for institutional asset management, co-investment, and strategic partnership inquiries.',
  alternates: { canonical: '/contact' },
};

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const cms = await getCmsData();
  const footer = cms?.footer || {};
  const email = footer?.form?.recipientEmail || 'info@summafund.co.id';

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1A17]">
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 bg-white border-b border-[#E8E2D7]">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EFE7] border border-[#E8E2D7] text-[#786F5E] text-[10px] font-bold tracking-[0.2em] uppercase mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#968C78]" />
              CONTACT US
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1C1A17] mb-4">
              Corporate &amp; Institutional Inquiries
            </h1>
            <p className="text-[#6E685F] text-base md:text-lg leading-relaxed">
              Connect with PT Summa Investment Fund regarding strategic asset management, real-estate co-investment, and institutional partnerships.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E8E2D7] rounded-2xl p-8 shadow-sm">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-2">HEAD OFFICE</p>
            <h2 className="text-xl font-bold mb-3">{footer.companyName || 'PT SUMMA INVESTMENT FUND'}</h2>
            <p className="text-[#52525B] text-sm leading-relaxed mb-6">
              {footer.headOffice || 'Jakarta, Indonesia'}
            </p>
            <div className="space-y-3 text-sm border-t border-[#E8E2D7] pt-5">
              <p>
                <span className="font-semibold text-[#1C1A17]">Email: </span>
                <a href={`mailto:${email}`} className="text-[#786F5E] underline underline-offset-4 hover:text-[#1C1A17]">
                  {email}
                </a>
              </p>
              {footer.telephone && (
                <p>
                  <span className="font-semibold text-[#1C1A17]">Phone: </span>
                  <a href={`tel:${footer.telephone.replace(/[^+\d]/g, '')}`} className="text-[#786F5E] underline underline-offset-4 hover:text-[#1C1A17]">
                    {footer.telephone}
                  </a>
                </p>
              )}
              <p>
                <span className="font-semibold text-[#1C1A17]">Website: </span>
                <a href="https://summainvestment.co" className="text-[#786F5E] underline underline-offset-4 hover:text-[#1C1A17]">
                  https://summainvestment.co
                </a>
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E8E2D7] rounded-2xl p-8 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-2">DIRECT INQUIRY</p>
              <h2 className="text-xl font-bold mb-3">{footer?.form?.title || 'Institutional Investor Inquiries'}</h2>
              <p className="text-[#52525B] text-sm leading-relaxed mb-6">
                {footer?.form?.description || 'Submit your inquiry directly to our corporate communications and investor relations desk.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${email}?subject=${encodeURIComponent('Corporate Inquiry — PT Summa Investment Fund')}`}
                className="inline-flex items-center justify-center bg-[#968C78] hover:bg-[#786F5E] text-white px-7 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-colors"
              >
                EMAIL OUR TEAM ↗
              </a>
              <Link
                href="/#contact"
                className="inline-flex items-center justify-center bg-[#FAF8F5] border border-[#E8E2D7] hover:border-[#968C78] text-[#1C1A17] px-7 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-colors"
              >
                USE INQUIRY FORM
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
