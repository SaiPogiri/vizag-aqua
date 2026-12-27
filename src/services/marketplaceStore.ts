import type {
  MarketplaceState,
  SubscriptionPlan,
  SupplierQualityProfile,
  WardPulseReport,
  WaterSourceQuality,
} from '../types/marketplace';

export const MARKETPLACE_STORAGE_KEY = 'aquav_marketplace_state_v1';

export const VIZAG_WARD_HUBS = [
  { key: 'madhurawada', nameEn: 'Madhurawada', nameTe: 'మధురవాడ', ward: 'Ward 6' },
  { key: 'pm_palem', nameEn: 'PM Palem', nameTe: 'పిఎం పాలెం', ward: 'Ward 5' },
  { key: 'rushikonda', nameEn: 'Rushikonda', nameTe: 'రుషికొండ', ward: 'Ward 8' },
  { key: 'yendada', nameEn: 'Yendada', nameTe: 'యెండడ', ward: 'Ward 9' },
  { key: 'mvp_colony', nameEn: 'MVP Colony', nameTe: 'ఎంవీపీ కాలనీ', ward: 'Ward 16' },
  { key: 'gajuwaka', nameEn: 'Gajuwaka', nameTe: 'గాజువాక', ward: 'Ward 62' },
  { key: 'kommadi', nameEn: 'Kommadi', nameTe: 'కొమ్మాది', ward: 'Ward 7' },
  { key: 'seethammadhara', nameEn: 'Seethammadhara', nameTe: 'సీతమ్మధార', ward: 'Ward 22' },
] as const;

export const QUALITY_SOURCE_META: Record<
  WaterSourceQuality,
  { label: string; labelTe: string; safeForDrinking: boolean; tintClass: string }
> = {
  ro_purified: {
    label: 'RO Purified',
    labelTe: 'RO శుద్ధీకరించబడినది',
    safeForDrinking: true,
    tintClass: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-700 dark:text-[#00F0FF]',
  },
  mineral: {
    label: 'Mineral Water',
    labelTe: 'మినరల్ వాటర్',
    safeForDrinking: true,
    tintClass: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-700 dark:text-[#10B981]',
  },
  municipal_godavari: {
    label: 'Municipal / Godavari',
    labelTe: 'మునిసిపల్ / గోదావరి',
    safeForDrinking: true,
    tintClass: 'border-indigo-400/30 bg-indigo-400/10 text-indigo-700 dark:text-[#a5b4fc]',
  },
  borewell_non_potable: {
    label: 'Borewell (Non-Potable)',
    labelTe: 'బోరువెల్ (తాగడానికి కాదు)',
    safeForDrinking: false,
    tintClass: 'border-amber-400/35 bg-amber-400/12 text-amber-700 dark:text-[#FBBF24]',
  },
};

export function getSupplierQualityProfile(
  supplierId: string,
  waterTypes?: string[],
): SupplierQualityProfile {
  const presets: Record<string, SupplierQualityProfile> = {
    'SUP-01': {
      supplierId: 'SUP-01',
      sourceType: 'ro_purified',
      lastTestedTdsPpm: 68,
      lastTestedDate: '2026-12-22',
      verificationStatus: 'verified_lab',
    },
    'SUP-02': {
      supplierId: 'SUP-02',
      sourceType: 'municipal_godavari',
      lastTestedTdsPpm: 142,
      lastTestedDate: '2026-12-20',
      verificationStatus: 'verified_lab',
    },
    'SUP-03': {
      supplierId: 'SUP-03',
      sourceType: 'mineral',
      lastTestedTdsPpm: 95,
      lastTestedDate: '2026-12-24',
      verificationStatus: 'verified_lab',
    },
    'SUP-04': {
      supplierId: 'SUP-04',
      sourceType: 'borewell_non_potable',
      lastTestedTdsPpm: 680,
      lastTestedDate: '2026-12-18',
      verificationStatus: 'self_reported',
    },
  };
  if (presets[supplierId]) return presets[supplierId];
  const hasBorewell = waterTypes?.includes('borewell') && !waterTypes?.includes('ro_drinking');
  return {
    supplierId,
    sourceType: hasBorewell ? 'borewell_non_potable' : 'ro_purified',
    lastTestedTdsPpm: hasBorewell ? 610 : 78,
    lastTestedDate: '2026-12-21',
    verificationStatus: 'self_reported',
  };
}

export function deterministicOtpForBooking(bookingId: string): string {
  let hash = 0;
  for (let i = 0; i < bookingId.length; i += 1) {
    hash = (hash * 31 + bookingId.charCodeAt(i)) % 9000;
  }
  return String(1000 + Math.abs(hash));
}

function defaultPlans(): SubscriptionPlan[] {
  return [
    {
      id: 'PLAN-RO-HOME',
      supplierId: 'SUP-01',
      supplierName: 'Bay Breeze RO Plant',
      title: '20L RO Drinking Can Pass (Hub Pickup / Bulk)',
      buyerTypes: ['home', 'business'],
      waterType: 'cans',
      unitLabel: '20L Can',
      pricePerUnit: 15,
      minVolume: 1,
      deliveryDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      timeSlot: '7:00 AM – 10:00 AM',
      zoneIds: ['LOC-01', 'LOC-02', 'LOC-05'],
      tdsPpm: 68,
      sourceType: 'ro_purified',
      verificationStatus: 'verified_lab',
      gstAvailable: true,
      createdAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'PLAN-CORP-CANS',
      supplierId: 'SUP-03',
      supplierName: 'Rushikonda Pure Springs',
      title: 'IT Park & Office 20L Mineral Cans',
      buyerTypes: ['business'],
      waterType: 'cans',
      unitLabel: '20L Can',
      pricePerUnit: 28,
      minVolume: 15,
      deliveryDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      timeSlot: '8:30 AM – 11:30 AM',
      zoneIds: ['LOC-01', 'LOC-02', 'LOC-03', 'LOC-04'],
      tdsPpm: 95,
      sourceType: 'mineral',
      verificationStatus: 'verified_lab',
      gstAvailable: true,
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: 'PLAN-CASES-1L',
      supplierId: 'SUP-03',
      supplierName: 'Rushikonda Pure Springs',
      title: '1L Bottled Cases (12×1L) — Hotels & Offices',
      buyerTypes: ['business'],
      waterType: 'cases',
      unitLabel: 'Case (12×1L)',
      pricePerUnit: 155,
      minVolume: 10,
      deliveryDays: ['Mon', 'Wed', 'Fri'],
      timeSlot: '10:00 AM – 1:00 PM',
      zoneIds: ['LOC-01', 'LOC-02', 'LOC-03', 'LOC-05', 'LOC-06'],
      tdsPpm: 92,
      sourceType: 'mineral',
      verificationStatus: 'verified_lab',
      gstAvailable: true,
      createdAt: '2026-12-05T08:00:00.000Z',
    },
    {
      id: 'PLAN-CASES-500ML',
      supplierId: 'SUP-01',
      supplierName: 'Bay Breeze RO Plant',
      title: '500ml Event & Conference Cases (24×500ml)',
      buyerTypes: ['home', 'business'],
      waterType: 'cases',
      unitLabel: 'Case (24×500ml)',
      pricePerUnit: 145,
      minVolume: 5,
      deliveryDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timeSlot: '11:00 AM – 4:00 PM',
      zoneIds: ['LOC-01', 'LOC-03', 'LOC-04', 'LOC-05'],
      tdsPpm: 72,
      sourceType: 'ro_purified',
      verificationStatus: 'verified_lab',
      gstAvailable: true,
      createdAt: '2026-12-08T08:00:00.000Z',
    },
    {
      id: 'PLAN-TANKER-5K',
      supplierId: 'SUP-02',
      supplierName: 'Kailasa Tanker Fleet',
      title: '5,000L Daily/Weekly Godavari Domestic Tanker',
      buyerTypes: ['home', 'business'],
      waterType: 'tankers',
      unitLabel: '5,000L Tanker',
      pricePerUnit: 1050,
      minVolume: 1,
      deliveryDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      timeSlot: '6:00 AM – 9:00 AM',
      zoneIds: ['LOC-01', 'LOC-02', 'LOC-04', 'LOC-05', 'LOC-06'],
      tdsPpm: 142,
      sourceType: 'municipal_godavari',
      verificationStatus: 'verified_lab',
      gstAvailable: true,
      createdAt: '2026-12-10T08:00:00.000Z',
    },
    {
      id: 'PLAN-TANKER-20K',
      supplierId: 'SUP-04',
      supplierName: 'Steel City Bulk Tankers',
      title: '20,000L Utility Tanker (Apartments & Resorts)',
      buyerTypes: ['business'],
      waterType: 'tankers',
      unitLabel: '20,000L Tanker',
      pricePerUnit: 3200,
      minVolume: 1,
      deliveryDays: ['Mon', 'Wed', 'Fri', 'Sun'],
      timeSlot: '5:30 AM – 8:30 AM',
      zoneIds: ['LOC-01', 'LOC-02', 'LOC-03', 'LOC-06'],
      tdsPpm: 680,
      sourceType: 'borewell_non_potable',
      verificationStatus: 'self_reported',
      gstAvailable: true,
      createdAt: '2026-12-12T08:00:00.000Z',
    },
  ];
}

function defaultWardReports(): WardPulseReport[] {
  const now = Date.now();
  return [
    {
      id: 'WP-1',
      localityKey: 'madhurawada',
      localityName: 'Madhurawada',
      status: 'low_pressure',
      reporterLabel: 'Lane 4 Resident',
      createdAt: new Date(now - 24 * 60000).toISOString(),
    },
    {
      id: 'WP-2',
      localityKey: 'mvp_colony',
      localityName: 'MVP Colony',
      status: 'water_came',
      reporterLabel: 'Sector 7 Committee',
      createdAt: new Date(now - 42 * 60000).toISOString(),
    },
    {
      id: 'WP-3',
      localityKey: 'gajuwaka',
      localityName: 'Gajuwaka',
      status: 'dry_tap',
      reporterLabel: 'Ward 62 Member',
      createdAt: new Date(now - 68 * 60000).toISOString(),
    },
    {
      id: 'WP-4',
      localityKey: 'rushikonda',
      localityName: 'Rushikonda',
      status: 'water_came',
      reporterLabel: 'IT Park Gate',
      createdAt: new Date(now - 95 * 60000).toISOString(),
    },
  ];
}

export function createDefaultMarketplaceState(): MarketplaceState {
  return {
    plans: defaultPlans(),
    subscriptions: [
      {
        id: 'SUB-1001',
        planId: 'PLAN-CORP-CANS',
        supplierName: 'Rushikonda Pure Springs',
        planTitle: 'IT Park & Office 20L Mineral Cans',
        buyerType: 'business',
        organizationName: 'Coastal Bay Tech Suites',
        waterType: 'cans',
        unitLabel: '20L Can',
        pricePerUnit: 28,
        quantityPerDrop: 20,
        scheduleType: 'custom',
        customDays: ['Mon', 'Wed', 'Fri'],
        localityId: 'LOC-01',
        timeSlot: '8:30 AM – 11:30 AM',
        gstInvoiceEnabled: true,
        paused: false,
        skippedDates: [],
        issuedContainers: 24,
        returnedContainers: 20,
        depositPerContainer: 150,
        createdAt: '2026-12-10T09:00:00.000Z',
      },
    ],
    deliveryProofs: {},
    sump: {
      levelPct: 22,
      capacityLiters: 20000,
      dailyUsageLiters: 4200,
      updatedAt: new Date().toISOString(),
    },
    tankerLedger: [
      {
        id: 'LED-201',
        date: '2026-12-06',
        vendorName: 'Kailasa Tanker Fleet',
        capacityLiters: 10000,
        amount: 1950,
        billed: true,
        invoiceRef: 'INV-KTF-409',
        otpVerified: true,
      },
      {
        id: 'LED-202',
        date: '2026-12-14',
        vendorName: 'Kailasa Tanker Fleet',
        capacityLiters: 5000,
        amount: 1050,
        billed: true,
        invoiceRef: 'INV-KTF-427',
        otpVerified: true,
        splitNeighbors: 3,
      },
      {
        id: 'LED-203',
        date: '2026-12-23',
        vendorName: 'Steel City Bulk Tankers',
        capacityLiters: 10000,
        amount: 1750,
        billed: false,
        invoiceRef: 'PENDING',
        otpVerified: false,
      },
    ],
    wardReports: defaultWardReports(),
  };
}

export function loadMarketplaceState(): MarketplaceState {
  if (typeof window === 'undefined') return createDefaultMarketplaceState();
  try {
    const raw = window.localStorage.getItem(MARKETPLACE_STORAGE_KEY);
    if (!raw) return createDefaultMarketplaceState();
    const parsed = JSON.parse(raw) as Partial<MarketplaceState>;
    const fallback = createDefaultMarketplaceState();
    return {
      plans: Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans : fallback.plans,
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : fallback.subscriptions,
      deliveryProofs: parsed.deliveryProofs && typeof parsed.deliveryProofs === 'object' ? parsed.deliveryProofs : {},
      sump: parsed.sump && typeof parsed.sump.levelPct === 'number' ? parsed.sump : fallback.sump,
      tankerLedger: Array.isArray(parsed.tankerLedger) ? parsed.tankerLedger : fallback.tankerLedger,
      wardReports: Array.isArray(parsed.wardReports) ? parsed.wardReports : fallback.wardReports,
    };
  } catch {
    return createDefaultMarketplaceState();
  }
}

export function saveMarketplaceState(state: MarketplaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues cleanly
  }
}
