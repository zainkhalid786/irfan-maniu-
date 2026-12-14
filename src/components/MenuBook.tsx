import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Plus, ZoomIn } from 'lucide-react';
import {
  CategoryId,
  getCategoryDisplayName,
  getItemsForCategory,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategory,
  MenuItem,
  MenuItemVariant,
} from '../data/menu';
import { Language } from '../data/site';
import { formatPrice } from '../utils/formatters';
import { DishVisual, IrfanLogo } from './BrandMark';

interface MenuBookProps {
  lang: Language;
  onAddToTable: (item: MenuItem, qty?: number, variant?: MenuItemVariant) => void;
  onOpenLightbox: (item: MenuItem, rect: DOMRect) => void;
  onSelectCategory?: (category: CategoryId) => void;
}

interface BookSpread {
  id: string;
  labelEn: string;
  labelAr: string;
  type: 'cover' | 'category' | 'feast';
  category?: MenuCategory;
  items?: MenuItem[];
}

export const MenuBook: React.FC<MenuBookProps> = ({
  lang,
  onAddToTable,
  onOpenLightbox,
  onSelectCategory,
}) => {
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [mobilePageSide, setMobilePageSide] = useState<'left' | 'right'>('left');
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [selectedBookVariants, setSelectedBookVariants] = useState<Record<string, string>>({});
  const touchStartX = useRef<number | null>(null);

  const getActiveBookVariant = (item: MenuItem): MenuItemVariant | undefined => {
    if (!item.variants || item.variants.length === 0) return undefined;
    const chosen = selectedBookVariants[item.id];
    return item.variants.find((v) => v.labelEn === chosen) ?? item.variants[0];
  };

  // Build book chapters: Cover -> All 23 Categories in exact Step 6 order -> Feast
  const spreads: BookSpread[] = useMemo(() => {
    const cover: BookSpread = {
      id: 'cover',
      labelEn: 'Cover',
      labelAr: 'الغلاف',
      type: 'cover',
    };

    const categorySpreads: BookSpread[] = MENU_CATEGORIES.map((cat) => ({
      id: cat.id,
      labelEn: cat.cravingLabelEn,
      labelAr: cat.cravingLabelAr,
      type: 'category',
      category: cat,
      items: getItemsForCategory(cat.id),
    }));

    const feast: BookSpread = {
      id: 'feast',
      labelEn: 'Feast',
      labelAr: 'الوليمة',
      type: 'feast',
    };

    return [cover, ...categorySpreads, feast];
  }, []);

  const currentSpread = spreads[spreadIdx];

  const goToSpread = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(spreads.length - 1, nextIdx));
    setFlipDirection(clamped >= spreadIdx ? 1 : -1);
    setSpreadIdx(clamped);
    setMobilePageSide('left');
    const targetSpread = spreads[clamped];
    if (targetSpread?.type === 'category' && targetSpread.category) {
      onSelectCategory?.(targetSpread.category.id);
    }
  };

  const stepNext = () => {
    if (spreadIdx < spreads.length - 1) goToSpread(spreadIdx + 1);
  };

  const stepPrev = () => {
    if (spreadIdx > 0) goToSpread(spreadIdx - 1);
  };

  const stepMobileNext = () => {
    if (currentSpread.type === 'cover') {
      if (spreadIdx < spreads.length - 1) goToSpread(spreadIdx + 1);
      return;
    }
    if (mobilePageSide === 'left') {
      setFlipDirection(1);
      setMobilePageSide('right');
    } else if (spreadIdx < spreads.length - 1) {
      goToSpread(spreadIdx + 1);
    }
  };

  const stepMobilePrev = () => {
    if (mobilePageSide === 'right' && currentSpread.type !== 'cover') {
      setFlipDirection(-1);
      setMobilePageSide('left');
    } else if (spreadIdx > 0) {
      setFlipDirection(-1);
      setSpreadIdx((s) => s - 1);
      setMobilePageSide('right');
    }
  };

  const familyDealItems = useMemo(() => {
    const deals: { item: MenuItem; variant?: MenuItemVariant }[] = [];
    const karahi = MENU_ITEMS.find((m) => m.id === 'chicken-karahi');
    if (karahi) {
      const fullKg = karahi.variants?.find((v) => v.labelEn === 'Full Kg') ?? karahi.variants?.[0];
      deals.push({ item: karahi, variant: fullKg });
    }
    const largeBiryani = MENU_ITEMS.find((m) => m.id === 'large-chicken-biryani');
    if (largeBiryani) deals.push({ item: largeBiryani });
    const sajjiPlatter = MENU_ITEMS.find((m) => m.id === 'sajji-platter');
    if (sajjiPlatter) deals.push({ item: sajjiPlatter });
    const mixGrill = MENU_ITEMS.find((m) => m.id === 'mix-grill-meal');
    if (mixGrill) deals.push({ item: mixGrill });
    return deals;
  }, []);

  // Render Left Page of Spread
  const renderLeftPage = (spread: BookSpread) => {
    if (spread.type === 'cover') {
      return (
        <div className="h-full bg-[#2A0A0E] text-[#F3E6D3] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#F5C518,transparent_60%)]" />
          <div className="relative z-10 flex justify-between items-center text-xs tracking-[0.22em] uppercase text-[#F3E6D3]/65">
            <span>RIFFA EAST · BAHRAIN</span>
            <span>EST. CR 144658-1</span>
          </div>
          <div className="relative z-10 text-center my-auto py-8">
            <span className="font-urdu text-4xl text-[#F5C518] block mb-4">بسم الله الرحمن الرحيم</span>
            <p className="text-sm text-[#F3E6D3]/80 max-w-xs mx-auto leading-relaxed">
              {lang === 'ar'
                ? 'تصفح كتاب قائمة مطعم عرفان — من فطور حلوى بوري الصباحي إلى الكراهي والبرياني والمشويات على الفحم.'
                : 'Flip through the Irfan Pakistani Restaurant menu — from 6 AM halwa puri breakfast to sizzling karahi, saffron biryani and charcoal grill.'}
            </p>
          </div>
          <div className="relative z-10 text-center">
            <button
              type="button"
              onClick={stepNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              <span>{lang === 'ar' ? 'افتح الكتاب' : 'Open the book'}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      );
    }

    if (spread.type === 'feast') {
      return (
        <div className="h-full bg-[#7A0E2A] text-[#F3E6D3] p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#F5C518] mb-2">
              {lang === 'ar' ? 'عروض العائلة' : 'IRFAN FAMILY FEAST'}
            </p>
            <h3 className="font-display text-4xl sm:text-5xl uppercase leading-none mb-3">
              {lang === 'ar' ? 'وليمة العائلة في عرفان' : 'SHARE THE TABLE'}
            </h3>
            <p className="text-xs sm:text-sm text-[#F3E6D3]/80">
              {lang === 'ar'
                ? 'أحجام عائلية كبيرة للتجمعات والعزائم.'
                : 'Generous family-size pots and platters crafted for gatherings.'}
            </p>
          </div>

          <div className="space-y-3 my-5">
            {familyDealItems.map(({ item: deal, variant }) => {
              const dealPrice = variant ? variant.price : deal.price;
              const dealLabel = variant
                ? `${lang === 'ar' ? deal.nameAr : deal.nameEn} (${lang === 'ar' ? variant.labelAr : variant.labelEn})`
                : lang === 'ar'
                  ? deal.nameAr
                  : deal.nameEn;

              return (
                <div
                  key={`${deal.id}-${variant?.labelEn ?? 'std'}`}
                  className="bg-[#2A0A0E]/55 border border-[#F3E6D3]/15 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-lg uppercase text-[#F5C518] truncate">
                      {dealLabel}
                    </p>
                    <p className="text-xs text-[#F3E6D3]/75 tabular-nums">
                      {formatPrice(dealPrice, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToTable(deal, 1, variant)}
                    className="w-8 h-8 rounded-full bg-[#F5C518] text-[#1E1414] flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                    aria-label={`Add ${deal.nameEn}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] text-[#F3E6D3]/65">
            {lang === 'ar' ? 'متوفر للتوصيل والسفري والصالة العائلية.' : 'Available for dine-in, takeaway & delivery.'}
          </div>
        </div>
      );
    }

    const cat = spread.category!;
    const leadItem = spread.items?.[0] ?? MENU_ITEMS[0];

    return (
      <div className="h-full bg-[#2A0A0E] text-[#F3E6D3] p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(122,14,42,0.72),rgba(42,10,14,0.96))]" />
        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-xs text-[#F5C518]">
            {String(spreadIdx).padStart(2, '0')}
          </span>
          <span className="border border-[#B0123F] bg-[#B0123F]/20 text-[#F5C518] px-2.5 py-0.5 rounded-md font-urdu text-base">
            {cat.urduStamp}
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-center my-auto py-4">
          <button
            type="button"
            onClick={(e) =>
              onOpenLightbox(leadItem, e.currentTarget.getBoundingClientRect())
            }
            aria-label={
              lang === 'ar'
                ? `عرض صورة أكبر لـ ${leadItem.nameAr}`
                : `View larger image of ${leadItem.nameEn}`
            }
            className="group/zoom relative cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            <DishVisual
              item={leadItem}
              lang={lang}
              variant="bowl"
              surface="dark"
              sizeClass="w-48 h-48 sm:w-60 sm:h-60"
            />
            <span
              className="opacity-0 group-hover/zoom:opacity-100 transition-opacity absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#2A0A0E]/85 text-[#F5C518] flex items-center justify-center shadow pointer-events-none"
              aria-hidden="true"
            >
              <ZoomIn className="w-4 h-4" />
            </span>
          </button>
        </div>

        <div className="relative z-10">
          <p className="font-urdu text-2xl text-[#F5C518] mb-1">{cat.urduStamp}</p>
          <h3 className="font-display text-4xl sm:text-5xl uppercase leading-none text-[#F3E6D3]">
            {lang === 'ar' ? cat.labelAr : cat.labelEn}
          </h3>
        </div>
      </div>
    );
  };

  // Render Right Page of Spread
  const renderRightPage = (spread: BookSpread) => {
    if (spread.type === 'cover') {
      return (
        <div className="h-full bg-[#4B0919] text-[#F3E6D3] p-8 flex flex-col items-center justify-between relative overflow-hidden border-l border-[#F5C518]/20">
          <img
            src="/images/menu-book-cover.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/35 pointer-events-none"
            aria-hidden="true"
          />

          {/* Gold corner ornament */}
          <div className="relative z-10 w-full flex justify-between items-start">
            <span className="text-[10px] tracking-[0.25em] uppercase text-[#F5C518]/90">
              IRFAN KITCHEN
            </span>
            <div className="w-12 h-12 rounded-full border-2 border-[#F5C518]/60 bg-[#B0123F] flex items-center justify-center rotate-[-8deg] shadow-md">
              <span className="font-urdu text-lg text-[#F5C518]">ذائقہ</span>
            </div>
          </div>

          <div className="relative z-10 text-center my-auto space-y-4">
            <div className="inline-block scale-125 mb-2">
              <IrfanLogo />
            </div>
            <p className="font-script text-4xl sm:text-5xl text-[#F5C518] drop-shadow-sm">
              {lang === 'ar' ? 'قائمة الطعام' : 'The Menu'}
            </p>
            <p className="font-urdu text-2xl text-[#F3E6D3]/95 drop-shadow-sm">
              مطعم عرفان باكستاني
            </p>
          </div>

          <div className="relative z-10 w-full border-t border-[#F5C518]/30 pt-4 flex justify-between text-[11px] text-[#F3E6D3]/80">
            <span>RIFFA EAST</span>
            <span>BHD MENU</span>
          </div>
        </div>
      );
    }

    if (spread.type === 'feast') {
      return (
        <div className="h-full bg-[#F3E6D3] paper-grain text-[#1E1414] p-8 flex flex-col items-center justify-between text-center">
          <div className="w-full flex justify-end">
            <span className="border-2 border-[#B0123F] text-[#B0123F] px-3 py-1 rounded-lg font-urdu text-xl rotate-[-6deg]">
              شکریہ
            </span>
          </div>

          <div className="my-auto space-y-4">
            <span className="font-urdu text-6xl text-[#B0123F] block leading-tight">شکریہ</span>
            <div className="inline-block bg-[#7A0E2A] px-5 py-3 rounded-2xl">
              <IrfanLogo compact />
            </div>
            <h4 className="font-display text-3xl uppercase text-[#7A0E2A]">
              {lang === 'ar' ? 'شكراً لتناولكم الطعام معنا' : 'THANK YOU FOR EATING WITH US.'}
            </h4>
            <p className="text-xs text-[#7A6A62] max-w-xs mx-auto">
              {lang === 'ar'
                ? 'نتشرف بخدمتكم يومياً في الرفاع الشرقي من 6:00 صباحاً حتى 11:50 مساءً.'
                : 'Serving Riffa East daily from 6:00 AM to 11:50 PM.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => goToSpread(0)}
            className="text-xs font-bold uppercase tracking-wider text-[#7A0E2A] hover:underline cursor-pointer"
          >
            {lang === 'ar' ? 'العودة للغلاف' : 'Back to cover'}
          </button>
        </div>
      );
    }

    const cat = spread.category!;
    const items = spread.items ?? [];

    return (
      <div className="h-full bg-[#F3E6D3] paper-grain text-[#1E1414] p-5 sm:p-7 flex flex-col relative">
        {/* Corner Urdu stamp */}
        <div className="flex items-start justify-between gap-2 mb-3 border-b border-[#7A0E2A]/15 pb-3">
          <div>
            <h4 className="font-display text-2xl sm:text-3xl uppercase text-[#7A0E2A] leading-none">
              {lang === 'ar' ? cat.bookTitleAr : cat.bookTitleEn}
            </h4>
            <p className="text-xs italic text-[#7A6A62] mt-1">
              {lang === 'ar' ? cat.bookIntroAr : cat.bookIntroEn}
            </p>
          </div>
          <span className="border-2 border-[#B0123F]/75 text-[#B0123F] px-2.5 py-0.5 rounded-md font-urdu text-base shrink-0 rotate-[-5deg]">
            {cat.urduStamp}
          </span>
        </div>

        {/* Dotted leader menu list */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[380px]">
          {items.map((item) => {
            const activeVariant = getActiveBookVariant(item);
            const displayName = getCategoryDisplayName(item, cat.id, lang);
            const displayPrice = activeVariant ? activeVariant.price : item.price;

            return (
              <div
                key={`${cat.id}-${item.id}`}
                className="group flex items-start justify-between gap-2 text-xs"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-bold text-[#1E1414] shrink-0">
                      {displayName}
                    </span>
                    {item.isChefPick && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F5C518]/35 text-[#7A0E2A] text-[9px] font-bold uppercase tracking-wider shrink-0">
                        {lang === 'ar' ? 'اختيار الشيف' : "Chef's pick"}
                      </span>
                    )}
                    <span
                      className="flex-1 border-b border-dotted border-[#7A6A62]/45 translate-y-[-3px]"
                      aria-hidden="true"
                    />
                    <span className="font-bold text-[#7A0E2A] tabular-nums shrink-0">
                      {formatPrice(displayPrice, lang)}
                    </span>
                  </div>
                  {item.descEn && (
                    <p className="text-[11px] text-[#7A6A62] line-clamp-1 mt-0.5">
                      {lang === 'ar' ? item.descAr : item.descEn}
                    </p>
                  )}
                  {item.variants && item.variants.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {item.variants.map((variant) => {
                        const selected = activeVariant?.labelEn === variant.labelEn;
                        return (
                          <button
                            key={variant.labelEn}
                            type="button"
                            onClick={() =>
                              setSelectedBookVariants((prev) => ({
                                ...prev,
                                [item.id]: variant.labelEn,
                              }))
                            }
                            aria-pressed={selected}
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#7A0E2A] text-[#F5C518] border-[#7A0E2A]'
                                : 'bg-[#FBF7F2] text-[#7A0E2A] border-[#7A0E2A]/20 hover:border-[#7A0E2A]/50'
                            }`}
                          >
                            {lang === 'ar' ? variant.labelAr : variant.labelEn}{' '}
                            {variant.price.toFixed(3)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onAddToTable(item, 1, activeVariant)}
                  className="w-6 h-6 rounded-full bg-[#7A0E2A]/10 text-[#7A0E2A] hover:bg-[#F5C518] hover:text-[#1E1414] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label={`Add ${displayName}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section id="open-book" className="py-16 sm:py-24 bg-[#FBF7F2] overflow-hidden">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#B0123F] mb-2">
            {lang === 'ar' ? '— القائمة الكاملة' : '— THE MENU'}
          </p>
          <h2 className="font-display text-5xl sm:text-7xl uppercase leading-none text-[#7A0E2A]">
            {lang === 'ar' ? 'افتح ' : 'OPEN THE '}
            <span className="text-[#F5C518] drop-shadow-[0_2px_0_#7A0E2A]">
              {lang === 'ar' ? 'الكتاب' : 'BOOK'}
            </span>
          </h2>
        </div>

        {/* Desktop 2-page 3D hardcover book */}
        <div className="hidden md:flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={stepPrev}
            disabled={spreadIdx === 0}
            className="w-12 h-12 rounded-full border border-[#7A0E2A]/25 bg-white text-[#7A0E2A] flex items-center justify-center hover:bg-[#F5C518] hover:border-[#F5C518] disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            aria-label="Previous spread"
          >
            <ArrowLeft className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>

          <div
            className="w-full max-w-[960px] h-[540px] perspective-2000 relative"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(delta) > 45) {
                delta < 0 ? stepNext() : stepPrev();
              }
              touchStartX.current = null;
            }}
          >
            {/* Hardcover spine frame */}
            <div className="w-full h-full rounded-[26px] p-2.5 bg-[#4B0919] shadow-[0_32px_70px_rgba(42,10,14,0.34)] relative">
              <AnimatePresence mode="wait" custom={flipDirection}>
                <motion.div
                  key={`spread-${currentSpread.id}`}
                  custom={flipDirection}
                  initial={{
                    rotateY: flipDirection > 0 ? 18 : -18,
                    opacity: 0.4,
                    scale: 0.98,
                  }}
                  animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                  exit={{
                    rotateY: flipDirection > 0 ? -18 : 18,
                    opacity: 0.4,
                    scale: 0.98,
                  }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full grid grid-cols-2 rounded-[18px] overflow-hidden relative preserve-3d"
                >
                  {/* Center book crease shadow */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/15 via-black/25 to-black/15 z-20"
                    aria-hidden="true"
                  />
                  <div className="h-full overflow-hidden">{renderLeftPage(currentSpread)}</div>
                  <div className="h-full overflow-hidden">{renderRightPage(currentSpread)}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <button
            type="button"
            onClick={stepNext}
            disabled={spreadIdx === spreads.length - 1}
            className="w-12 h-12 rounded-full border border-[#7A0E2A]/25 bg-white text-[#7A0E2A] flex items-center justify-center hover:bg-[#F5C518] hover:border-[#F5C518] disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            aria-label="Next spread"
          >
            <ArrowRight className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Mobile single-page flip */}
        <div
          className="md:hidden"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(delta) > 40) {
              delta < 0 ? stepMobileNext() : stepMobilePrev();
            }
            touchStartX.current = null;
          }}
        >
          <div className="rounded-[24px] p-2 bg-[#4B0919] shadow-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={`mob-${currentSpread.id}-${mobilePageSide}`}
                initial={{ opacity: 0, rotateY: flipDirection > 0 ? 15 : -15 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: flipDirection > 0 ? -15 : 15 }}
                transition={{ duration: 0.28 }}
                className="h-[460px] rounded-[16px] overflow-hidden"
              >
                {currentSpread.type === 'cover'
                  ? renderRightPage(currentSpread)
                  : mobilePageSide === 'left'
                  ? renderLeftPage(currentSpread)
                  : renderRightPage(currentSpread)}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between mt-4 px-2">
            <button
              type="button"
              onClick={stepMobilePrev}
              className="px-4 py-2 rounded-full border border-[#7A0E2A]/25 text-xs font-bold text-[#7A0E2A]"
            >
              {lang === 'ar' ? 'السابق' : 'Prev page'}
            </button>
            <span className="text-xs font-mono text-[#7A6A62]">
              {spreadIdx + 1} / {spreads.length}
            </span>
            <button
              type="button"
              onClick={stepMobileNext}
              className="px-4 py-2 rounded-full bg-[#F5C518] text-xs font-bold text-[#1E1414]"
            >
              {lang === 'ar' ? 'التالي' : 'Next page'}
            </button>
          </div>
        </div>

        {/* Bottom chapter bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar justify-start lg:justify-center mt-8 pb-2">
          {spreads.map((sp, idx) => {
            const active = idx === spreadIdx;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => goToSpread(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#7A0E2A] text-[#F5C518]'
                    : 'bg-[#F3E6D3] text-[#1E1414] hover:bg-[#e5d2b8]'
                }`}
              >
                {lang === 'ar' ? sp.labelAr : sp.labelEn}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
