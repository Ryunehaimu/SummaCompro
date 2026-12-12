'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

const DEFAULT_NAV = [
  { label: 'VISION & MISSION', href: '/#about' },
  { label: 'OUR ASSETS', href: '/#exploration' },
  { label: 'OUR PROJECTS', href: '/#strategy' },
  { label: 'BOARD & GOVERNANCE', href: '/#board' },
  { label: 'FOREWORD', href: '/foreword' },
  { label: 'CONTACT', href: '/#contact' },
  { label: 'INVESTOR PORTAL', href: '/investor', cta: true },
];

export default function Navbar({ cms }: { cms?: any }) {
  const site = cms?.site;
  const logoText = site?.logoText || 'PT SUMMA INVESTMENT FUND';
  const navItems: { label: string; href: string; enabled?: boolean; cta?: boolean }[] =
    (cms?.nav?.items?.length ? cms.nav.items : DEFAULT_NAV).filter((i: any) => i.enabled !== false);
  const links = navItems.filter((i) => !i.cta);
  const ctas = navItems.filter((i) => i.cta);
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav className={`fixed w-full z-[60] transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-2 md:py-3 border-b border-[#E5DEC9]' : 'bg-[#FAF7F2]/90 backdrop-blur-md py-3 md:py-4 sm:py-5 border-b border-[#E5DEC9]/60'}`}>
        <div className="max-w-[90%] xl:max-w-[88%] mx-auto px-3 md:px-4 sm:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 shrink-0" onClick={closeMobileMenu}>
            {site?.logoImage ? (
              <img src={site.logoImage} alt={logoText} className="h-9 md:h-11 w-auto max-w-[150px] md:max-w-[180px] object-contain" />
            ) : (
              <>
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white font-bold text-[10px] md:text-sm">{logoText[0] || 'S'}</span>
                </div>
                <span className="font-bold text-base md:text-lg tracking-tight text-[#18181B]">{logoText}</span>
              </>
            )}
          </Link>
          
          <div className="hidden md:flex items-center gap-4 lg:gap-7 text-xs lg:text-sm font-medium text-[#57534E]">
            {links.map((item) => (
              <Link key={item.href + item.label} href={item.href} className="hover:text-primary transition-colors text-[#1C1917] whitespace-nowrap">{item.label}</Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {ctas.map((item) => (
              <Link key={item.href + item.label} href={item.href} className="inline-flex border border-[#9A7B4F]/40 bg-[#F5F0E6] px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs lg:text-sm font-medium hover:bg-[#9A7B4F] hover:text-white transition-colors text-[#1C1917] whitespace-nowrap">
                {item.label}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button 
            className="md:hidden text-[#1C1917] p-2 focus:outline-none" 
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#FAF7F2] pt-20 md:pt-24 pb-6 px-4 sm:px-6 flex flex-col md:hidden overflow-y-auto">
          <div className="flex flex-col gap-4 md:gap-6 text-base md:text-lg font-medium">
            {links.map((item) => (
              <Link key={item.href + item.label} href={item.href} className="text-[#1C1917] hover:text-primary transition-colors" onClick={closeMobileMenu}>{item.label}</Link>
            ))}

            {ctas.length > 0 && (
              <div className="pt-4 md:pt-6 border-t border-[#E5DEC9] mt-2 flex flex-col gap-3">
                {ctas.map((item) => (
                  <Link key={item.href + item.label} href={item.href} className="inline-flex justify-center border border-[#9A7B4F]/40 bg-white px-5 md:px-6 py-2.5 md:py-3 rounded-full text-xs md:text-sm font-medium hover:bg-primary hover:text-white transition-colors text-[#1C1917] text-center" onClick={closeMobileMenu}>
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
