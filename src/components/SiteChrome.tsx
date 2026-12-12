'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SiteChrome({
  children,
  cms,
}: {
  children: React.ReactNode;
  cms: any;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');
  const maintenance = !isAdmin && !cms?.__preview && cms?.site?.maintenance === true;

  if (maintenance) {
    const logoText = cms?.site?.logoText || 'PT SUMMA INVESTMENT FUND';
    const message =
      cms?.site?.maintenanceMessage ||
      'Our website is currently undergoing scheduled maintenance. Please check back soon.';
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col items-center justify-center px-6 text-center">
        <div className="flex items-center gap-3 mb-10">
          {cms?.site?.logoImage ? (
            <img src={cms.site.logoImage} alt={logoText} className="h-10 w-auto object-contain" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold">{logoText[0] || 'S'}</span>
            </div>
          )}
          <span className="font-bold text-xl tracking-tight">{logoText}</span>
        </div>
        <span className="text-primary font-bold text-[10px] md:text-xs tracking-[0.3em] uppercase mb-5">
          Under Construction
        </span>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
          We&apos;ll be right back.
        </h1>
        <p className="text-[#57534E] text-sm md:text-base max-w-md leading-relaxed mb-10">
          {message}
        </p>
        <div className="w-16 h-1 rounded-full bg-primary" />
      </div>
    );
  }

  return (
    <>
      {!isAdmin && <Navbar cms={cms} />}
      {children}
      {!isAdmin && <Footer cms={cms} />}
    </>
  );
}
