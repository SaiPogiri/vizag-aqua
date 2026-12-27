export type RecordSource = 'sample' | 'user' | 'verified';
export type Language = 'en' | 'te';
export type ThemeMode = 'light' | 'dark' | 'system';
export type UserRole = 'resident' | 'supplier' | 'moderator' | 'admin';

export type WaterStatus = 'adequate' | 'limited' | 'critical' | 'unknown';
export type DemandLevel = 'low' | 'normal' | 'high' | 'peak';

export type CommunityType = 'colony' | 'apartment' | 'ward';
export type PostType =
  | 'update'
  | 'shortage'
  | 'announcement'
  | 'poll'
  | 'shared_tanker'
  | 'conservation_tip'
  | 'awareness_activity'
  | 'rwh_initiative'
  | 'awareness_event'
  | 'educational_resource'
  | 'community_challenge';
export type ModerationStatus = 'visible' | 'hidden' | 'resolved';

export type ReportCategory = 'shortage' | 'leakage' | 'contamination' | 'overflow' | 'dry_borewell';
export type Severity = 'low' | 'medium' | 'high';
export type ReportStatus = 'open' | 'acknowledged' | 'in_progress' | 'resolved';

export type WaterType = 'ro_drinking' | 'borewell' | 'municipal_filtered' | 'tanker_domestic';
export type ProductType = 'can20' | 'tanker3k' | 'tanker5k' | 'tanker10k' | 'custom';
export type FulfillmentMode = 'pickup' | 'delivery';
export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type NotificationCategory = 'booking' | 'alert' | 'community' | 'conservation' | 'system';
export type ContentType = 'conservation_tip' | 'rwh_guide' | 'banner' | 'faq' | 'civic_idea';

export interface UserProfile {
  id: string;
  name: string;
  phoneMasked: string;
  role: UserRole;
  localityId: string;
  preferredLanguage: Language;
  theme: ThemeMode;
  largeTextEnabled: boolean;
  aquaDrops: number;
  createdAt: string;
  updatedAt: string;
  recordSource: RecordSource;
}

export interface Locality {
  id: string;
  nameEn: string;
  nameTe: string;
  zone: string;
  wardNumber: number;
  lat: number;
  lng: number;
  waterStatus: WaterStatus;
  demandLevel: DemandLevel;
  dailySupplyHours: number;
  populationEstimate: number;
  notes: string;
  lastUpdatedAt: string;
  recordSource: RecordSource;
}

export interface Community {
  id: string;
  nameEn: string;
  nameTe: string;
  type: CommunityType;
  localityId: string;
  lat: number;
  lng: number;
  memberCount: number;
  moderatorIds: string[];
  sharedTankerGoalLiters: number;
  description: string;
  createdAt: string;
  recordSource: RecordSource;
}

export interface CommunityMember {
  id: string;
  communityId: string;
  userId: string;
  displayName: string;
  flatOrHouse: string;
  role: 'member' | 'moderator';
  joinedAt: string;
  recordSource: RecordSource;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface PostComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  postType: PostType;
  title: string;
  body: string;
  pollOptions: PollOption[];
  userVotedOptionId?: string;
  targetLiters: number;
  householdCount: number;
  reactions: { confirm: number; helpful: number; urgent: number };
  comments: PostComment[];
  flagged: boolean;
  moderationStatus: ModerationStatus;
  createdAt: string;
  recordSource: RecordSource;
}

export interface WaterReport {
  id: string;
  idempotencyKey?: string;
  localityId: string;
  category: ReportCategory;
  severity: Severity;
  landmark: string;
  description: string;
  estimatedLitersPerDay: number;
  lat: number;
  lng: number;
  status: ReportStatus;
  confirmations: number;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
  recordSource: RecordSource;
}

export interface WaterSupplier {
  id: string;
  businessName: string;
  ownerName: string;
  phoneDisplay: string;
  serviceLocalityIds: string[];
  waterTypes: WaterType[];
  lat: number;
  lng: number;
  address: string;
  isOnline: boolean;
  isVerifiedSample: boolean;
  availabilityNote: string;
  unavailableDates: string[];
  ratingAvg: number;
  reviewCount: number;
  operatingHours: string;
  createdAt: string;
  recordSource: RecordSource;
}

export interface SupplierVehicle {
  id: string;
  supplierId: string;
  label: string;
  capacityLiters: number;
  waterType: WaterType;
  hasFlowMeter: boolean;
  isAvailable: boolean;
  registrationMasked: string;
  recordSource: RecordSource;
}

export interface WaterProduct {
  id: string;
  supplierId: string;
  productType: ProductType;
  nameEn: string;
  nameTe: string;
  volumeLiters: number;
  pickupPrice: number | null;
  baseDeliveryPrice: number;
  maxDeliveryPrice: number;
  supportsPickup: boolean;
  active: boolean;
  recordSource: RecordSource;
}

export interface Booking {
  id: string;
  idempotencyKey: string;
  residentId: string;
  supplierId: string;
  localityId: string;
  communityId?: string;
  fulfillmentMode: FulfillmentMode;
  slotLabel: string;
  address: string;
  returnedEmptyCan: boolean;
  liftAvailable: boolean;
  distanceKm: number;
  demandTier: string;
  subtotal: number;
  discountAmount: number;
  ecoFundContribution: number;
  totalAmount: number;
  status: BookingStatus;
  isDemoTransaction: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
  recordSource: RecordSource;
}

export interface BookingItem {
  id: string;
  bookingId: string;
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  recordSource: RecordSource;
}

export interface DeliveryUpdate {
  id: string;
  bookingId: string;
  status: BookingStatus;
  message: string;
  actorRole: 'resident' | 'supplier' | 'admin' | 'system';
  createdAt: string;
  recordSource: RecordSource;
}

export interface Review {
  id: string;
  supplierId: string;
  bookingId?: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  recordSource: RecordSource;
}

export interface WaterQualityReport {
  id: string;
  localityId: string;
  supplierId?: string;
  tdsPpm: number;
  ph: number;
  chlorineMgL: number;
  turbidityNtu: number;
  testedAt: string;
  sourceLabel: string;
  notes: string;
  recordSource: RecordSource;
}

export interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  titleEn: string;
  titleTe: string;
  bodyEn: string;
  bodyTe: string;
  relatedId?: string;
  isRead: boolean;
  createdAt: string;
  recordSource: RecordSource;
}

export interface AdminContent {
  id: string;
  contentType: ContentType;
  titleEn: string;
  titleTe: string;
  bodyEn: string;
  bodyTe: string;
  category: string;
  published: boolean;
  updatedAt: string;
  recordSource: RecordSource;
}

export interface SeedDatasetV2 {
  schemaVersion: number;
  userProfiles: UserProfile[];
  localities: Locality[];
  communities: Community[];
  communityMembers: CommunityMember[];
  communityPosts: CommunityPost[];
  waterReports: WaterReport[];
  waterSuppliers: WaterSupplier[];
  supplierVehicles: SupplierVehicle[];
  waterProducts: WaterProduct[];
  bookings: Booking[];
  bookingItems: BookingItem[];
  deliveryUpdates: DeliveryUpdate[];
  reviews: Review[];
  waterQualityReports: WaterQualityReport[];
  notifications: NotificationItem[];
  adminContent: AdminContent[];
}

export type AppSection =
  | 'home'
  | 'book'
  | 'awareness'
  | 'communities'
  | 'intelligence'
  | 'map'
  | 'suppliers'
  | 'reports'
  | 'alerts'
  | 'weather'
  | 'profile'
  | 'supplier_portal'
  | 'admin_demo';

export interface LocalPreferences {
  schemaVersion: number;
  theme: ThemeMode;
  language: Language;
  largeText: boolean;
  activeLocalityId: string;
  activeRole: UserRole;
  activeSupplierId: string;
  vendorOnline: boolean;
  v1Migrated: boolean;
  v1BackupExists: boolean;
  lastExportAt?: string;
}

export const STORE_NAMES = [
  'userProfiles',
  'localities',
  'communities',
  'communityMembers',
  'communityPosts',
  'waterReports',
  'waterSuppliers',
  'supplierVehicles',
  'waterProducts',
  'bookings',
  'bookingItems',
  'deliveryUpdates',
  'reviews',
  'waterQualityReports',
  'notifications',
  'adminContent',
] as const;

export type StoreName = (typeof STORE_NAMES)[number];

export const VIZAG_BOUNDS = {
  minLat: 17.55,
  maxLat: 18.0,
  minLng: 83.0,
  maxLng: 83.6,
};
