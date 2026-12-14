import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Flame, Minus, Plus, UtensilsCrossed, ZoomIn } from 'lucide-react';
import { HERO_SIGNATURE_IDS, MENU_ITEMS, MenuItem, MenuItemVariant } from '../data/menu';
import { Language } from '../data/site';
import { formatPrice } from '../utils/formatters';
import { DishVisual } from './BrandMark';

interface HeroShowcaseProps {
  lang: Language;
  onAddToTable: (item: MenuItem, qty?: number, variant?: MenuItemVariant) => void;
  onSeeMenu: () => void;
  onOpenLightbox: (item: MenuItem, rect: DOMRect) => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  lang,
  onAddToTable,
  onSeeMenu,
  onOpenLightbox,
}) => {
  const heroDishes = useMemo(
    () =>
      HERO_SIGNATURE_IDS.map((id) => MENU_ITEMS.find((m) => m.id === id)).filter(
        (m): m is MenuItem => Boolean(m)
      ),
    []
  );

  const [rotationStep, setRotationStep] = useState(0);
  const [detailMode, setDetailMode] = useState(false);
  const [detailQty, setDetailQty] = useState(1);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const dishCount = heroDishes.length;
  const activeIndex = ((rotationStep % dishCount) + dishCount) % dishCount;
  const currentDish = heroDishes[activeIndex] ?? heroDishes[0];
  const bgColor = currentDish.heroTheme?.bg ?? '#7A0E2A';

  // Auto-rotate every 4.5s
  useEffect(() => {
    if (paused || detailMode) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setRotationStep((prev) => prev + 1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, detailMode]);

  const stepDish = (dir: 1 | -1) => {
    setRotationStep((prev) => prev + dir);
  };

  const selectDishAt = (targetIdx: number) => {
    setRotationStep((prev) => {
      const currentIdx = ((prev % dishCount) + dishCount) % dishCount;
      let delta = targetIdx - currentIdx;
      if (delta > dishCount / 2) delta -= dishCount;
      if (delta < -dishCount / 2) delta += dishCount;
      return prev + delta;
    });
  };

  // Split title into 2 lines for dramatic contrast
  const titleWords = (lang === 'ar' ? currentDish.nameAr : currentDish.nameEn).split(' ');
  const line1 = titleWords.slice(0, Math.ceil(titleWords.length / 2)).join(' ');
  const line2 = titleWords.slice(Math.ceil(titleWords.length / 2)).join(' ') || line1;

  // Compute rotation angle of Layer 2 so active dish faces the front-left spotlight
  const tableRotationDeg = -(rotationStep * (360 / dishCount));

  return (
    <section
      id="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 45) {
          stepDish(delta < 0 ? 1 : -1);
        }
        touchStartX.current = null;
      }}
      style={{ backgroundColor: bgColor }}
      className="relative min-h-[92vh] lg:min-h-[820px] pt-24 pb-12 lg:py-0 overflow-hidden transition-colors duration-700 text-[#F3E6D3]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 min-h-[inherit] grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        {/* Left ~42% editorial dish showcase */}
        <div className="lg:col-span-5 relative z-20 pt-4 lg:pt-16 pb-4">
          <div className="flex items-center text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#F3E6D3]/80 mb-4">
            <span>
              {lang === 'ar'
                ? 'مطعم عرفان باكستاني · الرفاع الشرقي'
                : 'IRFAN PAKISTANI RESTAURANT · RIFFA EAST'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!detailMode ? (
              <motion.div
                key={`hero-summary-${currentDish.id}-${lang}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="font-display text-[3.4rem] sm:text-[4.6rem] xl:text-[5.5rem] leading-[0.94] tracking-tight uppercase mb-4">
                  <span className="block text-[#F3E6D3]">{line1}</span>
                  <span className="block text-[#F5C518]">{line2}</span>
                </h1>

                <div className="flex items-baseline gap-4 mb-3">
                  <span className="text-2xl sm:text-3xl font-bold text-[#F5C518] tabular-nums">
                    {formatPrice(currentDish.price, lang)}
                  </span>
                  <span className="text-xs tracking-wider uppercase text-[#F3E6D3]/70">
                    {lang === 'ar' ? 'حصرياً في مطعمنا' : 'House Signature'}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#F3E6D3]/85 max-w-md leading-relaxed mb-7">
                  {lang === 'ar' ? currentDish.descAr : currentDish.descEn}
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-8">
                  <button
                    type="button"
                    onClick={() => onAddToTable(currentDish, 1)}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] active:scale-[0.97] transition-all cursor-pointer group"
                  >
                    <span>{lang === 'ar' ? 'أضف إلى طاولتي' : 'Add to my table'}</span>
                    <span className="w-6 h-6 rounded-full bg-[#1E1414] text-[#F5C518] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onSeeMenu}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F3E6D3]/45 text-[#F3E6D3] font-semibold text-sm hover:border-[#F5C518] hover:text-[#F5C518] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? 'تصفح القائمة' : 'See the menu'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`hero-detail-${currentDish.id}-${lang}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.3 }}
                className="bg-[#2A0A0E]/65 backdrop-blur-md border border-[#F3E6D3]/15 rounded-[24px] p-5 sm:p-6 max-w-lg"
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="font-display text-3xl sm:text-4xl uppercase text-[#F5C518]">
                    {lang === 'ar' ? currentDish.nameAr : currentDish.nameEn}
                  </h2>
                  <span className="text-xl font-bold text-[#F3E6D3] tabular-nums shrink-0">
                    {formatPrice(currentDish.price, lang)}
                  </span>
                </div>

                <p className="text-sm text-[#F3E6D3]/85 leading-relaxed mb-4">
                  {lang === 'ar' ? currentDish.descAr : currentDish.descEn}
                </p>

                <div className="space-y-2.5 text-xs sm:text-sm border-y border-[#F3E6D3]/15 py-3.5 mb-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#F3E6D3]/65 uppercase tracking-wider text-[11px]">
                      {lang === 'ar' ? 'النكهة' : 'Flavour'}
                    </span>
                    <span className="font-semibold text-[#F5C518]">
                      {lang === 'ar'
                        ? currentDish.heroTheme?.flavourAr
                        : currentDish.heroTheme?.flavourEn}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#F3E6D3]/65 uppercase tracking-wider text-[11px]">
                      {lang === 'ar' ? 'مستوى الحرارة' : 'Spice level'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#F5C518]">
                      {[1, 2, 3].map((level) => (
                        <Flame
                          key={level}
                          className={`w-4 h-4 ${
                            level <= currentDish.spicy
                              ? 'fill-[#F5C518] text-[#F5C518]'
                              : 'text-[#F3E6D3]/25'
                          }`}
                        />
                      ))}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#F3E6D3]/65 uppercase tracking-wider text-[11px]">
                      {lang === 'ar' ? 'يناسبه' : 'Pairs with'}
                    </span>
                    <span className="font-medium text-[#F3E6D3]">
                      {lang === 'ar'
                        ? currentDish.heroTheme?.pairsWithAr
                        : currentDish.heroTheme?.pairsWithEn}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-[#F3E6D3]/30 px-2 py-1 gap-3">
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      className="w-7 h-7 rounded-full hover:bg-[#F3E6D3]/15 flex items-center justify-center cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-sm tabular-nums w-4 text-center">{detailQty}</span>
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => q + 1)}
                      className="w-7 h-7 rounded-full hover:bg-[#F3E6D3]/15 flex items-center justify-center cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToTable(currentDish, detailQty);
                      setDetailQty(1);
                    }}
                    className="flex-1 min-w-[150px] py-2.5 px-5 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] cursor-pointer"
                  >
                    {lang === 'ar' ? 'أضف إلى طاولتي' : 'Add to my table'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDetailMode(false)}
                    className="py-2.5 px-4 rounded-full border border-[#F3E6D3]/35 text-xs font-semibold hover:border-[#F5C518] cursor-pointer"
                  >
                    {lang === 'ar' ? 'العودة للطاولة' : 'Back to table'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Counter & progress controls */}
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepDish(-1)}
                className="w-10 h-10 rounded-full border border-[#F3E6D3]/30 flex items-center justify-center hover:bg-[#F5C518] hover:text-[#1E1414] hover:border-[#F5C518] transition-colors cursor-pointer"
                aria-label="Previous dish"
              >
                <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => stepDish(1)}
                className="w-10 h-10 rounded-full border border-[#F3E6D3]/30 flex items-center justify-center hover:bg-[#F5C518] hover:text-[#1E1414] hover:border-[#F5C518] transition-colors cursor-pointer"
                aria-label="Next dish"
              >
                <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <span className="font-mono text-xs tracking-widest tabular-nums text-[#F3E6D3]/80">
              {String(activeIndex + 1).padStart(2, '0')} / {String(heroDishes.length).padStart(2, '0')}
            </span>

            <div className="flex-1 max-w-[140px] h-1 bg-[#F3E6D3]/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#F5C518]"
                animate={{ width: `${((activeIndex + 1) / heroDishes.length) * 100}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <button
              type="button"
              onClick={() => setDetailMode((v) => !v)}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5C518] hover:underline cursor-pointer"
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>{detailMode ? (lang === 'ar' ? 'إخفاء التفاصيل' : 'Close details') : (lang === 'ar' ? 'تفاصيل الطبق' : 'Dish details')}</span>
            </button>
          </div>
        </div>

        {/* Right ~58%: Huge 3-layer circular table */}
        <div className="lg:col-span-7 relative flex items-center justify-center lg:justify-end min-h-[380px] sm:min-h-[500px] lg:min-h-[680px]">
          <div className="relative w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] lg:w-[680px] lg:h-[680px] lg:translate-x-24 xl:translate-x-28">
            {/* Layer 1 (BOTTOM, STATIC): Cream table base, rim, shadow & inner linen ring */}
            <div
              className="absolute inset-0 z-0 rounded-full bg-[#F3E6D3] paper-grain shadow-[0_30px_90px_rgba(20,5,8,0.55)] border-[10px] border-[#E3CEB4] flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="w-[62%] h-[62%] rounded-full border border-[#7A0E2A]/15" />
            </div>

            {/* Layer 2 (ROTATING): Curved rim text and dishes */}
            <motion.div
              initial={false}
              animate={{ rotate: tableRotationDeg }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-[10px] z-10 rounded-full"
            >
              {/* Engraved circular rim text (slow idle spin + slider rotation) */}
              <svg
                viewBox="0 0 500 500"
                className="w-full h-full absolute inset-0 pointer-events-none select-none opacity-45 animate-[spin_42s_linear_infinite]"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="tableRimPath"
                    d="M 250, 250 m -218, 0 a 218,218 0 1,1 436,0 a 218,218 0 1,1 -436,0"
                  />
                </defs>
                <text
                  fill="#7A0E2A"
                  fontSize="12.5"
                  fontWeight="700"
                  letterSpacing="6.0"
                >
                  <textPath href="#tableRimPath">
                    RIFFA ✦ SINCE ✦ KARAHI &amp; TANDOOR ✦ FIRE &amp; SMOKE ✦ RIFFA ✦ SINCE ✦ KARAHI &amp; TANDOOR ✦ FIRE &amp; SMOKE ✦
                  </textPath>
                </text>
              </svg>

              {/* Signature dishes placed around the table — each counter-rotates identically to stay upright */}
              {heroDishes.map((dish, idx) => {
                const angleRad = ((idx * (360 / dishCount) - 150) * Math.PI) / 180;
                const radiusPct = 36; // % from center
                const leftPct = 50 + Math.cos(angleRad) * radiusPct;
                const topPct = 50 + Math.sin(angleRad) * radiusPct;
                const isSelected = idx === activeIndex;

                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={(e) => {
                      selectDishAt(idx);
                      onOpenLightbox(dish, e.currentTarget.getBoundingClientRect());
                    }}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                    }}
                    className={`group/zoom absolute -translate-x-1/2 -translate-y-1/2 cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-[#F5C518] ${
                      isSelected ? 'z-30' : 'z-10 opacity-90 hover:opacity-100'
                    }`}
                    aria-label={
                      lang === 'ar'
                        ? `عرض صورة أكبر لـ ${dish.nameAr}`
                        : `View larger image of ${dish.nameEn}`
                    }
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        rotate: -tableRotationDeg,
                        scale: isSelected ? 1.24 : 0.86,
                      }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      className={`relative rounded-full p-1 transition-colors duration-300 ${
                        isSelected ? 'ring-4 ring-[#F5C518] bg-[#F5C518]/20' : ''
                      }`}
                    >
                      <DishVisual
                        item={dish}
                        lang={lang}
                        variant="bowl"
                        sizeClass="w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40"
                      />
                      <span
                        className="opacity-0 group-hover/zoom:opacity-100 transition-opacity absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-[#2A0A0E]/85 text-[#F5C518] flex items-center justify-center shadow pointer-events-none"
                        aria-hidden="true"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </motion.div>
                  </button>
                );
              })}
            </motion.div>

            {/* Layer 3 (TOP, STATIC): Centre Urdu calligraphy & horizontal TAP ANY DISH */}
            <div
              className="pointer-events-none select-none absolute inset-[10px] z-40 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="flex flex-col items-center justify-center text-center px-3">
                <span className="font-urdu text-2xl sm:text-3xl lg:text-4xl text-[#7A0E2A]/80 leading-relaxed block mb-1">
                  ذائقہ
                </span>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-bold text-[#7A0E2A]/60 whitespace-nowrap block">
                  {lang === 'ar' ? 'اضغط على أي طبق' : 'TAP ANY DISH'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
