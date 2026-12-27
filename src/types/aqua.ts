export type AppMode = 'customer' | 'vendor';
export type CustomerSection = 'book' | 'hubs' | 'eco';

export type FulfillmentMode = 'pickup' | 'delivery';

export type ProductId = 'can20' | 'tanker3k' | 'tanker5k' | 'tanker10k';

export interface Product {
  id: ProductId;
  name: string;
  shortName: string;
  volumeLabel: string;
  summary: string;
  pickupPrice: number | null;
  baseDeliveryPrice: number;
  maxDeliveryPrice: number;
  supportsPickup: boolean;
  waterCostBase: number;
  imageUrl?: string;
}

export interface VizagArea {
  name: string;
  lat: number;
  lng: number;
  demandMultiplier: number;
  demandLabel: string;
}

export interface WaterHub {
  id: string;
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  type: 'ro_hub' | 'tanker_station' | 'solar_kiosk';
  pickupPrice: number;
  tdsPpm: number;
  hours: string;
  rejectWaterReused: boolean;
  isOpen: boolean;
}

export interface DeliverySlot {
  id: string;
  label: string;
  window: string;
  demandSurcharge: number;
  ecoBonus: number;
  demandTag: 'Off-Peak' | 'Normal' | 'Peak' | 'Urgent';
}

export interface PriceBreakdown {
  unitPrice: number;
  baseRate: number;
  demandAddon: number;
  distanceAddon: number;
  stairsAddon: number;
  emptyCanSavings: number;
  totalPrice: number;
  demandLevel: string;
  distanceKm: number;
  platformFee: number;
  vendorPayout: number;
  waterCost: number;
  ecoFund: number;
  ecoPointsEarned: number;
  plasticBottlesAvoided: number;
  co2SavedGrams: number;
}

export interface OrderRecord {
  id: string;
  productId: ProductId;
  productName: string;
  mode: FulfillmentMode;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  hubId: string;
  hubName: string;
  area: string;
  address: string;
  slot: string;
  demandLevel: string;
  returnedEmptyCan: boolean;
  liftAvailable: boolean;
  distanceKm: number;
  status: number;
  ecoPointsEarned: number;
  createdAt: string;
  paymentMethod: string;
  platformFee: number;
  vendorPayout: number;
  ecoFund: number;
}

export type ReportCategory = 'leak' | 'dry_borewell' | 'contamination' | 'overflow';

export interface WaterReportRecord {
  id: string;
  category: ReportCategory;
  area: string;
  landmark: string;
  severity: 'low' | 'medium' | 'high';
  estimatedLitersPerDay: number;
  description: string;
  lat: number;
  lng: number;
  status: 'open' | 'verified' | 'resolved';
  createdAt: string;
}

export interface VizagIdea {
  id: string;
  number: string;
  title: string;
  category: 'Supply' | 'Conservation' | 'Revenue' | 'Civic';
  impact: string;
  summary: string;
  howItWorks: string;
}

export interface MigrationTask {
  id: string;
  phase: string;
  title: string;
  detail: string;
  priority: 'Essential' | 'Scale' | 'Store Launch';
}
