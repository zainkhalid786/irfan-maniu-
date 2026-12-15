import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { CategoryId, MENU_ITEMS, MenuItem, MenuItemVariant } from './data/menu';
import { Language } from './data/site';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { MarqueeRibbon, ScrollingStatement } from './components/MarqueeRibbon';
import { TableBuilder, OrderMode, TableOrderItem } from './components/TableBuilder';
import { KitchenAndDining } from './components/KitchenAndDining';
import { MenuBook } from './components/MenuBook';
import { BookATable } from './components/BookATable';
import { DrinksAndOffers } from './components/DrinksAndOffers';
import { SplitKitchenAndReviews } from './components/SplitKitchenAndReviews';
import { DishLightbox, LightboxState } from './components/DishLightbox';
import { Footer } from './components/Footer';
import {
  DeliveryAddress,
  DeliveryPaymentMethod,
  EMPTY_DELIVERY_ADDRESS,
  formatVariantCartKey,
} from './utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_LANG_KEY = 'irfan_lang_v1';
const STORAGE_TABLE_KEY = 'irfan_table_items_v1';
const STORAGE_ORDER_META_KEY = 'irfan_order_meta_v1';
const STORAGE_DELIVERY_ADDRESS_KEY = 'irfan_delivery_address_v1';

interface OrderMeta {
  orderType: OrderMode;
  tableNumber: number | null;
  guests: number;
  customerName: string;
  customerPhone: string;
  paymentMethod: DeliveryPaymentMethod;
}

function getInitialDeliveryAddress(): DeliveryAddress {
  try {
    const raw = localStorage.getItem(STORAGE_DELIVERY_ADDRESS_KEY);
    if (!raw) return EMPTY_DELIVERY_ADDRESS;
    const parsed = JSON.parse(raw) as Partial<DeliveryAddress>;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      mobile: typeof parsed.mobile === 'string' ? parsed.mobile : '',
      houseFlat: typeof parsed.houseFlat === 'string' ? parsed.houseFlat : '',
      building: typeof parsed.building === 'string' ? parsed.building : '',
      road: typeof parsed.road === 'string' ? parsed.road : '',
      block: typeof parsed.block === 'string' ? parsed.block : '',
      area: typeof parsed.area === 'string' ? parsed.area : '',
      directions: typeof parsed.directions === 'string' ? parsed.directions : '',
      lat: typeof parsed.lat === 'number' && Number.isFinite(parsed.lat) ? parsed.lat : null,
      lng: typeof parsed.lng === 'number' && Number.isFinite(parsed.lng) ? parsed.lng : null,
    };
  } catch {
    return EMPTY_DELIVERY_ADDRESS;
  }
}

function getInitialOrderMeta(): OrderMeta {
  let saved: Partial<OrderMeta> = {};
  try {
    const raw = localStorage.getItem(STORAGE_ORDER_META_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    // ignore storage errors
  }

  let qrTable: number | null = null;
  try {
    const params = new URLSearchParams(window.location.search);
    const rawTable = params.get('table');
    if (rawTable !== null) {
      const parsed = Number(rawTable);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 20) {
        qrTable = parsed;
      }
    }
  } catch {
    // ignore URL errors
  }

  const validPayment: DeliveryPaymentMethod =
    saved.paymentMethod === 'Card on delivery' ? 'Card on delivery' : 'Cash on delivery';

  if (qrTable !== null) {
    return {
      orderType: 'Dine-in',
      tableNumber: qrTable,
      guests: typeof saved.guests === 'number' && saved.guests >= 1 && saved.guests <= 20 ? saved.guests : 2,
      customerName: typeof saved.customerName === 'string' ? saved.customerName : '',
      customerPhone: typeof saved.customerPhone === 'string' ? saved.customerPhone : '',
      paymentMethod: validPayment,
    };
  }

  const validOrderType: OrderMode =
    saved.orderType === 'Dine-in' || saved.orderType === 'Takeaway' || saved.orderType === 'Delivery'
      ? saved.orderType
      : 'Takeaway';

  const validTableNumber =
    validOrderType === 'Dine-in' &&
    typeof saved.tableNumber === 'number' &&
    Number.isInteger(saved.tableNumber) &&
    saved.tableNumber >= 1 &&
    saved.tableNumber <= 20
      ? saved.tableNumber
      : null;

  return {
    orderType: validOrderType,
    tableNumber: validTableNumber,
    guests: typeof saved.guests === 'number' && saved.guests >= 1 && saved.guests <= 20 ? saved.guests : 2,
    customerName: typeof saved.customerName === 'string' ? saved.customerName : '',
    customerPhone: typeof saved.customerPhone === 'string' ? saved.customerPhone : '',
    paymentMethod: validPayment,
  };
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('chicken');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [tableItems, setTableItems] = useState<TableOrderItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TABLE_KEY);
      if (!raw) return [];
      const parsed: { id: string; qty: number; variantLabelEn?: string }[] = JSON.parse(raw);
      return parsed
        .map(({ id, qty, variantLabelEn }): TableOrderItem | null => {
          if (qty <= 0) return null;
          // Migrate legacy standalone chicken-karahi-1kg cart entries
          if (id === 'chicken-karahi-1kg') {
            const karahi = MENU_ITEMS.find((m) => m.id === 'chicken-karahi');
            const fullKg = karahi?.variants?.find((v) => v.labelEn === 'Full Kg') ?? karahi?.variants?.[0];
            if (!karahi) return null;
            return {
              cartKey: formatVariantCartKey(karahi.id, fullKg),
              item: karahi,
              qty,
              variant: fullKg,
            };
          }
          const item = MENU_ITEMS.find((m) => m.id === id);
          if (!item) return null;
          const variant = item.variants?.length
            ? item.variants.find((v) => v.labelEn === variantLabelEn) ?? item.variants[0]
            : undefined;
          return {
            cartKey: formatVariantCartKey(item.id, variant),
            item,
            qty,
            variant,
          };
        })
        .filter((x): x is TableOrderItem => x !== null);
    } catch {
      return [];
    }
  });

  const [orderMeta, setOrderMeta] = useState<OrderMeta>(() => getInitialOrderMeta());
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(() =>
    getInitialDeliveryAddress()
  );
  const [lightboxState, setLightboxState] = useState<LightboxState | null>(null);

  const [orderNumber] = useState('IR-0427');
  const lenisRef = useRef<Lenis | null>(null);

  // Sync HTML dir & lang + persist language
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Persist table items to localStorage
  useEffect(() => {
    try {
      const compact = tableItems.map((entry) => ({
        id: entry.item.id,
        qty: entry.qty,
        ...(entry.variant ? { variantLabelEn: entry.variant.labelEn } : {}),
      }));
      localStorage.setItem(STORAGE_TABLE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage errors
    }
  }, [tableItems]);

  // Persist order type, selected table number, guests, payment method & contact info
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDER_META_KEY, JSON.stringify(orderMeta));
    } catch {
      // ignore storage errors
    }
  }, [orderMeta]);

  // Persist Bahrain delivery address to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DELIVERY_ADDRESS_KEY, JSON.stringify(deliveryAddress));
    } catch {
      // ignore storage errors
    }
  }, [deliveryAddress]);

  // Pause Lenis smooth scroll while lightbox is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (lightboxState) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [Boolean(lightboxState)]);

  // Lenis smooth scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Track active section in navbar
  useEffect(() => {
    const sectionIds = [
      'hero',
      'table-builder',
      'tandoor-karahi',
      'drinks-bar',
      'visit-footer',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -70 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleAddToTable = useCallback(
    (item: MenuItem, qty = 1, variant?: MenuItemVariant) => {
      const resolvedVariant = variant ?? item.variants?.[0];
      const cartKey = formatVariantCartKey(item.id, resolvedVariant);

      setTableItems((prev) => {
        const existing = prev.find((e) => e.cartKey === cartKey);
        if (existing) {
          return prev.map((e) =>
            e.cartKey === cartKey ? { ...e, qty: e.qty + qty } : e
          );
        }
        return [...prev, { cartKey, item, qty, variant: resolvedVariant }];
      });
      const baseLabel = lang === 'ar' ? item.nameAr : item.nameEn;
      const variantLabel = resolvedVariant
        ? ` (${lang === 'ar' ? resolvedVariant.labelAr : resolvedVariant.labelEn})`
        : '';
      const label = `${baseLabel}${variantLabel}`;
      showToast(
        lang === 'ar'
          ? `تمت إضافة ${label} إلى طاولتك`
          : `Added ${label} to your table`
      );
    },
    [lang, showToast]
  );

  const handleUpdateQty = useCallback((cartKey: string, delta: number) => {
    setTableItems((prev) =>
      prev
        .map((e) =>
          e.cartKey === cartKey ? { ...e, qty: e.qty + delta } : e
        )
        .filter((e) => e.qty > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartKey: string) => {
    setTableItems((prev) => prev.filter((e) => e.cartKey !== cartKey));
  }, []);

  const handleClearTable = useCallback(() => {
    setTableItems([]);
  }, []);

  const handleJumpToCategory = useCallback(
    (category: CategoryId) => {
      setActiveCategory(category);
      scrollToSection('table-builder');
    },
    [scrollToSection]
  );

  const handleOpenLightbox = useCallback((item: MenuItem, rect: DOMRect) => {
    setLightboxState({
      item,
      originRect: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      },
    });
  }, []);

  const handleSelectLightboxItem = useCallback((item: MenuItem) => {
    setLightboxState((prev) => (prev ? { ...prev, item } : { item, originRect: null }));
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
  }, []);

  return (
    <div className="min-h-screen bg-[#FBF7F2] text-[#1E1414]">
      {!preloaderDone && (
        <Preloader lang={lang} onComplete={() => setPreloaderDone(true)} />
      )}

      <Navbar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
        activeSection={activeSection}
        onNavigate={scrollToSection}
      />

      {/* Toast notification when adding items */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[75] px-4 py-2 rounded-full bg-[#2A0A0E] text-[#F5C518] text-xs font-bold shadow-xl border border-[#F5C518]/30 flex items-center gap-2 whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <HeroShowcase
          lang={lang}
          onAddToTable={handleAddToTable}
          onSeeMenu={() => scrollToSection('table-builder')}
          onOpenLightbox={handleOpenLightbox}
        />

        <MarqueeRibbon lang={lang} />

        <TableBuilder
          lang={lang}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          tableItems={tableItems}
          onAddItem={handleAddToTable}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearTable={handleClearTable}
          orderNumber={orderNumber}
          orderType={orderMeta.orderType}
          onChangeOrderType={(orderType) =>
            setOrderMeta((prev) => ({
              ...prev,
              orderType,
              tableNumber: orderType === 'Dine-in' ? prev.tableNumber : null,
            }))
          }
          tableNumber={orderMeta.tableNumber}
          onSelectTableNumber={(tableNumber) =>
            setOrderMeta((prev) => ({ ...prev, tableNumber }))
          }
          guests={orderMeta.guests}
          onChangeGuests={(guests) =>
            setOrderMeta((prev) => ({ ...prev, guests }))
          }
          customerName={orderMeta.customerName}
          onChangeCustomerName={(customerName) =>
            setOrderMeta((prev) => ({ ...prev, customerName }))
          }
          customerPhone={orderMeta.customerPhone}
          onChangeCustomerPhone={(customerPhone) =>
            setOrderMeta((prev) => ({ ...prev, customerPhone }))
          }
          deliveryAddress={deliveryAddress}
          onChangeDeliveryAddress={setDeliveryAddress}
          paymentMethod={orderMeta.paymentMethod}
          onChangePaymentMethod={(paymentMethod) =>
            setOrderMeta((prev) => ({ ...prev, paymentMethod }))
          }
          onOpenLightbox={handleOpenLightbox}
        />

        <KitchenAndDining
          lang={lang}
          onSeeMenu={() => scrollToSection('open-book')}
        />

        <MenuBook
          lang={lang}
          onAddToTable={handleAddToTable}
          onOpenLightbox={handleOpenLightbox}
          onSelectCategory={setActiveCategory}
        />

        <BookATable lang={lang} tableItems={tableItems} />

        <ScrollingStatement lang={lang} />

        <DrinksAndOffers
          lang={lang}
          onAddToTable={handleAddToTable}
          onJumpToCategory={handleJumpToCategory}
          onOpenLightbox={handleOpenLightbox}
        />

        <SplitKitchenAndReviews
          lang={lang}
          onBookTable={() => scrollToSection('book-table')}
        />
      </main>

      <Footer lang={lang} />

      <DishLightbox
        state={lightboxState}
        lang={lang}
        onClose={handleCloseLightbox}
        onSelectItem={handleSelectLightboxItem}
        onAddToTable={handleAddToTable}
      />
    </div>
  );
}
