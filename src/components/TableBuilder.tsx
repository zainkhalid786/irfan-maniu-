import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  LocateFixed,
  MapPin,
  Minus,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CategoryId,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuItem,
} from '../data/menu';
import { Language, SITE_DATA } from '../data/site';
import {
  buildGoogleMapsPinUrl,
  buildOrderWhatsAppUrl,
  computeDeliveryFee,
  DeliveryAddress,
  DeliveryFieldKey,
  DeliveryPaymentMethod,
  formatPrice,
  validateDeliveryAddress,
} from '../utils/formatters';
import { DishVisual } from './BrandMark';

export interface TableOrderItem {
  item: MenuItem;
  qty: number;
}

interface FlyingOrb {
  id: string;
  item: MenuItem;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export type OrderMode = 'Dine-in' | 'Takeaway' | 'Delivery';

interface TableBuilderProps {
  lang: Language;
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  tableItems: TableOrderItem[];
  onAddItem: (item: MenuItem, qty?: number) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearTable: () => void;
  orderNumber: string;
  orderType: OrderMode;
  onChangeOrderType: (mode: OrderMode) => void;
  tableNumber: number | null;
  onSelectTableNumber: (num: number | null) => void;
  guests: number;
  onChangeGuests: (next: number) => void;
  customerName: string;
  onChangeCustomerName: (val: string) => void;
  customerPhone: string;
  onChangeCustomerPhone: (val: string) => void;
  deliveryAddress: DeliveryAddress;
  onChangeDeliveryAddress: React.Dispatch<React.SetStateAction<DeliveryAddress>>;
  paymentMethod: DeliveryPaymentMethod;
  onChangePaymentMethod: (method: DeliveryPaymentMethod) => void;
  onOpenLightbox: (item: MenuItem, rect: DOMRect) => void;
}

const TABLE_NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

export const TableBuilder: React.FC<TableBuilderProps> = ({
  lang,
  activeCategory,
  onSelectCategory,
  tableItems,
  onAddItem,
  onUpdateQty,
  onRemoveItem,
  onClearTable,
  orderNumber,
  orderType,
  onChangeOrderType,
  tableNumber,
  onSelectTableNumber,
  guests,
  onChangeGuests,
  customerName,
  onChangeCustomerName,
  customerPhone,
  onChangeCustomerPhone,
  deliveryAddress,
  onChangeDeliveryAddress,
  paymentMethod,
  onChangePaymentMethod,
  onOpenLightbox,
}) => {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [flyingOrbs, setFlyingOrbs] = useState<FlyingOrb[]>([]);
  const [tableError, setTableError] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  // Delivery UI states (shared across desktop receipt card and mobile bottom sheet)
  const [isEditingAddress, setIsEditingAddress] = useState<boolean>(
    () => !validateDeliveryAddress(deliveryAddress, 'en').isComplete
  );
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<DeliveryFieldKey, boolean>>
  >({});
  const [areaDropdownOpen, setAreaDropdownOpen] = useState(false);
  const [areaSearch, setAreaSearch] = useState('');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [gpsErrorMsg, setGpsErrorMsg] = useState('');

  const tableSurfaceRef = useRef<HTMLDivElement>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const triggerTableValidation = () => {
    setTableError(true);
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
    });
    const selectors = document.querySelectorAll<HTMLElement>('[data-table-selector="true"]');
    selectors.forEach((el) => {
      if (el.offsetParent !== null) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
    }, 460);
  };

  const markFieldTouched = (field: DeliveryFieldKey) => {
    setTouchedFields((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const markAllDeliveryFieldsTouched = () => {
    setTouchedFields({
      fullName: true,
      mobile: true,
      houseFlat: true,
      building: true,
      road: true,
      block: true,
      area: true,
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setGpsErrorMsg(
        lang === 'ar'
          ? 'تحديد الموقع غير مدعوم في هذا المتصفح'
          : 'Location is not supported in this browser'
      );
      return;
    }
    setGpsStatus('loading');
    setGpsErrorMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus('idle');
        setGpsErrorMsg('');
        onChangeDeliveryAddress((prev) => ({
          ...prev,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }));
      },
      (err) => {
        setGpsStatus('error');
        if (err.code === err.PERMISSION_DENIED) {
          setGpsErrorMsg(
            lang === 'ar'
              ? 'تم رفض إذن الموقع. يرجى السماح بالوصول أو اختيار المنطقة أدناه.'
              : 'Location permission denied. Please allow access or select your area.'
          );
        } else {
          setGpsErrorMsg(
            lang === 'ar'
              ? 'تعذر تحديد موقعك حالياً. يمكنك اختيار المنطقة يدوياً.'
              : 'Could not get your location right now. Please select your area.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const filteredDishes = useMemo(
    () => MENU_ITEMS.filter((m) => m.category === activeCategory),
    [activeCategory]
  );

  const totalItems = useMemo(
    () => tableItems.reduce((sum, entry) => sum + entry.qty, 0),
    [tableItems]
  );

  const totalPrice = useMemo(
    () =>
      tableItems.reduce((sum, entry) => {
        if (entry.item.price === null) return sum;
        return sum + entry.item.price * entry.qty;
      }, 0),
    [tableItems]
  );

  const hasAskUsItems = useMemo(
    () => tableItems.some((entry) => entry.item.price === null),
    [tableItems]
  );

  const handleFlyAdd = (item: MenuItem, event: React.MouseEvent<HTMLButtonElement>) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const btnRect = event.currentTarget.getBoundingClientRect();
    const tableRect = tableSurfaceRef.current?.getBoundingClientRect();

    if (!prefersReduced && tableRect && tableRect.width > 0) {
      const orbId = `${item.id}-${Date.now()}-${Math.random()}`;
      setFlyingOrbs((prev) => [
        ...prev,
        {
          id: orbId,
          item,
          fromX: btnRect.left + btnRect.width / 2,
          fromY: btnRect.top + btnRect.height / 2,
          toX: tableRect.left + tableRect.width / 2,
          toY: tableRect.top + tableRect.height / 2,
        },
      ]);
      window.setTimeout(() => {
        setFlyingOrbs((prev) => prev.filter((o) => o.id !== orbId));
      }, 650);
    }

    onAddItem(item, 1);
  };

  // Craving shortcut row
  const cravings: {
    id: string;
    labelEn: string;
    labelAr: string;
    category: CategoryId;
    sampleItem: MenuItem;
  }[] = useMemo(() => {
    const findOrFallback = (id: string) =>
      MENU_ITEMS.find((m) => m.id === id) ?? MENU_ITEMS[0];
    return [
      { id: 'c-breakfast', labelEn: 'Breakfast', labelAr: 'فطور', category: 'breakfast', sampleItem: findOrFallback('halwa-puri') },
      { id: 'c-paratha', labelEn: 'Paratha', labelAr: 'باراثا', category: 'breakfast', sampleItem: findOrFallback('chicken-paratha-mint') },
      { id: 'c-karahi', labelEn: 'Karahi', labelAr: 'كراهي', category: 'chicken', sampleItem: findOrFallback('chicken-karahi') },
      { id: 'c-biryani', labelEn: 'Biryani', labelAr: 'برياني', category: 'rice', sampleItem: findOrFallback('chicken-biryani') },
      { id: 'c-bbq', labelEn: 'BBQ', labelAr: 'مشويات', category: 'grill', sampleItem: findOrFallback('chapli-kabab') },
      { id: 'c-naan', labelEn: 'Naan', labelAr: 'نان', category: 'naan', sampleItem: findOrFallback('garlic-naan') },
      { id: 'c-chaat', labelEn: 'Chaat', labelAr: 'شات', category: 'chaat', sampleItem: findOrFallback('gol-gappay') },
      { id: 'c-mojitos', labelEn: 'Mojitos', labelAr: 'موهيتو', category: 'mojitos', sampleItem: findOrFallback('fresh-mango-mojito') },
      { id: 'c-lassi', labelEn: 'Lassi', labelAr: 'لاسي', category: 'lassi', sampleItem: findOrFallback('mango-lassi') },
      { id: 'c-family', labelEn: 'Family Deals', labelAr: 'عروض العائلة', category: 'rice', sampleItem: findOrFallback('large-chicken-biryani') },
    ];
  }, []);

  const deliveryValidation = useMemo(
    () => validateDeliveryAddress(deliveryAddress, lang),
    [deliveryAddress, lang]
  );

  const deliveryFeeEstimate = useMemo(
    () => computeDeliveryFee(deliveryAddress),
    [deliveryAddress]
  );

  const filteredAreas = useMemo(() => {
    const q = areaSearch.trim().toLowerCase();
    if (!q) return SITE_DATA.delivery.areas;
    return SITE_DATA.delivery.areas.filter(
      (a) =>
        a.nameEn.toLowerCase().includes(q) || a.nameAr.includes(areaSearch.trim())
    );
  }, [areaSearch]);

  const selectedAreaObj = useMemo(
    () => SITE_DATA.delivery.areas.find((a) => a.nameEn === deliveryAddress.area),
    [deliveryAddress.area]
  );

  const minOrderBhd = SITE_DATA.delivery.minimumOrderBhd;
  const subtotalFils = Math.round(totalPrice * 1000);
  const minOrderFils = Math.round(minOrderBhd * 1000);
  const meetsDeliveryMinimum = subtotalFils >= minOrderFils;
  const remainingForDeliveryBhd = Math.max(0, (minOrderFils - subtotalFils) / 1000);
  const deliveryProgressPct = Math.min(100, Math.round((subtotalFils / minOrderFils) * 100));

  const grandTotal =
    orderType === 'Delivery'
      ? totalPrice + (deliveryFeeEstimate.feeBhd ?? 0)
      : totalPrice;

  const whatsappUrl = buildOrderWhatsAppUrl({
    orderId: orderNumber,
    orderType,
    tableNumber,
    guests,
    customerName,
    customerPhone,
    items: tableItems,
    total: totalPrice,
    hasAskUsItems,
    deliveryAddress: orderType === 'Delivery' ? deliveryAddress : undefined,
    deliveryFeeEstimate: orderType === 'Delivery' ? deliveryFeeEstimate : undefined,
    paymentMethod: orderType === 'Delivery' ? paymentMethod : undefined,
  });

  const canSendWhatsApp =
    tableItems.length > 0 &&
    (orderType === 'Dine-in'
      ? tableNumber !== null
      : orderType === 'Delivery'
        ? meetsDeliveryMinimum && deliveryValidation.isComplete
        : true);

  // Receipt component shared by desktop sticky card and mobile bottom sheet
  const ReceiptContent = (
    <div className="bg-white rounded-[24px] overflow-hidden border border-[#7A0E2A]/12 shadow-[0_18px_45px_rgba(42,10,14,0.12)]">
      {/* Maroon Receipt Header */}
      <div className="bg-[#7A0E2A] text-[#F3E6D3] px-5 py-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5C518] font-bold">
            {lang === 'ar' ? 'طلبك الحالي' : 'YOUR TABLE'}
          </p>
          <h3 className="font-display text-2xl tracking-wide uppercase">
            {totalItems} {lang === 'ar' ? 'أصناف' : totalItems === 1 ? 'ITEM' : 'ITEMS'}
          </h3>
          {orderType === 'Dine-in' && tableNumber !== null && (
            <p className="text-[11px] font-bold text-[#F5C518] mt-0.5">
              {lang === 'ar'
                ? `محلي · طاولة ${tableNumber}`
                : `Dine-in · Table ${tableNumber}`}
            </p>
          )}
        </div>
        <div className="text-right rtl:text-left shrink-0">
          <span className="font-mono text-xs text-[#F3E6D3]/75 block">{orderNumber}</span>
          <span className="text-[11px] text-[#F5C518] font-semibold">
            {guests} {lang === 'ar' ? 'ضيوف' : 'guests'}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Dine-in / Takeaway / Delivery selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3E6D3]/60 rounded-xl">
          {(['Dine-in', 'Takeaway', 'Delivery'] as const).map((mode) => {
            const labelAr =
              mode === 'Dine-in' ? 'محلي' : mode === 'Takeaway' ? 'سفري' : 'توصيل';
            const active = orderType === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  onChangeOrderType(mode);
                  if (mode !== 'Dine-in') {
                    onSelectTableNumber(null);
                    setTableError(false);
                  }
                  if (mode === 'Delivery') {
                    setIsEditingAddress(!deliveryValidation.isComplete);
                  } else {
                    setAreaDropdownOpen(false);
                  }
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#7A0E2A] text-[#F5C518]'
                    : 'text-[#7A6A62] hover:text-[#1E1414]'
                }`}
              >
                {lang === 'ar' ? labelAr : mode}
              </button>
            );
          })}
        </div>

        {/* Dine-in Table Number selector (1–20) */}
        {orderType === 'Dine-in' && (
          <motion.div
            data-table-selector="true"
            animate={
              isShaking
                ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.42 }}
            className="rounded-2xl bg-[#FBF7F2] border border-[#7A0E2A]/12 p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#7A0E2A]">
                {lang === 'ar' ? 'رقم الطاولة' : 'Table number'}
              </span>
              {tableNumber !== null && (
                <span className="text-[11px] font-bold text-[#7A0E2A] tabular-nums">
                  {lang === 'ar' ? `طاولة ${tableNumber}` : `Table ${tableNumber}`}
                </span>
              )}
            </div>

            <div
              dir="ltr"
              className="grid grid-cols-4 lg:grid-cols-5 gap-2"
              role="group"
              aria-label={lang === 'ar' ? 'رقم الطاولة' : 'Table number'}
            >
              {TABLE_NUMBERS.map((num) => {
                const selected = tableNumber === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      onSelectTableNumber(num);
                      setTableError(false);
                    }}
                    aria-pressed={selected}
                    className={`w-9 h-9 lg:w-8 lg:h-8 xl:w-9 xl:h-9 mx-auto rounded-full text-xs font-bold tabular-nums border transition-all cursor-pointer flex items-center justify-center ${
                      selected
                        ? 'bg-[#F5C518] text-[#1E1414] border-[#F5C518] shadow-sm scale-105'
                        : 'bg-[#F3E6D3] text-[#7A0E2A] border-[#7A0E2A]/35 hover:border-[#7A0E2A]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            {tableError && (
              <p role="alert" className="text-xs font-semibold text-red-600 mt-2">
                {lang === 'ar'
                  ? 'يرجى اختيار رقم الطاولة'
                  : 'Please choose your table number'}
              </p>
            )}
          </motion.div>
        )}

        {/* Guests stepper */}
        <div className="flex items-center justify-between text-xs border-b border-[#7A0E2A]/10 pb-3">
          <span className="font-semibold text-[#7A6A62]">
            {lang === 'ar' ? 'عدد الضيوف' : 'Guests'}
          </span>
          <div className="inline-flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onChangeGuests(Math.max(1, guests - 1))}
              className="w-7 h-7 rounded-full border border-[#7A0E2A]/20 flex items-center justify-center hover:bg-[#F3E6D3] cursor-pointer"
              aria-label="Decrease guests"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-bold tabular-nums w-4 text-center">{guests}</span>
            <button
              type="button"
              onClick={() => onChangeGuests(Math.min(20, guests + 1))}
              className="w-7 h-7 rounded-full border border-[#7A0E2A]/20 flex items-center justify-center hover:bg-[#F3E6D3] cursor-pointer"
              aria-label="Increase guests"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Line items */}
        <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
          {tableItems.length === 0 ? (
            <p className="text-sm text-[#7A6A62] py-6 text-center">
              {lang === 'ar'
                ? 'طاولتك فارغة. اضغط + لإضافة أطباقك المفضلة.'
                : 'Your table is empty. Tap + on any dish to set your table.'}
            </p>
          ) : (
            tableItems.map(({ item, qty }) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 text-xs py-1 border-b border-dashed border-[#7A0E2A]/12 last:border-none"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#1E1414] truncate">
                    {lang === 'ar' ? item.nameAr : item.nameEn}
                  </p>
                  <p className="text-[#7A6A62] tabular-nums">
                    {item.price === null
                      ? lang === 'ar'
                        ? 'اسألنا'
                        : 'Ask us'
                      : formatPrice(item.price * qty, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, -1)}
                    className="w-6 h-6 rounded-full bg-[#F3E6D3] text-[#7A0E2A] flex items-center justify-center hover:bg-[#7A0E2A] hover:text-[#F3E6D3] transition-colors cursor-pointer"
                    aria-label="Remove one"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-bold tabular-nums w-4 text-center">{qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, 1)}
                    className="w-6 h-6 rounded-full bg-[#F3E6D3] text-[#7A0E2A] flex items-center justify-center hover:bg-[#7A0E2A] hover:text-[#F3E6D3] transition-colors cursor-pointer"
                    aria-label="Add one"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {tableItems.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClearTable}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B0123F] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{lang === 'ar' ? 'إفراغ الطاولة' : 'Clear table'}</span>
            </button>
          </div>
        )}

        {/* Customer inputs (Dine-in / Takeaway) OR Bahrain Delivery Address + Payment */}
        {orderType !== 'Delivery' ? (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <input
              type="text"
              value={customerName}
              onChange={(e) => onChangeCustomerName(e.target.value)}
              placeholder={lang === 'ar' ? 'الاسم' : 'Your name'}
              className="min-w-0 px-3 py-2 rounded-xl border border-[#7A0E2A]/15 bg-[#FBF7F2] text-xs focus:outline-2 focus:outline-[#7A0E2A]"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => onChangeCustomerPhone(e.target.value)}
              placeholder={lang === 'ar' ? 'الهاتف (+973)' : 'Phone (+973)'}
              className="min-w-0 px-3 py-2 rounded-xl border border-[#7A0E2A]/15 bg-[#FBF7F2] text-xs focus:outline-2 focus:outline-[#7A0E2A]"
            />
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {/* Delivery minimum order progress bar */}
            <div
              className={`rounded-2xl p-3 border ${
                meetsDeliveryMinimum
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-[#FBF7F2] border-[#7A0E2A]/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`text-[11px] font-bold leading-snug ${
                    meetsDeliveryMinimum ? 'text-emerald-700' : 'text-[#7A0E2A]'
                  }`}
                >
                  {meetsDeliveryMinimum
                    ? lang === 'ar'
                      ? 'التوصيل متاح ✓'
                      : 'Delivery available ✓'
                    : lang === 'ar'
                      ? `أضف ${remainingForDeliveryBhd.toFixed(3)} د.ب للتوصيل (الحد الأدنى للطلب ${minOrderBhd.toFixed(3)} د.ب)`
                      : `Add BHD ${remainingForDeliveryBhd.toFixed(3)} more for delivery (minimum order BHD ${minOrderBhd.toFixed(3)})`}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-[#7A0E2A]/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    meetsDeliveryMinimum ? 'bg-emerald-600' : 'bg-[#F5C518]'
                  }`}
                  style={{ width: `${deliveryProgressPct}%` }}
                />
              </div>

              {!meetsDeliveryMinimum && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeOrderType('Takeaway');
                    setAreaDropdownOpen(false);
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#7A0E2A] underline underline-offset-2 hover:text-[#B0123F] cursor-pointer"
                >
                  <span>
                    {lang === 'ar' ? 'التحويل إلى سفري' : 'Switch to Takeaway'}
                  </span>
                </button>
              )}
            </div>

            {/* Bahrain Delivery Address (Saved Summary or Editable Form) */}
            <div className="rounded-2xl bg-[#FBF7F2] border border-[#7A0E2A]/15 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#7A0E2A]">
                  {lang === 'ar' ? 'عنوان التوصيل (البحرين)' : 'Delivery address'}
                </span>
                {deliveryValidation.isComplete && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingAddress((v) => !v);
                      setAreaDropdownOpen(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B0123F] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>
                      {isEditingAddress
                        ? lang === 'ar'
                          ? 'عرض الملخص'
                          : 'Done'
                        : lang === 'ar'
                          ? 'تغيير العنوان'
                          : 'Change address'}
                    </span>
                  </button>
                )}
              </div>

              {!isEditingAddress && deliveryValidation.isComplete ? (
                <div className="text-xs text-[#1E1414] space-y-1 bg-white rounded-xl p-2.5 border border-[#7A0E2A]/10">
                  <p className="font-bold">
                    {deliveryAddress.fullName} ·{' '}
                    <span dir="ltr" className="tabular-nums">
                      +973 {deliveryAddress.mobile}
                    </span>
                  </p>
                  <p className="text-[#7A6A62] leading-relaxed">
                    {lang === 'ar'
                      ? `منزل/شقة ${deliveryAddress.houseFlat}، مبنى ${deliveryAddress.building}، طريق ${deliveryAddress.road}، مجمع ${deliveryAddress.block}، ${selectedAreaObj?.nameAr ?? deliveryAddress.area}`
                      : `House/Flat ${deliveryAddress.houseFlat}, Building ${deliveryAddress.building}, Road ${deliveryAddress.road}, Block ${deliveryAddress.block}, ${deliveryAddress.area}`}
                  </p>
                  {deliveryAddress.directions.trim() && (
                    <p className="text-[11px] text-[#7A6A62] italic">
                      {deliveryAddress.directions}
                    </p>
                  )}
                  {deliveryAddress.lat !== null &&
                    deliveryAddress.lng !== null &&
                    deliveryFeeEstimate.distanceKm !== null && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <a
                          href={buildGoogleMapsPinUrl(
                            deliveryAddress.lat,
                            deliveryAddress.lng
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>
                            {lang === 'ar'
                              ? `الموقع محدد (${deliveryFeeEstimate.distanceKm.toFixed(1)} كم)`
                              : `Location pinned (${deliveryFeeEstimate.distanceKm.toFixed(1)} km)`}
                          </span>
                        </a>
                      </div>
                    )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Full name */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1">
                      {lang === 'ar' ? 'الاسم الكامل *' : 'Full name *'}
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress.fullName}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChangeDeliveryAddress((prev) => ({
                          ...prev,
                          fullName: val,
                        }));
                      }}
                      onBlur={() => markFieldTouched('fullName')}
                      placeholder={lang === 'ar' ? 'مثال: أحمد علي' : 'e.g. Ahmed Ali'}
                      className={`w-full px-3 py-2 rounded-xl border bg-white text-xs focus:outline-2 focus:outline-[#7A0E2A] ${
                        touchedFields.fullName && deliveryValidation.errors.fullName
                          ? 'border-red-500'
                          : 'border-[#7A0E2A]/15'
                      }`}
                    />
                    {touchedFields.fullName && deliveryValidation.errors.fullName && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">
                        {deliveryValidation.errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Mobile number (+973 + 8 digits) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1">
                      {lang === 'ar' ? 'رقم الهاتف *' : 'Mobile number *'}
                    </label>
                    <div
                      dir="ltr"
                      className={`flex items-center rounded-xl border bg-white overflow-hidden focus-within:outline-2 focus-within:outline-[#7A0E2A] ${
                        touchedFields.mobile && deliveryValidation.errors.mobile
                          ? 'border-red-500'
                          : 'border-[#7A0E2A]/15'
                      }`}
                    >
                      <span className="px-2.5 py-2 bg-[#F3E6D3]/60 border-r border-[#7A0E2A]/15 text-xs font-bold text-[#7A0E2A] tabular-nums shrink-0">
                        +973
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={SITE_DATA.delivery.mobileDigitsLength}
                        value={deliveryAddress.mobile}
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, SITE_DATA.delivery.mobileDigitsLength);
                          onChangeDeliveryAddress((prev) => ({
                            ...prev,
                            mobile: digits,
                          }));
                        }}
                        onBlur={() => markFieldTouched('mobile')}
                        placeholder="33891776"
                        className="w-full min-w-0 px-2.5 py-2 text-xs bg-transparent focus:outline-none tabular-nums"
                      />
                    </div>
                    {touchedFields.mobile && deliveryValidation.errors.mobile && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">
                        {deliveryValidation.errors.mobile}
                      </p>
                    )}
                  </div>

                  {/* House / Flat & Building */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1 truncate">
                        {lang === 'ar' ? 'رقم المنزل/الشقة *' : 'House / Flat *'}
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress.houseFlat}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChangeDeliveryAddress((prev) => ({
                            ...prev,
                            houseFlat: val,
                          }));
                        }}
                        onBlur={() => markFieldTouched('houseFlat')}
                        placeholder={lang === 'ar' ? '12 / شقة 4' : 'e.g. 12 / Flat 4'}
                        className={`w-full px-2.5 py-2 rounded-xl border bg-white text-xs focus:outline-2 focus:outline-[#7A0E2A] ${
                          touchedFields.houseFlat && deliveryValidation.errors.houseFlat
                            ? 'border-red-500'
                            : 'border-[#7A0E2A]/15'
                        }`}
                      />
                      {touchedFields.houseFlat && deliveryValidation.errors.houseFlat && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">
                          {deliveryValidation.errors.houseFlat}
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1 truncate">
                        {lang === 'ar' ? 'رقم المبنى *' : 'Building *'}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={SITE_DATA.delivery.buildingMaxDigits}
                        value={deliveryAddress.building}
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, SITE_DATA.delivery.buildingMaxDigits);
                          onChangeDeliveryAddress((prev) => ({
                            ...prev,
                            building: digits,
                          }));
                        }}
                        onBlur={() => markFieldTouched('building')}
                        placeholder="423"
                        className={`w-full px-2.5 py-2 rounded-xl border bg-white text-xs tabular-nums focus:outline-2 focus:outline-[#7A0E2A] ${
                          touchedFields.building && deliveryValidation.errors.building
                            ? 'border-red-500'
                            : 'border-[#7A0E2A]/15'
                        }`}
                      />
                      {touchedFields.building && deliveryValidation.errors.building && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">
                          {deliveryValidation.errors.building}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Road & Block */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1 truncate">
                        {lang === 'ar' ? 'رقم الطريق *' : 'Road *'}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={SITE_DATA.delivery.roadMaxDigits}
                        value={deliveryAddress.road}
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, SITE_DATA.delivery.roadMaxDigits);
                          onChangeDeliveryAddress((prev) => ({
                            ...prev,
                            road: digits,
                          }));
                        }}
                        onBlur={() => markFieldTouched('road')}
                        placeholder="83"
                        className={`w-full px-2.5 py-2 rounded-xl border bg-white text-xs tabular-nums focus:outline-2 focus:outline-[#7A0E2A] ${
                          touchedFields.road && deliveryValidation.errors.road
                            ? 'border-red-500'
                            : 'border-[#7A0E2A]/15'
                        }`}
                      />
                      {touchedFields.road && deliveryValidation.errors.road && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">
                          {deliveryValidation.errors.road}
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1 truncate">
                        {lang === 'ar' ? 'رقم المجمع *' : 'Block *'}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={SITE_DATA.delivery.blockDigitsLength}
                        value={deliveryAddress.block}
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, SITE_DATA.delivery.blockDigitsLength);
                          onChangeDeliveryAddress((prev) => ({
                            ...prev,
                            block: digits,
                          }));
                        }}
                        onBlur={() => markFieldTouched('block')}
                        placeholder="907"
                        className={`w-full px-2.5 py-2 rounded-xl border bg-white text-xs tabular-nums focus:outline-2 focus:outline-[#7A0E2A] ${
                          touchedFields.block && deliveryValidation.errors.block
                            ? 'border-red-500'
                            : 'border-[#7A0E2A]/15'
                        }`}
                      />
                      {touchedFields.block && deliveryValidation.errors.block && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">
                          {deliveryValidation.errors.block}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Area searchable dropdown */}
                  <div className="relative">
                    <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1">
                      {lang === 'ar' ? 'المنطقة *' : 'Area *'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAreaDropdownOpen((o) => !o);
                        markFieldTouched('area');
                      }}
                      className={`w-full px-3 py-2 rounded-xl border bg-white text-xs flex items-center justify-between gap-2 cursor-pointer text-left rtl:text-right ${
                        touchedFields.area && deliveryValidation.errors.area
                          ? 'border-red-500'
                          : 'border-[#7A0E2A]/15'
                      }`}
                    >
                      <span
                        className={
                          selectedAreaObj ? 'text-[#1E1414] font-semibold' : 'text-[#7A6A62]'
                        }
                      >
                        {selectedAreaObj
                          ? lang === 'ar'
                            ? `${selectedAreaObj.nameAr} (${selectedAreaObj.nameEn})`
                            : selectedAreaObj.nameEn
                          : lang === 'ar'
                            ? 'اختر المنطقة'
                            : 'Select area'}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[#7A0E2A] shrink-0 transition-transform ${
                          areaDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {areaDropdownOpen && (
                      <div className="mt-1.5 rounded-xl border border-[#7A0E2A]/20 bg-white shadow-lg overflow-hidden z-20">
                        <div className="flex items-center gap-1.5 px-2.5 py-2 border-b border-[#7A0E2A]/10 bg-[#FBF7F2]">
                          <Search className="w-3.5 h-3.5 text-[#7A6A62] shrink-0" />
                          <input
                            type="text"
                            value={areaSearch}
                            onChange={(e) => setAreaSearch(e.target.value)}
                            placeholder={
                              lang === 'ar' ? 'ابحث عن المنطقة...' : 'Search area...'
                            }
                            className="w-full min-w-0 text-xs bg-transparent focus:outline-none"
                          />
                          {areaSearch && (
                            <button
                              type="button"
                              onClick={() => setAreaSearch('')}
                              className="text-[#7A6A62] hover:text-[#1E1414] cursor-pointer"
                              aria-label="Clear search"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="max-h-40 overflow-y-auto divide-y divide-[#7A0E2A]/5">
                          {filteredAreas.length === 0 ? (
                            <p className="px-3 py-2 text-xs text-[#7A6A62] text-center">
                              {lang === 'ar' ? 'لا توجد نتائج' : 'No matching area'}
                            </p>
                          ) : (
                            filteredAreas.map((area) => {
                              const isChosen = deliveryAddress.area === area.nameEn;
                              return (
                                <button
                                  key={area.nameEn}
                                  type="button"
                                  onClick={() => {
                                    onChangeDeliveryAddress((prev) => ({
                                      ...prev,
                                      area: area.nameEn,
                                    }));
                                    markFieldTouched('area');
                                    setAreaDropdownOpen(false);
                                    setAreaSearch('');
                                  }}
                                  className={`w-full px-3 py-2 text-xs flex items-center justify-between gap-2 text-left rtl:text-right cursor-pointer transition-colors ${
                                    isChosen
                                      ? 'bg-[#F5C518]/30 font-bold text-[#7A0E2A]'
                                      : 'hover:bg-[#F3E6D3]/60 text-[#1E1414]'
                                  }`}
                                >
                                  <span>
                                    {lang === 'ar' ? area.nameAr : area.nameEn}
                                  </span>
                                  <span className="text-[10px] text-[#7A6A62] tabular-nums">
                                    {formatPrice(
                                      area.near
                                        ? SITE_DATA.delivery.nearChargeBhd
                                        : SITE_DATA.delivery.farChargeBhd,
                                      lang
                                    )}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}

                    {touchedFields.area && deliveryValidation.errors.area && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">
                        {deliveryValidation.errors.area}
                      </p>
                    )}
                  </div>

                  {/* Extra directions / landmark (optional) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#7A6A62] mb-1">
                      {lang === 'ar'
                        ? 'ملاحظات إضافية (اختياري)'
                        : 'Extra directions / landmark (optional)'}
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress.directions}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChangeDeliveryAddress((prev) => ({
                          ...prev,
                          directions: val,
                        }));
                      }}
                      placeholder={
                        lang === 'ar'
                          ? 'مثال: بالقرب من المسجد، الجرس الثاني'
                          : 'e.g. Near mosque, grey gate'
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#7A0E2A]/15 bg-white text-xs focus:outline-2 focus:outline-[#7A0E2A]"
                    />
                  </div>

                  {/* Use my current location button */}
                  <div>
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={gpsStatus === 'loading'}
                      className="w-full py-2 px-3 rounded-xl border border-[#7A0E2A]/25 bg-[#F3E6D3]/65 hover:bg-[#F3E6D3] text-[#7A0E2A] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {gpsStatus === 'loading'
                          ? lang === 'ar'
                            ? 'جاري تحديد موقعك...'
                            : 'Getting your location...'
                          : lang === 'ar'
                            ? 'استخدم موقعي الحالي'
                            : 'Use my current location'}
                      </span>
                    </button>

                    {deliveryAddress.lat !== null &&
                      deliveryAddress.lng !== null && (
                        <div className="mt-1.5 flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px]">
                          <a
                            href={buildGoogleMapsPinUrl(
                              deliveryAddress.lat,
                              deliveryAddress.lng
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline truncate"
                          >
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {deliveryFeeEstimate.distanceKm !== null
                                ? lang === 'ar'
                                  ? `تم حفظ الموقع (${deliveryFeeEstimate.distanceKm.toFixed(1)} كم)`
                                  : `Location saved (${deliveryFeeEstimate.distanceKm.toFixed(1)} km)`
                                : lang === 'ar'
                                  ? 'تم حفظ رابط الخريطة'
                                  : 'Maps pin saved'}
                            </span>
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDeliveryAddress((prev) => ({
                                ...prev,
                                lat: null,
                                lng: null,
                              }))
                            }
                            className="text-[#7A6A62] hover:text-red-600 shrink-0 cursor-pointer"
                            aria-label="Clear pinned location"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                    {gpsStatus === 'error' && gpsErrorMsg && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">
                        {gpsErrorMsg}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Payment pills */}
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  {
                    value: 'Cash on delivery' as const,
                    en: 'Cash on delivery',
                    ar: 'نقداً عند الاستلام',
                  },
                  {
                    value: 'Card on delivery' as const,
                    en: 'Card on delivery',
                    ar: 'بطاقة عند الاستلام',
                  },
                ] as const
              ).map((opt) => {
                const active = paymentMethod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangePaymentMethod(opt.value)}
                    aria-pressed={active}
                    className={`py-2 px-2.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer text-center ${
                      active
                        ? 'bg-[#7A0E2A] text-[#F5C518] border-[#7A0E2A]'
                        : 'bg-[#FBF7F2] text-[#7A0E2A] border-[#7A0E2A]/25 hover:border-[#7A0E2A]'
                    }`}
                  >
                    {lang === 'ar' ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Total breakdown */}
        <div className="border-t border-[#7A0E2A]/15 pt-3 space-y-1.5">
          {orderType === 'Delivery' && (
            <>
              <div className="flex items-center justify-between text-xs text-[#7A6A62]">
                <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                <span className="font-semibold text-[#1E1414] tabular-nums">
                  {formatPrice(totalPrice, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#7A6A62]">
                <span>
                  {deliveryFeeEstimate.basis === 'gps' &&
                  deliveryFeeEstimate.distanceKm !== null
                    ? lang === 'ar'
                      ? `التوصيل (تقريباً ${deliveryFeeEstimate.distanceKm.toFixed(1)} كم)`
                      : `Delivery (approx. ${deliveryFeeEstimate.distanceKm.toFixed(1)} km)`
                    : deliveryAddress.area
                      ? lang === 'ar'
                        ? `التوصيل (${selectedAreaObj?.nameAr ?? deliveryAddress.area})`
                        : `Delivery (${deliveryAddress.area})`
                      : lang === 'ar'
                        ? 'رسوم التوصيل'
                        : 'Delivery fee'}
                </span>
                <span className="font-semibold text-[#1E1414] tabular-nums">
                  {deliveryFeeEstimate.feeBhd !== null
                    ? formatPrice(deliveryFeeEstimate.feeBhd, lang)
                    : lang === 'ar'
                      ? 'اختر المنطقة'
                      : 'Select area'}
                </span>
              </div>
            </>
          )}

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A6A62]">
              {lang === 'ar' ? 'الإجمالي' : 'TOTAL'}
            </span>
            <div className="text-right rtl:text-left">
              <span className="font-display text-3xl text-[#7A0E2A] tabular-nums">
                {formatPrice(grandTotal, lang)}
              </span>
              {hasAskUsItems && (
                <span className="block text-[10px] text-[#7A6A62]">
                  {lang === 'ar' ? '+ أصناف حسب السعر اليومي' : '+ market-price items'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* WhatsApp CTA */}
        <a
          href={canSendWhatsApp ? whatsappUrl : '#order-requirements'}
          target={canSendWhatsApp ? '_blank' : undefined}
          rel={canSendWhatsApp ? 'noopener noreferrer' : undefined}
          aria-disabled={!canSendWhatsApp}
          onClick={(e) => {
            if (tableItems.length === 0) {
              e.preventDefault();
              return;
            }
            if (orderType === 'Dine-in' && tableNumber === null) {
              e.preventDefault();
              triggerTableValidation();
              return;
            }
            if (orderType === 'Delivery' && (!meetsDeliveryMinimum || !deliveryValidation.isComplete)) {
              e.preventDefault();
              if (!deliveryValidation.isComplete) {
                setIsEditingAddress(true);
                markAllDeliveryFieldsTouched();
              }
            }
          }}
          className={`w-full py-3.5 px-5 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition-all ${
            (orderType === 'Dine-in' ? tableItems.length > 0 : canSendWhatsApp)
              ? 'bg-[#F5C518] text-[#1E1414] hover:bg-[#ffe055] active:scale-[0.98] shadow-md cursor-pointer'
              : 'bg-[#F3E6D3] text-[#7A6A62] cursor-not-allowed'
          }`}
        >
          <span>{lang === 'ar' ? 'أرسل الطلب عبر واتساب' : 'Send order on WhatsApp'}</span>
          <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
        </a>

        {/* Decorative receipt barcode */}
        <div className="pt-3 border-t border-dashed border-[#7A0E2A]/15 flex flex-col items-center">
          <div className="flex items-stretch gap-[2px] h-7 opacity-75" aria-hidden="true">
            {[3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 1, 4, 2, 1, 2, 3, 1, 2, 4, 1, 2, 1].map(
              (w, i) => (
                <span
                  key={i}
                  className="bg-[#1E1414]"
                  style={{ width: `${w}px` }}
                />
              )
            )}
          </div>
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#7A6A62] mt-1.5">
            IRFAN · RIFFA EAST
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <section id="table-builder" className="py-16 sm:py-24 bg-[#FBF7F2] relative">
      {/* Flying bowl curved arc portal */}
      <div className="fixed inset-0 pointer-events-none z-[80]" aria-hidden="true">
        {flyingOrbs.map((orb) => {
          const midX = (orb.fromX + orb.toX) / 2;
          const midY = Math.min(orb.fromY, orb.toY) - 110;
          return (
            <motion.div
              key={orb.id}
              initial={{ x: orb.fromX - 24, y: orb.fromY - 24, scale: 0.8, opacity: 1 }}
              animate={{
                x: [orb.fromX - 24, midX - 24, orb.toX - 24],
                y: [orb.fromY - 24, midY - 24, orb.toY - 24],
                scale: [0.8, 1.15, 0.7],
                opacity: [1, 1, 0.2],
              }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 w-12 h-12"
            >
              <DishVisual item={orb.item} lang={lang} variant="bowl" sizeClass="w-12 h-12" />
            </motion.div>
          );
        })}
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="mb-8 sm:mb-10">
          <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#B0123F] mb-2">
            {lang === 'ar' ? '— القائمة الكاملة' : '— THE MENU'}
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-display text-5xl sm:text-7xl lg:text-[5.25rem] leading-[0.94] uppercase text-[#7A0E2A] text-balance">
              {lang === 'ar' ? 'جهّز طاولتك بنفسك' : 'SET YOUR OWN TABLE'}
            </h2>
            <p className="text-sm text-[#7A6A62] max-w-sm">
              {lang === 'ar'
                ? 'اختر أطباقك لتظهر على الطاولة مباشرة، ثم أرسل طلبك عبر واتساب في ثوانٍ.'
                : 'Tap + on any dish to watch it land on your table, then send your order to WhatsApp.'}
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-8">
          {MENU_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#7A0E2A] text-[#F5C518] shadow-sm'
                    : 'bg-[#F3E6D3]/70 text-[#1E1414] hover:bg-[#F3E6D3]'
                }`}
              >
                {lang === 'ar' ? cat.labelAr : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* 3-column Interactive Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Top-down interactive wooden/cream table */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col items-center">
            <div
              ref={tableSurfaceRef}
              className="relative w-[290px] h-[290px] sm:w-[340px] sm:h-[340px] rounded-full bg-[#F3E6D3] paper-grain border-[10px] border-[#DFC9AC] shadow-[0_24px_60px_rgba(42,10,14,0.16)] flex items-center justify-center"
            >
              <div className="w-[62%] h-[62%] rounded-full border border-dashed border-[#7A0E2A]/20 flex flex-col items-center justify-center text-center p-4">
                {tableItems.length === 0 ? (
                  <>
                    <span className="font-urdu text-2xl text-[#7A0E2A]/60 mb-1">دسترخوان</span>
                    <span className="text-[11px] font-semibold text-[#7A6A62]">
                      {lang === 'ar'
                        ? 'أضف أطباقاً لتظهر هنا'
                        : 'Add dishes to fill your table'}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A0E2A]/60">
                    {lang === 'ar' ? 'اضغط على الطبق للحذف' : 'Tap a bowl to remove'}
                  </span>
                )}
              </div>

              {/* Placed bowls arranged neatly in a circle */}
              <AnimatePresence>
                {tableItems.map((entry, idx) => {
                  const count = tableItems.length;
                  const angle = ((idx * (360 / Math.max(count, 1)) - 90) * Math.PI) / 180;
                  const radiusPct = count === 1 ? 0 : count <= 4 ? 30 : 34;
                  const leftPct = 50 + Math.cos(angle) * radiusPct;
                  const topPct = 50 + Math.sin(angle) * radiusPct;

                  return (
                    <motion.button
                      key={entry.item.id}
                      type="button"
                      initial={{ scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.2, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      onClick={() => onRemoveItem(entry.item.id)}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7A0E2A] rounded-full"
                      title={
                        lang === 'ar'
                          ? `إزالة ${entry.item.nameAr}`
                          : `Tap to remove ${entry.item.nameEn}`
                      }
                    >
                      <DishVisual
                        item={entry.item}
                        lang={lang}
                        variant="bowl"
                        sizeClass={count > 6 ? 'w-16 h-16' : 'w-20 h-20 sm:w-22 sm:h-22'}
                      />
                      {entry.qty > 1 && (
                        <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#7A0E2A] text-[#F5C518] text-[11px] font-bold flex items-center justify-center shadow border border-[#FBF7F2] tabular-nums">
                          {entry.qty}
                        </span>
                      )}
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#1E1414] text-white flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs text-[#7A6A62]">
              <span className="font-semibold text-[#7A0E2A] tabular-nums">
                {totalItems} {lang === 'ar' ? 'طبق على الطاولة' : 'on table'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#1E1414] tabular-nums">
                {formatPrice(totalPrice, lang)}
              </span>
            </div>
          </div>

          {/* Middle: Active category dishes list */}
          <div className="lg:col-span-5 space-y-3">
            {filteredDishes.map((dish) => {
              const inCart = tableItems.find((e) => e.item.id === dish.id);
              return (
                <div
                  key={dish.id}
                  className="bg-white rounded-[22px] p-3.5 sm:p-4 border border-[#7A0E2A]/10 hover:border-[#7A0E2A]/30 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex items-center gap-3.5"
                >
                  {/* Thumbnail or tasteful maroon plate placeholder (click to zoom lightbox) */}
                  <button
                    type="button"
                    onClick={(e) =>
                      onOpenLightbox(dish, e.currentTarget.getBoundingClientRect())
                    }
                    aria-label={
                      lang === 'ar'
                        ? `عرض صورة أكبر لـ ${dish.nameAr}`
                        : `View larger image of ${dish.nameEn}`
                    }
                    className="relative group/zoom cursor-zoom-in rounded-2xl shrink-0 focus-visible:outline-2 focus-visible:outline-[#7A0E2A]"
                  >
                    <DishVisual
                      item={dish}
                      lang={lang}
                      variant="placeholder"
                      sizeClass="w-16 h-16 sm:w-18 sm:h-18"
                    />
                    <span
                      className="opacity-0 group-hover/zoom:opacity-100 transition-opacity absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#2A0A0E]/85 text-[#F5C518] flex items-center justify-center shadow pointer-events-none"
                      aria-hidden="true"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg sm:text-xl uppercase text-[#7A0E2A] leading-tight truncate">
                        {lang === 'ar' ? dish.nameAr : dish.nameEn}
                      </h3>
                      <span className="font-bold text-sm text-[#1E1414] tabular-nums whitespace-nowrap shrink-0">
                        {formatPrice(dish.price, lang)}
                      </span>
                    </div>
                    <p className="text-xs text-[#7A6A62] line-clamp-2 mt-1 leading-relaxed">
                      {lang === 'ar' ? dish.descAr : dish.descEn}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#7A6A62]">
                      <span>{dish.veg ? (lang === 'ar' ? 'نباتي' : 'Veg') : (lang === 'ar' ? 'حلال' : 'Halal')}</span>
                      {dish.isSignature && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#B0123F]">
                            {lang === 'ar' ? 'طبق مميز' : 'Signature'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleFlyAdd(dish, e)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-95 ${
                      inCart
                        ? 'bg-[#7A0E2A] text-[#F5C518]'
                        : 'bg-[#F5C518] text-[#1E1414] hover:bg-[#ffe055]'
                    }`}
                    aria-label={
                      lang === 'ar'
                        ? `أضف ${dish.nameAr}`
                        : `Add ${dish.nameEn} to table`
                    }
                  >
                    {inCart ? (
                      <span className="text-xs font-bold tabular-nums">{inCart.qty}</span>
                    ) : (
                      <Plus className="w-5 h-5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky YOUR TABLE receipt card (desktop) */}
          <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto no-scrollbar rounded-[24px]">
            {ReceiptContent}
          </div>
        </div>

        {/* Choose by craving row */}
        <div className="mt-14 pt-10 border-t border-[#7A0E2A]/12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A6A62] mb-5">
            {lang === 'ar' ? 'اختر حسب رغبتك' : 'CHOOSE BY CRAVING'}
          </p>
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
            {cravings.map((c) => {
              const isSelected = activeCategory === c.category && (
                (c.id === 'c-breakfast' || c.id === 'c-karahi' || c.id === 'c-biryani' || c.id === 'c-bbq' || c.id === 'c-naan' || c.id === 'c-chaat' || c.id === 'c-mojitos' || c.id === 'c-lassi')
              );
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCategory(c.category)}
                  className={`flex flex-col items-center gap-2 px-4 py-3 rounded-2xl shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white shadow-md -translate-y-1 border border-[#7A0E2A]/15'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <DishVisual
                    item={c.sampleItem}
                    lang={lang}
                    variant="bowl"
                    sizeClass="w-12 h-12"
                  />
                  <span className="text-xs font-bold text-[#1E1414] whitespace-nowrap">
                    {lang === 'ar' ? c.labelAr : c.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile sticky bottom summary bar + sheet (compact <= 15% mobile height) */}
      <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40">
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="w-full h-13 px-5 rounded-full bg-[#7A0E2A] text-[#F3E6D3] shadow-[0_12px_30px_rgba(42,10,14,0.4)] flex items-center justify-between border border-[#F5C518]/40 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold">
            <ShoppingBag className="w-4 h-4 text-[#F5C518]" />
            <span>
              {lang === 'ar'
                ? `طاولتك · ${totalItems} أصناف`
                : `Your table · ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 bg-[#F5C518] text-[#1E1414] px-3 py-1 rounded-full text-xs font-bold tabular-nums">
            <span>{formatPrice(totalPrice, lang)}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {mobileSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-[95] bg-[#1E1414]/65 backdrop-blur-xs flex items-end"
            onClick={() => setMobileSheetOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-[#FBF7F2] p-4"
            >
              <div className="flex items-center justify-between mb-3 px-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A0E2A] uppercase tracking-wider">
                  <Check className="w-4 h-4" />
                  {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#F3E6D3] text-[#7A0E2A] flex items-center justify-center"
                  aria-label="Close receipt"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {ReceiptContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
