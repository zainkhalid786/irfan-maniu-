import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Language } from '../data/site';
import { WavyDivider } from './BrandMark';

gsap.registerPlugin(ScrollTrigger);

export const MarqueeRibbon: React.FC<{ lang: Language }> = ({ lang }) => {
  const phrasesEn = [
    'CHICKEN KARAHI',
    'HALWA PURI BREAKFAST',
    'CHAPLI KABAB',
    'MUTTON HANDI',
    'FRESH MOJITOS',
    'MANGO LASSI',
    'FAMILY BIRYANI',
  ];

  const phrasesAr = [
    'دجاج كراهي',
    'فطور حلوى بوري',
    'تشابلي كباب',
    'هاندي لحم الضأن',
    'موهيتو طازج',
    'مانجو لاسي',
    'برياني عائلي',
  ];

  const items = lang === 'ar' ? phrasesAr : phrasesEn;

  return (
    <div className="relative overflow-hidden">
      <WavyDivider topColor="#7A0E2A" bottomColor="#59091E" />
      <div className="bg-[#59091E] text-[#F5C518] py-4 sm:py-5 overflow-hidden border-y border-[#F3E6D3]/10">
        <div className="animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {items.map((phrase, i) => (
                <span
                  key={`${dup}-${i}`}
                  className="inline-flex items-center gap-6 px-4 font-display italic text-2xl sm:text-3xl tracking-wide uppercase whitespace-nowrap"
                >
                  <span>{phrase}</span>
                  <span className="text-[#F3E6D3] text-lg not-italic" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <WavyDivider topColor="#59091E" bottomColor="#FBF7F2" flip />
    </div>
  );
};

export const ScrollingStatement: React.FC<{ lang: Language }> = ({ lang }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const bottomLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        topLineRef.current,
        { xPercent: -6 },
        {
          xPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
      gsap.fromTo(
        bottomLineRef.current,
        { xPercent: 8 },
        {
          xPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="py-10 sm:py-16 bg-[#FBF7F2] overflow-hidden select-none"
      aria-label="Statement banner"
    >
      <div className="space-y-2 sm:space-y-3">
        <div
          ref={topLineRef}
          className="flex items-center gap-6 whitespace-nowrap font-display text-5xl sm:text-7xl lg:text-[6.5rem] leading-none uppercase tracking-tight"
        >
          <span className="text-[#7A0E2A]">
            {lang === 'ar'
              ? 'نكهة باكستانية أصيلة ✦ كراهي على أصوله ✦ خبز نان طازج ✦'
              : 'SERIOUSLY DESI ✦ PROPER KARAHI ✦ FRESH NAAN ✦'}
          </span>
          <span className="text-outline-maroon">
            {lang === 'ar'
              ? 'نكهة باكستانية أصيلة ✦ كراهي على أصوله ✦'
              : 'SERIOUSLY DESI ✦ PROPER KARAHI ✦ FRESH NAAN ✦'}
          </span>
        </div>

        <div
          ref={bottomLineRef}
          className="flex items-center gap-6 whitespace-nowrap font-display text-5xl sm:text-7xl lg:text-[6.5rem] leading-none uppercase tracking-tight"
        >
          <span className="text-outline-maroon">
            {lang === 'ar'
              ? 'لذة لا تُقاوم ✦ مطعم عرفان الرفاع ✦'
              : 'DANGEROUSLY DELICIOUS ✦ RIFFA EAST ✦'}
          </span>
          <span className="text-[#B0123F]">
            {lang === 'ar'
              ? 'لذة لا تُقاوم ✦ مطعم عرفان الرفاع ✦'
              : 'DANGEROUSLY DELICIOUS ✦ RIFFA EAST ✦'}
          </span>
        </div>
      </div>
    </section>
  );
};
