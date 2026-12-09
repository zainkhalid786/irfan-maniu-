import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, Minus, Plus, Users } from 'lucide-react';
import { Language, SITE_DATA } from '../data/site';
import { buildBookingWhatsAppUrl } from '../utils/formatters';
import { TableOrderItem } from './TableBuilder';

interface BookATableProps {
  lang: Language;
  tableItems: TableOrderItem[];
}

export const BookATable: React.FC<BookATableProps> = ({ lang, tableItems }) => {
  // Next 14 days
  const dates = useMemo(() => {
    const list: { key: string; dayShort: string; dateNum: string; fullLabel: string }[] = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      list.push({
        key: d.toISOString().slice(0, 10),
        dayShort: d.toLocaleDateString(lang === 'ar' ? 'ar-BH' : 'en-GB', { weekday: 'short' }),
        dateNum: d.toLocaleDateString(lang === 'ar' ? 'ar-BH' : 'en-GB', {
          day: 'numeric',
          month: 'short',
        }),
        fullLabel: d.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }),
      });
    }
    return list;
  }, [lang]);

  // 6:00 AM to 11:30 PM in 30-min steps
  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    for (let mins = 6 * 60; mins <= 23 * 60 + 30; mins += 30) {
      const h24 = Math.floor(mins / 60);
      const m = mins % 60;
      const period = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      slots.push(`${h12}:${String(m).padStart(2, '0')} ${period}`);
    }
    return slots;
  }, []);

  const seatingOptions = [
    {
      id: 'ground' as const,
      labelEn: 'Ground floor',
      labelAr: 'الطابق الأرضي',
      shortEn: 'Ground floor',
      shortAr: 'الطابق الأرضي',
      photo: SITE_DATA.photos.breakfastGuests,
    },
    {
      id: 'family' as const,
      labelEn: 'Family hall (upstairs)',
      labelAr: 'صالة العائلات (الطابق العلوي)',
      shortEn: 'Family hall',
      shortAr: 'صالة العائلات',
      photo: SITE_DATA.photos.interior,
    },
    {
      id: 'outdoor' as const,
      labelEn: 'Outdoor seating',
      labelAr: 'الجلسات الخارجية',
      shortEn: 'Outdoor seating',
      shortAr: 'الجلسات الخارجية',
      photo: SITE_DATA.photos.teamFront,
    },
  ];

  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedTime, setSelectedTime] = useState('8:00 PM');
  const [selectedSeating, setSelectedSeating] = useState<'ground' | 'family' | 'outdoor'>(
    seatingOptions[1].id
  );
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [guests, setGuests] = useState(4);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [includePreOrder, setIncludePreOrder] = useState(true);

  const chosenDate = dates[selectedDateIdx] ?? dates[0];
  const chosenSeatingObj =
    seatingOptions.find((s) => s.id === selectedSeating) ?? seatingOptions[0];
  const areaTables = SITE_DATA.bookingTableRanges[selectedSeating] ?? [];

  const bookingUrl = buildBookingWhatsAppUrl({
    dateLabel: chosenDate.fullLabel,
    time: selectedTime,
    guests,
    seating: chosenSeatingObj.labelEn,
    tableNumber: selectedTable,
    name,
    phone,
    preOrderItems: includePreOrder ? tableItems : [],
  });

  return (
    <section id="book-table" className="py-12 sm:py-20 bg-[#FBF7F2]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="rounded-[30px] sm:rounded-[38px] bg-[#7A0E2A] text-[#F3E6D3] p-5 sm:p-10 lg:p-12 shadow-[0_28px_75px_rgba(42,10,14,0.28)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Guests dining photo + ticket-style YOUR TABLE card overlay */}
          <div className="lg:col-span-5 relative rounded-[24px] overflow-hidden min-h-[340px] lg:min-h-full bg-[#2A0A0E]">
            <img
              src={SITE_DATA.photos.breakfastGuests}
              alt={
                lang === 'ar'
                  ? 'ضيوف يستمتعون بالفطور في مطعم عرفان'
                  : 'Guests enjoying Pakistani breakfast at Irfan Restaurant'
              }
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1414]/95 via-[#1E1414]/35 to-transparent" />

            {/* Ticket-style YOUR TABLE overlay */}
            <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-7">
              <div className="bg-[#F3E6D3] text-[#1E1414] rounded-2xl p-4 sm:p-5 shadow-xl border border-dashed border-[#7A0E2A]/30">
                <div className="flex items-center justify-between border-b border-dashed border-[#7A0E2A]/25 pb-2.5 mb-3">
                  <span className="font-display text-xl uppercase text-[#7A0E2A]">
                    {lang === 'ar' ? 'تذكرة حجزك' : 'YOUR TABLE'}
                  </span>
                  <span className="font-mono text-xs text-[#7A6A62]">RIFFA EAST</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#7A6A62] block">
                      {lang === 'ar' ? 'التاريخ' : 'DATE'}
                    </span>
                    <span className="font-bold text-[#1E1414]">
                      {chosenDate.dayShort} {chosenDate.dateNum}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#7A6A62] block">
                      {lang === 'ar' ? 'الوقت' : 'TIME'}
                    </span>
                    <span className="font-bold text-[#1E1414] tabular-nums">{selectedTime}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#7A6A62] block">
                      {lang === 'ar' ? 'الضيوف' : 'GUESTS'}
                    </span>
                    <span className="font-bold text-[#1E1414] tabular-nums">
                      {guests} {lang === 'ar' ? 'أشخاص' : 'guests'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#7A6A62] block">
                      {lang === 'ar' ? 'المكان' : 'SEATING'}
                    </span>
                    <span className="font-bold text-[#7A0E2A]">
                      {lang === 'ar' ? chosenSeatingObj.shortAr : chosenSeatingObj.shortEn}
                      {selectedTable !== null
                        ? lang === 'ar'
                          ? ` · طاولة ${selectedTable}`
                          : ` · Table ${selectedTable}`
                        : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking controls */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#F5C518] mb-2">
                {lang === 'ar' ? '— احجز مكانك' : '— RESERVATIONS'}
              </p>
              <h2 className="font-display text-5xl sm:text-6xl uppercase leading-none">
                {lang === 'ar' ? 'احجز طاولة.' : 'BOOK A TABLE.'}
              </h2>
            </div>

            {/* Date chips (14 days) */}
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F3E6D3]/80 mb-2.5">
                <Calendar className="w-3.5 h-3.5 text-[#F5C518]" />
                <span>{lang === 'ar' ? 'اختر التاريخ' : 'Select date'}</span>
              </label>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {dates.map((d, idx) => {
                  const active = idx === selectedDateIdx;
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setSelectedDateIdx(idx)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5C518] text-[#1E1414]'
                          : 'bg-[#2A0A0E]/55 text-[#F3E6D3] hover:bg-[#2A0A0E]'
                      }`}
                    >
                      <span className="block text-[10px] opacity-80">{d.dayShort}</span>
                      <span>{d.dateNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time chips (6:00 AM - 11:30 PM) */}
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F3E6D3]/80 mb-2.5">
                <Clock className="w-3.5 h-3.5 text-[#F5C518]" />
                <span>
                  {lang === 'ar' ? 'اختر الوقت (فطور، غداء، عشاء)' : 'Select time (6:00 AM – 11:30 PM)'}
                </span>
              </label>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {timeSlots.map((slot) => {
                  const active = slot === selectedTime;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5C518] text-[#1E1414]'
                          : 'bg-[#2A0A0E]/55 text-[#F3E6D3] hover:bg-[#2A0A0E]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Seating cards */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F3E6D3]/80 mb-2.5">
                {lang === 'ar' ? 'اختر منطقة الجلوس' : 'Seating area'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {seatingOptions.map((opt) => {
                  const active = opt.id === selectedSeating;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedSeating(opt.id);
                        setSelectedTable(null);
                      }}
                      className={`rounded-2xl p-2.5 flex items-center gap-3 text-left rtl:text-right border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F5C518] text-[#1E1414] border-[#F5C518]'
                          : 'bg-[#2A0A0E]/55 text-[#F3E6D3] border-[#F3E6D3]/15 hover:border-[#F5C518]/50'
                      }`}
                    >
                      <img
                        src={opt.photo}
                        alt={lang === 'ar' ? opt.labelAr : opt.labelEn}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <span className="text-xs font-bold leading-snug">
                        {lang === 'ar' ? opt.labelAr : opt.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Optional table number selector for chosen seating area */}
              <div className="mt-4 rounded-2xl bg-[#2A0A0E]/45 border border-[#F3E6D3]/15 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F3E6D3]/90">
                    {lang === 'ar'
                      ? 'اختر رقم الطاولة (اختياري)'
                      : 'Choose your table (optional)'}
                  </p>
                  {selectedTable !== null && (
                    <span className="text-xs font-bold text-[#F5C518] tabular-nums">
                      {lang === 'ar' ? `طاولة ${selectedTable}` : `Table ${selectedTable}`}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTable(null)}
                    aria-pressed={selectedTable === null}
                    className={`px-3.5 h-9 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      selectedTable === null
                        ? 'bg-[#F5C518] text-[#1E1414] border-[#F5C518] shadow-sm'
                        : 'bg-[#F3E6D3] text-[#7A0E2A] border-[#7A0E2A] hover:border-[#F5C518]'
                    }`}
                  >
                    {lang === 'ar' ? 'بدون تفضيل' : 'No preference'}
                  </button>

                  {areaTables.map((num) => {
                    const active = selectedTable === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setSelectedTable(num)}
                        aria-pressed={active}
                        className={`w-9 h-9 rounded-full text-xs font-bold tabular-nums border transition-all cursor-pointer flex items-center justify-center ${
                          active
                            ? 'bg-[#F5C518] text-[#1E1414] border-[#F5C518] shadow-sm scale-105'
                            : 'bg-[#F3E6D3] text-[#7A0E2A] border-[#7A0E2A] hover:border-[#F5C518]'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Guests, Name, Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#2A0A0E]/55 border border-[#F3E6D3]/15 px-4 py-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Users className="w-3.5 h-3.5 text-[#F5C518]" />
                  <span>{lang === 'ar' ? 'الضيوف' : 'Guests'}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="w-6 h-6 rounded-full bg-[#F3E6D3]/15 flex items-center justify-center cursor-pointer"
                    aria-label="Decrease guests"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-bold text-sm tabular-nums w-5 text-center">{guests}</span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(20, g + 1))}
                    className="w-6 h-6 rounded-full bg-[#F3E6D3]/15 flex items-center justify-center cursor-pointer"
                    aria-label="Increase guests"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Your name'}
                className="rounded-2xl bg-[#2A0A0E]/55 border border-[#F3E6D3]/20 px-4 py-3 text-xs text-[#F3E6D3] placeholder:text-[#F3E6D3]/50 focus:outline-2 focus:outline-[#F5C518]"
              />

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'ar' ? 'رقم الهاتف (+973)' : 'Phone (+973)'}
                className="rounded-2xl bg-[#2A0A0E]/55 border border-[#F3E6D3]/20 px-4 py-3 text-xs text-[#F3E6D3] placeholder:text-[#F3E6D3]/50 focus:outline-2 focus:outline-[#F5C518]"
              />
            </div>

            {/* Pre-order from your table */}
            <div className="rounded-2xl bg-[#2A0A0E]/45 border border-[#F3E6D3]/15 p-3.5 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePreOrder}
                  onChange={(e) => setIncludePreOrder(e.target.checked)}
                  className="w-4 h-4 accent-[#F5C518]"
                />
                <span>
                  {lang === 'ar'
                    ? `تضمين الطلب المسبق من طاولتك (${tableItems.reduce((s, i) => s + i.qty, 0)} أصناف)`
                    : `Pre-order from your table (${tableItems.reduce((s, i) => s + i.qty, 0)} items selected)`}
                </span>
              </label>
            </div>

            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] active:scale-[0.98] transition-all shadow-lg"
            >
              <span>{lang === 'ar' ? 'اطلب حجز طاولتي عبر واتساب' : 'Request my table'}</span>
              <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
