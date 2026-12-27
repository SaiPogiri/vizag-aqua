import type { FulfillmentMode, Locality, WaterProduct, WaterSupplier } from '../types/v2';

export interface PricingSlot {
  id: string;
  labelEn: string;
  labelTe: string;
  windowLabel: string;
  demandSurcharge: number;
  ecoBonus: number;
  tag: 'Off-Peak' | 'Normal' | 'Peak' | 'Urgent';
}

export const PRICING_SLOTS: PricingSlot[] = [
  { id: 'offpeak', labelEn: 'Off-Peak Window', labelTe: 'ఆఫ్-పీక్ సమయం', windowLabel: '12 PM – 4 PM', demandSurcharge: 0, ecoBonus: 20, tag: 'Off-Peak' },
  { id: 'evening', labelEn: 'Evening Slot', labelTe: 'సాయంత్రం సమయం', windowLabel: '5 PM – 7 PM', demandSurcharge: 3, ecoBonus: 10, tag: 'Normal' },
  { id: 'morning', labelEn: 'Morning Rush', labelTe: 'ఉదయం రద్దీ', windowLabel: '7 AM – 9 AM', demandSurcharge: 5, ecoBonus: 5, tag: 'Peak' },
  { id: 'urgent', labelEn: 'Urgent / ASAP', labelTe: 'అత్యవసరం', windowLabel: 'Within 40 min', demandSurcharge: 7, ecoBonus: 0, tag: 'Urgent' },
];

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.max(0.2, Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1)));
}

export function demandLevelScore(level: Locality['demandLevel']): number {
  if (level === 'low') return 0;
  if (level === 'normal') return 1;
  if (level === 'high') return 2;
  return 3;
}

export interface V2PriceQuote {
  unitPrice: number;
  baseRate: number;
  demandAddon: number;
  distanceAddon: number;
  stairsAddon: number;
  discountAmount: number;
  ecoFundContribution: number;
  subtotal: number;
  totalAmount: number;
  distanceKm: number;
  demandTier: string;
  ecoPointsEarned: number;
}

export function calculateV2Quote(params: {
  product: WaterProduct;
  mode: FulfillmentMode;
  qty: number;
  locality: Locality;
  supplier: WaterSupplier;
  slot: PricingSlot;
  returnedEmptyCan: boolean;
  liftAvailable: boolean;
}): V2PriceQuote {
  const { product, mode, qty, locality, supplier, slot, returnedEmptyCan, liftAvailable } = params;
  const effectiveMode: FulfillmentMode = product.supportsPickup ? mode : 'delivery';
  const distanceKm = haversineKm(locality.lat, locality.lng, supplier.lat, supplier.lng);
  const score = demandLevelScore(locality.demandLevel);

  if (product.productType === 'can20') {
    if (effectiveMode === 'pickup') {
      const unitPrice = product.pickupPrice ?? 15;
      const subtotal = unitPrice * qty;
      return {
        unitPrice,
        baseRate: unitPrice,
        demandAddon: 0,
        distanceAddon: 0,
        stairsAddon: 0,
        discountAmount: 0,
        ecoFundContribution: qty,
        subtotal,
        totalAmount: subtotal,
        distanceKm,
        demandTier: 'Flat Hub Pickup',
        ecoPointsEarned: qty * (25 + (returnedEmptyCan ? 10 : 0)),
      };
    }

    const baseRate = product.baseDeliveryPrice;
    const demandAddon = score + Math.round(slot.demandSurcharge * 0.65);
    const distanceAddon = distanceKm > 2.2 ? 2 : distanceKm > 1.2 ? 1 : 0;
    const stairsAddon = liftAvailable ? 0 : 1;
    const rebatePerCan = returnedEmptyCan ? 1 : 0;
    const rawUnit = baseRate + demandAddon + distanceAddon + stairsAddon - rebatePerCan;
    const unitPrice = Math.min(product.maxDeliveryPrice, Math.max(20, rawUnit));
    const subtotal = (unitPrice + rebatePerCan) * qty;
    const discountAmount = rebatePerCan * qty;
    const totalAmount = unitPrice * qty;
    const demandTier =
      unitPrice <= 22 ? 'Off-Peak' : unitPrice <= 25 ? 'Normal' : unitPrice <= 27 ? 'High Demand' : 'Peak Surge';

    return {
      unitPrice,
      baseRate,
      demandAddon,
      distanceAddon,
      stairsAddon,
      discountAmount,
      ecoFundContribution: qty,
      subtotal,
      totalAmount,
      distanceKm,
      demandTier,
      ecoPointsEarned: qty * (10 + slot.ecoBonus + (returnedEmptyCan ? 5 : 0)),
    };
  }

  const step = product.productType === 'tanker3k' ? 35 : product.productType === 'tanker5k' ? 50 : 80;
  const baseRate = product.baseDeliveryPrice;
  const demandAddon = Math.max(0, (score - 1) * step) + (slot.tag === 'Urgent' ? step : 0);
  const distanceAddon = distanceKm > 3 ? Math.round((distanceKm - 3) * 18) : 0;
  const unitPrice = Math.min(product.maxDeliveryPrice, baseRate + demandAddon + distanceAddon);
  const totalAmount = unitPrice * qty;

  return {
    unitPrice,
    baseRate,
    demandAddon,
    distanceAddon,
    stairsAddon: 0,
    discountAmount: 0,
    ecoFundContribution: 15 * qty,
    subtotal: totalAmount,
    totalAmount,
    distanceKm,
    demandTier: demandAddon === 0 ? 'Normal' : demandAddon <= step ? 'Moderate Demand' : 'Peak Shortage',
    ecoPointsEarned: qty * (slot.tag === 'Off-Peak' ? 40 : 15),
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
