import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Plus, ZoomIn } from 'lucide-react';
import { CategoryId, MENU_ITEMS, MenuItem, MenuItemVariant } from '../data/menu';
import { Language, SITE_DATA } from '../data/site';
import { formatPrice } from '../utils/formatters';
import { DishVisual } from './BrandMark';

interface DrinksAndOffersProps {
  lang: Language;
  onAddToTable: (item: MenuItem, qty?: number, variant?: MenuItemVariant) => void;
  onJumpToCategory: (category: CategoryId) => void;
  onOpenLightbox: (item: MenuItem, rect: DOMRect) => void;
}

export const DrinksAndOffers: React.FC<DrinksAndOffersProps> = ({
  lang,
  onAddToTable,
  onJumpToCategory,
  onOpenLightbox,
}) => {
  const [offerIdx, setOfferIdx] = useState(0);

  const featuredDrinks = useMemo(() => {
    const ids = [
      'fresh-mango-mojito',
      'rose-lassi',
      'blue-lagoon',
      'mango-lassi',
      'lime-mint-mojito',
      'strawberry-mojito',
      'pina-colada',
      'dry-fruit-lassi',
    ];
    return ids
      .map((id) => MENU_ITEMS.find((m) => m.id === id))
      .filter((m): m is MenuItem => Boolean(m));
  }, []);

  const drinkGradients = [
    'from-[#EA580C] to-[#7A0E2A]',
    'from-[#BE185D] to-[#4D0B1B]',
    'from-[#0284C7] to-[#1E3A5F]',
    'from-[#D97706] to-[#581C0C]',
    'from-[#15803D] to-[#14532D]',
    'from-[#E11D48] to-[#4C0519]',
    'from-[#CA8A04] to-[#422006]',
    'from-[#9A3412] to-[#2A0A0E]',
  ];

  // Auto-slide offers every 5 seconds
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setOfferIdx((prev) => (prev + 1) % SITE_DATA.offers.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const currentOffer = SITE_DATA.offers[offerIdx];

  const moments: {
    id: string;
    tagEn: string;
    tagAr: string;
    titleEn: string;
    titleAr: string;
    category: CategoryId;
    sampleId: string;
    photo?: string;
  }[] = [
    {
      id: 'm1',
      tagEn: '6:00 AM – 11:00 AM',
      tagAr: '6:00 ص – 11:00 ص',
      titleEn: 'Morning: Halwa Puri & Paratha',
      titleAr: 'الصباح: حلوى بوري وباراثا',
      category: 'breakfast',
      sampleId: 'halwa-puri',
      photo: SITE_DATA.photos.breakfastGuests,
    },
    {
      id: 'm2',
      tagEn: '12:00 PM – 4:00 PM',
      tagAr: '12:00 م – 4:00 م',
      titleEn: 'Lunch: Karahi & Biryani',
      titleAr: 'الغداء: كراهي وبرياني',
      category: 'chicken',
      sampleId: 'chicken-karahi',
    },
    {
      id: 'm3',
      tagEn: '4:00 PM – 7:00 PM',
      tagAr: '4:00 م – 7:00 م',
      titleEn: 'Evening: Chai & Chaat',
      titleAr: 'المساء: شاي وشات',
      category: 'chaat',
      sampleId: 'gol-gappay',
      photo: '/images/chai.png',
    },
    {
      id: 'm4',
      tagEn: '7:00 PM – 11:30 PM',
      tagAr: '7:00 م – 11:30 م',
      titleEn: 'Night: BBQ & Grill',
      titleAr: 'الليل: مشويات وتندور',
      category: 'grill',
      sampleId: 'chapli-kabab',
    },
    {
      id: 'm5',
      tagEn: 'FRI & SAT',
      tagAr: 'الجمعة والسبت',
      titleEn: 'Weekend: Family Feast',
      titleAr: 'عطلة الأسبوع: وليمة العائلة',
      category: 'rice',
      sampleId: 'large-chicken-biryani',
      photo: '/images/family-feast.png',
    },
    {
      id: 'm6',
      tagEn: 'TILL 11:50 PM',
      tagAr: 'حتى 11:50 م',
      titleEn: 'Late-night bites',
      titleAr: 'وجبات آخر الليل',
      category: 'naan',
      sampleId: 'qeema-naan',
    },
  ];

  return (
    <div className="bg-[#FBF7F2] space-y-20 py-12 sm:py-16">
      {/* 4.11 WILDLY REFRESHING Drinks Carousel */}
      <section id="drinks-bar" className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#B0123F] mb-2">
              {lang === 'ar' ? '— ركن المشروبات المنعشة' : '— THE MOJITO & LASSI BAR'}
            </p>
            <h2 className="font-display text-5xl sm:text-7xl uppercase leading-[0.94] text-[#7A0E2A]">
              {lang === 'ar' ? 'منعشة بشكل لا يصدق.' : 'MUCH TOO DELICIOUS.'}
            </h2>
          </div>
          <p className="text-sm text-[#7A6A62] max-w-sm">
            {lang === 'ar'
              ? 'اسحب أفقياً واختر مشروبك البارد المفضل لإضافته لطاولتك.'
              : 'Swipe through our chilled house mojitos and hand-churned Punjabi lassis.'}
          </p>
        </div>

        <div className="flex items-stretch gap-5 overflow-x-auto no-scrollbar py-6 px-2">
          {featuredDrinks.map((drink, idx) => {
            const tilt = idx % 2 === 0 ? '-rotate-2' : 'rotate-2';
            const grad = drinkGradients[idx % drinkGradients.length];
            return (
              <div
                key={drink.id}
                className={`group shrink-0 w-[235px] sm:w-[260px] h-[360px] rounded-[28px] bg-gradient-to-br ${grad} text-[#F3E6D3] p-5 flex flex-col justify-between relative shadow-[0_18px_40px_rgba(42,10,14,0.2)] transition-all duration-300 ${tilt} hover:rotate-0 hover:-translate-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#F5C518]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToTable(drink, 1)}
                    className="w-9 h-9 rounded-full bg-[#F5C518] text-[#1E1414] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer shadow"
                    aria-label={`Add ${drink.nameEn}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="my-auto flex justify-center">
                  <button
                    type="button"
                    onClick={(e) =>
                      onOpenLightbox(drink, e.currentTarget.getBoundingClientRect())
                    }
                    aria-label={
                      lang === 'ar'
                        ? `عرض صورة أكبر لـ ${drink.nameAr}`
                        : `View larger image of ${drink.nameEn}`
                    }
                    className="group/zoom relative cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-[#F5C518]"
                  >
                    <DishVisual
                      item={drink}
                      lang={lang}
                      variant="bowl"
                      sizeClass="w-36 h-36 transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className="opacity-0 group-hover/zoom:opacity-100 transition-opacity absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#2A0A0E]/85 text-[#F5C518] flex items-center justify-center shadow pointer-events-none"
                      aria-hidden="true"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>

                <div>
                  <h3 className="font-display text-2xl uppercase leading-tight text-[#F3E6D3]">
                    {lang === 'ar' ? drink.nameAr : drink.nameEn}
                  </h3>
                  <p className="font-bold text-sm text-[#F5C518] tabular-nums mt-1">
                    {formatPrice(drink.price, lang)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4.12 Offers slider */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="rounded-[28px] sm:rounded-[34px] bg-[#7A0E2A] text-[#F3E6D3] p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl min-h-[135px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentOffer.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#F5C518] mb-2">
                    {lang === 'ar' ? currentOffer.eyebrowAr : currentOffer.eyebrowEn}
                  </p>
                  <h3 className="font-display text-3xl sm:text-5xl uppercase leading-none mb-3">
                    {lang === 'ar' ? currentOffer.titleAr : currentOffer.titleEn}
                  </h3>
                  <p className="text-sm text-[#F3E6D3]/85">
                    {lang === 'ar' ? currentOffer.descAr : currentOffer.descEn}
                  </p>
                </motion.div>
              </AnimatePresence>
              <p className="mt-3 text-xs font-semibold text-[#F5C518] tabular-nums">
                {lang === 'ar'
                  ? `الحد الأدنى للطلب للتوصيل ${SITE_DATA.delivery.minimumOrderBhd.toFixed(3)} د.ب`
                  : `Minimum order for delivery BHD ${SITE_DATA.delivery.minimumOrderBhd.toFixed(3)}`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
              {currentOffer.categoryFilter ? (
                <button
                  type="button"
                  onClick={() =>
                    onJumpToCategory(currentOffer.categoryFilter as CategoryId)
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] cursor-pointer"
                >
                  <span>{lang === 'ar' ? 'اطلب العرض' : 'Explore offer'}</span>
                  <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <a
                  href={`https://wa.me/${SITE_DATA.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Irfan Pakistani Restaurant, I'd like to ask about: ${currentOffer.titleEn}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055]"
                >
                  <span>{lang === 'ar' ? 'اسألنا عبر واتساب' : 'Ask us on WhatsApp'}</span>
                  <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </a>
              )}

              <div className="flex items-center gap-2">
                {SITE_DATA.offers.map((off, idx) => (
                  <button
                    key={off.id}
                    type="button"
                    onClick={() => setOfferIdx(idx)}
                    aria-label={`Show offer ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === offerIdx ? 'w-7 bg-[#F5C518]' : 'w-2 bg-[#F3E6D3]/35'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4.13 EVERY MEAL HAS A MOMENT panel */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="rounded-[30px] sm:rounded-[38px] bg-[#2A0A0E] text-[#F3E6D3] p-6 sm:p-10 lg:p-12 shadow-2xl">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#F5C518] mb-2">
              {lang === 'ar' ? 'في مطعم عرفان، طوال اليوم' : 'AT IRFAN, ALL DAY'}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-none">
              {lang === 'ar' ? 'لكل وجبة لحظتها الخاصة.' : 'EVERY MEAL HAS A MOMENT.'}
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {moments.map((moment) => {
              const sampleItem =
                MENU_ITEMS.find((m) => m.id === moment.sampleId) ?? MENU_ITEMS[0];
              return (
                <div
                  key={moment.id}
                  className="shrink-0 w-[260px] sm:w-[290px] rounded-[24px] bg-[#7A0E2A] overflow-hidden border border-[#F3E6D3]/10 flex flex-col justify-between group hover:-translate-y-1.5 transition-transform duration-300"
                >
                  <div className="h-44 relative bg-[#4B0919] overflow-hidden flex items-center justify-center">
                    {moment.photo ? (
                      <img
                        src={moment.photo}
                        alt={lang === 'ar' ? moment.titleAr : moment.titleEn}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <DishVisual
                        item={sampleItem}
                        lang={lang}
                        variant="bowl"
                        surface="dark"
                        sizeClass="w-32 h-32 group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#7A0E2A]/85 via-transparent to-transparent" />
                  </div>

                  <div className="p-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#F5C518] block mb-1">
                        {lang === 'ar' ? moment.tagAr : moment.tagEn}
                      </span>
                      <h3 className="font-display text-2xl uppercase leading-tight">
                        {lang === 'ar' ? moment.titleAr : moment.titleEn}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onJumpToCategory(moment.category)}
                      className="w-10 h-10 rounded-full bg-[#F5C518] text-[#1E1414] flex items-center justify-center shrink-0 hover:scale-105 cursor-pointer"
                      aria-label={`Explore ${moment.titleEn}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
