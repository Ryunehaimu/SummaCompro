import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy - PT Summa Investment Fund',
  description: 'Privacy Policy and data handling practices of PT Summa Investment Fund.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1A17]">
      <section className="pt-28 pb-14 md:pt-36 md:pb-20 bg-white border-b border-[#E8E2D7]">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#968C78] mb-3">LEGAL</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1C1A17] mb-4">Privacy Policy</h1>
          <p className="text-[#6E685F] text-sm">Last updated: December 2026</p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 space-y-8 text-sm md:text-base text-[#52525B] leading-relaxed">
          <div className="bg-white border border-[#E8E2D7] rounded-2xl p-6 md:p-8 space-y-4">
            <h2 className="text-lg font-bold text-[#1C1A17]">1. Information We Collect</h2>
            <p>
              PT Summa Investment Fund collects only minimal technical access metrics and information you voluntarily submit when contacting our team via email or inquiry forms.
            </p>
            <h2 className="text-lg font-bold text-[#1C1A17] pt-2">2. Use of Information</h2>
            <p>
              Submitted contact details are used solely to respond to institutional, partnership, and corporate communication inquiries. We do not sell personal data to third parties.
            </p>
            <h2 className="text-lg font-bold text-[#1C1A17] pt-2">3. Contact</h2>
            <p>
              For privacy-related requests, please contact{' '}
              <a href="mailto:info@summafund.co.id" className="text-[#786F5E] underline">
                info@summafund.co.id
              </a>{' '}
              or visit our <Link href="/contact" className="text-[#786F5E] underline">Contact page</Link>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
