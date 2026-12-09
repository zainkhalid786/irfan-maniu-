import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Menu, Phone, X } from 'lucide-react';
import { IrfanLogo } from './BrandMark';
import { Language, SITE_DATA } from '../data/site';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  activeSection,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { id: 'hero', labelEn: 'Home', labelAr: 'الرئيسية' },
    { id: 'table-builder', labelEn: 'Menu', labelAr: 'القائمة' },
    { id: 'tandoor-karahi', labelEn: 'Grill', labelAr: 'المشويات' },
    { id: 'drinks-bar', labelEn: 'Drinks', labelAr: 'المشروبات' },
    { id: 'visit-footer', labelEn: 'Visit', labelAr: 'الموقع' },
  ];

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="fixed top-3 left-0 right-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto w-full max-w-[1260px] rounded-full bg-[#7A0E2A]/95 backdrop-blur-md border border-[#F3E6D3]/15 px-3.5 sm:px-5 py-2 flex items-center justify-between gap-3 transition-shadow duration-300 ${
            scrolled ? 'shadow-[0_14px_34px_rgba(42,10,14,0.35)]' : 'shadow-lg'
          }`}
        >
          {/* Left: Irfan logo */}
          <button
            type="button"
            onClick={() => handleNav('hero')}
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded-full pr-1"
            aria-label={SITE_DATA.nameEn}
          >
            <IrfanLogo compact />
          </button>

          {/* Middle links (desktop) */}
          <div className="hidden lg:flex items-center gap-1.5">
            {links.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#F5C518] text-[#1E1414]'
                      : 'text-[#F3E6D3] hover:text-[#F5C518]'
                  }`}
                >
                  {lang === 'ar' ? link.labelAr : link.labelEn}
                </button>
              );
            })}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Language toggle */}
            <button
              type="button"
              onClick={onToggleLang}
              className="px-2.5 py-1.5 rounded-full border border-[#F3E6D3]/25 text-[11px] font-bold text-[#F3E6D3] hover:border-[#F5C518] hover:text-[#F5C518] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Toggle language"
            >
              {lang === 'en' ? 'عربي' : 'EN'}
            </button>

            {/* Desktop Call pill */}
            <a
              href={`tel:${SITE_DATA.phonePrimary}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#F3E6D3]/35 text-xs font-semibold text-[#F3E6D3] hover:border-[#F5C518] hover:text-[#F5C518] transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                {lang === 'ar' ? SITE_DATA.phoneDisplay : `Call ${SITE_DATA.phoneDisplay}`}
              </span>
            </a>

            {/* Primary CTA: Book a Table (desktop) / Order (mobile) */}
            <button
              type="button"
              onClick={() => handleNav('book-table')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5C518] text-[#1E1414] text-xs font-bold hover:bg-[#ffe055] active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer group"
            >
              <span>{lang === 'ar' ? 'احجز طاولة' : 'Book a Table'}</span>
              <ArrowRight
                className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${
                  lang === 'ar' ? 'rotate-180 group-hover:-translate-x-0.5' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => handleNav('table-builder')}
              className="sm:hidden inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F5C518] text-[#1E1414] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'ar' ? 'اطلب' : 'Order'}
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-[#F3E6D3]/10 text-[#F3E6D3] flex items-center justify-center hover:bg-[#F3E6D3]/20 transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-screen mobile maroon navigation overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-6%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-6%' }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[90] bg-[#7A0E2A] text-[#F3E6D3] flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <IrfanLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-11 h-11 rounded-full bg-[#F3E6D3]/15 flex items-center justify-center text-[#F3E6D3]"
                aria-label="Close navigation menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col gap-3 my-8">
              {links.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className="text-left rtl:text-right font-display text-5xl tracking-wide uppercase text-[#F3E6D3] hover:text-[#F5C518] transition-colors py-1"
                >
                  {lang === 'ar' ? link.labelAr : link.labelEn}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav('open-book')}
                className="text-left rtl:text-right font-display text-5xl tracking-wide uppercase text-[#F5C518] py-1"
              >
                {lang === 'ar' ? 'كتاب القائمة' : 'Open the Book'}
              </button>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#F3E6D3]/20 pt-5">
              <div className="flex gap-3">
                <a
                  href={`tel:${SITE_DATA.phonePrimary}`}
                  className="flex-1 py-3 px-4 rounded-full border border-[#F3E6D3]/40 text-center text-sm font-semibold"
                >
                  {lang === 'ar' ? `اتصل ${SITE_DATA.phoneDisplay}` : `Call ${SITE_DATA.phoneDisplay}`}
                </a>
                <button
                  type="button"
                  onClick={() => handleNav('book-table')}
                  className="flex-1 py-3 px-4 rounded-full bg-[#F5C518] text-[#1E1414] text-center text-sm font-bold"
                >
                  {lang === 'ar' ? 'احجز طاولة' : 'Book a Table'}
                </button>
              </div>
              <p className="text-xs text-[#F3E6D3]/70 text-center">
                {lang === 'ar' ? SITE_DATA.addressAr : SITE_DATA.addressEn}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
