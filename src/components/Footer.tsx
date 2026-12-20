'use client';

import Link from 'next/link';
import { useState } from 'react';
import RichText from '@/components/RichText';

export default function Footer({ cms }: { cms: any }) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const footer = cms?.footer;
  if (!footer || footer.visible === false) return null;

  const companyName = footer.companyName || 'PT SUMMA INVESTMENT FUND';
  const ticker = footer.ticker || 'Institutional Investment & Asset Management';
  const links: { id?: string; label: string; href: string }[] = footer.links || [];
  const legalLinks: { id?: string; label: string; href: string }[] = footer.legalLinks ?? [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Contact', href: '/contact' },
  ];
  const form = footer.form || {};

  return (
    <footer id="contact" className="bg-[#F5F0E6] pt-16 md:pt-24 pb-8 border-t border-[#E5DEC9] text-[#57534E] text-sm relative overflow-hidden">
      <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 md:gap-16 mb-16 md:mb-24">
          <div>
            <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
              {cms?.site?.logoImage ? (
                <img src={cms.site.logoImage} alt={companyName} className="h-12 md:h-14 w-auto object-contain" />
              ) : (
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30">
                  <div className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-white font-bold text-[10px] md:text-xs">S</span>
                  </div>
                </div>
              )}
              <div>
                <h4 className="font-bold text-lg md:text-xl tracking-tight text-[#18181B] mb-0.5">{companyName}</h4>
                <p className="text-[#52525B] text-[10px] md:text-xs">{ticker}</p>
              </div>
            </div>
            <RichText html={footer.description} className="max-w-md leading-relaxed mb-6 md:mb-10 text-[#57534E] text-[12px] md:text-[14px]" />

            <div className="grid sm:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12">
              <div>
                <h5 className="text-[#1C1917] font-bold mb-2 md:mb-3 uppercase tracking-wider text-[10px] md:text-[11px]">HEAD OFFICE</h5>
                <RichText html={footer.headOffice} className="leading-relaxed text-[#57534E] text-[11px] md:text-[13px]" />
              </div>
              <div>
                <h5 className="text-[#1C1917] font-bold mb-2 md:mb-3 uppercase tracking-wider text-[10px] md:text-[11px]">CONTACT &amp; RELATIONS</h5>
                <RichText html={footer.contact} className="leading-relaxed text-[#57534E] text-[11px] md:text-[13px] mb-1.5" />
                <div className="flex flex-col gap-1">
                  <a
                    href={`mailto:${form.recipientEmail || 'info@summafund.co.id'}`}
                    className="inline-block text-[#786F5E] hover:text-[#1C1917] underline underline-offset-2 text-[11px] md:text-[13px] font-medium transition-colors"
                  >
                    {form.recipientEmail || 'info@summafund.co.id'}
                  </a>
                  {footer.telephone && (
                    <a
                      href={`tel:${footer.telephone.replace(/[^+\d]/g, '')}`}
                      className="inline-block text-[#786F5E] hover:text-[#1C1917] underline underline-offset-2 text-[11px] md:text-[13px] font-medium transition-colors"
                    >
                      {footer.telephone}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {links.length > 0 && (
              <div className="flex flex-wrap gap-3 md:gap-6 text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-[#6B655E]">
                {links.map((link: { id?: string; label: string; href: string }, i: number) => (
                  <Link key={link.id || i} href={link.href} className="hover:text-primary transition-colors">{link.label}</Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-5 md:p-8 lg:p-10 rounded-2xl border border-[#E5DEC9] shadow-sm">
            <h5 className="text-[#1C1917] font-bold mb-2 text-lg md:text-xl tracking-tight">{form.title || 'Institutional Investor Inquiries'}</h5>
            <RichText html={form.description} className="mb-5 md:mb-8 leading-relaxed text-[#57534E] text-[11px] md:text-[13px]" />

            <form
              className="space-y-4 md:space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                const to = (form.recipientEmail || 'info@summafund.co.id').trim();
                const subject = encodeURIComponent(`Investor Inquiry — ${formData.name || 'Website Visitor'}`);
                const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`);
                setSent(true);
                window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
              }}
            >
              <div>
                <label className="block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-[#6B655E] mb-2">FULL NAME</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={form.namePlaceholder || 'e.g. Budi Santoso'} className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-lg px-3 md:px-4 py-2 md:py-3 text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-primary transition-colors text-xs md:text-sm" />
              </div>
              <div>
                <label className="block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-[#6B655E] mb-2">EMAIL ADDRESS</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder={form.emailPlaceholder || 'budi.santoso@organization.com'} className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-lg px-3 md:px-4 py-2 md:py-3 text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-primary transition-colors text-xs md:text-sm" />
              </div>
              <div>
                <label className="block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-[#6B655E] mb-2">NATURE OF INQUIRY</label>
                <textarea required value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder={form.messagePlaceholder || 'Specify your request regarding investment mandates, reports, or governance...'} rows={3} className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-lg px-3 md:px-4 py-2 md:py-3 text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-primary transition-colors resize-none text-xs md:text-sm"></textarea>
              </div>
              <button type="submit" className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-xs md:text-sm tracking-wider uppercase py-2 md:py-3 rounded-lg transition-colors mt-2 shadow-sm">
                {form.button || 'SEND MESSAGE'}
              </button>
              {sent && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 md:p-4 text-[11px] md:text-xs text-green-800 space-y-2">
                  <p className="font-bold">Message ready — if your email app didn't open, send it manually to:</p>
                  <p className="text-[#1C1917] font-mono break-all">{form.recipientEmail || 'info@summafund.co.id'}</p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`);
                    }}
                    className="underline hover:text-primary transition-colors"
                  >
                    Copy message text
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Giant background text */}
      <div className="w-full overflow-hidden border-t border-[#E5DEC9] pt-6 md:pt-8 pb-6 md:pb-8 relative z-0 mt-6 md:mt-8">
        <div className="animate-marquee opacity-[0.05] pointer-events-none">
          <span className="text-[10vw] md:text-[12vw] font-black leading-none text-[#1C1917] whitespace-nowrap tracking-tighter mx-4 md:mx-8">
            PT SUMMA INVESTMENT FUND
          </span>
          <span className="text-[10vw] md:text-[12vw] font-black leading-none text-[#1C1917] whitespace-nowrap tracking-tighter mx-4 md:mx-8">
            PT SUMMA INVESTMENT FUND
          </span>
        </div>
      </div>

      <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-4 md:px-6 relative z-10">
        <div className="relative py-6 md:py-8 border-t border-[#E5DEC9] flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
          <RichText html={footer.copyright} className="text-[10px] md:text-[12px] text-[#6B655E] text-center md:text-left" />
          <div className="flex gap-3 md:gap-6 text-[10px] md:text-[12px] text-[#6B655E] flex-wrap justify-center">
            {legalLinks.map((link, i) => (
              <Link key={link.id || i} href={link.href} className="hover:text-primary transition-colors">{link.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
