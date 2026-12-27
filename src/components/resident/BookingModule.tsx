import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Building2, Minus, Plus, Repeat, ShieldCheck, Store, Truck, User } from 'lucide-react';
import { t } from '../../i18n/translations';
import { calculateV2Quote, formatInr, PRICING_SLOTS } from '../../lib/pricing';
import type {
  Booking,
  BookingItem,
  DeliveryUpdate,
  FulfillmentMode,
  Language,
  Locality,
  WaterProduct,
  WaterSupplier,
  WaterType,
} from '../../types/v2';
import type {
  CustomerSubscription,
  DeliveryProofRecord,
  SubscriptionPlan,
} from '../../types/marketplace';
import { getSupplierQualityProfile } from '../../services/marketplaceStore';
import { bookingStatusStyle, ProvenanceTag } from '../common/ProvenanceTag';
import { QualityBadge } from '../common/QualityBadge';
import { B2BBulkQuotePanel, PartnerSellWithUsPanel } from './B2BMarketplace';
import { DeliveryProofModal } from './DeliveryProofModal';
import { SubscriptionsMarketplace } from '../subscriptions/SubscriptionsMarketplace';

interface BookingModuleProps {
  lang: Language;
  localities: Locality[];
  activeLocalityId: string;
  products: WaterProduct[];
  suppliers: WaterSupplier[];
  bookings: Booking[];
  bookingItems: BookingItem[];
  deliveryUpdates: DeliveryUpdate[];
  onCreateBooking: (payload: {
    booking: Booking;
    item: BookingItem;
    update: DeliveryUpdate;
    ecoPoints: number;
  }) => Promise<void>;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onRegisterSupplier?: (input: {
    businessName: string;
    ownerName: string;
    phoneDisplay: string;
    address: string;
    serviceLocalityIds: string[];
    waterTypes: WaterType[];
    operatingHours: string;
  }) => Promise<void>;
  plans?: SubscriptionPlan[];
  subscriptions?: CustomerSubscription[];
  deliveryProofs?: Record<string, DeliveryProofRecord>;
  onPublishPlan?: (plan: SubscriptionPlan) => void;
  onCreateSubscription?: (sub: CustomerSubscription) => void;
  onUpdateSubscription?: (subId: string, updater: (prev: CustomerSubscription) => CustomerSubscription) => void;
  onDeleteSubscription?: (subId: string) => void;
  onVerifyDeliveryProof?: (proof: DeliveryProofRecord) => Promise<void>;
}

export const BookingModule: React.FC<BookingModuleProps> = ({
  lang,
  localities,
  activeLocalityId,
  products,
  suppliers,
  bookings,
  bookingItems,
  deliveryUpdates,
  onCreateBooking,
  onCancelBooking,
  onRegisterSupplier,
  plans = [],
  subscriptions = [],
  deliveryProofs = {},
  onPublishPlan,
  onCreateSubscription,
  onUpdateSubscription,
  onDeleteSubscription,
  onVerifyDeliveryProof,
}) => {
  const [hubMode, setHubMode] = useState<'customer' | 'subscriptions' | 'b2b' | 'partner'>('customer');
  const [proofBookingId, setProofBookingId] = useState<string | null>(null);
  const activeProducts = products.filter((p) => p.active);
  const [selectedProductId, setSelectedProductId] = useState(activeProducts[0]?.id ?? 'PRD-CAN20');
  const [localityId, setLocalityId] = useState(activeLocalityId);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? 'SUP-01');
  const [slotId, setSlotId] = useState(PRICING_SLOTS[0].id);
  const [qty, setQty] = useState(1);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [returnedEmptyCan] = useState(true);
  const [liftAvailable] = useState(true);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const lastSubmitRef = useRef<{ sig: string; at: number } | null>(null);

  const product = useMemo(
    () => activeProducts.find((p) => p.id === selectedProductId) ?? activeProducts[0],
    [activeProducts, selectedProductId],
  );
  const locality = useMemo(
    () => localities.find((l) => l.id === localityId) ?? localities[0],
    [localities, localityId],
  );
  const supplier = useMemo(
    () => suppliers.find((s) => s.id === supplierId) ?? suppliers[0],
    [suppliers, supplierId],
  );
  const slot = useMemo(
    () => PRICING_SLOTS.find((s) => s.id === slotId) ?? PRICING_SLOTS[0],
    [slotId],
  );

  const effectiveMode: FulfillmentMode = product?.supportsPickup ? 'pickup' : 'delivery';

  const quote = useMemo(() => {
    if (!product || !locality || !supplier) return null;
    return calculateV2Quote({
      product,
      mode: effectiveMode,
      qty,
      locality,
      supplier,
      slot,
      returnedEmptyCan,
      liftAvailable,
    });
  }, [product, effectiveMode, qty, locality, supplier, slot, returnedEmptyCan, liftAvailable]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !locality || !supplier || !quote) return;

    const sig = `${product.id}|${effectiveMode}|${locality.id}|${supplier.id}|${qty}|${slot.id}|${address.trim()}`;
    const nowMs = Date.now();
    if (lastSubmitRef.current && lastSubmitRef.current.sig === sig && nowMs - lastSubmitRef.current.at < 8000) {
      setFeedback({ kind: 'error', text: t(lang, 'duplicateBlocked') });
      return;
    }

    const bookingId = `BKG-${Math.floor(10000 + Math.random() * 89999)}`;
    const now = new Date().toISOString();
    const booking: Booking = {
      id: bookingId,
      idempotencyKey: `${sig}-${Math.floor(nowMs / 10000)}`,
      residentId: 'USR-1001',
      supplierId: supplier.id,
      localityId: locality.id,
      fulfillmentMode: effectiveMode,
      slotLabel: `${slot.labelEn} (${slot.windowLabel})`,
      address:
        effectiveMode === 'pickup'
          ? `Self-pickup at ${supplier.businessName}`
          : address.trim() || `${locality.nameEn} Main Gate`,
      returnedEmptyCan,
      liftAvailable,
      distanceKm: quote.distanceKm,
      demandTier: quote.demandTier,
      subtotal: quote.subtotal,
      discountAmount: quote.discountAmount,
      ecoFundContribution: quote.ecoFundContribution,
      totalAmount: quote.totalAmount,
      status: 'pending',
      isDemoTransaction: true,
      notes: notes.trim(),
      createdAt: now,
      updatedAt: now,
      recordSource: 'user',
    };
    const item: BookingItem = {
      id: `BIT-${Date.now()}`,
      bookingId,
      productId: product.id,
      productName: lang === 'te' ? product.nameTe : product.nameEn,
      qty,
      unitPrice: quote.unitPrice,
      lineTotal: quote.totalAmount,
      recordSource: 'user',
    };
    const update: DeliveryUpdate = {
      id: `DLV-${Date.now()}`,
      bookingId,
      status: 'pending',
      message: 'Booking saved on this device.',
      actorRole: 'resident',
      createdAt: now,
      recordSource: 'user',
    };

    lastSubmitRef.current = { sig, at: nowMs };
    await onCreateBooking({ booking, item, update, ecoPoints: quote.ecoPointsEarned });
    setAddress('');
    setNotes('');
    setFeedback({
      kind: 'success',
      text: `${bookingId} confirmed locally (${formatInr(quote.totalAmount)} est. · +${quote.ecoPointsEarned} Aqua Drops).`,
    });
  };

  const filteredBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((b) => {
        if (historyFilter === 'all') return true;
        if (historyFilter === 'active') return ['pending', 'accepted', 'preparing', 'out_for_delivery'].includes(b.status);
        if (historyFilter === 'completed') return b.status === 'completed';
        return b.status === 'cancelled' || b.status === 'rejected';
      });
  }, [bookings, historyFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#071B35] dark:text-[#eef7fb]">
            {hubMode === 'b2b'
              ? lang === 'te'
                ? 'కంపెనీలు & గేటెడ్ కమ్యూనిటీల బల్క్ (B2B)'
                : 'Companies & Gated Communities (B2B)'
              : hubMode === 'partner'
                ? lang === 'te'
                  ? 'డెలివరీ / సప్లయర్ పార్ట్‌నర్'
                  : 'Deliver / Sell on AquaV'
                : lang === 'te'
                  ? '₹15 హబ్ పికప్ & ట్యాంకర్లు'
                  : 'Hub Pickup & Tankers'}
          </h1>
          <p className="mt-0.5 text-sm text-[#637989] dark:text-[#8fb0c4]">
            {hubMode === 'b2b'
              ? 'Partner-delivered bulk water quotes & contracts for IT parks, companies, apartments & gated communities.'
              : hubMode === 'partner'
                ? 'Join as an RO plant, tanker fleet, bottled distributor, or local delivery partner delivering via AquaV.'
                : 'Flat ₹15 RO hub self-pickup for individuals (no home delivery). Partner delivery is available for tankers & bulk orders.'}
          </p>
        </div>
      </div>

      {/* 4-Mode Marketplace Switch */}
      <div
        role="tablist"
        aria-label="Booking marketplace mode"
        className="va-glass grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 lg:grid-cols-4"
      >
        {(
          [
            {
              id: 'customer',
              labelEn: 'Hub / Tankers',
              labelTe: 'హబ్ / ట్యాంకర్లు',
              subEn: '₹15 Pickup · Tankers',
              icon: User,
            },
            {
              id: 'subscriptions',
              labelEn: 'Subscriptions',
              labelTe: 'సబ్‌స్క్రిప్షన్లు',
              subEn: 'Home & B2B Plans',
              icon: Repeat,
            },
            {
              id: 'b2b',
              labelEn: 'B2B Bulk Quote',
              labelTe: 'బల్క్ కొటేషన్',
              subEn: 'Offices & Gated',
              icon: Building2,
            },
            {
              id: 'partner',
              labelEn: 'Deliver / Sell',
              labelTe: 'డెలివరీ / విక్రయం',
              subEn: 'Supplier Onboarding',
              icon: Store,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = hubMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setHubMode(tab.id)}
              className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                active
                  ? 'bg-[#071B35] text-white shadow-md dark:bg-[#19C7D8] dark:text-[#071B35]'
                  : 'text-[#475569] hover:bg-white/60 dark:text-[#a7c2d6] dark:hover:bg-white/5'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="leading-tight">
                <div className="text-xs font-bold sm:text-sm">
                  {lang === 'te' ? tab.labelTe : tab.labelEn}
                </div>
                <div className="text-[10px] opacity-75">{tab.subEn}</div>
              </div>
            </button>
          );
        })}
      </div>

      {hubMode === 'subscriptions' && onPublishPlan && onCreateSubscription && onUpdateSubscription && onDeleteSubscription && (
        <SubscriptionsMarketplace
          lang={lang}
          localities={localities}
          suppliers={suppliers}
          activeLocalityId={activeLocalityId}
          plans={plans}
          subscriptions={subscriptions}
          onPublishPlan={onPublishPlan}
          onCreateSubscription={onCreateSubscription}
          onUpdateSubscription={onUpdateSubscription}
          onDeleteSubscription={onDeleteSubscription}
        />
      )}

      {hubMode === 'b2b' && (
        <B2BBulkQuotePanel
          lang={lang}
          localities={localities}
          defaultLocalityName={localities.find((l) => l.id === activeLocalityId)?.nameEn}
        />
      )}

      {hubMode === 'partner' && (
        <PartnerSellWithUsPanel
          lang={lang}
          localities={localities}
          onRegisterSupplier={onRegisterSupplier}
        />
      )}

      {hubMode === 'customer' && (
      <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="va-glass lg:col-span-7 rounded-3xl p-5 sm:p-6 space-y-5"
        >
          {/* Product Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeProducts.map((p) => {
              const selected = p.id === product?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProductId(p.id)}
                  className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                    selected
                      ? 'border-[#087CA7] bg-[#E7F8FA]/80 shadow-xs dark:border-[#19C7D8] dark:bg-[#19C7D8]/15'
                      : 'border-[#087CA7]/15 bg-white/55 hover:border-[#087CA7]/35 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                  }`}
                >
                  <p className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                    {lang === 'te' ? p.nameTe : p.nameEn}
                  </p>
                  <p className="mt-0.5 text-xs text-[#637989] dark:text-[#8fb0c4] tabular-nums">
                    {p.volumeLiters.toLocaleString('en-IN')} L ·{' '}
                    {p.supportsPickup ? 'RO Hub Self-Pickup' : 'Partner Bulk Delivery'}
                  </p>
                  <p className="mt-2 text-sm font-extrabold text-[#087CA7] dark:text-[#19C7D8] tabular-nums">
                    {p.supportsPickup
                      ? `Flat ₹${p.pickupPrice ?? 15} pickup`
                      : `${formatInr(p.baseDeliveryPrice)} – ${formatInr(p.maxDeliveryPrice)}`}
                  </p>
                </button>
              );
            })}
          </div>

          {product?.supportsPickup ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#19C7D8]/30 bg-[#E7F8FA]/70 px-4 py-3 dark:bg-[#087CA7]/15">
              <div className="text-xs leading-relaxed text-[#142D40] dark:text-[#d6eaf4]">
                <strong className="font-bold text-[#071B35] dark:text-white">
                  {lang === 'te' ? 'హోమ్ డెలివరీ లేదు · ₹15 హబ్ పికప్ మాత్రమే.' : 'Hub Self-Pickup Only (No Home Delivery).'}
                </strong>{' '}
                {lang === 'te'
                  ? 'కంపెనీలు, గేటెడ్ కమ్యూనిటీలు & అపార్ట్‌మెంట్లకు పార్ట్‌నర్ డెలివరీ అందుబాటులో ఉంది.'
                  : 'Need delivery for a company, IT park, or gated community? Use partner bulk delivery.'}
              </div>
              <button
                type="button"
                onClick={() => setHubMode('b2b')}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#071B35] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#087CA7] dark:bg-[#19C7D8] dark:text-[#071B35] cursor-pointer"
              >
                {lang === 'te' ? 'B2B బల్క్' : 'Bulk Delivery'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#087CA7]/20 bg-[#E7F8FA]/60 px-4 py-3 text-xs font-medium text-[#142D40] dark:bg-[#087CA7]/15 dark:text-[#d6eaf4]">
              <Truck className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
              <span>
                {lang === 'te'
                  ? 'ఈ ట్యాంకర్ మా పార్ట్‌నర్లు కంపెనీలు, గేటెడ్ కమ్యూనిటీలు & అపార్ట్‌మెంట్లకు డెలివరీ చేస్తారు.'
                  : 'Partner-delivered directly to companies, gated communities, apartments, and events.'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">Locality</span>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {lang === 'te' ? loc.nameTe : loc.nameEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">Supplier / RO Hub</span>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {supplier && (() => {
            const q = getSupplierQualityProfile(supplier.id, supplier.waterTypes);
            return (
              <div className="rounded-2xl border border-white/10 bg-black/[0.03] px-3.5 py-2.5 dark:bg-white/[0.03]">
                <QualityBadge
                  sourceType={q.sourceType}
                  tdsPpm={q.lastTestedTdsPpm}
                  verificationStatus={q.verificationStatus}
                  lastTestedDate={q.lastTestedDate}
                  te={lang === 'te'}
                />
              </div>
            );
          })()}

          {effectiveMode === 'delivery' && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">
                Company / Gated Community / Gate Address
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., Rushikonda IT Park Block B or Green Meadows Gate 2"
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              />
            </label>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">Slot</span>
              <select
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
              >
                {PRICING_SLOTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'te' ? s.labelTe : s.labelEn} · {s.windowLabel}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#142D40] dark:text-[#d0e1ee]">Quantity</span>
              <div className="flex min-h-[44px] items-center justify-between rounded-xl border border-[#087CA7]/20 bg-white/85 px-2 dark:border-white/15 dark:bg-[#071B35]/75">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[#E7F8FA] dark:hover:bg-white/10 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-bold text-sm tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[#E7F8FA] dark:hover:bg-white/10 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              effectiveMode === 'pickup'
                ? 'Optional note (e.g., bringing 2 empty cans)'
                : 'Optional note (e.g., security gate contact)'
            }
            className="min-h-[42px] w-full rounded-xl border border-[#087CA7]/20 bg-white/85 px-3 text-sm text-[#071B35] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#071B35]/75 dark:text-[#eef7fb]"
          />

          <button
            type="submit"
            className="va-gradient-cta min-h-[48px] w-full rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 active:scale-[0.99] cursor-pointer"
          >
            {t(lang, 'bookNowDemo')} · {quote ? formatInr(quote.totalAmount) : ''}
          </button>

          {feedback && (
            <p
              role="status"
              className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                feedback.kind === 'error'
                  ? 'border border-red-300/70 bg-red-50/90 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
                  : 'border border-emerald-300/70 bg-emerald-50/90 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </form>

        {/* Price Summary */}
        {quote && (
          <aside className="va-glass lg:col-span-5 rounded-3xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">Transparent Estimate</h2>
                <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                  {effectiveMode === 'pickup' ? 'RO Hub Self-Pickup' : `${quote.demandTier} · ${quote.distanceKm} km`}
                </p>
              </div>
              <span className="text-2xl font-extrabold text-[#087CA7] dark:text-[#19C7D8] tabular-nums">
                {formatInr(quote.unitPrice)}
              </span>
            </div>

            <div className="divide-y divide-[#087CA7]/10 text-sm dark:divide-white/10">
              <div className="flex justify-between py-2">
                <span className="text-[#637989] dark:text-[#8fb0c4]">Base rate</span>
                <span className="font-mono tabular-nums">{formatInr(quote.baseRate)}</span>
              </div>
              {effectiveMode === 'delivery' && (
                <>
                  <div className="flex justify-between py-2">
                    <span className="text-[#637989] dark:text-[#8fb0c4]">Demand &amp; slot addon</span>
                    <span className="font-mono tabular-nums">+{formatInr(quote.demandAddon)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[#637989] dark:text-[#8fb0c4]">Distance addon</span>
                    <span className="font-mono tabular-nums">+{formatInr(quote.distanceAddon)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between py-2.5 text-base font-extrabold text-[#071B35] dark:text-[#eef7fb]">
                <span>Estimated Total ({qty}×)</span>
                <span className="font-mono text-[#087CA7] dark:text-[#19C7D8] tabular-nums">{formatInr(quote.totalAmount)}</span>
              </div>
            </div>

            <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
              Aqua Eco Fund: <strong className="text-teal-600 dark:text-[#2dd4bf]">{formatInr(quote.ecoFundContribution)}</strong> · Earns {quote.ecoPointsEarned} Aqua Drops · Prices may vary on demand.
            </p>
          </aside>
        )}
      </div>

      {/* Booking History */}
      <section className="va-glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
            {t(lang, 'bookingHistory')} ({filteredBookings.length})
          </h2>
          <div className="flex flex-wrap gap-1 rounded-xl bg-[#E7F8FA]/70 p-1 dark:bg-white/5">
            {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setHistoryFilter(f)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold capitalize cursor-pointer ${
                  historyFilter === f
                    ? 'bg-[#071B35] text-white shadow-xs dark:bg-[#19C7D8] dark:text-[#071B35]'
                    : 'text-[#637989] dark:text-[#9cb6c9]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#637989] dark:text-[#8fb0c4]">{t(lang, 'noBookings')}</p>
        ) : (
          <div className="divide-y divide-[#087CA7]/10 dark:divide-white/10">
            {filteredBookings.map((b) => {
              const items = bookingItems.filter((it) => it.bookingId === b.id);
              const updates = deliveryUpdates
                .filter((u) => u.bookingId === b.id)
                .sort((a, z) => z.createdAt.localeCompare(a.createdAt));
              return (
                <article key={b.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                        <span className="font-mono">{b.id}</span> ·{' '}
                        {items.map((it) => `${it.qty}× ${it.productName}`).join(', ') || 'Water order'} ·{' '}
                        <span className="tabular-nums">{formatInr(b.totalAmount)}</span>
                      </p>
                      <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                        {b.fulfillmentMode === 'pickup' ? 'Hub Pickup' : 'Partner Delivery'} · {b.address} · {b.slotLabel} · <ProvenanceTag source={b.recordSource} lang={lang} />
                      </p>
                      {updates[0] && (
                        <p className="text-xs text-[#142D40] dark:text-[#b6c6d8] mt-1 opacity-85">
                          Latest: {updates[0].message}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {deliveryProofs[b.id]?.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-[#10B981]">
                          <ShieldCheck className="h-3 w-3" /> OTP Verified
                        </span>
                      )}
                      <span className={`text-xs font-bold capitalize ${bookingStatusStyle(b.status)}`}>
                        {b.status.replace(/_/g, ' ')}
                      </span>
                      {onVerifyDeliveryProof && ['pending', 'accepted', 'preparing', 'out_for_delivery'].includes(b.status) && (
                        <button
                          type="button"
                          onClick={() => setProofBookingId(b.id)}
                          className="min-h-[34px] rounded-full border border-cyan-500/35 bg-cyan-500/12 px-3 text-xs font-bold text-[#087CA7] dark:border-[#00F0FF]/35 dark:text-[#00F0FF] cursor-pointer"
                        >
                          Verify Delivery (OTP)
                        </button>
                      )}
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => void onCancelBooking(b.id)}
                          className="min-h-[34px] rounded-full border border-rose-300/80 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 cursor-pointer"
                        >
                          {t(lang, 'cancelBooking')}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      </>
      )}

      {proofBookingId && onVerifyDeliveryProof && (
        <DeliveryProofModal
          bookingId={proofBookingId}
          address={bookings.find((b) => b.id === proofBookingId)?.address ?? 'Vizag Delivery Gate'}
          existing={deliveryProofs[proofBookingId]}
          onConfirm={onVerifyDeliveryProof}
          onClose={() => setProofBookingId(null)}
        />
      )}
    </div>
  );
};
