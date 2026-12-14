import { Language, SITE_DATA } from '../data/site';
import { MenuItem, MenuItemVariant } from '../data/menu';

export function formatVariantCartKey(itemId: string, variant?: MenuItemVariant): string {
  return variant ? `${itemId}::${variant.labelEn}` : itemId;
}

export type DeliveryPaymentMethod = 'Cash on delivery' | 'Card on delivery';

export interface DeliveryAddress {
  fullName: string;
  mobile: string;
  houseFlat: string;
  building: string;
  road: string;
  block: string;
  area: string;
  directions: string;
  lat: number | null;
  lng: number | null;
}

export const EMPTY_DELIVERY_ADDRESS: DeliveryAddress = {
  fullName: '',
  mobile: '',
  houseFlat: '',
  building: '',
  road: '',
  block: '',
  area: '',
  directions: '',
  lat: null,
  lng: null,
};

export type DeliveryFieldKey =
  | 'fullName'
  | 'mobile'
  | 'houseFlat'
  | 'building'
  | 'road'
  | 'block'
  | 'area';

export interface DeliveryValidationResult {
  isComplete: boolean;
  errors: Partial<Record<DeliveryFieldKey, string>>;
}

export interface DeliveryFeeEstimate {
  feeBhd: number | null;
  distanceKm: number | null;
  basis: 'gps' | 'area' | 'none';
}

export function formatPrice(price: number | null, lang: Language): string {
  if (price === null) {
    return lang === 'ar' ? 'اسألنا' : 'Ask us';
  }
  const formatted = price.toFixed(3);
  return lang === 'ar' ? `${formatted} د.ب` : `BHD ${formatted}`;
}

/**
 * Haversine straight-line distance in kilometres between two coordinates.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function computeDeliveryFee(address: DeliveryAddress): DeliveryFeeEstimate {
  const { restaurantCoords, nearRadiusKm, nearChargeBhd, farChargeBhd, areas } =
    SITE_DATA.delivery;

  if (
    typeof address.lat === 'number' &&
    Number.isFinite(address.lat) &&
    typeof address.lng === 'number' &&
    Number.isFinite(address.lng)
  ) {
    const dist = haversineDistanceKm(
      restaurantCoords.lat,
      restaurantCoords.lng,
      address.lat,
      address.lng
    );
    const feeBhd = dist <= nearRadiusKm ? nearChargeBhd : farChargeBhd;
    return {
      feeBhd,
      distanceKm: dist,
      basis: 'gps',
    };
  }

  const trimmedArea = address.area.trim();
  if (trimmedArea) {
    const matched = areas.find(
      (a) => a.nameEn.toLowerCase() === trimmedArea.toLowerCase()
    );
    const feeBhd = matched?.near ? nearChargeBhd : farChargeBhd;
    return {
      feeBhd,
      distanceKm: null,
      basis: 'area',
    };
  }

  return {
    feeBhd: null,
    distanceKm: null,
    basis: 'none',
  };
}

export function validateDeliveryAddress(
  address: DeliveryAddress,
  lang: Language
): DeliveryValidationResult {
  const {
    mobileDigitsLength,
    buildingMaxDigits,
    roadMaxDigits,
    blockDigitsLength,
    areas,
  } = SITE_DATA.delivery;
  const errors: Partial<Record<DeliveryFieldKey, string>> = {};

  if (!address.fullName.trim()) {
    errors.fullName =
      lang === 'ar' ? 'يرجى إدخال الاسم الكامل' : 'Please enter your full name';
  }

  const mobileDigits = address.mobile.replace(/\D/g, '');
  if (!mobileDigits) {
    errors.mobile =
      lang === 'ar' ? 'يرجى إدخال رقم الهاتف' : 'Please enter your mobile number';
  } else if (mobileDigits.length !== mobileDigitsLength) {
    errors.mobile =
      lang === 'ar'
        ? `يجب أن يتكون رقم الهاتف من ${mobileDigitsLength} أرقام`
        : `Enter an ${mobileDigitsLength}-digit Bahrain mobile number`;
  }

  if (!address.houseFlat.trim()) {
    errors.houseFlat =
      lang === 'ar'
        ? 'يرجى إدخال رقم المنزل أو الشقة'
        : 'Please enter house / flat number';
  }

  const buildingClean = address.building.trim();
  if (!buildingClean) {
    errors.building =
      lang === 'ar' ? 'يرجى إدخال رقم المبنى' : 'Please enter building number';
  } else if (!new RegExp(`^\\d{1,${buildingMaxDigits}}$`).test(buildingClean)) {
    errors.building =
      lang === 'ar'
        ? `أرقام فقط (حتى ${buildingMaxDigits} أرقام)`
        : `Numbers only, up to ${buildingMaxDigits} digits`;
  }

  const roadClean = address.road.trim();
  if (!roadClean) {
    errors.road =
      lang === 'ar' ? 'يرجى إدخال رقم الطريق' : 'Please enter road number';
  } else if (!new RegExp(`^\\d{1,${roadMaxDigits}}$`).test(roadClean)) {
    errors.road =
      lang === 'ar'
        ? `أرقام فقط (حتى ${roadMaxDigits} أرقام)`
        : `Numbers only, up to ${roadMaxDigits} digits`;
  }

  const blockClean = address.block.trim();
  if (!blockClean) {
    errors.block =
      lang === 'ar' ? 'يرجى إدخال رقم المجمع' : 'Please enter block number';
  } else if (!new RegExp(`^\\d{${blockDigitsLength}}$`).test(blockClean)) {
    errors.block =
      lang === 'ar'
        ? `أدخل رقم المجمع من ${blockDigitsLength} أرقام`
        : `Block number must be ${blockDigitsLength} digits`;
  }

  const areaClean = address.area.trim();
  const validArea = areas.some((a) => a.nameEn === areaClean);
  if (!areaClean || !validArea) {
    errors.area =
      lang === 'ar' ? 'يرجى اختيار المنطقة' : 'Please select your area';
  }

  return {
    isComplete: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildOrderWhatsAppUrl(params: {
  orderId: string;
  orderType: 'Dine-in' | 'Takeaway' | 'Delivery';
  tableNumber?: number | null;
  guests: number;
  customerName: string;
  customerPhone: string;
  items: { item: MenuItem; qty: number; variant?: MenuItemVariant }[];
  total: number;
  hasAskUsItems: boolean;
  deliveryAddress?: DeliveryAddress;
  deliveryFeeEstimate?: DeliveryFeeEstimate;
  paymentMethod?: DeliveryPaymentMethod;
}): string {
  const lines = params.items.map(({ item, qty, variant }) => {
    const unitPrice = variant ? variant.price : item.price;
    const variantSuffix = variant ? ` (${variant.labelEn})` : '';
    if (unitPrice === null) {
      return `• ${qty} × ${item.nameEn}${variantSuffix} – Ask price`;
    }
    return `• ${qty} × ${item.nameEn}${variantSuffix} – BHD ${(unitPrice * qty).toFixed(3)}`;
  });

  if (params.orderType === 'Delivery' && params.deliveryAddress) {
    const addr = params.deliveryAddress;
    const feeEstimate = params.deliveryFeeEstimate;
    const fee = feeEstimate?.feeBhd ?? 0;
    const grandTotal = params.total + fee;

    const deliveryLabel =
      feeEstimate?.basis === 'gps' && feeEstimate.distanceKm !== null
        ? `Delivery (${feeEstimate.distanceKm.toFixed(1)} km)`
        : addr.area
          ? `Delivery (${addr.area})`
          : 'Delivery';

    const messageLines = [
      `Hello Irfan Pakistani Restaurant 👋`,
      `New order (${params.orderId}) – Delivery`,
      ...lines,
      `Subtotal: BHD ${params.total.toFixed(3)}${params.hasAskUsItems ? ' (+ market-price items)' : ''}`,
      `${deliveryLabel}: BHD ${fee.toFixed(3)}`,
      `Total: BHD ${grandTotal.toFixed(3)}${params.hasAskUsItems ? ' (+ market-price items)' : ''}`,
      `Name: ${addr.fullName.trim() || '___'} · Mobile: +973 ${addr.mobile.replace(/\D/g, '') || '___'}`,
      `Address: House/Flat ${addr.houseFlat.trim() || '___'}, Building ${addr.building.trim() || '___'}, Road ${addr.road.trim() || '___'}, Block ${addr.block.trim() || '___'}, ${addr.area.trim() || '___'}`,
      ...(addr.directions.trim() ? [`Directions: ${addr.directions.trim()}`] : []),
      ...(addr.lat !== null && addr.lng !== null
        ? [`Location: ${buildGoogleMapsPinUrl(addr.lat, addr.lng)}`]
        : []),
      `Payment: ${params.paymentMethod ?? 'Cash on delivery'}`,
    ];

    return `https://wa.me/${SITE_DATA.whatsappNumber}?text=${encodeURIComponent(messageLines.join('\n'))}`;
  }

  const orderHeaderLine =
    params.orderType === 'Dine-in' && params.tableNumber
      ? `New order (${params.orderId}) – Dine-in · Table ${params.tableNumber}`
      : `New order (${params.orderId}) – ${params.orderType} (${params.guests} guests)`;

  const message = [
    `Hello Irfan Pakistani Restaurant 👋`,
    orderHeaderLine,
    ...(params.orderType === 'Dine-in' && params.tableNumber
      ? [`Guests: ${params.guests}`]
      : []),
    ...lines,
    `Total: BHD ${params.total.toFixed(3)}${params.hasAskUsItems ? ' (+ market-price items)' : ''}`,
    `Name: ${params.customerName || '___'}  Phone: ${params.customerPhone || '___'}`,
  ].join('\n');

  return `https://wa.me/${SITE_DATA.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppUrl(params: {
  dateLabel: string;
  time: string;
  guests: number;
  seating: string;
  tableNumber?: number | null;
  name: string;
  phone: string;
  preOrderItems: { item: MenuItem; qty: number; variant?: MenuItemVariant }[];
}): string {
  const preOrderText =
    params.preOrderItems.length > 0
      ? params.preOrderItems
          .map(
            ({ item, qty, variant }) =>
              `${qty}× ${item.nameEn}${variant ? ` (${variant.labelEn})` : ''}`
          )
          .join(', ')
      : 'None';

  const seatingLine = params.tableNumber
    ? `Guests: ${params.guests} · Seating: ${params.seating} · Table ${params.tableNumber}`
    : `Guests: ${params.guests} · Seating: ${params.seating} · Table: No preference`;

  const message = [
    `Hello, I'd like to book a table 🍽️`,
    `Date: ${params.dateLabel} · Time: ${params.time}`,
    seatingLine,
    `Name: ${params.name || '___'} · Phone: ${params.phone || '___'}`,
    `Pre-order: ${preOrderText}`,
  ].join('\n');

  return `https://wa.me/${SITE_DATA.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
