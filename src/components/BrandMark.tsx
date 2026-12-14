import React, { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';
import { CategoryId, MenuItem } from '../data/menu';
import { Language } from '../data/site';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export const IrfanLogo: React.FC<BrandLogoProps> = ({ className = '', compact = false }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 120 100"
        className={compact ? 'w-9 h-8 shrink-0' : 'w-14 h-12 shrink-0'}
        aria-hidden="true"
      >
        {/* Rising flames */}
        <path
          d="M28 58 C18 46, 20 30, 27 20 C27 32, 34 38, 36 30 C38 40, 44 45, 48 34 C51 44, 57 42, 60 28 C63 40, 68 44, 72 34 C76 44, 83 36, 85 24 C92 35, 95 48, 86 58 Z"
          fill="#E53935"
        />
        <path
          d="M34 58 C27 48, 29 38, 34 32 C36 42, 43 46, 48 39 C52 47, 58 45, 60 36 C63 46, 70 47, 74 39 C78 46, 84 40, 86 34 C90 43, 89 51, 82 58 Z"
          fill="#FF8F00"
        />
        {/* Chef hat & utensils motif */}
        <path
          d="M37 22 C33 22, 31 18, 34 15 C36 12, 41 12, 43 15 C46 12, 51 14, 49 18 L48 24 L37 24 Z"
          fill="#F5C518"
        />
        <g fill="#F5C518">
          <rect x="65" y="13" width="2" height="14" rx="1" />
          <rect x="62" y="11" width="1.5" height="6" rx="0.7" />
          <rect x="65.2" y="11" width="1.5" height="6" rx="0.7" />
          <rect x="68.5" y="11" width="1.5" height="6" rx="0.7" />
          <rect x="74" y="12" width="7" height="8" rx="1.5" />
          <rect x="76.5" y="20" width="2" height="8" rx="1" />
          <ellipse cx="87" cy="16" rx="3.2" ry="4.5" />
          <rect x="86" y="20" width="2" height="8" rx="1" />
        </g>
        {/* Wok / Karahi pan */}
        <path
          d="M22 61 L98 61 C99 61, 100 63, 98 64 L91 64 C88 78, 76 85, 60 85 C44 85, 32 78, 29 64 L22 64 C20 63, 21 61, 22 61 Z"
          fill="#F5C518"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-display tracking-wide text-lg sm:text-xl text-[#F5C518] uppercase whitespace-nowrap">
          IRFAN
        </span>
        {!compact && (
          <span className="text-[10px] tracking-[0.18em] text-[#F3E6D3]/90 font-semibold uppercase whitespace-nowrap">
            PAKISTANI RESTAURANT
          </span>
        )}
      </div>
    </div>
  );
};

export const WavyDivider: React.FC<{
  topColor: string;
  bottomColor: string;
  flip?: boolean;
}> = ({ topColor, bottomColor, flip = false }) => {
  return (
    <div
      className="w-full overflow-hidden leading-none select-none pointer-events-none"
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`w-full h-9 sm:h-14 block ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <path
          d="M0,36 C120,68 240,4 360,36 C480,68 600,4 720,36 C840,68 960,4 1080,36 C1200,68 1320,4 1440,36 L1440,72 L0,72 Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
};

/**
 * Deterministic color palette & garnish style per dish/category for top-down plated bowls
 * when no uploaded dish photograph exists.
 */
function getBowlPalette(item: Pick<MenuItem, 'id' | 'category'>) {
  const id = item.id;
  if (id.includes('white')) {
    return { base: '#EFE5D1', swirl: '#E2D0B0', accent: '#3B7A3E', highlight: '#FFF9EC', bowl: '#2A1D1B' };
  }
  if (id.includes('halwa')) {
    return { base: '#E59A24', swirl: '#C86D18', accent: '#D8B37C', highlight: '#F6D16C', bowl: '#5A1B24' };
  }
  if (id.includes('biryani') || id.includes('plao') || id.includes('rice')) {
    return { base: '#F4DCA4', swirl: '#E07C24', accent: '#488B49', highlight: '#FFF6DE', bowl: '#341A1C' };
  }
  if (id.includes('blue-lagoon')) {
    return { base: '#0EA5E9', swirl: '#0284C7', accent: '#D9F99D', highlight: '#BAE6FD', bowl: '#164E63' };
  }
  if (id.includes('mango')) {
    return { base: '#F59E0B', swirl: '#D97706', accent: '#22C55E', highlight: '#FDE68A', bowl: '#78350F' };
  }
  if (id.includes('rose') || id.includes('strawberry')) {
    return { base: '#EC4899', swirl: '#BE185D', accent: '#FCE7F3', highlight: '#FBCFE8', bowl: '#831843' };
  }
  if (item.category === 'mojitos') {
    return { base: '#22C55E', swirl: '#15803D', accent: '#FEF08A', highlight: '#DCFCE7', bowl: '#14532D' };
  }
  if (item.category === 'fresh-juices') {
    return { base: '#F59E0B', swirl: '#D97706', accent: '#22C55E', highlight: '#FEF08A', bowl: '#78350F' };
  }
  if (item.category === 'shakes') {
    return { base: '#F472B6', swirl: '#DB2777', accent: '#FEF08A', highlight: '#FCE7F3', bowl: '#701A75' };
  }
  if (item.category === 'tea') {
    return { base: '#C68B59', swirl: '#8B5A2B', accent: '#22C55E', highlight: '#F3E6D3', bowl: '#3D1E17' };
  }
  if (item.category === 'lassi') {
    return { base: '#FAF5EB', swirl: '#EADBC8', accent: '#D97706', highlight: '#FFFFFF', bowl: '#4A1D24' };
  }
  if (item.category === 'sweets' || item.category === 'ice-cream') {
    return { base: '#E59A24', swirl: '#B45309', accent: '#F3E6D3', highlight: '#FEF3C7', bowl: '#5A1B24' };
  }
  if (item.category === 'grill') {
    return { base: '#7C2D12', swirl: '#451A03', accent: '#16A34A', highlight: '#DC2626', bowl: '#291513' };
  }
  if (item.category === 'naan' || id.includes('paratha')) {
    return { base: '#E3B26C', swirl: '#B87A35', accent: '#FFF3D6', highlight: '#F6D59B', bowl: '#3D1E17' };
  }
  if (item.category === 'salads' || item.category === 'vegetable') {
    return { base: '#4D7C0F', swirl: '#365314', accent: '#EF4444', highlight: '#BEF264', bowl: '#2C1814' };
  }
  if (
    item.category === 'daal' ||
    item.category === 'chaat' ||
    item.category === 'soup' ||
    item.category === 'appetizers'
  ) {
    return { base: '#C2591B', swirl: '#8C3812', accent: '#4CAF50', highlight: '#F5B041', bowl: '#2C1814' };
  }
  // Karahi / Handi / Curry / Chinese / Pasta default
  return { base: '#B5341B', swirl: '#7F1D1D', accent: '#3FA34D', highlight: '#F59E0B', bowl: '#241415' };
}

interface DishVisualProps {
  item: MenuItem;
  lang: Language;
  variant?: 'bowl' | 'placeholder';
  sizeClass?: string;
  surface?: 'light' | 'dark';
}

export const DishVisual: React.FC<DishVisualProps> = ({
  item,
  lang,
  variant = 'placeholder',
  sizeClass = 'w-16 h-16',
  surface = 'light',
}) => {
  const [imgError, setImgError] = useState(false);
  const dishName = lang === 'ar' ? item.nameAr : item.nameEn;

  useEffect(() => {
    setImgError(false);
  }, [item.image]);

  if (item.image && !imgError) {
    if (variant === 'placeholder') {
      return (
        <div
          className={`${sizeClass} bg-transparent flex items-center justify-center p-0.5 shrink-0`}
        >
          <img
            src={item.image}
            alt={dishName}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(30,20,20,0.2)]"
          />
        </div>
      );
    }

    return (
      <div className={`${sizeClass} rounded-full flex items-center justify-center shrink-0`}>
        <img
          src={item.image}
          alt={dishName}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`w-full h-full object-contain ${
            surface === 'dark'
              ? 'drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)]'
              : 'drop-shadow-[0_14px_22px_rgba(30,20,20,0.28)]'
          }`}
        />
      </div>
    );
  }

  // Tasteful maroon plate icon + dish name placeholder for menu items without photos
  if (variant === 'placeholder') {
    return (
      <div
        className={`${sizeClass} rounded-2xl bg-[#F3E6D3] border border-[#7A0E2A]/15 flex flex-col items-center justify-center p-1.5 text-center select-none overflow-hidden shrink-0`}
        aria-label={dishName}
      >
        <div className="w-6 h-6 rounded-full bg-[#7A0E2A] text-[#F5C518] flex items-center justify-center mb-0.5 shadow-sm">
          <Utensils className="w-3.5 h-3.5" />
        </div>
        <span className="text-[9px] leading-[1.05] font-semibold text-[#7A0E2A] line-clamp-2 px-0.5">
          {dishName}
        </span>
      </div>
    );
  }

  // Top-down illustrated ceramic bowl / platter for rotating tables & cards
  const palette = getBowlPalette(item);
  const category = item.category as CategoryId;

  return (
    <div
      className={`${sizeClass} relative rounded-full select-none flex items-center justify-center`}
      aria-label={dishName}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_14px_22px_rgba(30,20,20,0.28)]">
        {/* Outer ceramic rim */}
        <circle cx="100" cy="100" r="96" fill="#FBF7F2" stroke="#D9C5AD" strokeWidth="4" />
        <circle cx="100" cy="100" r="84" fill={palette.bowl} />
        {/* Dish food interior */}
        <circle cx="100" cy="100" r="76" fill={palette.base} />

        {/* Category-specific culinary texture */}
        {category === 'rice' ? (
          <g>
            {/* Saffron & basmati rice grains */}
            <circle cx="100" cy="100" r="74" fill="#F6E3B4" />
            <ellipse cx="82" cy="82" rx="34" ry="26" fill="#E69A28" opacity="0.7" />
            <ellipse cx="122" cy="116" rx="28" ry="22" fill="#D97706" opacity="0.55" />
            <circle cx="75" cy="115" r="14" fill="#9A3412" />
            <circle cx="115" cy="78" r="15" fill="#9A3412" />
            <circle cx="104" cy="112" r="13" fill="#B45309" />
            {/* Caramelized onions & mint */}
            <path d="M62 96 Q80 86 94 102" stroke="#451A03" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M110 132 Q128 122 140 136" stroke="#451A03" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <circle cx="96" cy="96" r="6" fill="#3FA34D" />
            <circle cx="112" cy="106" r="5" fill="#3FA34D" />
            <circle cx="84" cy="126" r="4.5" fill="#3FA34D" />
          </g>
        ) : category === 'grill' ? (
          <g>
            {/* Charcoal skewers / kabab platter */}
            <circle cx="100" cy="100" r="74" fill="#3B231E" />
            <circle cx="100" cy="100" r="66" fill="#F3E6D3" opacity="0.12" />
            <rect x="46" y="64" width="108" height="22" rx="11" transform="rotate(-18 100 75)" fill="#8B3219" />
            <rect x="48" y="96" width="106" height="22" rx="11" transform="rotate(-12 100 107)" fill="#A13D20" />
            <rect x="52" y="124" width="96" height="20" rx="10" transform="rotate(-8 100 134)" fill="#7C2D12" />
            {/* Char grill marks & lemon wedge */}
            <path d="M68 74 L74 86 M94 68 L100 80 M120 62 L126 74" stroke="#29120B" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="138" cy="128" r="14" fill="#FACC15" />
            <circle cx="138" cy="128" r="10" fill="#FEF08A" />
            <circle cx="62" cy="128" r="7" fill="#22C55E" />
          </g>
        ) : item.id === 'halwa-puri' ? (
          <g>
            {/* Halwa Puri breakfast platter */}
            <circle cx="100" cy="100" r="75" fill="#D9C5AD" />
            <circle cx="78" cy="86" r="36" fill="#E9B25A" stroke="#C87E28" strokeWidth="2.5" />
            <circle cx="122" cy="114" r="32" fill="#F0BE6A" stroke="#C87E28" strokeWidth="2.5" />
            <circle cx="130" cy="68" r="20" fill="#E59A24" stroke="#FBF7F2" strokeWidth="2.5" />
            <circle cx="68" cy="132" r="19" fill="#9A3412" stroke="#FBF7F2" strokeWidth="2.5" />
          </g>
        ) : category === 'naan' || item.id.includes('paratha') ? (
          <g>
            <ellipse cx="100" cy="100" rx="70" ry="64" fill="#E6B872" />
            <ellipse cx="92" cy="90" rx="14" ry="10" fill="#8C4A19" opacity="0.65" />
            <ellipse cx="122" cy="112" rx="12" ry="8" fill="#8C4A19" opacity="0.6" />
            <ellipse cx="78" cy="120" rx="10" ry="7" fill="#8C4A19" opacity="0.55" />
            <circle cx="102" cy="100" r="4" fill="#3FA34D" />
            <circle cx="114" cy="90" r="3.5" fill="#FFF7E6" />
          </g>
        ) : category === 'mojitos' ||
          category === 'lassi' ||
          category === 'fresh-juices' ||
          category === 'shakes' ||
          category === 'tea' ? (
          <g>
            <circle cx="100" cy="100" r="72" fill={palette.base} />
            <circle cx="100" cy="100" r="56" fill={palette.highlight} opacity="0.35" />
            <circle cx="84" cy="88" r="14" fill="#FFFFFF" opacity="0.45" />
            <circle cx="118" cy="112" r="12" fill="#FFFFFF" opacity="0.35" />
            <circle cx="112" cy="84" r="9" fill={palette.accent} />
            <path d="M96 96 L142 52" stroke="#F5C518" strokeWidth="7" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Karahi / Handi / Curry swirl with ginger & coriander */}
            <circle cx="100" cy="100" r="74" fill={palette.base} />
            <path
              d="M52 100 C55 62, 130 56, 144 96 C152 128, 108 156, 72 138"
              fill="none"
              stroke={palette.swirl}
              strokeWidth="18"
              strokeLinecap="round"
              opacity="0.7"
            />
            <circle cx="80" cy="88" r="14" fill={palette.swirl} />
            <circle cx="118" cy="112" r="16" fill={palette.swirl} />
            <circle cx="108" cy="78" r="11" fill={palette.highlight} opacity="0.85" />
            {/* Ginger juliennes & green chilli */}
            <line x1="88" y1="96" x2="108" y2="92" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
            <line x1="94" y1="106" x2="114" y2="102" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="116" r="5" fill={palette.accent} />
            <circle cx="82" cy="112" r="4" fill={palette.accent} />
            <circle cx="122" cy="90" r="4.5" fill={palette.accent} />
          </g>
        )}
      </svg>
    </div>
  );
};
