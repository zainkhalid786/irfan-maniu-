import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, MoveHorizontal, Star } from 'lucide-react';
import { MENU_ITEMS } from '../data/menu';
import { Language, SITE_DATA } from '../data/site';
import { DishVisual } from './BrandMark';

interface SplitKitchenAndReviewsProps {
  lang: Language;
  onBookTable: () => void;
}

export const SplitKitchenAndReviews: React.FC<SplitKitchenAndReviewsProps> = ({
  lang,
  onBookTable,
}) => {
  const [splitPct, setSplitPct] = useState(50);
  const splitBoxRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const grillDish = useMemo(
    () => MENU_ITEMS.find((m) => m.id === 'mix-grill-meal') ?? MENU_ITEMS[0],
    []
  );
  const karahiDish = useMemo(
    () => MENU_ITEMS.find((m) => m.id === 'chicken-karahi') ?? MENU_ITEMS[0],
    []
  );

  const updateSplitFromClientX = (clientX: number) => {
    if (!splitBoxRef.current) return;
    const rect = splitBoxRef.current.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(15, Math.min(85, rawPct)));
  };

  return (
    <div className="bg-[#FBF7F2] space-y-20 py-10 sm:py-16 overflow-hidden">
      {/* 4.14 TANDOOR & KARAHI split slider */}
      <section id="tandoor-karahi" className="relative py-8">
        {/* Background marquee band */}
        <div
          className="whitespace-nowrap font-display text-6xl sm:text-8xl uppercase text-outline-maroon opacity-35 select-none pointer-events-none mb-6 animate-marquee"
          aria-hidden="true"
        >
          <span>
            TANDOOR ✦ KARAHI ✦ ORDER SINCE DAY ONE ✦ TANDOOR ✦ KARAHI ✦ ORDER SINCE DAY ONE ✦
          </span>
        </div>

        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
          <div
            ref={splitBoxRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerLeave={() => {
              draggingRef.current = false;
            }}
            className="relative rounded-[30px] sm:rounded-[38px] overflow-hidden h-[430px] sm:h-[520px] select-none touch-none shadow-[0_26px_70px_rgba(42,10,14,0.28)] cursor-ew-resize"
          >
            {/* Right side layer: SPICE (Karahi & Handi) */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#7A0E2A] via-[#59091E] to-[#2A0A0E] flex items-center justify-end px-8 sm:px-16 overflow-hidden">
              <img
                src="/images/kitchen-karahi-fire.png"
                alt={lang === 'ar' ? 'كراهي على النار العالية' : 'Sizzling karahi wok over high flame'}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-lighten pointer-events-none"
              />
              <div className="relative z-10 flex flex-col items-end text-right">
                <DishVisual
                  item={karahiDish}
                  lang={lang}
                  variant="bowl"
                  surface="dark"
                  sizeClass="w-36 h-36 sm:w-52 sm:h-52 mb-4"
                />
                <span className="font-display text-6xl sm:text-8xl uppercase text-white tracking-tight">
                  {lang === 'ar' ? 'توابل' : 'SPICE'}
                </span>
              </div>
            </div>

            {/* Left side layer: FIRE (Tandoor & BBQ) clipped by splitPct */}
            <div
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              className="absolute inset-0 bg-gradient-to-br from-[#3B100A] via-[#7C2D12] to-[#1E1414] flex items-center justify-start px-8 sm:px-16 overflow-hidden"
            >
              <img
                src="/images/bbq-platter-fire.png"
                alt={lang === 'ar' ? 'مشويات التندور على الفحم' : 'Charcoal BBQ skewers over fire'}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-lighten pointer-events-none"
              />
              <div className="relative z-10 flex flex-col items-start text-left">
                <DishVisual
                  item={grillDish}
                  lang={lang}
                  variant="bowl"
                  sizeClass="w-36 h-36 sm:w-52 sm:h-52 mb-4"
                />
                <span className="font-display text-6xl sm:text-8xl uppercase bg-gradient-to-r from-[#FF6B35] to-[#F5C518] bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(245,197,24,0.4)]">
                  {lang === 'ar' ? 'نار' : 'FIRE'}
                </span>
              </div>
            </div>

            {/* Center overlay heading & CTA */}
            <div className="pointer-events-none absolute inset-0 bg-black/20 flex flex-col items-center justify-center text-center px-6 z-20">
              <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.95] text-[#F3E6D3] drop-shadow-lg mb-5">
                {lang === 'ar' ? 'محطتان. ' : 'TWO STATIONS. '}
                <span className="text-[#F5C518]">
                  {lang === 'ar' ? 'مطبخ واحد.' : 'ONE KITCHEN.'}
                </span>
              </h2>
              <button
                type="button"
                onClick={onBookTable}
                className="pointer-events-auto inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] shadow-lg cursor-pointer"
              >
                <span>{lang === 'ar' ? 'احجز طاولة' : 'Book a table'}</span>
                <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Draggable divider handle */}
            <div
              style={{ left: `${splitPct}%` }}
              className="absolute inset-y-0 -translate-x-1/2 z-30 flex items-center justify-center pointer-events-none"
            >
              <div className="w-0.5 h-full bg-[#F5C518]/80" />
              <button
                type="button"
                aria-label="Drag split slider"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setSplitPct((p) => Math.max(15, p - 5));
                  if (e.key === 'ArrowRight') setSplitPct((p) => Math.min(85, p + 5));
                }}
                className="pointer-events-auto absolute w-12 h-12 rounded-full bg-[#F5C518] text-[#1E1414] shadow-xl border-2 border-white flex items-center justify-center cursor-ew-resize"
              >
                <MoveHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4.15 Real Customer Reviews */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#B0123F] mb-2">
              {lang === 'ar' ? '— آراء حقيقية' : '— GOOGLE REVIEWS'}
            </p>
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-none text-[#7A0E2A]">
              {lang === 'ar' ? 'ماذا يقول ضيوفنا' : 'WHAT OUR GUESTS SAY'}
            </h2>
          </div>

          <a
            href={SITE_DATA.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#7A0E2A]/30 text-xs font-bold text-[#7A0E2A] hover:bg-[#7A0E2A] hover:text-[#F3E6D3] transition-colors self-start sm:self-auto"
          >
            <span>{lang === 'ar' ? 'اقرأ جميع التقييمات على جوجل' : 'Read all reviews on Google'}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </a>
        </div>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4">
          {SITE_DATA.reviews.map((rev) => (
            <article
              key={rev.id}
              className="snap-start shrink-0 w-[290px] sm:w-[340px] rounded-[26px] bg-white p-6 border border-[#7A0E2A]/12 shadow-sm flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center gap-1 text-[#F5C518] mb-3" aria-label="Five stars">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#F5C518] text-[#F5C518]" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-[#1E1414] leading-relaxed font-medium">
                  “{rev.quote}”
                </p>
              </div>

              <div className="flex items-center justify-between text-xs border-t border-[#7A0E2A]/10 pt-3">
                <span className="font-bold text-[#7A0E2A]">— {rev.author}</span>
                <span className="text-[#7A6A62]">{rev.source}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
