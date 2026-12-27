import React, { useMemo, useState } from 'react';
import {
  DELIVERY_SLOTS,
  ORDER_STEPS_DELIVERY,
  ORDER_STEPS_PICKUP,
  PRODUCTS,
  VIZAG_AREAS,
  WATER_HUBS,
} from '../data/vizagData';
import { calculatePrice, findNearestHub, formatInr } from '../lib/pricing';
import type { FulfillmentMode, OrderRecord, ProductId } from '../types/aqua';

interface BookingViewProps {
  orders: OrderRecord[];
  selectedHubId: string;
  onSelectHubId: (hubId: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenHubs: () => void;
}

const PRODUCT_EMOJI: Record<ProductId, string> = {
  can20: '🫙',
  tanker3k: '🚚',
  tanker5k: '🚛',
  tanker10k: '💧',
};

function badgeClass(status: number): string {
  if (status === 0) return 'border-amber-400/40 bg-amber-400/15 text-amber-200';
  if (status === 1) return 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200';
  if (status === 2) return 'border-blue-400/45 bg-blue-400/20 text-blue-200';
  return 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200';
}

export const BookingView: React.FC<BookingViewProps> = ({
  orders,
  selectedHubId,
  onSelectHubId,
  onPlaceOrder,
  onOpenHubs,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<ProductId>('can20');
  const [mode, setMode] = useState<FulfillmentMode>('pickup');
  const [areaName, setAreaName] = useState<string>(VIZAG_AREAS[0].name);
  const [slotId, setSlotId] = useState<string>('offpeak');
  const [qty, setQty] = useState<number>(1);
  const [address, setAddress] = useState<string>('');
  const [returnedEmptyCan, setReturnedEmptyCan] = useState<boolean>(true);
  const [liftAvailable, setLiftAvailable] = useState<boolean>(true);
  const [bookedMsg, setBookedMsg] = useState<string | null>(null);

  const product = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId],
  );
  const area = useMemo(
    () => VIZAG_AREAS.find((a) => a.name === areaName) ?? VIZAG_AREAS[0],
    [areaName],
  );
  const slot = useMemo(
    () => DELIVERY_SLOTS.find((s) => s.id === slotId) ?? DELIVERY_SLOTS[0],
    [slotId],
  );
  const effectiveMode: FulfillmentMode = product.supportsPickup ? mode : 'delivery';
  const selectedHub = useMemo(() => {
    return WATER_HUBS.find((h) => h.id === selectedHubId) ?? findNearestHub(area, WATER_HUBS).hub;
  }, [selectedHubId, area]);

  const breakdown = useMemo(
    () =>
      calculatePrice({
        product,
        mode: effectiveMode,
        qty,
        area,
        hub: selectedHub,
        slot,
        returnedEmptyCan,
        liftAvailable,
      }),
    [product, effectiveMode, qty, area, selectedHub, slot, returnedEmptyCan, liftAvailable],
  );

  const handleAreaChange = (nextAreaName: string) => {
    setAreaName(nextAreaName);
    const nextArea = VIZAG_AREAS.find((a) => a.name === nextAreaName);
    if (nextArea) {
      onSelectHubId(findNearestHub(nextArea, WATER_HUBS).hub.id);
    }
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const order: OrderRecord = {
      id: `VA-${Math.floor(1000 + Math.random() * 9000)}`,
      productId: product.id,
      productName: product.name,
      mode: effectiveMode,
      qty,
      unitPrice: breakdown.unitPrice,
      totalPrice: breakdown.totalPrice,
      hubId: selectedHub.id,
      hubName: selectedHub.name,
      area: area.name,
      address:
        effectiveMode === 'pickup'
          ? `Pickup at ${selectedHub.name}`
          : address.trim() || 'Main Road, Gate 1',
      slot: slot.window,
      demandLevel: breakdown.demandLevel,
      returnedEmptyCan,
      liftAvailable,
      distanceKm: breakdown.distanceKm,
      status: 0,
      ecoPointsEarned: breakdown.ecoPointsEarned,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      paymentMethod: 'COD / UPI',
      platformFee: breakdown.platformFee,
      vendorPayout: breakdown.vendorPayout,
      ecoFund: breakdown.ecoFund,
    };
    onPlaceOrder(order);
    setAddress('');
    setBookedMsg(`Booked ${order.id} · ${formatInr(order.totalPrice)} (check Vendor tab to accept)`);
    window.setTimeout(() => setBookedMsg(null), 4000);
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleBook} className="vizag-glass p-[18px] flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
            1. Choose Water Supply
          </span>
          <button
            type="button"
            onClick={onOpenHubs}
            className="text-[11px] font-semibold text-[#22d3ee] hover:underline cursor-pointer"
          >
            Find ₹15 hub
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {PRODUCTS.map((p) => {
            const isSelected = p.id === product.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProductId(p.id)}
                className={`text-left rounded-2xl border px-3 py-3.5 flex flex-col gap-1 transition cursor-pointer ${
                  isSelected
                    ? 'vizag-tile-selected'
                    : 'border-white/12 bg-white/[0.04] hover:bg-white/[0.08]'
                }`}
              >
                <span className="text-[22px] leading-none">{PRODUCT_EMOJI[p.id]}</span>
                <span className="text-[14px] font-semibold text-[#f5f9ff] leading-tight mt-0.5">
                  {p.shortName}
                </span>
                <span className="text-[11px] text-[#93a4b8]">
                  {p.id === 'can20' ? 'RO • ₹15 Hub / Delivery' : p.volumeLabel.split('·')[1]?.trim() || 'Tanker'}
                </span>
                <span className="text-[14px] font-bold text-[#22d3ee] tabular-nums mt-1">
                  {p.id === 'can20' ? '₹15 – ₹30' : formatInr(p.baseDeliveryPrice)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pickup vs Home Delivery switch for 20L Can */}
        {product.supportsPickup && (
          <div className="grid grid-cols-2 gap-1 rounded-full border border-white/12 bg-white/[0.05] p-1">
            <button
              type="button"
              onClick={() => setMode('pickup')}
              className={`min-h-[38px] rounded-full text-[12px] font-semibold transition cursor-pointer ${
                effectiveMode === 'pickup'
                  ? 'vizag-mode-active'
                  : 'text-[#93a4b8] hover:text-white'
              }`}
            >
              Go There • ₹15
            </button>
            <button
              type="button"
              onClick={() => setMode('delivery')}
              className={`min-h-[38px] rounded-full text-[12px] font-semibold transition cursor-pointer ${
                effectiveMode === 'delivery'
                  ? 'vizag-mode-active'
                  : 'text-[#93a4b8] hover:text-white'
              }`}
            >
              Home Delivery • ₹20–₹30
            </button>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="areaSelect" className="text-[12px] text-[#93a4b8]">
            Area / Locality
          </label>
          <select
            id="areaSelect"
            value={areaName}
            onChange={(e) => handleAreaChange(e.target.value)}
            className="w-full min-h-[42px] rounded-xl border border-white/12 bg-white/[0.05] px-3 text-[14px] text-[#f5f9ff] outline-none focus:border-[#22d3ee]"
          >
            {VIZAG_AREAS.map((a) => (
              <option key={a.name} value={a.name}>
                {a.name} ({a.demandLabel})
              </option>
            ))}
          </select>
        </div>

        {effectiveMode === 'pickup' ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="hubSelect" className="text-[12px] text-[#93a4b8]">
              Pickup RO Hub (Flat ₹15/can)
            </label>
            <select
              id="hubSelect"
              value={selectedHub.id}
              onChange={(e) => onSelectHubId(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-white/12 bg-white/[0.05] px-3 text-[14px] text-[#f5f9ff] outline-none focus:border-[#22d3ee]"
            >
              {WATER_HUBS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} · TDS {h.tdsPpm}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="addressInput" className="text-[12px] text-[#93a4b8]">
              Apartment / Flat / Landmark
            </label>
            <input
              id="addressInput"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., Sai Residency, Flat 302"
              className="w-full min-h-[42px] rounded-xl border border-white/12 bg-white/[0.05] px-3 text-[14px] text-[#f5f9ff] placeholder:text-[#6f8196] outline-none focus:border-[#22d3ee]"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="slotSelect" className="text-[12px] text-[#93a4b8]">
              Slot / Demand
            </label>
            <select
              id="slotSelect"
              value={slotId}
              onChange={(e) => setSlotId(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-white/12 bg-white/[0.05] px-2.5 text-[13px] text-[#f5f9ff] outline-none focus:border-[#22d3ee]"
            >
              {DELIVERY_SLOTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.demandTag} · {s.window.replace('Today, ', '').replace('Tomorrow, ', 'Tmr ')}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] text-[#93a4b8]">Quantity</span>
            <div className="min-h-[42px] flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.04] px-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-8 w-8 rounded-lg border border-white/12 bg-white/[0.11] text-[18px] leading-none text-white cursor-pointer"
              >
                −
              </button>
              <span className="font-bold text-[14px] tabular-nums">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="h-8 w-8 rounded-lg border border-white/12 bg-white/[0.11] text-[18px] leading-none text-white cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {product.id === 'can20' && effectiveMode === 'delivery' && (
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#93a4b8]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={returnedEmptyCan}
                onChange={(e) => setReturnedEmptyCan(e.target.checked)}
                className="accent-[#10b981]"
              />
              <span>Empty can return (−₹1)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={liftAvailable}
                onChange={(e) => setLiftAvailable(e.target.checked)}
                className="accent-[#22d3ee]"
              />
              <span>Lift / ground floor</span>
            </label>
          </div>
        )}

        {/* Transparent mini price summary */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 flex items-center justify-between gap-2 text-[11px] text-[#93a4b8]">
          <span>
            {effectiveMode === 'pickup'
              ? `Flat ₹15/can • +${breakdown.ecoPointsEarned} Aqua Drops`
              : `${breakdown.demandLevel} (₹${breakdown.unitPrice}/can) • ${breakdown.distanceKm} km`}
          </span>
          <span className="text-[#10b981] font-medium shrink-0">₹{breakdown.ecoFund} Eco Fund</span>
        </div>

        <button
          type="submit"
          className="vizag-btn-primary w-full min-h-[48px] rounded-[14px] px-4 py-3 text-[15px] font-bold active:scale-[0.98] transition cursor-pointer"
        >
          Book Now • {formatInr(breakdown.totalPrice)}
        </button>

        {bookedMsg && (
          <p role="status" className="text-center text-[12px] font-medium text-emerald-300">
            {bookedMsg}
          </p>
        )}
      </form>

      {/* Live Orders Card */}
      <section className="vizag-glass p-[18px] flex flex-col gap-3">
        <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
          Live Orders
        </span>

        {orders.length === 0 ? (
          <div className="text-center text-[13px] text-[#93a4b8] py-4">
            No active bookings yet. Place an order above.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {orders.map((o) => {
              const steps = o.mode === 'pickup' ? ORDER_STEPS_PICKUP : ORDER_STEPS_DELIVERY;
              return (
                <div
                  key={o.id}
                  className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <strong className="text-[14px] text-[#f5f9ff]">
                        {o.qty}× {o.productName}
                      </strong>
                      <div className="text-[12px] text-[#93a4b8] mt-0.5">
                        {o.mode === 'pickup' ? `${o.hubName} (Pickup)` : o.area} • {o.slot}
                      </div>
                      <div className="text-[11px] text-[#93a4b8] tabular-nums">
                        {o.id} • {o.createdAt} • {formatInr(o.totalPrice)} ({o.paymentMethod})
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.4px] ${badgeClass(
                        o.status,
                      )}`}
                    >
                      {steps[o.status]}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {steps.map((label, idx) => (
                      <div
                        key={label}
                        className={`flex flex-col items-center gap-1 text-[10px] ${
                          idx <= o.status ? 'text-[#f5f9ff] font-semibold' : 'text-[#93a4b8]'
                        }`}
                      >
                        <div
                          className={`w-full h-1 rounded-full ${
                            idx <= o.status ? 'vizag-step-done' : 'bg-white/12'
                          }`}
                        />
                        <span className="truncate max-w-full">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
