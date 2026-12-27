import React, { useMemo, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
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
} from '../../types/v2';
import { bookingStatusStyle, ProvenanceTag } from '../common/ProvenanceTag';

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
}) => {
  const activeProducts = products.filter((p) => p.active);
  const [selectedProductId, setSelectedProductId] = useState(activeProducts[0]?.id ?? 'PRD-CAN20');
  const [mode, setMode] = useState<FulfillmentMode>('pickup');
  const [localityId, setLocalityId] = useState(activeLocalityId);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? 'SUP-01');
  const [slotId, setSlotId] = useState(PRICING_SLOTS[0].id);
  const [qty, setQty] = useState(1);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [returnedEmptyCan, setReturnedEmptyCan] = useState(true);
  const [liftAvailable, setLiftAvailable] = useState(true);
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

  const effectiveMode: FulfillmentMode = product?.supportsPickup ? mode : 'delivery';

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
      message: 'Demo booking saved locally in IndexedDB. No real payment charged.',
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
      text: `${bookingId} saved locally (${formatInr(quote.totalAmount)} demo order · +${quote.ecoPointsEarned} Aqua Drops).`,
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
          <h1 className="text-2xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">{t(lang, 'navBook')}</h1>
          <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
            Demo bookings only — saved locally in IndexedDB, no real payment processed.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-7 rounded-xl border border-[#dde6ef] bg-white p-5 sm:p-6 space-y-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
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
                  className={`text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0369a1] bg-[#f0f9ff] dark:border-[#38bdf8] dark:bg-[#133252]'
                      : 'border-[#dde6ef] bg-white hover:bg-[#f8fafc] dark:border-[#1e3552] dark:bg-[#0b1a2e] dark:hover:bg-[#132944]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                    {lang === 'te' ? p.nameTe : p.nameEn}
                  </p>
                  <p className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8] tabular-nums">
                    {p.volumeLiters.toLocaleString('en-IN')} L
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#0369a1] dark:text-[#38bdf8] tabular-nums">
                    {p.supportsPickup
                      ? `₹${p.pickupPrice ?? 15} pickup · ₹${p.baseDeliveryPrice}–₹${p.maxDeliveryPrice}`
                      : `${formatInr(p.baseDeliveryPrice)} – ${formatInr(p.maxDeliveryPrice)}`}
                  </p>
                </button>
              );
            })}
          </div>

          {product?.supportsPickup && (
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#eef3f8] p-1 dark:bg-[#071324]">
              <button
                type="button"
                onClick={() => setMode('pickup')}
                className={`min-h-[42px] rounded-md text-xs sm:text-sm font-semibold cursor-pointer ${
                  effectiveMode === 'pickup'
                    ? 'bg-white text-[#0b2545] shadow-xs dark:bg-[#132944] dark:text-[#f0f6fc]'
                    : 'text-[#475569] dark:text-[#93adc8]'
                }`}
              >
                {t(lang, 'pickupFlat')}
              </button>
              <button
                type="button"
                onClick={() => setMode('delivery')}
                className={`min-h-[42px] rounded-md text-xs sm:text-sm font-semibold cursor-pointer ${
                  effectiveMode === 'delivery'
                    ? 'bg-white text-[#0b2545] shadow-xs dark:bg-[#132944] dark:text-[#f0f6fc]'
                    : 'text-[#475569] dark:text-[#93adc8]'
                }`}
              >
                {t(lang, 'homeDelivery')}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#475569] dark:text-[#b6c6d8]">Locality</span>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2545] dark:border-[#2a4361] dark:bg-[#071324] dark:text-[#f0f6fc]"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {lang === 'te' ? loc.nameTe : loc.nameEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#475569] dark:text-[#b6c6d8]">Supplier / Hub</span>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2545] dark:border-[#2a4361] dark:bg-[#071324] dark:text-[#f0f6fc]"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {effectiveMode === 'delivery' && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#475569] dark:text-[#b6c6d8]">
                Flat / Apartment / Landmark
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., Sai Residency, Flat 302"
                className="min-h-[44px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2545] dark:border-[#2a4361] dark:bg-[#071324] dark:text-[#f0f6fc]"
              />
            </label>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#475569] dark:text-[#b6c6d8]">Slot</span>
              <select
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2545] dark:border-[#2a4361] dark:bg-[#071324] dark:text-[#f0f6fc]"
              >
                {PRICING_SLOTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'te' ? s.labelTe : s.labelEn} · {s.windowLabel}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#475569] dark:text-[#b6c6d8]">Quantity</span>
              <div className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#cbd5e1] bg-white px-2 dark:border-[#2a4361] dark:bg-[#071324]">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 inline-flex items-center justify-center rounded hover:bg-[#f1f5f9] dark:hover:bg-[#132944] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-bold text-sm tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  className="h-9 w-9 inline-flex items-center justify-center rounded hover:bg-[#f1f5f9] dark:hover:bg-[#132944] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {product?.productType === 'can20' && effectiveMode === 'delivery' && (
            <div className="flex flex-wrap gap-5 text-xs text-[#334155] dark:text-[#cbd5e1]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={returnedEmptyCan}
                  onChange={(e) => setReturnedEmptyCan(e.target.checked)}
                  className="h-4 w-4 accent-[#0d9488]"
                />
                <span>Return empty can (−₹1)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={liftAvailable}
                  onChange={(e) => setLiftAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#0369a1]"
                />
                <span>Lift / ground floor</span>
              </label>
            </div>
          )}

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional note (e.g., call at gate)"
            className="min-h-[42px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0b2545] dark:border-[#2a4361] dark:bg-[#071324] dark:text-[#f0f6fc]"
          />

          <button
            type="submit"
            className="min-h-[46px] w-full rounded-lg bg-[#0369a1] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075985] dark:bg-[#0284c7] cursor-pointer"
          >
            {t(lang, 'bookNowDemo')} · {quote ? formatInr(quote.totalAmount) : ''}
          </button>

          {feedback && (
            <p
              role="status"
              className={`rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                feedback.kind === 'error'
                  ? 'border border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
                  : 'border border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </form>

        {/* Price Summary */}
        {quote && (
          <aside className="lg:col-span-5 rounded-xl border border-[#dde6ef] bg-white p-5 space-y-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Transparent Estimate</h2>
                <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  {quote.demandTier} · {quote.distanceKm} km from hub
                </p>
              </div>
              <span className="text-2xl font-bold text-[#0369a1] dark:text-[#38bdf8] tabular-nums">
                {formatInr(quote.unitPrice)}
              </span>
            </div>

            <div className="divide-y divide-[#eef3f8] text-sm dark:divide-[#1e3552]">
              <div className="flex justify-between py-2">
                <span className="text-[#475569] dark:text-[#b6c6d8]">Base rate</span>
                <span className="font-mono tabular-nums">{formatInr(quote.baseRate)}</span>
              </div>
              {effectiveMode === 'delivery' && (
                <>
                  <div className="flex justify-between py-2">
                    <span className="text-[#475569] dark:text-[#b6c6d8]">Demand &amp; slot addon</span>
                    <span className="font-mono tabular-nums">+{formatInr(quote.demandAddon)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[#475569] dark:text-[#b6c6d8]">Distance addon</span>
                    <span className="font-mono tabular-nums">+{formatInr(quote.distanceAddon)}</span>
                  </div>
                  {quote.stairsAddon > 0 && (
                    <div className="flex justify-between py-2">
                      <span className="text-[#475569] dark:text-[#b6c6d8]">Walk-up support</span>
                      <span className="font-mono tabular-nums">+{formatInr(quote.stairsAddon)}</span>
                    </div>
                  )}
                  {quote.discountAmount > 0 && (
                    <div className="flex justify-between py-2 text-[#0f766e] dark:text-[#2dd4bf]">
                      <span>Empty can rebate</span>
                      <span className="font-mono tabular-nums">-{formatInr(quote.discountAmount)}</span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between py-2 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                <span>Demo Total ({qty}×)</span>
                <span className="font-mono tabular-nums">{formatInr(quote.totalAmount)}</span>
              </div>
            </div>

            <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
              Simulated Aqua Eco Fund: <strong className="text-[#0d9488] dark:text-[#2dd4bf]">{formatInr(quote.ecoFundContribution)}</strong> · Earns {quote.ecoPointsEarned} Aqua Drops
            </p>
          </aside>
        )}
      </div>

      {/* Booking History */}
      <section className="rounded-xl border border-[#dde6ef] bg-white p-5 space-y-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
            {t(lang, 'bookingHistory')} ({filteredBookings.length})
          </h2>
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#eef3f8] p-1 dark:bg-[#071324]">
            {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setHistoryFilter(f)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-semibold capitalize cursor-pointer ${
                  historyFilter === f
                    ? 'bg-white text-[#0b2545] shadow-xs dark:bg-[#132944] dark:text-[#f0f6fc]'
                    : 'text-[#475569] dark:text-[#93adc8]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#5b7188] dark:text-[#93adc8]">{t(lang, 'noBookings')}</p>
        ) : (
          <div className="divide-y divide-[#eef3f8] dark:divide-[#1e3552]">
            {filteredBookings.map((b) => {
              const items = bookingItems.filter((it) => it.bookingId === b.id);
              const updates = deliveryUpdates
                .filter((u) => u.bookingId === b.id)
                .sort((a, z) => z.createdAt.localeCompare(a.createdAt));
              return (
                <article key={b.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                        <span className="font-mono">{b.id}</span> ·{' '}
                        {items.map((it) => `${it.qty}× ${it.productName}`).join(', ') || 'Water order'} ·{' '}
                        <span className="tabular-nums">{formatInr(b.totalAmount)}</span>
                      </p>
                      <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                        {b.address} · {b.slotLabel} · <ProvenanceTag source={b.recordSource} lang={lang} />
                      </p>
                      {updates[0] && (
                        <p className="text-xs text-[#475569] dark:text-[#b6c6d8] mt-1">
                          Latest: {updates[0].message}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold capitalize ${bookingStatusStyle(b.status)}`}>
                        {b.status.replace(/_/g, ' ')}
                      </span>
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => void onCancelBooking(b.id)}
                          className="min-h-[34px] rounded-md border border-red-300 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 cursor-pointer"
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
    </div>
  );
};
