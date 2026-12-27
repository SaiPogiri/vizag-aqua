export type SubscriptionBuyerType = 'home' | 'business';
export type SubscriptionWaterType = 'cans' | 'cases' | 'tankers';
export type SubscriptionScheduleType = 'daily' | 'alternate' | 'custom' | 'monthly_contract';
export type WaterSourceQuality =
  | 'ro_purified'
  | 'mineral'
  | 'municipal_godavari'
  | 'borewell_non_potable';

export type VerificationStatus = 'verified_lab' | 'self_reported' | 'civic_ref';

export interface SupplierQualityProfile {
  supplierId: string;
  sourceType: WaterSourceQuality;
  lastTestedTdsPpm: number;
  lastTestedDate: string;
  verificationStatus: VerificationStatus;
}

export interface SubscriptionPlan {
  id: string;
  supplierId: string;
  supplierName: string;
  title: string;
  buyerTypes: SubscriptionBuyerType[];
  waterType: SubscriptionWaterType;
  unitLabel: string; // e.g., "20L Can", "Case (12×1L)", "5,000L Tanker"
  pricePerUnit: number;
  minVolume: number;
  deliveryDays: string[]; // e.g., ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
  timeSlot: string;
  zoneIds: string[];
  tdsPpm: number;
  sourceType: WaterSourceQuality;
  verificationStatus: VerificationStatus;
  gstAvailable: boolean;
  publishedByUser?: boolean;
  createdAt: string;
}

export interface CustomerSubscription {
  id: string;
  planId: string;
  supplierName: string;
  planTitle: string;
  buyerType: SubscriptionBuyerType;
  organizationName: string;
  waterType: SubscriptionWaterType;
  unitLabel: string;
  pricePerUnit: number;
  quantityPerDrop: number;
  scheduleType: SubscriptionScheduleType;
  customDays: string[];
  localityId: string;
  timeSlot: string;
  gstInvoiceEnabled: boolean;
  paused: boolean;
  skippedDates: string[];
  issuedContainers: number;
  returnedContainers: number;
  depositPerContainer: number;
  createdAt: string;
}

export interface DeliveryProofRecord {
  bookingId: string;
  otpCode: string; // 4-digit Gate / Delivery PIN
  verified: boolean;
  photoDataUrl?: string;
  photoName?: string;
  verifiedAt?: string;
  recipientNote?: string;
}

export interface SumpLevelState {
  levelPct: number; // 0-100
  capacityLiters: number;
  dailyUsageLiters: number;
  updatedAt: string;
}

export interface TankerLedgerEntry {
  id: string;
  date: string;
  vendorName: string;
  capacityLiters: number;
  amount: number;
  billed: boolean;
  invoiceRef: string;
  otpVerified: boolean;
  splitNeighbors?: number;
}

export type WardPulseStatus = 'water_came' | 'dry_tap' | 'low_pressure';

export interface WardPulseReport {
  id: string;
  localityName: string;
  localityKey: string;
  status: WardPulseStatus;
  reporterLabel: string;
  createdAt: string;
}

export interface MarketplaceState {
  plans: SubscriptionPlan[];
  subscriptions: CustomerSubscription[];
  deliveryProofs: Record<string, DeliveryProofRecord>;
  sump: SumpLevelState;
  tankerLedger: TankerLedgerEntry[];
  wardReports: WardPulseReport[];
}
