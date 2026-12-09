import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Language, SITE_DATA } from '../data/site';
import { DishVisual } from './BrandMark';
import { MENU_ITEMS } from '../data/menu';

interface KitchenAndDiningProps {
  lang: Language;
  onSeeMenu: () => void;
}

export const KitchenAndDining: React.FC<KitchenAndDiningProps> = ({ lang, onSeeMenu }) => {
  const [activeStrip, setActiveStrip] = useState(0);

  const strips = [
    {
      id: 'family-hall',
      titleEn: 'Upstairs family hall',
      titleAr: 'صالة العائلات العلوية',
      subtitleEn: 'Private booth & group tables',
      subtitleAr: 'جلسات عائلية مريحة ومجهزة للمجموعات',
      image: SITE_DATA.photos.interior,
      dishId: null,
    },
    {
      id: 'breakfast-spread',
      titleEn: 'Breakfast',
      titleAr: 'فطور الصباح',
      subtitleEn: 'Halwa puri, paratha & chai from 6 AM',
      subtitleAr: 'حلوى بوري وباراثا طازجة من 6 صباحاً',
      image: '/images/breakfast-spread.png',
      dishId: null,
    },
    {
      id: 'welcome-team',
      titleEn: 'Riffa East storefront',
      titleAr: 'واجهتنا في الرفاع الشرقي',
      subtitleEn: 'Warm hospitality & kitchen crew',
      subtitleAr: 'فريق المطبخ والضيافة في خدمتكم',
      image: SITE_DATA.photos.teamFront,
      dishId: null,
    },
    {
      id: 'karahi-wok',
      titleEn: 'Karahi',
      titleAr: 'الكراهي',
      subtitleEn: 'Sizzling iron wok over high flame',
      subtitleAr: 'كراهي حديدي طازج على نار عالية',
      image: '/images/kitchen-karahi-fire.png',
      dishId: 'chicken-karahi',
    },
    {
      id: 'tandoor-grill',
      titleEn: 'Tandoor',
      titleAr: 'التندور والمشويات',
      subtitleEn: 'Charcoal tikka & hand-slapped naan',
      subtitleAr: 'تكا على الفحم وخبز نان بالتنور',
      image: '/images/kitchen-tandoor.png',
      dishId: 'mix-grill-meal',
    },
    {
      id: 'biryani-dum',
      titleEn: 'Dum Biryani',
      titleAr: 'برياني دم',
      subtitleEn: 'Saffron basmati sealed in aroma',
      subtitleAr: 'أرز بسمتي بالزعفران والتوابل',
      image: null,
      dishId: 'chicken-biryani',
    },
  ];

  return (
    <div className="bg-[#FBF7F2] py-8 sm:py-14 space-y-20 sm:space-y-24">
      {/* 4.6 From our kitchen cinematic banner */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-[#2A0A0E] min-h-[420px] sm:min-h-[500px] flex items-end shadow-[0_24px_65px_rgba(42,10,14,0.28)]">
          <motion.img
            src={SITE_DATA.photos.teamFront}
            alt={
              lang === 'ar'
                ? 'فريق مطعم عرفان باكستاني في الرفاع الشرقي'
                : 'Irfan Pakistani Restaurant team and kitchen storefront in Riffa East'
            }
            loading="lazy"
            referrerPolicy="no-referrer"
            initial={{ scale: 1.08 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1414]/95 via-[#2A0A0E]/65 to-[#2A0A0E]/30" />

          <div className="relative z-10 p-6 sm:p-12 lg:p-14 max-w-3xl text-[#F3E6D3]">
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#F5C518] mb-3">
              {lang === 'ar' ? '— من مطبخنا' : '— THE KITCHEN'}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] leading-[0.95] uppercase text-balance mb-4">
              {lang === 'ar'
                ? 'كراهي على نار هادئة، نار التنور، وطعم البيت الأصيل'
                : 'SLOW-COOKED KARAHI, TANDOOR FIRE, HOME-STYLE TASTE'}
            </h2>
            <p className="text-sm sm:text-base text-[#F3E6D3]/85 mb-7 max-w-xl">
              {lang === 'ar'
                ? 'طازج يومياً، حلال 100%، مطهو على الطريقة الباكستانية الأصيلة.'
                : 'Fresh every day, halal, cooked the Pakistani way.'}
            </p>
            <button
              type="button"
              onClick={onSeeMenu}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] active:scale-[0.97] transition-all cursor-pointer group"
            >
              <span>{lang === 'ar' ? 'تصفح القائمة' : 'See the menu'}</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                  lang === 'ar' ? 'rotate-180 group-hover:-translate-x-0.5' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 4.7 Dining at Irfan photo accordion */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#B0123F] mb-2">
              {lang === 'ar' ? '— الأجواء والضيافة' : '— THE EXPERIENCE'}
            </p>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-[4.75rem] leading-[0.95] uppercase text-[#7A0E2A]">
              {lang === 'ar' ? 'الضيافة في مطعم عرفان' : 'DINING AT IRFAN'}
            </h2>
          </div>
          <p className="text-sm text-[#7A6A62] max-w-sm">
            {lang === 'ar'
              ? 'مرر أو اضغط على أي بطاقة لاستكشاف صالات الطعام وأطباقنا المميزة.'
              : 'Hover or tap any panel to explore our dining halls and signature stations.'}
          </p>
        </div>

        {/* Desktop interactive accordion strips */}
        <div className="hidden md:flex gap-3 h-[430px]">
          {strips.map((strip, idx) => {
            const isExpanded = activeStrip === idx;
            const dish = strip.dishId ? MENU_ITEMS.find((m) => m.id === strip.dishId) : null;

            return (
              <button
                key={strip.id}
                type="button"
                onMouseEnter={() => setActiveStrip(idx)}
                onClick={() => setActiveStrip(idx)}
                className={`relative rounded-[26px] overflow-hidden text-left rtl:text-right transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7A0E2A] ${
                  isExpanded ? 'flex-[3.4]' : 'flex-1'
                } bg-[#2A0A0E]`}
              >
                {strip.image ? (
                  <img
                    src={strip.image}
                    alt={lang === 'ar' ? strip.titleAr : strip.titleEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#7A0E2A] via-[#4A0B1B] to-[#2A0A0E] flex items-center justify-center p-6">
                    {dish && (
                      <div className={`transition-transform duration-500 ${isExpanded ? 'scale-110' : 'scale-75 opacity-70'}`}>
                        <DishVisual item={dish} lang={lang} variant="bowl" surface="dark" sizeClass="w-48 h-48" />
                      </div>
                    )}
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1414]/90 via-[#1E1414]/25 to-transparent" />

                <div className="relative z-10 h-full flex flex-col justify-end p-5 text-[#F3E6D3]">
                  <span className="font-mono text-xs text-[#F5C518] mb-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl uppercase leading-none whitespace-nowrap overflow-hidden text-ellipsis">
                    {lang === 'ar' ? strip.titleAr : strip.titleEn}
                  </h3>
                  {isExpanded && (
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs sm:text-sm text-[#F3E6D3]/85 mt-1.5"
                    >
                      {lang === 'ar' ? strip.subtitleAr : strip.subtitleEn}
                    </motion.p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile swipeable card stack */}
        <div className="md:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
          {strips.map((strip, idx) => {
            const dish = strip.dishId ? MENU_ITEMS.find((m) => m.id === strip.dishId) : null;
            return (
              <div
                key={strip.id}
                className="snap-center shrink-0 w-[82vw] h-[340px] rounded-[26px] overflow-hidden relative bg-[#2A0A0E] text-[#F3E6D3] shadow-lg"
              >
                {strip.image ? (
                  <img
                    src={strip.image}
                    alt={lang === 'ar' ? strip.titleAr : strip.titleEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#7A0E2A] to-[#2A0A0E] flex items-center justify-center">
                    {dish && <DishVisual item={dish} lang={lang} variant="bowl" surface="dark" sizeClass="w-44 h-44" />}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1414]/90 via-transparent to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-end p-5">
                  <span className="font-mono text-xs text-[#F5C518] mb-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-3xl uppercase">
                    {lang === 'ar' ? strip.titleAr : strip.titleEn}
                  </h3>
                  <p className="text-xs text-[#F3E6D3]/80 mt-1">
                    {lang === 'ar' ? strip.subtitleAr : strip.subtitleEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
