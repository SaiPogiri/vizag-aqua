import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  FileText,
  MapPin,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import type { Language, Locality, WaterType } from '../../types/v2';

const B2B_QUOTES_KEY = 'vizag_aqua_b2b_quotes_v1';
const PARTNER_REGS_KEY = 'vizag_aqua_partner_registrations_v1';

export type OrgType =
  | 'it_office'
  | 'hotel_resort'
  | 'restaurant_cafe'
  | 'hospital_clinic'
  | 'apartment_assoc'
  | 'event_other';

export type BulkWaterProduct = 'cans_20l' | 'tanker_10k' | 'tanker_20k' | 'bottled_cases';
export type VolumePeriod = 'daily' | 'weekly' | 'monthly';
export type RecurringSchedule = 'one_time' | 'daily' | 'weekly' | 'monthly_contract';

export type PartnerBusinessType =
  | 'ro_plant'
  | 'tanker_fleet'
  | 'bottled_distributor'
  | 'delivery_partner';
export type FssaiStatus = 'verified' | 'applied' | 'pending';

export interface B2BQuoteRecord {
  id: string;
  orgName: string;
  orgType: OrgType;
  contactName: string;
  contactPhone: string;
  waterType: BulkWaterProduct;
  volume: number;
  volumePeriod: VolumePeriod;
  locality: string;
  schedule: RecurringSchedule;
  gstRequired: boolean;
  gstin?: string;
  unitRate: number;
  tierLabel: string;
  estimatedSubtotal: number;
  estimatedGst: number;
  estimatedTotal: number;
  notes?: string;
  status: 'Quote Requested' | 'Contract Pending';
  createdAt: string;
}

export interface PartnerRegistrationRecord {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email?: string;
  businessType: PartnerBusinessType;
  dailyCapacity: string;
  capacityUnit: 'cans/day' | 'tankers/day' | 'cases/day';
  serviceZones: string[];
  fssaiStatus: FssaiStatus;
  licenseNumber?: string;
  operatingHours: string;
  status: 'Submitted' | 'Added to Directory';
  createdAt: string;
}

const ORG_OPTIONS: { id: OrgType; labelEn: string; labelTe: string }[] = [
  { id: 'it_office', labelEn: 'Company / IT Park', labelTe: 'కంపెనీ / ఐటీ పార్క్' },
  { id: 'apartment_assoc', labelEn: 'Gated Community / Apt', labelTe: 'గేటెడ్ కమ్యూనిటీ / అపార్ట్‌మెంట్' },
  { id: 'hotel_resort', labelEn: 'Hotel / Resort', labelTe: 'హోటల్ / రిసార్ట్' },
  { id: 'restaurant_cafe', labelEn: 'Restaurant / Cafe', labelTe: 'రెస్టారెంట్ / కేఫ్' },
  { id: 'hospital_clinic', labelEn: 'Hospital / Clinic', labelTe: 'ఆసుపత్రి / క్లినిక్' },
  { id: 'event_other', labelEn: 'Event / Venue', labelTe: 'ఈవెంట్ / ఇతర' },
];

interface BulkProductMeta {
  id: BulkWaterProduct;
  labelEn: string;
  labelTe: string;
  unitEn: string;
  gstRate: number;
  defaultVolume: number;
  tiers: { min: number; maxLabel: string; rate: number; badge: string }[];
}

const BULK_PRODUCTS: BulkProductMeta[] = [
  {
    id: 'cans_20l',
    labelEn: '20L RO Drinking Cans',
    labelTe: '20లీ RO త్రాగునీటి క్యాన్లు',
    unitEn: 'cans',
    gstRate: 0.18,
    defaultVolume: 60,
    tiers: [
      { min: 1, maxLabel: '1–49', rate: 22, badge: 'Standard' },
      { min: 50, maxLabel: '50–199', rate: 19, badge: '14% Bulk' },
      { min: 200, maxLabel: '200+', rate: 16, badge: '27% Contract' },
    ],
  },
  {
    id: 'tanker_10k',
    labelEn: '10,000L Water Tanker',
    labelTe: '10,000లీ వాటర్ ట్యాంకర్',
    unitEn: 'tankers',
    gstRate: 0.05,
    defaultVolume: 4,
    tiers: [
      { min: 1, maxLabel: '1–4', rate: 1800, badge: 'Standard' },
      { min: 5, maxLabel: '5–14', rate: 1650, badge: '8% Bulk' },
      { min: 15, maxLabel: '15+', rate: 1500, badge: '17% Contract' },
    ],
  },
  {
    id: 'tanker_20k',
    labelEn: '20,000L Water Tanker',
    labelTe: '20,000లీ వాటర్ ట్యాంకర్',
    unitEn: 'tankers',
    gstRate: 0.05,
    defaultVolume: 2,
    tiers: [
      { min: 1, maxLabel: '1–4', rate: 3200, badge: 'Standard' },
      { min: 5, maxLabel: '5–14', rate: 2950, badge: '8% Bulk' },
      { min: 15, maxLabel: '15+', rate: 2700, badge: '16% Contract' },
    ],
  },
  {
    id: 'bottled_cases',
    labelEn: 'Bottled Cases (1L × 12)',
    labelTe: 'బాటిల్ కేసులు (1లీ × 12)',
    unitEn: 'cases',
    gstRate: 0.18,
    defaultVolume: 50,
    tiers: [
      { min: 1, maxLabel: '1–49', rate: 160, badge: 'Standard' },
      { min: 50, maxLabel: '50–199', rate: 145, badge: '9% Bulk' },
      { min: 200, maxLabel: '200+', rate: 132, badge: '18% Contract' },
    ],
  },
];

const SCHEDULE_OPTIONS: { id: RecurringSchedule; labelEn: string; labelTe: string; multiplierLabel: string }[] = [
  { id: 'one_time', labelEn: 'One-time', labelTe: 'ఒకసారి', multiplierLabel: 'Per order' },
  { id: 'daily', labelEn: 'Daily', labelTe: 'రోజూ', multiplierLabel: 'Est. daily' },
  { id: 'weekly', labelEn: 'Weekly', labelTe: 'వారానికొకసారి', multiplierLabel: 'Est. weekly' },
  { id: 'monthly_contract', labelEn: 'Monthly Contract', labelTe: 'నెలవారీ ఒప్పందం', multiplierLabel: 'Est. monthly' },
];

const PRIORITY_VIZAG_ZONES = [
  'Madhurawada',
  'Rushikonda IT Park',
  'Yendada',
  'PM Palem',
  'Gajuwaka',
  'MVP Colony',
  'Beach Road',
  'Seethammadhara',
  'Dwaraka Nagar',
  'Siripuram',
  'Pendurthi',
  'Bheemunipatnam',
];

function buildLocalityOptions(localities: Locality[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const zone of PRIORITY_VIZAG_ZONES) {
    if (!seen.has(zone.toLowerCase())) {
      seen.add(zone.toLowerCase());
      merged.push(zone);
    }
  }
  for (const loc of localities) {
    if (!seen.has(loc.nameEn.toLowerCase())) {
      seen.add(loc.nameEn.toLowerCase());
      merged.push(loc.nameEn);
    }
  }
  return merged;
}

function loadJsonArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function saveJsonArray<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function estimateMonthlyUnits(volume: number, period: VolumePeriod): number {
  if (period === 'daily') return volume * 26;
  if (period === 'weekly') return volume * 4;
  return volume;
}

function resolveTier(meta: BulkProductMeta, volume: number, isContract: boolean) {
  const effectiveQty = isContract ? Math.max(volume, meta.tiers[2].min) : volume;
  let chosen = meta.tiers[0];
  for (const tier of meta.tiers) {
    if (effectiveQty >= tier.min) chosen = tier;
  }
  return chosen;
}

export interface B2BBulkQuotePanelProps {
  lang: Language;
  localities: Locality[];
  defaultLocalityName?: string;
}

export const B2BBulkQuotePanel: React.FC<B2BBulkQuotePanelProps> = ({
  lang,
  localities,
  defaultLocalityName,
}) => {
  const te = lang === 'te';
  const zoneOptions = useMemo(() => buildLocalityOptions(localities), [localities]);

  const [quotes, setQuotes] = useState<B2BQuoteRecord[]>(() =>
    loadJsonArray<B2BQuoteRecord>(B2B_QUOTES_KEY),
  );
  const [orgType, setOrgType] = useState<OrgType>('it_office');
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [waterType, setWaterType] = useState<BulkWaterProduct>('cans_20l');
  const [volume, setVolume] = useState<number>(60);
  const [volumePeriod, setVolumePeriod] = useState<VolumePeriod>('daily');
  const [locality, setLocality] = useState<string>(defaultLocalityName || 'Rushikonda IT Park');
  const [schedule, setSchedule] = useState<RecurringSchedule>('monthly_contract');
  const [gstRequired, setGstRequired] = useState(true);
  const [gstin, setGstin] = useState('');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveJsonArray(B2B_QUOTES_KEY, quotes);
  }, [quotes]);

  const productMeta = useMemo(
    () => BULK_PRODUCTS.find((p) => p.id === waterType) ?? BULK_PRODUCTS[0],
    [waterType],
  );

  const safeVolume = Math.max(1, Number.isFinite(volume) ? volume : 1);
  const estMonthlyVolume = useMemo(
    () => estimateMonthlyUnits(safeVolume, volumePeriod),
    [safeVolume, volumePeriod],
  );
  const isContract = schedule === 'monthly_contract';
  const activeTier = useMemo(
    () => resolveTier(productMeta, volumePeriod === 'monthly' ? safeVolume : estMonthlyVolume, isContract),
    [productMeta, volumePeriod, safeVolume, estMonthlyVolume, isContract],
  );

  const pricing = useMemo(() => {
    const subtotal = safeVolume * activeTier.rate;
    const monthlySubtotal = estMonthlyVolume * activeTier.rate;
    const gstAmount = gstRequired ? Math.round(subtotal * productMeta.gstRate) : 0;
    const total = subtotal + gstAmount;
    const monthlyGst = gstRequired ? Math.round(monthlySubtotal * productMeta.gstRate) : 0;
    const monthlyTotal = monthlySubtotal + monthlyGst;
    return { subtotal, gstAmount, total, monthlyTotal, monthlySubtotal };
  }, [safeVolume, activeTier, estMonthlyVolume, gstRequired, productMeta.gstRate]);

  const handleWaterTypeChange = (next: BulkWaterProduct) => {
    setWaterType(next);
    const meta = BULK_PRODUCTS.find((p) => p.id === next);
    if (meta) setVolume(meta.defaultVolume);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: B2BQuoteRecord = {
      id: `B2B-${Math.floor(10000 + Math.random() * 89999)}`,
      orgName: orgName.trim() || `${ORG_OPTIONS.find((o) => o.id === orgType)?.labelEn ?? 'Business'} Client`,
      orgType,
      contactName: contactName.trim() || 'Procurement Desk',
      contactPhone: contactPhone.trim() || 'Provided locally',
      waterType,
      volume: safeVolume,
      volumePeriod,
      locality,
      schedule,
      gstRequired,
      gstin: gstRequired && gstin.trim() ? gstin.trim().toUpperCase() : undefined,
      unitRate: activeTier.rate,
      tierLabel: activeTier.badge,
      estimatedSubtotal: pricing.subtotal,
      estimatedGst: pricing.gstAmount,
      estimatedTotal: pricing.total,
      notes: notes.trim() || undefined,
      status: isContract ? 'Contract Pending' : 'Quote Requested',
      createdAt: new Date().toISOString(),
    };
    setQuotes((prev) => [record, ...prev]);
    setOrgName('');
    setContactName('');
    setContactPhone('');
    setNotes('');
    setFeedback(
      te
        ? `${record.id} బల్క్ కోట్ ఈ పరికరంలో సేవ్ చేయబడింది (${formatInr(record.estimatedTotal)} అంచనా — ధరలు డిమాండ్ ఆధారంగా మారవచ్చు).`
        : `${record.id} bulk quote saved (${formatInr(record.estimatedTotal)} estimate — prices may vary on demand).`,
    );
  };

  const handleDeleteQuote = (id: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Bulk Request Form */}
        <form
          onSubmit={handleSubmit}
          className="va-glass space-y-5 rounded-3xl p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#071B35] dark:text-[#eef7fb]">
                <Building2 className="h-5 w-5 text-[#087CA7] dark:text-[#19C7D8]" />
                {te ? 'బిజినెస్ / బల్క్ వాటర్ కోట్' : 'Bulk Water Request & Quote'}
              </h2>
              <p className="mt-0.5 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'ఐటీ కార్యాలయాలు, హోటళ్లు, ఆసుపత్రులు & అపార్ట్‌మెంట్ల కోసం విశాఖపట్నం బల్క్ సరఫరా. ధరలు డిమాండ్ ఆధారంగా మారవచ్చు.'
                  : 'For Vizag IT parks, hotels, resorts, restaurants, hospitals, apartments & events. Indicative rates may vary on demand.'}
              </p>
            </div>
            <span className="rounded-full border border-[#19C7D8]/35 bg-[#E7F8FA] px-2.5 py-1 text-[11px] font-bold text-[#087CA7] dark:bg-[#087CA7]/25 dark:text-[#7de6f0]">
              Indicative Rates
            </span>
          </div>

          {/* Organization Type */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
              {te ? 'సంస్థ రకం' : 'Organization Type'}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ORG_OPTIONS.map((opt) => {
                const active = orgType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOrgType(opt.id)}
                    className={`min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-[#087CA7] bg-[#E7F8FA] text-[#071B35] dark:border-[#19C7D8] dark:bg-[#19C7D8]/15 dark:text-[#eef7fb]'
                        : 'border-[#087CA7]/15 bg-white/60 text-[#637989] hover:border-[#087CA7]/35 dark:border-white/10 dark:bg-white/5 dark:text-[#9cb6c9]'
                    }`}
                  >
                    {te ? opt.labelTe : opt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Water Type */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
              {te ? 'నీటి రకం' : 'Water Type'}
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BULK_PRODUCTS.map((p) => {
                const active = waterType === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleWaterTypeChange(p.id)}
                    className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#087CA7] bg-[#E7F8FA]/80 dark:border-[#19C7D8] dark:bg-[#19C7D8]/15'
                        : 'border-[#087CA7]/15 bg-white/60 hover:border-[#087CA7]/35 dark:border-white/10 dark:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#071B35] dark:text-[#eef7fb]">
                        {te ? p.labelTe : p.labelEn}
                      </span>
                      <Droplets className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#087CA7] dark:text-[#7de6f0] tabular-nums">
                      {formatInr(p.tiers[2].rate)}–{formatInr(p.tiers[0].rate)} / {p.unitEn.slice(0, -1)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Volume & Period + Locality */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'అంచనా పరిమాణం' : `Est. Volume (${productMeta.unitEn})`}
              </span>
              <input
                type="number"
                min={1}
                max={10000}
                value={volume}
                onChange={(e) => setVolume(Math.max(1, Number(e.target.value) || 1))}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm font-semibold text-[#071B35] tabular-nums focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'కాల వ్యవధి' : 'Volume Frequency'}
              </span>
              <select
                value={volumePeriod}
                onChange={(e) => setVolumePeriod(e.target.value as VolumePeriod)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                <option value="daily">{te ? 'రోజుకు' : 'Per Day'}</option>
                <option value="weekly">{te ? 'వారానికి' : 'Per Week'}</option>
                <option value="monthly">{te ? 'నెలకు' : 'Per Month'}</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                <MapPin className="h-3.5 w-3.5 text-[#087CA7] dark:text-[#19C7D8]" />
                {te ? 'ప్రాంతం' : 'Vizag Locality'}
              </span>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                {zoneOptions.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Recurring Schedule */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
              {te ? 'సరఫరా షెడ్యూల్' : 'Recurring Schedule'}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SCHEDULE_OPTIONS.map((opt) => {
                const active = schedule === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSchedule(opt.id)}
                    className={`min-h-[40px] rounded-xl border px-2.5 py-2 text-center text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-[#087CA7] bg-[#071B35] text-white dark:border-[#19C7D8] dark:bg-[#19C7D8] dark:text-[#071B35]'
                        : 'border-[#087CA7]/15 bg-white/60 text-[#637989] hover:border-[#087CA7]/35 dark:border-white/10 dark:bg-white/5 dark:text-[#9cb6c9]'
                    }`}
                  >
                    {te ? opt.labelTe : opt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact & Organization Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={te ? 'సంస్థ పేరు' : 'Company / Hotel / Apt Name'}
              className="min-h-[42px] rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
            />
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={te ? 'సంప్రదింపు వ్యక్తి' : 'Contact Person'}
              className="min-h-[42px] rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
            />
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder={te ? 'ఫోన్ నంబర్ (ఐచ్ఛికం)' : 'Contact phone (optional)'}
              className="min-h-[42px] rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
            />
          </div>

          {/* GST / Invoice Toggle */}
          <div className="rounded-2xl border border-[#087CA7]/15 bg-white/55 p-3.5 space-y-2.5 dark:border-white/10 dark:bg-white/5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#071B35] dark:text-[#eef7fb]">
                <FileText className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
                <span>
                  {te
                    ? `GST / ట్యాక్స్ ఇన్‌వాయిస్ అవసరం (+${Math.round(productMeta.gstRate * 100)}% అంచనా)`
                    : `Include GST / Tax Invoice Estimate (+${Math.round(productMeta.gstRate * 100)}%)`}
                </span>
              </div>
              <input
                type="checkbox"
                checked={gstRequired}
                onChange={(e) => setGstRequired(e.target.checked)}
                className="h-4 w-4 accent-[#087CA7]"
              />
            </label>
            {gstRequired && (
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="Optional GSTIN (e.g., 37AAAAA0000A1Z5 — stored locally)"
                className="min-h-[40px] w-full rounded-xl border border-[#087CA7]/20 bg-white/90 px-3 text-xs uppercase text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/80 dark:text-[#eef7fb]"
              />
            )}
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              te
                ? 'ప్రత్యేక సూచనలు (ఉదా: ఉదయం 7 గంటల డెలివరీ)'
                : 'Optional delivery notes (e.g., gate pass, morning slot)'
            }
            className="min-h-[42px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
          />

          <button
            type="submit"
            className="va-gradient-cta min-h-[48px] w-full rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 active:scale-[0.99] cursor-pointer"
          >
            {te
              ? `బల్క్ కోట్ అభ్యర్థించండి / ఒప్పందం లాక్ చేయండి · ${formatInr(pricing.total)}`
              : `Request Bulk Quote / Lock Contract · ${formatInr(pricing.total)}`}
          </button>

          {feedback && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-300/60 bg-emerald-50/90 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </p>
          )}
        </form>

        {/* Live Volume Pricing Tiers & Summary */}
        <aside className="va-glass space-y-4 rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'తక్షణ వాల్యూమ్ ధర స్థాయిలు' : 'Instant Volume Pricing Tiers'}
              </h3>
              <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te ? productMeta.labelTe : productMeta.labelEn} · {locality}
              </p>
            </div>
            <span className="rounded-full bg-[#087CA7]/12 px-2.5 py-1 text-[11px] font-bold text-[#087CA7] dark:bg-[#19C7D8]/20 dark:text-[#7de6f0]">
              {activeTier.badge}
            </span>
          </div>

          <div className="space-y-2">
            {productMeta.tiers.map((tier) => {
              const selected = tier.min === activeTier.min;
              return (
                <div
                  key={tier.maxLabel}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs ${
                    selected
                      ? 'border-[#19C7D8] bg-[#E7F8FA]/80 font-bold text-[#071B35] dark:bg-[#19C7D8]/15 dark:text-[#eef7fb]'
                      : 'border-[#087CA7]/12 bg-white/45 text-[#637989] dark:border-white/10 dark:bg-white/5 dark:text-[#8fb0c4]'
                  }`}
                >
                  <div>
                    <span className="tabular-nums">
                      {tier.maxLabel} {productMeta.unitEn}/mo
                    </span>
                    <span className="ml-2 rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-[#087CA7] dark:bg-white/10 dark:text-[#7de6f0]">
                      {tier.badge}
                    </span>
                  </div>
                  <span className="font-mono text-sm tabular-nums">{formatInr(tier.rate)}</span>
                </div>
              );
            })}
          </div>

          <div className="divide-y divide-[#087CA7]/10 text-sm dark:divide-white/10">
            <div className="flex justify-between py-2">
              <span className="text-[#637989] dark:text-[#8fb0c4]">
                {safeVolume} {productMeta.unitEn} × {formatInr(activeTier.rate)}
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {formatInr(pricing.subtotal)}
              </span>
            </div>
            {gstRequired && (
              <div className="flex justify-between py-2">
                <span className="text-[#637989] dark:text-[#8fb0c4]">
                  Est. GST ({Math.round(productMeta.gstRate * 100)}%)
                </span>
                <span className="font-mono tabular-nums">+{formatInr(pricing.gstAmount)}</span>
              </div>
            )}
            <div className="flex justify-between py-2.5 text-base font-extrabold text-[#071B35] dark:text-[#eef7fb]">
              <span>{te ? 'అంచనా మొత్తం' : `Est. Total (${volumePeriod})`}</span>
              <span className="font-mono text-[#087CA7] dark:text-[#19C7D8] tabular-nums">
                {formatInr(pricing.total)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#19C7D8]/25 bg-[#E7F8FA]/65 p-3.5 text-xs text-[#142D40] dark:bg-[#087CA7]/15 dark:text-[#cfe6f2]">
            <div className="flex items-center justify-between font-bold">
              <span>{te ? 'నెలవారీ అంచనా వాల్యూమ్' : 'Projected Monthly Run-Rate'}</span>
              <span className="font-mono tabular-nums">{formatInr(pricing.monthlyTotal)}</span>
            </div>
            <p className="mt-1 text-[11px] opacity-80">
              {estMonthlyVolume.toLocaleString('en-IN')} {productMeta.unitEn}/month estimate ·
              Indicative quote — final prices may vary based on demand, distance, slot, and GST.
            </p>
          </div>
        </aside>
      </div>

      {/* Saved B2B Quote Tracker */}
      <section className="va-glass space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
            <ClipboardCheck className="h-5 w-5 text-[#087CA7] dark:text-[#19C7D8]" />
            {te ? 'B2B కోట్ ట్రాకర్' : 'B2B Quote Tracker'} ({quotes.length})
          </h3>
          <span className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
            Stored locally on this device
          </span>
        </div>

        {quotes.length === 0 ? (
          <p className="py-5 text-center text-xs text-[#637989] dark:text-[#8fb0c4]">
            {te
              ? 'ఇంకా బల్క్ కోట్లు లేవు. పై ఫారమ్‌లో మొదటి అభ్యర్థనను సేవ్ చేయండి.'
              : 'No bulk quotes yet. Submit a quote above to track pricing tiers and contract status locally.'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {quotes.map((q) => {
              const meta = BULK_PRODUCTS.find((p) => p.id === q.waterType);
              return (
                <article
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#087CA7]/15 bg-white/60 p-3.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#087CA7] dark:text-[#19C7D8]">
                        {q.id}
                      </span>
                      <span className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                        {q.orgName}
                      </span>
                      <span className="rounded-full bg-[#E7F8FA] px-2 py-0.5 text-[10px] font-bold text-[#087CA7] dark:bg-[#087CA7]/30 dark:text-[#7de6f0]">
                        {q.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#637989] dark:text-[#9cb6c9]">
                      {q.volume} {meta?.unitEn ?? 'units'} / {q.volumePeriod} ·{' '}
                      {meta?.labelEn ?? q.waterType} · {q.locality} ·{' '}
                      {q.gstRequired ? 'GST Est. Incl.' : 'No GST'}
                      {q.gstin ? ` (${q.gstin})` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-mono text-sm font-extrabold text-[#071B35] dark:text-[#eef7fb] tabular-nums">
                        {formatInr(q.estimatedTotal)}
                      </div>
                      <div className="text-[10px] text-[#637989] dark:text-[#8fb0c4]">
                        {formatInr(q.unitRate)}/unit · {q.tierLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuote(q.id)}
                      aria-label={`Remove quote ${q.id}`}
                      className="rounded-xl border border-rose-300/60 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-300 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export interface PartnerSellWithUsPanelProps {
  lang: Language;
  localities: Locality[];
  onRegisterSupplier?: (input: {
    businessName: string;
    ownerName: string;
    phoneDisplay: string;
    address: string;
    serviceLocalityIds: string[];
    waterTypes: WaterType[];
    operatingHours: string;
  }) => Promise<void>;
}

export const PartnerSellWithUsPanel: React.FC<PartnerSellWithUsPanelProps> = ({
  lang,
  localities,
  onRegisterSupplier,
}) => {
  const te = lang === 'te';
  const zoneOptions = useMemo(() => buildLocalityOptions(localities), [localities]);

  const [registrations, setRegistrations] = useState<PartnerRegistrationRecord[]>(() =>
    loadJsonArray<PartnerRegistrationRecord>(PARTNER_REGS_KEY),
  );
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState<PartnerBusinessType>('ro_plant');
  const [dailyCapacity, setDailyCapacity] = useState('500');
  const [selectedZones, setSelectedZones] = useState<string[]>([
    'Madhurawada',
    'Rushikonda IT Park',
  ]);
  const [fssaiStatus, setFssaiStatus] = useState<FssaiStatus>('verified');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [operatingHours, setOperatingHours] = useState('06:00 AM – 09:00 PM');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveJsonArray(PARTNER_REGS_KEY, registrations);
  }, [registrations]);

  const capacityUnit: PartnerRegistrationRecord['capacityUnit'] =
    businessType === 'tanker_fleet'
      ? 'tankers/day'
      : businessType === 'bottled_distributor'
        ? 'cases/day'
        : 'cans/day';

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      const zones = selectedZones.length > 0 ? selectedZones : ['Madhurawada'];
      const matchedLocIds = zones
        .map((z) => localities.find((l) => l.nameEn.toLowerCase() === z.toLowerCase())?.id)
        .filter((id): id is string => Boolean(id));
      const serviceLocalityIds =
        matchedLocIds.length > 0 ? matchedLocIds : localities[0] ? [localities[0].id] : [];

      const waterTypes: WaterType[] =
        businessType === 'tanker_fleet'
          ? ['tanker_domestic', 'borewell']
          : ['ro_drinking'];

      let addedToDirectory = false;
      if (onRegisterSupplier && serviceLocalityIds.length > 0) {
        await onRegisterSupplier({
          businessName: businessName.trim(),
          ownerName: ownerName.trim(),
          phoneDisplay: phone.trim(),
          address: `${zones.join(', ')}, Visakhapatnam`,
          serviceLocalityIds,
          waterTypes,
          operatingHours: operatingHours.trim() || '06:00 AM – 09:00 PM',
        });
        addedToDirectory = true;
      }

      const record: PartnerRegistrationRecord = {
        id: `PTR-${Math.floor(10000 + Math.random() * 89999)}`,
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        businessType,
        dailyCapacity: dailyCapacity.trim() || '100',
        capacityUnit,
        serviceZones: zones,
        fssaiStatus,
        licenseNumber: licenseNumber.trim() || undefined,
        operatingHours: operatingHours.trim() || '06:00 AM – 09:00 PM',
        status: addedToDirectory ? 'Added to Directory' : 'Submitted',
        createdAt: new Date().toISOString(),
      };
      setRegistrations((prev) => [record, ...prev]);
      setBusinessName('');
      setOwnerName('');
      setPhone('');
      setEmail('');
      setLicenseNumber('');
      setFeedback(
        te
          ? `${record.businessName} భాగస్వామిగా నమోదైంది మరియు సప్లయర్ డైరెక్టరీలో వెంటనే కనిపిస్తుంది.`
          : `${record.businessName} registered locally${addedToDirectory ? ' and added to the Supplier Directory' : ''}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="va-glass space-y-5 rounded-3xl p-5 sm:p-6 lg:col-span-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#071B35] dark:text-[#eef7fb]">
                <Store className="h-5 w-5 text-[#087CA7] dark:text-[#19C7D8]" />
                {te ? 'వైజాగ్ ఆక్వాలో విక్రయించండి (పార్ట్‌నర్)' : 'Partner / Sell With Us'}
              </h2>
              <p className="mt-0.5 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'RO ప్లాంట్లు, వాటర్ ట్యాంకర్ యజమానులు, బాటిల్ నీటి పంపిణీదారులు & డెలివరీ పార్ట్‌నర్ల కోసం ఆన్‌బోర్డింగ్.'
                  : 'Onboarding for Visakhapatnam RO plants, tanker fleet owners, bottled water distributors & delivery partners.'}
              </p>
            </div>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              0% Listing Fee
            </span>
          </div>

          {/* Business Type Selector */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { id: 'ro_plant', labelEn: 'RO Water Plant', labelTe: 'RO వాటర్ ప్లాంట్', icon: Droplets },
                { id: 'tanker_fleet', labelEn: 'Tanker Fleet', labelTe: 'ట్యాంకర్ ఫ్లీట్', icon: Truck },
                {
                  id: 'bottled_distributor',
                  labelEn: 'Bottled Distributor',
                  labelTe: 'బాటిల్ డిస్ట్రిబ్యూటర్',
                  icon: Store,
                },
                {
                  id: 'delivery_partner',
                  labelEn: 'Delivery Partner',
                  labelTe: 'డెలివరీ పార్ట్‌నర్',
                  icon: Truck,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = businessType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBusinessType(item.id)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-[#087CA7] bg-[#E7F8FA] text-[#071B35] dark:border-[#19C7D8] dark:bg-[#19C7D8]/15 dark:text-[#eef7fb]'
                      : 'border-[#087CA7]/15 bg-white/55 text-[#637989] hover:border-[#087CA7]/35 dark:border-white/10 dark:bg-white/5 dark:text-[#9cb6c9]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
                  <span>{te ? item.labelTe : item.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Identity Fields */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'వ్యాపార పేరు *' : 'Business / Plant Name *'}
              </span>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g., Rushikonda Pure RO Hub"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'యజమాని / కాంటాక్ట్ పేరు *' : 'Owner / Contact Name *'}
              </span>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g., Ramesh Kumar"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'ఫోన్ నంబర్ *' : 'Phone Number *'}
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98480 XXXXX"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'ఈమెయిల్ (ఐచ్ఛికం)' : 'Email (optional)'}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dispatch@plantname.in"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>
          </div>

          {/* Capacity & Hours */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? `రోజువారీ సామర్థ్యం (${capacityUnit})` : `Supply Capacity (${capacityUnit})`}
              </span>
              <input
                type="number"
                min={1}
                value={dailyCapacity}
                onChange={(e) => setDailyCapacity(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm font-semibold tabular-nums text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'పని సమయాలు' : 'Operating Hours'}
              </span>
              <input
                type="text"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>
          </div>

          {/* Multi-select Vizag Service Zones */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
              {te ? 'సేవా ప్రాంతాలు (విశాఖపట్నం)' : 'Service Zones in Visakhapatnam'} ({selectedZones.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {zoneOptions.slice(0, 12).map((zone) => {
                const active = selectedZones.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleZone(zone)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-[#087CA7] bg-[#087CA7] text-white dark:border-[#19C7D8] dark:bg-[#19C7D8] dark:text-[#071B35]'
                        : 'border-[#087CA7]/20 bg-white/60 text-[#637989] hover:border-[#087CA7]/45 dark:border-white/10 dark:bg-white/5 dark:text-[#9cb6c9]'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FSSAI / Water Quality License Status */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#087CA7] dark:text-[#19C7D8]" />
                {te ? 'FSSAI / నాణ్యత లైసెన్స్ స్థితి' : 'FSSAI / Water Quality License'}
              </span>
              <select
                value={fssaiStatus}
                onChange={(e) => setFssaiStatus(e.target.value as FssaiStatus)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                <option value="verified">{te ? 'ధృవీకరించబడింది (Verified)' : 'Verified License'}</option>
                <option value="applied">{te ? 'దరఖాస్తు చేయబడింది (Applied)' : 'Applied / In Review'}</option>
                <option value="pending">{te ? 'పెండింగ్ (Pending)' : 'Pending'}</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                {te ? 'లైసెన్స్ నంబర్ (ఐచ్ఛికం)' : 'License / TDS Cert No. (optional)'}
              </span>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="e.g., FSSAI-20124XXXX"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="va-gradient-cta min-h-[48px] w-full rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? te
                ? 'నమోదు చేస్తోంది...'
                : 'Submitting…'
              : te
                ? 'వైజాగ్ ఆక్వా సప్లయర్‌గా నమోదు అవ్వండి'
                : 'Register as Vizag Aqua Supplier Partner'}
          </button>

          {feedback && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-300/60 bg-emerald-50/90 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </p>
          )}
        </form>

        {/* Partner Benefits Card */}
        <aside className="va-glass space-y-4 rounded-3xl p-5 lg:col-span-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
            <BadgeCheck className="h-5 w-5 text-[#19C7D8]" />
            {te ? 'ఎందుకు వైజాగ్ ఆక్వాలో చేరాలి?' : 'Why Partner With Vizag Aqua?'}
          </h3>
          <ul className="space-y-3 text-xs leading-relaxed text-[#637989] dark:text-[#a7c2d6]">
            <li className="rounded-2xl border border-[#087CA7]/12 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
              <strong className="block text-[#071B35] dark:text-[#eef7fb]">
                Direct B2B &amp; Gated Community Demand
              </strong>
              Deliver bulk cans and tankers to IT parks, companies, hotels, and gated communities via Vizag Aqua.
            </li>
            <li className="rounded-2xl border border-[#087CA7]/12 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
              <strong className="block text-[#071B35] dark:text-[#eef7fb]">
                Transparent Local Directory
              </strong>
              Newly onboarded partners appear instantly inside your local Supplier Directory.
            </li>
            <li className="rounded-2xl border border-[#087CA7]/12 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
              <strong className="block text-[#071B35] dark:text-[#eef7fb]">
                Privacy-First Local Storage
              </strong>
              All records remain safely on this device in IndexedDB &amp; localStorage.
            </li>
          </ul>
        </aside>
      </div>

      {/* Live Registered Partners Tracker */}
      <section className="va-glass space-y-4 rounded-3xl p-5">
        <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
          {te ? 'నమోదైన పార్ట్‌నర్లు' : 'Registered Partner Submissions'} ({registrations.length})
        </h3>
        {registrations.length === 0 ? (
          <p className="py-5 text-center text-xs text-[#637989] dark:text-[#8fb0c4]">
            {te
              ? 'ఇంకా పార్ట్‌నర్ దరఖాస్తులు లేవు. పై ఫారమ్ పూర్తి చేసి వెంటనే ట్రాకర్‌లో చూడండి.'
              : 'No partner onboarding submissions yet. Submit the form above to see your business listed instantly.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {registrations.map((reg) => (
              <article
                key={reg.id}
                className="space-y-2 rounded-2xl border border-[#087CA7]/15 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                      {reg.businessName}
                    </p>
                    <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                      {reg.ownerName} · {reg.phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {reg.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="rounded-full bg-[#E7F8FA] px-2.5 py-0.5 text-[#087CA7] dark:bg-[#087CA7]/30 dark:text-[#7de6f0]">
                    {reg.dailyCapacity} {reg.capacityUnit}
                  </span>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[#142D40] capitalize dark:bg-white/10 dark:text-[#dcebf5]">
                    FSSAI: {reg.fssaiStatus}
                  </span>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[#637989] dark:bg-white/10 dark:text-[#9cb6c9]">
                    {reg.serviceZones.length} zones
                  </span>
                </div>
                <p className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
                  {reg.serviceZones.join(', ')}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
