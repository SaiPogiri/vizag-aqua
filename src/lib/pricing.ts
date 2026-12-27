import type {
  DeliverySlot,
  FulfillmentMode,
  PriceBreakdown,
  Product,
  VizagArea,
  WaterHub,
} from '../types/aqua';

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestHub(area: VizagArea, hubs: WaterHub[]): { hub: WaterHub; distanceKm: number } {
  let best = hubs[0];
  let minKm = haversineKm(area.lat, area.lng, best.lat, best.lng);
  for (const hub of hubs.slice(1)) {
    const d = haversineKm(area.lat, area.lng, hub.lat, hub.lng);
    if (d < minKm) {
      minKm = d;
      best = hub;
    }
  }
  return { hub: best, distanceKm: Math.max(0.2, Number(minKm.toFixed(1))) };
}

export function calculatePrice(params: {
  product: Product;
  mode: FulfillmentMode;
  qty: number;
  area: VizagArea;
  hub: WaterHub;
  slot: DeliverySlot;
  returnedEmptyCan: boolean;
  liftAvailable: boolean;
}): PriceBreakdown {
  const { product, mode, qty, area, hub, slot, returnedEmptyCan, liftAvailable } = params;
  const effectiveMode: FulfillmentMode = product.supportsPickup ? mode : 'delivery';
  const distanceKm = Math.max(0.2, Number(haversineKm(area.lat, area.lng, hub.lat, hub.lng).toFixed(1)));

  if (product.id === 'can20') {
    if (effectiveMode === 'pickup') {
      const unitPrice = 15;
      const totalPrice = unitPrice * qty;
      const waterCost = 9 * qty;
      const vendorPayout = 3 * qty; // partner hub counter margin
      const ecoFund = 1 * qty;
      const platformFee = totalPrice - waterCost - vendorPayout - ecoFund; // ₹2 per can
      return {
        unitPrice,
        baseRate: 15,
        demandAddon: 0,
        distanceAddon: 0,
        stairsAddon: 0,
        emptyCanSavings: 0,
        totalPrice,
        demandLevel: 'Flat Pickup',
        distanceKm,
        platformFee,
        vendorPayout,
        waterCost,
        ecoFund,
        ecoPointsEarned: qty * (25 + (returnedEmptyCan ? 10 : 0)),
        plasticBottlesAvoided: qty * 20,
        co2SavedGrams: qty * 380,
      };
    }

    // Home delivery strictly transparent inside ₹20 – ₹30 per can based on real demand factors
    const baseRate = 20;
    const rawDemandAddon = area.demandMultiplier + Math.round(slot.demandSurcharge * 0.65);
    const distanceAddon = distanceKm > 2.2 ? 2 : distanceKm > 1.2 ? 1 : 0;
    const stairsAddon = liftAvailable ? 0 : 1;
    const emptyCanSavings = returnedEmptyCan ? 1 : 0;
    const rawUnit = baseRate + rawDemandAddon + distanceAddon + stairsAddon - emptyCanSavings;
    const unitPrice = Math.min(30, Math.max(20, rawUnit));
    const totalPrice = unitPrice * qty;

    const waterCost = 9 * qty;
    const ecoFund = 1 * qty;
    const riderSharePerCan = Math.max(7, Math.min(13, unitPrice - 14));
    const vendorPayout = riderSharePerCan * qty;
    const platformFee = Math.max(2 * qty, totalPrice - waterCost - vendorPayout - ecoFund);

    const demandLevel =
      unitPrice <= 22 ? 'Off-Peak' : unitPrice <= 25 ? 'Normal' : unitPrice <= 27 ? 'High Demand' : 'Peak Surge';

    return {
      unitPrice,
      baseRate,
      demandAddon: rawDemandAddon,
      distanceAddon,
      stairsAddon,
      emptyCanSavings,
      totalPrice,
      demandLevel,
      distanceKm,
      platformFee,
      vendorPayout,
      waterCost,
      ecoFund,
      ecoPointsEarned: qty * (10 + slot.ecoBonus + (returnedEmptyCan ? 5 : 0)),
      plasticBottlesAvoided: qty * 20,
      co2SavedGrams: qty * (returnedEmptyCan ? 190 : 140),
    };
  }

  // Tanker dynamic pricing
  const baseRate = product.baseDeliveryPrice;
  const demandStep =
    product.id === 'tanker3k' ? 35 : product.id === 'tanker5k' ? 50 : 80;
  const demandAddon = Math.max(0, (area.demandMultiplier - 1) * demandStep) + (slot.demandTag === 'Urgent' ? demandStep : 0);
  const distanceAddon = distanceKm > 3 ? Math.round((distanceKm - 3) * 18) : 0;
  const unitPrice = Math.min(product.maxDeliveryPrice, baseRate + demandAddon + distanceAddon);
  const totalPrice = unitPrice * qty;
  const waterCost = product.waterCostBase * qty;
  const ecoFund = 15 * qty;
  const platformFee = Math.round(totalPrice * 0.12);
  const vendorPayout = Math.max(0, totalPrice - waterCost - platformFee - ecoFund);
  const demandLevel =
    demandAddon === 0 ? 'Normal' : demandAddon <= demandStep ? 'Moderate Demand' : 'Peak Shortage';

  return {
    unitPrice,
    baseRate,
    demandAddon,
    distanceAddon,
    stairsAddon: 0,
    emptyCanSavings: 0,
    totalPrice,
    demandLevel,
    distanceKm,
    platformFee,
    vendorPayout,
    waterCost,
    ecoFund,
    ecoPointsEarned: qty * (slot.demandTag === 'Off-Peak' ? 40 : 15),
    plasticBottlesAvoided: 0,
    co2SavedGrams: qty * (slot.demandTag === 'Off-Peak' ? 450 : 200),
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
