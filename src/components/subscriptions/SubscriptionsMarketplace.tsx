import React, { useMemo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  Home,
  Minus,
  Pause,
  Play,
  Plus,
  Receipt,
  Repeat,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import type {
  CustomerSubscription,
  SubscriptionBuyerType,
  SubscriptionPlan,
  SubscriptionScheduleType,
  SubscriptionWaterType,
  WaterSourceQuality,
} from '../../types/marketplace';
import type { Language, Locality, WaterSupplier } from '../../types/v2';
import { QualityBadge } from '../common/QualityBadge';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

interface SubscriptionsMarketplaceProps {
  lang: Language;
  localities: Locality[];
  suppliers: WaterSupplier[];
  activeLocalityId: string;
  plans: SubscriptionPlan[];
  subscriptions: CustomerSubscription[];
  onPublishPlan: (plan: SubscriptionPlan) => void;
  onCreateSubscription: (sub: CustomerSubscription) => void;
  onUpdateSubscription: (subId: string, updater: (prev: CustomerSubscription) => CustomerSubscription) => void;
  onDeleteSubscription: (subId: string) => void;
}

function dropsPerMonth(scheduleType: SubscriptionScheduleType, customDays: string[]): number {
  if (scheduleType === 'daily') return 30;
  if (scheduleType === 'alternate') return 15;
  if (scheduleType === 'monthly_contract') return 26;
  return Math.max(4, customDays.length * 4);
}

export const SubscriptionsMarketplace: React.FC<SubscriptionsMarketplaceProps> = ({
  lang,
  localities,
  suppliers,
  activeLocalityId,
  plans,
  subscriptions,
  onPublishPlan,
  onCreateSubscription,
  onUpdateSubscription,
  onDeleteSubscription,
}) => {
  const te = lang === 'te';

  // Filters
  const [buyerFilter, setBuyerFilter] = useState<'all' | SubscriptionBuyerType>('all');
  const [waterFilter, setWaterFilter] = useState<'all' | SubscriptionWaterType>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [showInvoiceIds, setShowInvoiceIds] = useState<Record<string, boolean>>({});
  const [banner, setBanner] = useState<string | null>(null);

  // Schedule builder modal state
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [subBuyerType, setSubBuyerType] = useState<SubscriptionBuyerType>('home');
  const [orgName, setOrgName] = useState('');
  const [qtyPerDrop, setQtyPerDrop] = useState(1);
  const [scheduleType, setScheduleType] = useState<SubscriptionScheduleType>('custom');
  const [customDays, setCustomDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [subLocalityId, setSubLocalityId] = useState(activeLocalityId);
  const [gstToggle, setGstToggle] = useState(false);

  // Supplier publish plan form state
  const [pubSupplierId, setPubSupplierId] = useState(suppliers[0]?.id ?? 'SUP-01');
  const [pubTitle, setPubTitle] = useState('');
  const [pubBuyerHome, setPubBuyerHome] = useState(true);
  const [pubBuyerBiz, setPubBuyerBiz] = useState(true);
  const [pubWaterType, setPubWaterType] = useState<SubscriptionWaterType>('cans');
  const [pubUnitLabel, setPubUnitLabel] = useState('20L RO Can');
  const [pubPrice, setPubPrice] = useState(25);
  const [pubMinVol, setPubMinVol] = useState(5);
  const [pubSlot, setPubSlot] = useState('7:30 AM – 10:30 AM');
  const [pubDays, setPubDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [pubZones, setPubZones] = useState<string[]>([activeLocalityId]);
  const [pubSource, setPubSource] = useState<WaterSourceQuality>('ro_purified');
  const [pubTds, setPubTds] = useState(72);
  const [pubGst, setPubGst] = useState(true);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (buyerFilter !== 'all' && !p.buyerTypes.includes(buyerFilter)) return false;
      if (waterFilter !== 'all' && p.waterType !== waterFilter) return false;
      if (zoneFilter !== 'all' && !p.zoneIds.includes(zoneFilter)) return false;
      return true;
    });
  }, [plans, buyerFilter, waterFilter, zoneFilter]);

  const localityName = (id: string) => {
    const loc = localities.find((l) => l.id === id);
    return loc ? (te ? loc.nameTe : loc.nameEn) : id;
  };

  const openSubscribe = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setSubBuyerType(plan.buyerTypes.includes('home') ? 'home' : 'business');
    setQtyPerDrop(Math.max(1, plan.minVolume));
    setScheduleType(plan.waterType === 'tankers' ? 'alternate' : 'custom');
    setCustomDays(plan.deliveryDays.slice(0, 3).length ? plan.deliveryDays.slice(0, 3) : ['Mon', 'Wed', 'Fri']);
    setGstToggle(plan.gstAvailable && !plan.buyerTypes.includes('home'));
    setOrgName('');
    setSubLocalityId(plan.zoneIds.includes(activeLocalityId) ? activeLocalityId : (plan.zoneIds[0] ?? activeLocalityId));
  };

  const handleConfirmSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    const newSub: CustomerSubscription = {
      id: `SUB-${Math.floor(1000 + Math.random() * 8999)}`,
      planId: selectedPlan.id,
      supplierName: selectedPlan.supplierName,
      planTitle: selectedPlan.title,
      buyerType: subBuyerType,
      organizationName: orgName.trim() || (subBuyerType === 'business' ? 'Business Account' : 'Home Account'),
      waterType: selectedPlan.waterType,
      unitLabel: selectedPlan.unitLabel,
      pricePerUnit: selectedPlan.pricePerUnit,
      quantityPerDrop: qtyPerDrop,
      scheduleType,
      customDays: scheduleType === 'custom' ? customDays : selectedPlan.deliveryDays,
      localityId: subLocalityId,
      timeSlot: selectedPlan.timeSlot,
      gstInvoiceEnabled: gstToggle,
      paused: false,
      skippedDates: [],
      issuedContainers: selectedPlan.waterType === 'tankers' ? 0 : qtyPerDrop,
      returnedContainers: 0,
      depositPerContainer: selectedPlan.waterType === 'cans' ? 150 : selectedPlan.waterType === 'cases' ? 40 : 0,
      createdAt: new Date().toISOString(),
    };
    onCreateSubscription(newSub);
    setSelectedPlan(null);
    setBanner(`Subscription ${newSub.id} activated locally with ${newSub.supplierName}.`);
  };

  const handlePublishPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === pubSupplierId) ?? suppliers[0];
    if (!sup || !pubTitle.trim()) return;
    const buyerTypes: SubscriptionBuyerType[] = [];
    if (pubBuyerHome) buyerTypes.push('home');
    if (pubBuyerBiz) buyerTypes.push('business');
    if (buyerTypes.length === 0) buyerTypes.push('home');
    const newPlan: SubscriptionPlan = {
      id: `PLAN-${Date.now()}`,
      supplierId: sup.id,
      supplierName: sup.businessName,
      title: pubTitle.trim(),
      buyerTypes,
      waterType: pubWaterType,
      unitLabel: pubUnitLabel.trim() || 'Unit',
      pricePerUnit: Math.max(1, Number(pubPrice) || 15),
      minVolume: Math.max(1, Number(pubMinVol) || 1),
      deliveryDays: pubDays.length ? pubDays : ['Mon', 'Wed', 'Fri'],
      timeSlot: pubSlot.trim() || '8:00 AM – 11:00 AM',
      zoneIds: pubZones.length ? pubZones : [activeLocalityId],
      tdsPpm: Math.max(10, Number(pubTds) || 75),
      sourceType: pubSource,
      verificationStatus: 'self_reported',
      gstAvailable: pubGst,
      publishedByUser: true,
      createdAt: new Date().toISOString(),
    };
    onPublishPlan(newPlan);
    setPubTitle('');
    setShowPublishForm(false);
    setBanner(`Published "${newPlan.title}" by ${newPlan.supplierName} to the marketplace.`);
  };

  const toggleDay = (list: string[], setList: (next: string[]) => void, day: string) => {
    setList(list.includes(day) ? list.filter((d) => d !== day) : [...list, day]);
  };

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#101828] dark:text-[#f4f4f7]">
            <Repeat className="h-5 w-5 text-[#087CA7] dark:text-[#00F0FF]" />
            {te ? 'ఏకీకృత సబ్‌స్క్రిప్షన్ మార్కెట్' : 'Unified Subscriptions Marketplace'}
          </h2>
          <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
            {te
              ? 'ఇళ్లు & వ్యాపారాల కోసం 20L క్యాన్లు, బాటిల్ కేసులు & ట్యాంకర్లు — అన్ని నమోదిత సప్లయర్ల ప్లాన్లు.'
              : 'Compare recurring plans from all registered suppliers — 20L RO cans, bottled cases & tankers for Home and B2B.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPublishForm((v) => !v)}
          className="va-press inline-flex min-h-[42px] items-center gap-2 rounded-full border border-cyan-500/35 bg-cyan-500/12 px-4 text-xs font-bold text-[#087CA7] hover:bg-cyan-500/20 dark:border-[#00F0FF]/35 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF] cursor-pointer"
        >
          <Store className="h-4 w-4" />
          {showPublishForm
            ? te
              ? 'ఫారమ్ మూసివేయి'
              : 'Close Publisher'
            : te
              ? 'సప్లయర్ ప్లాన్ ప్రచురించండి'
              : 'Publish Supplier Plan'}
        </button>
      </div>

      {banner && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-[#10B981]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {banner}
          </span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer opacity-75 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Supplier Plan Publisher (Open to ALL Registered Suppliers) */}
      {showPublishForm && (
        <form
          onSubmit={handlePublishPlan}
          className="va-glass va-sheet-enter space-y-4 rounded-[24px] p-5 border border-cyan-500/25 dark:border-[#00F0FF]/25"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#101828] dark:text-[#f4f4f7]">
              Publish Your Recurring Water Plan (All Registered Suppliers)
            </h3>
            <span className="text-[11px] font-semibold text-[#087CA7] dark:text-[#00F0FF]">
              Saved locally immediately
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Registered Supplier</span>
              <select
                value={pubSupplierId}
                onChange={(e) => setPubSupplierId(e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs sm:col-span-2">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Plan Title</span>
              <input
                type="text"
                required
                placeholder="e.g., Daily Office 20L RO Cans + Free Stand"
                value={pubTitle}
                onChange={(e) => setPubTitle(e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Water Type</span>
              <select
                value={pubWaterType}
                onChange={(e) => {
                  const val = e.target.value as SubscriptionWaterType;
                  setPubWaterType(val);
                  if (val === 'cans') setPubUnitLabel('20L Can');
                  else if (val === 'cases') setPubUnitLabel('Case (12×1L)');
                  else setPubUnitLabel('5,000L Tanker');
                }}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              >
                <option value="cans">20L RO / Mineral Cans</option>
                <option value="cases">Bottled Water Cases</option>
                <option value="tankers">Tankers (3k–20k L)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Unit Label</span>
              <input
                type="text"
                value={pubUnitLabel}
                onChange={(e) => setPubUnitLabel(e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Price / Unit (₹)</span>
                <input
                  type="number"
                  min={1}
                  value={pubPrice}
                  onChange={(e) => setPubPrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Min Volume</span>
                <input
                  type="number"
                  min={1}
                  value={pubMinVol}
                  onChange={(e) => setPubMinVol(Number(e.target.value))}
                  className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Quality Source</span>
              <select
                value={pubSource}
                onChange={(e) => setPubSource(e.target.value as WaterSourceQuality)}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              >
                <option value="ro_purified">RO Purified</option>
                <option value="mineral">Mineral Water</option>
                <option value="municipal_godavari">Municipal / Godavari</option>
                <option value="borewell_non_potable">Borewell (Non-Potable)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Last-Tested TDS (ppm)</span>
              <input
                type="number"
                min={10}
                max={2000}
                value={pubTds}
                onChange={(e) => setPubTds(Number(e.target.value))}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Delivery Slot</span>
              <input
                type="text"
                value={pubSlot}
                onChange={(e) => setPubSlot(e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input type="checkbox" checked={pubBuyerHome} onChange={(e) => setPubBuyerHome(e.target.checked)} />
              Home Buyers
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input type="checkbox" checked={pubBuyerBiz} onChange={(e) => setPubBuyerBiz(e.target.checked)} />
              Business / B2B
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input type="checkbox" checked={pubGst} onChange={(e) => setPubGst(e.target.checked)} />
              GST Invoice Available
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#667085] dark:text-[#9a9aa6]">Delivery Days</span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_DAYS.map((day) => {
                const active = pubDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(pubDays, setPubDays, day)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                      active
                        ? 'border-[#00F0FF]/50 bg-[#00F0FF]/15 text-[#087CA7] dark:text-[#00F0FF]'
                        : 'border-black/10 bg-black/[0.03] text-[#667085] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#9a9aa6]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#667085] dark:text-[#9a9aa6]">Service Zones across Vizag</span>
            <div className="flex flex-wrap gap-1.5">
              {localities.map((loc) => {
                const active = pubZones.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleDay(pubZones, setPubZones, loc.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                      active
                        ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:text-[#10B981]'
                        : 'border-black/10 bg-black/[0.03] text-[#667085] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#9a9aa6]'
                    }`}
                  >
                    {te ? loc.nameTe : loc.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="va-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(255,255,255,0.2)] cursor-pointer"
          >
            Publish Plan to Marketplace
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="va-glass flex flex-wrap items-center gap-3 rounded-[22px] p-3">
        <div className="flex flex-wrap gap-1">
          {([
            { id: 'all', label: 'All Buyers' },
            { id: 'home', label: 'Home' },
            { id: 'business', label: 'Business / B2B' },
          ] as const).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setBuyerFilter(f.id)}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold transition cursor-pointer ${
                buyerFilter === f.id
                  ? 'bg-[#101828] text-white dark:bg-white dark:text-[#050507]'
                  : 'text-[#667085] hover:bg-black/5 dark:text-[#9a9aa6] dark:hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="hidden h-5 w-px bg-black/10 dark:bg-white/12 sm:block" />

        <div className="flex flex-wrap gap-1">
          {([
            { id: 'all', label: 'All Types' },
            { id: 'cans', label: '20L Cans' },
            { id: 'cases', label: 'Bottled Cases' },
            { id: 'tankers', label: 'Tankers' },
          ] as const).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setWaterFilter(f.id)}
              className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition cursor-pointer ${
                waterFilter === f.id
                  ? 'border border-cyan-500/40 bg-cyan-500/12 text-[#087CA7] dark:border-[#00F0FF]/40 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                  : 'text-[#667085] hover:bg-black/5 dark:text-[#9a9aa6] dark:hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          aria-label="Filter by locality"
          className="ml-auto min-h-[36px] rounded-full border border-black/10 bg-white/80 px-3 text-xs font-semibold text-[#101828] dark:border-white/12 dark:bg-black/45 dark:text-[#f4f4f7]"
        >
          <option value="all">All Vizag Zones</option>
          {localities.map((l) => (
            <option key={l.id} value={l.id}>
              {te ? l.nameTe : l.nameEn}
            </option>
          ))}
        </select>
      </div>

      {/* Browse & Compare Plans Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredPlans.map((plan) => (
          <article
            key={plan.id}
            className="va-glass flex flex-col justify-between gap-4 rounded-[24px] p-5 transition hover:border-white/25"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#087CA7] dark:text-[#00F0FF]">
                    <span>{plan.supplierName}</span>
                    {plan.publishedByUser && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-[#10B981]">
                        New Plan
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
                    {plan.title}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-xl font-extrabold tabular-nums text-[#101828] dark:text-white">
                    {formatInr(plan.pricePerUnit)}
                  </div>
                  <div className="text-[10px] text-[#667085] dark:text-[#9a9aa6]">
                    per {plan.unitLabel}
                  </div>
                </div>
              </div>

              <QualityBadge
                sourceType={plan.sourceType}
                tdsPpm={plan.tdsPpm}
                verificationStatus={plan.verificationStatus}
                compact
                te={te}
              />

              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-[#087CA7] dark:text-[#00F0FF]" />
                  <span>Min {plan.minVolume} · {plan.timeSlot}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-[#10B981]" />
                  <span>{plan.deliveryDays.length === 7 ? 'Daily (All days)' : plan.deliveryDays.join(', ')}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {plan.buyerTypes.map((bt) => (
                  <span
                    key={bt}
                    className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 font-medium text-[#101828] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f4f4f7]"
                  >
                    {bt === 'business' ? <Building2 className="h-3 w-3" /> : <Home className="h-3 w-3" />}
                    {bt === 'business' ? 'B2B / Bulk' : 'Home'}
                  </span>
                ))}
                {plan.gstAvailable && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-2.5 py-0.5 font-medium text-indigo-700 dark:text-[#a5b4fc]">
                    <Receipt className="h-3 w-3" /> GST Invoice
                  </span>
                )}
              </div>

              <p className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                Zones: {plan.zoneIds.map(localityName).join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => openSubscribe(plan)}
              className="va-press min-h-[44px] w-full rounded-full bg-[#101828] px-4 text-xs font-bold text-white hover:opacity-95 dark:bg-white dark:text-[#050507] cursor-pointer"
            >
              Configure Schedule &amp; Subscribe
            </button>
          </article>
        ))}
        {filteredPlans.length === 0 && (
          <div className="va-glass col-span-full rounded-[24px] p-8 text-center text-sm text-[#667085] dark:text-[#9a9aa6]">
            No plans match these filters yet. Adjust your filters or publish a new plan above.
          </div>
        )}
      </div>

      {/* Active Subscriptions: Pause/Skip, Can Deposit Tracker, Monthly GST Invoice */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-[#101828] dark:text-[#f4f4f7]">
          My Active Subscriptions ({subscriptions.length})
        </h3>
        {subscriptions.length === 0 ? (
          <div className="va-glass rounded-[24px] p-6 text-center text-xs text-[#667085] dark:text-[#9a9aa6]">
            No active recurring subscriptions yet. Pick any supplier plan above to build your schedule.
          </div>
        ) : (
          <div className="space-y-3">
            {subscriptions.map((sub) => {
              const monthlyDrops = sub.paused ? 0 : dropsPerMonth(sub.scheduleType, sub.customDays);
              const monthlySub = monthlyDrops * sub.quantityPerDrop * sub.pricePerUnit;
              const gstAmt = sub.gstInvoiceEnabled ? Math.round(monthlySub * 0.18) : 0;
              const pendingContainers = Math.max(0, sub.issuedContainers - sub.returnedContainers);
              const depositHeld = pendingContainers * sub.depositPerContainer;
              const showInvoice = Boolean(showInvoiceIds[sub.id]);

              return (
                <article
                  key={sub.id}
                  className={`va-glass rounded-[24px] p-5 space-y-4 ${
                    sub.paused ? 'border-amber-400/30 opacity-90' : 'border-emerald-400/20'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#087CA7] dark:text-[#00F0FF]">{sub.id}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            sub.paused
                              ? 'bg-amber-500/15 text-amber-700 dark:text-[#FBBF24]'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-[#10B981]'
                          }`}
                        >
                          {sub.paused ? 'Paused' : 'Active'}
                        </span>
                        <span className="text-[#667085] dark:text-[#9a9aa6]">{sub.organizationName}</span>
                      </div>
                      <h4 className="mt-1 text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
                        {sub.planTitle}
                      </h4>
                      <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
                        {sub.supplierName} · {sub.quantityPerDrop}× {sub.unitLabel} ·{' '}
                        {sub.scheduleType === 'custom' ? sub.customDays.join('/') : sub.scheduleType.replace('_', ' ')} ·{' '}
                        {localityName(sub.localityId)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSubscription(sub.id, (prev) => ({ ...prev, paused: !prev.paused }))
                        }
                        className={`va-press inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold cursor-pointer ${
                          sub.paused
                            ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-[#10B981]'
                            : 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-[#FBBF24]'
                        }`}
                      >
                        {sub.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                        {sub.paused ? 'Resume' : 'Pause / Skip'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSubscription(sub.id, (prev) => {
                            const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
                            const already = prev.skippedDates.includes(tomorrow);
                            return {
                              ...prev,
                              skippedDates: already
                                ? prev.skippedDates.filter((d) => d !== tomorrow)
                                : [...prev.skippedDates, tomorrow],
                            };
                          })
                        }
                        className="va-press min-h-[38px] rounded-full border border-black/10 bg-black/[0.03] px-3 text-xs font-semibold text-[#101828] dark:border-white/12 dark:bg-white/[0.05] dark:text-[#f4f4f7] cursor-pointer"
                      >
                        Skip Tomorrow
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSubscription(sub.id)}
                        aria-label="Cancel subscription"
                        className="min-h-[38px] rounded-full border border-rose-500/25 px-3 text-xs font-semibold text-rose-600 dark:text-[#FB7185] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                  {sub.skippedDates.length > 0 && (
                    <p className="text-[11px] font-medium text-amber-700 dark:text-[#FBBF24]">
                      Skipped dates: {sub.skippedDates.join(', ')}
                    </p>
                  )}

                  {/* Can / Bottle Deposit Tracker */}
                  {sub.waterType !== 'tankers' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-black/[0.02] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="space-y-0.5 text-xs">
                        <div className="font-bold text-[#101828] dark:text-[#f4f4f7]">
                          Can / Bottle Deposit Tracker
                        </div>
                        <div className="text-[#667085] dark:text-[#9a9aa6]">
                          Pending return: <strong className="font-mono text-[#101828] dark:text-white">{pendingContainers}</strong> · Refundable deposit held: <strong className="font-mono text-[#087CA7] dark:text-[#00F0FF]">{formatInr(depositHeld)}</strong>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#667085] dark:text-[#9a9aa6]">Issued</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubscription(sub.id, (p) => ({
                                ...p,
                                issuedContainers: Math.max(0, p.issuedContainers - 1),
                              }))
                            }
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/12 bg-black/5 dark:bg-white/10 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono font-bold tabular-nums">{sub.issuedContainers}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubscription(sub.id, (p) => ({
                                ...p,
                                issuedContainers: p.issuedContainers + 1,
                              }))
                            }
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/12 bg-black/5 dark:bg-white/10 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#667085] dark:text-[#9a9aa6]">Returned</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubscription(sub.id, (p) => ({
                                ...p,
                                returnedContainers: Math.max(0, p.returnedContainers - 1),
                              }))
                            }
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/12 bg-black/5 dark:bg-white/10 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono font-bold tabular-nums">{sub.returnedContainers}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubscription(sub.id, (p) => ({
                                ...p,
                                returnedContainers: Math.min(p.issuedContainers, p.returnedContainers + 1),
                              }))
                            }
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/12 bg-black/5 dark:bg-white/10 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Monthly Invoice Summary Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setShowInvoiceIds((prev) => ({ ...prev, [sub.id]: !prev[sub.id] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087CA7] dark:text-[#00F0FF] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {showInvoice ? 'Hide Monthly Invoice Summary' : 'View Monthly Invoice Summary'}
                    </button>

                    <label className="inline-flex items-center gap-1.5 text-xs text-[#667085] dark:text-[#9a9aa6] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sub.gstInvoiceEnabled}
                        onChange={(e) =>
                          onUpdateSubscription(sub.id, (prev) => ({
                            ...prev,
                            gstInvoiceEnabled: e.target.checked,
                          }))
                        }
                      />
                      GST Invoice (18% est.)
                    </label>
                  </div>

                  {showInvoice && (
                    <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/[0.03] p-4 text-xs sm:grid-cols-4 dark:bg-white/[0.04]">
                      <div>
                        <span className="block text-[#667085] dark:text-[#9a9aa6]">Est. Drops / mo</span>
                        <strong className="font-mono text-sm tabular-nums">{monthlyDrops}</strong>
                      </div>
                      <div>
                        <span className="block text-[#667085] dark:text-[#9a9aa6]">Subtotal</span>
                        <strong className="font-mono text-sm tabular-nums">{formatInr(monthlySub)}</strong>
                      </div>
                      <div>
                        <span className="block text-[#667085] dark:text-[#9a9aa6]">GST (18%)</span>
                        <strong className="font-mono text-sm tabular-nums">{formatInr(gstAmt)}</strong>
                      </div>
                      <div>
                        <span className="block text-[#667085] dark:text-[#9a9aa6]">Monthly Total</span>
                        <strong className="font-mono text-sm tabular-nums text-[#087CA7] dark:text-[#00F0FF]">
                          {formatInr(monthlySub + gstAmt)}
                        </strong>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Schedule Builder Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/65 p-0 backdrop-blur-md sm:items-center sm:p-4"
        >
          <form
            onSubmit={handleConfirmSubscription}
            className="va-glass-strong va-sheet-enter w-full max-w-lg rounded-t-[28px] p-6 space-y-4 sm:rounded-[28px] border border-white/15"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#087CA7] dark:text-[#00F0FF]">
                  {selectedPlan.supplierName}
                </p>
                <h3 className="text-lg font-extrabold text-[#101828] dark:text-[#f4f4f7]">
                  {selectedPlan.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Buyer Type</span>
                <select
                  value={subBuyerType}
                  onChange={(e) => setSubBuyerType(e.target.value as SubscriptionBuyerType)}
                  className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
                >
                  <option value="home">Home</option>
                  <option value="business">Business / B2B</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Locality</span>
                <select
                  value={subLocalityId}
                  onChange={(e) => setSubLocalityId(e.target.value)}
                  className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
                >
                  {localities.map((l) => (
                    <option key={l.id} value={l.id}>
                      {te ? l.nameTe : l.nameEn}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">
                {subBuyerType === 'business' ? 'Company / Apartment / Hotel Name' : 'House / Flat Label'}
              </span>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder={subBuyerType === 'business' ? 'e.g., Horizon IT Suites' : 'e.g., Flat 302, Green View'}
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
              />
            </label>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#667085] dark:text-[#9a9aa6]">Schedule Builder</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([
                  { id: 'daily', label: 'Daily' },
                  { id: 'alternate', label: 'Alternate' },
                  { id: 'custom', label: 'Custom Days' },
                  { id: 'monthly_contract', label: 'Monthly' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScheduleType(opt.id)}
                    className={`min-h-[38px] rounded-xl border px-2 text-xs font-bold cursor-pointer ${
                      scheduleType === opt.id
                        ? 'border-[#00F0FF]/50 bg-[#00F0FF]/15 text-[#087CA7] dark:text-[#00F0FF]'
                        : 'border-black/10 bg-black/[0.03] text-[#667085] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#9a9aa6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {scheduleType === 'custom' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ALL_DAYS.map((d) => {
                    const active = customDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(customDays, setCustomDays, d)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-[#10B981]'
                            : 'border-black/10 text-[#667085] dark:border-white/12 dark:text-[#9a9aa6]'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/[0.03] p-3.5 text-xs dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <span className="font-semibold">Qty per drop ({selectedPlan.unitLabel})</span>
                <input
                  type="number"
                  min={selectedPlan.minVolume}
                  value={qtyPerDrop}
                  onChange={(e) => setQtyPerDrop(Math.max(1, Number(e.target.value) || 1))}
                  className="w-16 rounded-lg border border-black/10 bg-white/80 px-2 py-1 text-center font-mono font-bold dark:border-white/12 dark:bg-black/50"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input type="checkbox" checked={gstToggle} onChange={(e) => setGstToggle(e.target.checked)} />
                GST Invoice
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm">
              <div>
                <span className="block text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                  Est. Monthly ({dropsPerMonth(scheduleType, customDays)} drops)
                </span>
                <strong className="font-mono text-lg text-[#087CA7] dark:text-[#00F0FF] tabular-nums">
                  {formatInr(
                    Math.round(
                      dropsPerMonth(scheduleType, customDays) *
                        qtyPerDrop *
                        selectedPlan.pricePerUnit *
                        (gstToggle ? 1.18 : 1),
                    ),
                  )}
                </strong>
              </div>
              <button
                type="submit"
                className="va-press min-h-[44px] rounded-full bg-white px-6 text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(255,255,255,0.22)] cursor-pointer"
              >
                Start Subscription
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
