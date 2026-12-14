import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getItemsForCategory, MenuItem, MenuItemVariant } from '../data/menu';
import { Language } from '../data/site';
import { formatPrice } from '../utils/formatters';
import { DishVisual } from './BrandMark';

export interface LightboxState {
  item: MenuItem;
  originRect: { top: number; left: number; width: number; height: number } | null;
}

interface DishLightboxProps {
  state: LightboxState | null;
  lang: Language;
  onClose: () => void;
  onSelectItem: (item: MenuItem) => void;
  onAddToTable: (item: MenuItem, qty?: number, variant?: MenuItemVariant) => void;
}

export const DishLightbox: React.FC<DishLightboxProps> = ({
  state,
  lang,
  onClose,
  onSelectItem,
  onAddToTable,
}) => {
  const [zoomScale, setZoomScale] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [selectedVariantLabel, setSelectedVariantLabel] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchBaseScaleRef = useRef(1);

  const currentItem = state?.item ?? null;
  const activeVariant = useMemo(() => {
    if (!currentItem?.variants?.length) return undefined;
    return (
      currentItem.variants.find((v) => v.labelEn === selectedVariantLabel) ??
      currentItem.variants[0]
    );
  }, [currentItem, selectedVariantLabel]);

  const categoryItems = useMemo(() => {
    if (!currentItem) return [];
    return getItemsForCategory(currentItem.category);
  }, [currentItem]);

  const currentIndex = useMemo(() => {
    if (!currentItem) return -1;
    return categoryItems.findIndex((m) => m.id === currentItem.id);
  }, [categoryItems, currentItem]);

  const hasMultiple = categoryItems.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + categoryItems.length) % categoryItems.length;
    onSelectItem(categoryItems[prevIdx]);
  }, [categoryItems, currentIndex, hasMultiple, onSelectItem]);

  const goNext = useCallback(() => {
    if (!hasMultiple || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % categoryItems.length;
    onSelectItem(categoryItems[nextIdx]);
  }, [categoryItems, currentIndex, hasMultiple, onSelectItem]);

  // Reset zoom, selected variant and image error state whenever displayed dish changes
  useEffect(() => {
    setZoomScale(1);
    setImgError(false);
    setSelectedVariantLabel(currentItem?.variants?.[0]?.labelEn ?? null);
    pinchStartDistRef.current = null;
    pinchBaseScaleRef.current = 1;
  }, [currentItem?.id]);

  // Lock page scrolling & manage focus trap while lightbox is open
  useEffect(() => {
    if (!state) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [Boolean(state), goNext, goPrev, onClose]);

  const initialTransform = useMemo(() => {
    if (!state?.originRect || typeof window === 'undefined') {
      return { opacity: 0, x: 0, y: 24, scale: 0.85 };
    }
    const { top, left, width, height } = state.originRect;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const originX = left + width / 2;
    const originY = top + height / 2;
    const targetSize = Math.min(vw * 0.72, vh * 0.55, 420);
    const scale = Math.max(0.16, Math.min(0.65, width / Math.max(targetSize, 1)));
    return {
      opacity: 0,
      x: originX - vw / 2,
      y: originY - vh / 2,
      scale,
    };
  }, [state?.originRect]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchBaseScaleRef.current = zoomScale;
      touchStartRef.current = null;
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const currentDist = Math.hypot(dx, dy);
      const nextScale = Math.min(
        3,
        Math.max(1, pinchBaseScaleRef.current * (currentDist / pinchStartDistRef.current))
      );
      setZoomScale(nextScale);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pinchStartDistRef.current && e.touches.length < 2) {
      pinchStartDistRef.current = null;
      if (zoomScale < 1.06) setZoomScale(1);
      return;
    }

    if (!touchStartRef.current || zoomScale > 1.08) {
      touchStartRef.current = null;
      return;
    }

    const endTouch = e.changedTouches[0];
    if (!endTouch) return;

    const deltaX = endTouch.clientX - touchStartRef.current.x;
    const deltaY = endTouch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (deltaY > 65 && Math.abs(deltaY) > Math.abs(deltaX)) {
      onClose();
    } else if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const primaryName = currentItem
    ? lang === 'ar'
      ? currentItem.nameAr
      : currentItem.nameEn
    : '';

  return (
    <AnimatePresence>
      {state && currentItem && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'ar'
              ? `عرض صورة أكبر لـ ${currentItem.nameAr}`
              : `View larger image of ${currentItem.nameEn}`
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-[#2A0A0E]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden"
        >
          {/* Top-right Close button */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={lang === 'ar' ? 'إغلاق نافذة الصورة' : 'Close lightbox'}
            className="fixed top-4 right-4 z-[110] w-11 h-11 rounded-full bg-[#F3E6D3]/15 hover:bg-[#F5C518] text-[#F3E6D3] hover:text-[#1E1414] border border-[#F3E6D3]/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Arrow (Previous in category) */}
          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label={lang === 'ar' ? 'الطبق السابق' : 'Previous dish in category'}
              className="fixed left-2 sm:left-6 top-1/2 -translate-y-1/2 z-[110] w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#2A0A0E]/80 hover:bg-[#F5C518] text-[#F3E6D3] hover:text-[#1E1414] border border-[#F3E6D3]/25 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Right Arrow (Next in category) */}
          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label={lang === 'ar' ? 'الطبق التالي' : 'Next dish in category'}
              className="fixed right-2 sm:right-6 top-1/2 -translate-y-1/2 z-[110] w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#2A0A0E]/80 hover:bg-[#F5C518] text-[#F3E6D3] hover:text-[#1E1414] border border-[#F3E6D3]/25 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Centered Lightbox Card */}
          <motion.div
            initial={initialTransform}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 310, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative max-w-[90vw] w-auto sm:min-w-[420px] sm:max-w-[680px] flex flex-col items-center text-center select-none"
          >
            {/* Large centered dish image */}
            <div className="relative max-w-[90vw] max-h-[80vh] flex items-center justify-center">
              <div
                style={{
                  transform: `scale(${zoomScale})`,
                  touchAction: 'pinch-zoom',
                }}
                onDoubleClick={() => setZoomScale((s) => (s > 1 ? 1 : 2))}
                className="transition-transform duration-150 ease-out flex items-center justify-center"
              >
                {currentItem.image && !imgError ? (
                  <img
                    key={currentItem.id}
                    src={currentItem.image}
                    alt={primaryName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="max-w-[90vw] max-h-[52vh] sm:max-h-[64vh] lg:max-h-[68vh] w-auto h-auto object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.55)]"
                  />
                ) : (
                  <div className="p-4 bg-[#F3E6D3] rounded-[24px] shadow-[0_24px_65px_rgba(0,0,0,0.55)]">
                    <DishVisual
                      item={currentItem}
                      lang={lang}
                      variant="bowl"
                      sizeClass="w-56 h-56 sm:w-72 sm:h-72"
                    />
                  </div>
                )}
              </div>

              {/* Quick zoom toggle pill for touch/desktop convenience */}
              <button
                type="button"
                onClick={() => setZoomScale((s) => (s > 1 ? 1 : 1.75))}
                aria-label={zoomScale > 1 ? 'Reset zoom' : 'Zoom in image'}
                className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#2A0A0E]/75 text-[#F3E6D3] hover:text-[#F5C518] border border-[#F3E6D3]/20 flex items-center justify-center cursor-pointer"
              >
                {zoomScale > 1 ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
            </div>

            {/* Dish details under image */}
            <div className="mt-4 sm:mt-5 w-full max-w-lg px-2 text-[#F3E6D3]">
              <h2 className="font-display text-2xl sm:text-4xl uppercase tracking-wide leading-none text-[#F3E6D3]">
                {currentItem.nameEn}
              </h2>
              <p className="font-arabic text-base sm:text-xl font-bold text-[#F5C518] mt-1">
                {currentItem.nameAr}
              </p>

              <div className="flex items-center justify-center gap-3 mt-2">
                <span className="font-bold text-base sm:text-lg text-[#F5C518] tabular-nums">
                  {formatPrice(activeVariant ? activeVariant.price : currentItem.price, lang)}
                </span>
                {hasMultiple && currentIndex !== -1 && (
                  <>
                    <span className="text-[#F3E6D3]/35" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-xs text-[#F3E6D3]/65 tabular-nums">
                      {currentIndex + 1} / {categoryItems.length}
                    </span>
                  </>
                )}
              </div>

              {currentItem.variants && currentItem.variants.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                  {currentItem.variants.map((variant) => {
                    const selected = activeVariant?.labelEn === variant.labelEn;
                    return (
                      <button
                        key={variant.labelEn}
                        type="button"
                        onClick={() => setSelectedVariantLabel(variant.labelEn)}
                        aria-pressed={selected}
                        className={`px-3 py-1 rounded-full text-xs font-bold tabular-nums border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#F5C518] text-[#1E1414] border-[#F5C518]'
                            : 'bg-[#2A0A0E]/60 text-[#F3E6D3] border-[#F3E6D3]/30 hover:border-[#F5C518]'
                        }`}
                      >
                        {lang === 'ar' ? variant.labelAr : variant.labelEn} ·{' '}
                        {variant.price.toFixed(3)}
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="text-xs sm:text-sm text-[#F3E6D3]/85 leading-relaxed mt-2 max-w-md mx-auto">
                {lang === 'ar' ? currentItem.descAr : currentItem.descEn}
              </p>

              <div className="mt-4 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    onAddToTable(currentItem, 1, activeVariant);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C518] text-[#1E1414] font-bold text-sm hover:bg-[#ffe055] active:scale-[0.97] transition-all cursor-pointer shadow-lg"
                >
                  <span>{lang === 'ar' ? 'أضف إلى طاولتي' : 'Add to my table'}</span>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
