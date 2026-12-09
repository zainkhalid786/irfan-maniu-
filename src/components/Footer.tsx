import React from 'react';
import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Language, SITE_DATA } from '../data/site';
import { IrfanLogo, WavyDivider } from './BrandMark';

export const Footer: React.FC<{ lang: Language }> = ({ lang }) => {
  const services = lang === 'ar' ? SITE_DATA.servicesAr : SITE_DATA.servicesEn;
  const goodToKnow = lang === 'ar' ? SITE_DATA.goodToKnowAr : SITE_DATA.goodToKnowEn;

  return (
    <footer id="visit-footer" className="relative bg-[#7A0E2A] text-[#F3E6D3]">
      <WavyDivider topColor="#FBF7F2" bottomColor="#7A0E2A" />

      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 pt-10 pb-20 lg:pb-12">
        {/* Top brand headline */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#F3E6D3]/15">
          <div>
            <IrfanLogo className="mb-4" />
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-[0.95] text-[#F3E6D3] max-w-xl">
              {lang === 'ar'
                ? 'لنتشارك وجبة شهية معاً.'
                : "LET'S SHARE A MEAL TOGETHER."}
            </h2>
          </div>

          <a
            href={SITE_DATA.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] self-start md:self-auto"
          >
            <MapPin className="w-4 h-4" />
            <span>{lang === 'ar' ? 'احصل على الاتجاهات' : 'Get directions'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main footer columns + embedded Google Map */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-10">
          {/* Visit & Hours */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5C518] mb-2">
                {lang === 'ar' ? 'الموقع' : 'VISIT'}
              </h3>
              <p className="text-sm text-[#F3E6D3]/90 leading-relaxed">
                {lang === 'ar' ? SITE_DATA.addressAr : SITE_DATA.addressEn}
              </p>
              <p className="font-mono text-xs text-[#F3E6D3]/65 mt-1">
                {SITE_DATA.plusCode} · CR {SITE_DATA.crNumber}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5C518] mb-2">
                {lang === 'ar' ? 'ساعات العمل' : 'HOURS'}
              </h3>
              <p className="text-sm text-[#F3E6D3]/90">
                {lang === 'ar' ? SITE_DATA.hoursAr : SITE_DATA.hoursEn}
              </p>
              <p className="text-xs font-semibold text-[#F5C518] mt-2 tabular-nums">
                {lang === 'ar'
                  ? `الحد الأدنى للطلب للتوصيل ${SITE_DATA.delivery.minimumOrderBhd.toFixed(3)} د.ب`
                  : `Minimum order for delivery BHD ${SITE_DATA.delivery.minimumOrderBhd.toFixed(3)}`}
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5C518] mb-2">
              {lang === 'ar' ? 'تواصل معنا' : 'CONTACT'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={`tel:${SITE_DATA.phonePrimary}`}
                  className="inline-flex items-center gap-2 hover:text-[#F5C518] tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>{SITE_DATA.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:+973${SITE_DATA.phoneSecondary.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#F5C518] tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>{SITE_DATA.phoneSecondary}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:+973${SITE_DATA.landline.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#F5C518] tabular-nums text-[#F3E6D3]/80"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>{SITE_DATA.landline}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${SITE_DATA.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#F5C518]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_DATA.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#F5C518]"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>Instagram</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Services & Good to know */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5C518] mb-2">
                {lang === 'ar' ? 'الخدمات' : 'SERVICES'}
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#F3E6D3]/85">
                {services.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5C518] mb-2">
                {lang === 'ar' ? 'معلومات تهمك' : 'GOOD TO KNOW'}
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#F3E6D3]/85">
                {goodToKnow.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl overflow-hidden border border-[#F3E6D3]/20 bg-[#2A0A0E] h-48">
              <iframe
                title="Irfan Pakistani Restaurant Location Map"
                src={SITE_DATA.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-6 border-t border-[#F3E6D3]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F3E6D3]/65">
          <p>
            {lang === 'ar'
              ? '© 2026 مطعم عرفان باكستاني. جميع الحقوق محفوظة.'
              : '© 2026 Irfan Pakistani Restaurant. All rights reserved.'}
          </p>
          <p className="font-urdu text-base text-[#F5C518]/85">مطعم عرفان باكستاني</p>
        </div>
      </div>

      {/* Floating round WhatsApp button bottom-right (lifted slightly on mobile above bottom summary bar) */}
      <a
        href={`https://wa.me/${SITE_DATA.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 w-13 h-13 rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </footer>
  );
};
