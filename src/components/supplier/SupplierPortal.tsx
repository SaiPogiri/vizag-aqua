import React, { useMemo, useState } from 'react';
import {
  CalendarOff,
  CheckCircle2,
  ClipboardList,
  Plus,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import type {
  Booking,
  BookingItem,
  BookingStatus,
  DeliveryUpdate,
  Language,
  Locality,
  Review,
  SupplierVehicle,
  WaterProduct,
  WaterSupplier,
  WaterType,
} from '../../types/v2';
import { bookingStatusStyle, ProvenanceTag } from '../common/ProvenanceTag';

interface SupplierPortalProps {
  lang: Language;
  activeSupplierId: string;
  suppliers: WaterSupplier[];
  vehicles: SupplierVehicle[];
  products: WaterProduct[];
  localities: Locality[];
  bookings: Booking[];
  bookingItems: BookingItem[];
  deliveryUpdates: DeliveryUpdate[];
  reviews: Review[];
  onSelectSupplier: (supplierId: string) => void;
  onSaveSupplier: (supplier: WaterSupplier) => Promise<void>;
  onRegisterSupplier: (input: {
    businessName: string;
    ownerName: string;
    phoneDisplay: string;
    address: string;
    serviceLocalityIds: string[];
    waterTypes: WaterType[];
    operatingHours: string;
  }) => Promise<void>;
  onAddVehicle: (vehicle: Omit<SupplierVehicle, 'id' | 'recordSource'>) => Promise<void>;
  onToggleVehicleAvailability: (vehicleId: string) => Promise<void>;
  onSaveProduct: (product: WaterProduct) => Promise<void>;
  onAdvanceBooking: (bookingId: string, nextStatus: BookingStatus, message: string) => Promise<void>;
}

const NEXT_ACTIONS: { status: BookingStatus; label: string; msg: string }[] = [
  { status: 'accepted', label: 'Accept', msg: 'Supplier accepted demo booking.' },
  { status: 'preparing', label: 'Preparing', msg: 'Water cans / tanker being prepared at hub.' },
  { status: 'out_for_delivery', label: 'Dispatch', msg: 'Dispatched locally (demo status update).' },
  { status: 'completed', label: 'Complete', msg: 'Demo delivery completed.' },
  { status: 'rejected', label: 'Reject', msg: 'Supplier unavailable for selected slot.' },
];

export const SupplierPortal: React.FC<SupplierPortalProps> = ({
  lang,
  activeSupplierId,
  suppliers,
  vehicles,
  products,
  localities,
  bookings,
  bookingItems,
  deliveryUpdates,
  reviews,
  onSelectSupplier,
  onSaveSupplier,
  onRegisterSupplier,
  onAddVehicle,
  onToggleVehicleAvailability,
  onSaveProduct,
  onAdvanceBooking,
}) => {
  const [subTab, setSubTab] = useState<'queue' | 'fleet' | 'pricing' | 'profile' | 'history' | 'register'>('queue');
  const [dateInput, setDateInput] = useState('');

  // Vehicle form
  const [vehLabel, setVehLabel] = useState('');
  const [vehCap, setVehCap] = useState(5000);
  const [vehWater, setVehWater] = useState<WaterType>('tanker_domestic');
  const [vehReg, setVehReg] = useState('AP-39-XX-0000');

  // Register form
  const [regBiz, setRegBiz] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddr, setRegAddr] = useState('');
  const [regHours, setRegHours] = useState('6:00 AM – 9:00 PM');
  const [regLocIds, setRegLocIds] = useState<string[]>(['LOC-MDW']);
  const [regWaterTypes, setRegWaterTypes] = useState<WaterType[]>(['ro_drinking']);

  const supplier = suppliers.find((s) => s.id === activeSupplierId) ?? suppliers[0];

  const supplierVehicles = useMemo(
    () => (supplier ? vehicles.filter((v) => v.supplierId === supplier.id) : []),
    [vehicles, supplier],
  );
  const supplierProducts = useMemo(
    () => (supplier ? products.filter((p) => p.supplierId === supplier.id) : []),
    [products, supplier],
  );
  const supplierBookings = useMemo(
    () =>
      supplier
        ? bookings
            .filter((b) => b.supplierId === supplier.id)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : [],
    [bookings, supplier],
  );
  const activeQueue = supplierBookings.filter((b) =>
    ['pending', 'accepted', 'preparing', 'out_for_delivery'].includes(b.status),
  );
  const historyBookings = supplierBookings.filter((b) =>
    ['completed', 'cancelled', 'rejected'].includes(b.status),
  );
  const supplierReviews = useMemo(
    () => (supplier ? reviews.filter((r) => r.supplierId === supplier.id) : []),
    [reviews, supplier],
  );

  const localityName = (id: string) => {
    const loc = localities.find((l) => l.id === id);
    return loc ? (lang === 'te' ? loc.nameTe : loc.nameEn) : id;
  };

  if (!supplier) {
    return (
      <div className="rounded-xl border border-[#d8e3ee] bg-white p-8 text-center text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#93adc8]">
        No suppliers loaded.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b2545] dark:text-[#f0f6fc]">
            {lang === 'te' ? 'సప్లయర్ హబ్ (లోకల్ డెమో)' : 'Supplier Hub (Local Demo)'}
          </h2>
          <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
            {lang === 'te'
              ? 'వాహనాలు, ధరలు, బుకింగ్ క్యూ మరియు లభ్యత క్యాలెండర్‌ను నిర్వహించండి.'
              : 'Manage fleet, pricing, delivery areas, unavailable dates, and demo booking queue.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={supplier.id}
            onChange={(e) => onSelectSupplier(e.target.value)}
            className="rounded-lg border border-[#d8e3ee] bg-white px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.businessName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onSaveSupplier({ ...supplier, isOnline: !supplier.isOnline })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              supplier.isOnline
                ? 'bg-[#0d9488] text-white hover:bg-[#0f766e]'
                : 'border border-[#d8e3ee] bg-white text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#93adc8]'
            }`}
          >
            {supplier.isOnline ? 'Online' : 'Offline'}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Active Queue</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0369a1] dark:text-[#38bdf8]">
            {activeQueue.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Completed</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
            {historyBookings.filter((b) => b.status === 'completed').length}
          </div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Fleet Vehicles</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
            {supplierVehicles.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Rating</div>
          <div className="mt-1 flex items-center gap-1 text-2xl font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
            <Star className="h-5 w-5 fill-[#f59e0b] text-[#f59e0b]" />
            {supplier.ratingAvg.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#e5edf5] pb-3 dark:border-[#1e3552]">
        {[
          { id: 'queue', label: `Queue (${activeQueue.length})`, icon: ClipboardList },
          { id: 'fleet', label: 'Fleet & Vehicles', icon: Truck },
          { id: 'pricing', label: 'Products & Pricing', icon: Store },
          { id: 'profile', label: 'Profile & Calendar', icon: CalendarOff },
          { id: 'history', label: `History & Reviews`, icon: CheckCircle2 },
          { id: 'register', label: '+ Register Supplier', icon: Plus },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                  : 'text-[#334e68] hover:bg-white dark:text-[#cbd9e8] dark:hover:bg-[#0f2138]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'queue' && (
        <div className="space-y-4">
          {activeQueue.length === 0 ? (
            <div className="rounded-xl border border-[#d8e3ee] bg-white p-8 text-center text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#93adc8]">
              No active bookings in queue. Place a demo order in Book Water to test fulfillment.
            </div>
          ) : (
            activeQueue.map((b) => {
              const items = bookingItems.filter((i) => i.bookingId === b.id);
              const updates = deliveryUpdates
                .filter((u) => u.bookingId === b.id)
                .sort((a, c) => new Date(c.createdAt).getTime() - new Date(a.createdAt).getTime());
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                        <span className="font-mono font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{b.id}</span>
                        <span>·</span>
                        <span className={`font-semibold uppercase ${bookingStatusStyle(b.status)}`}>
                          {b.status.replace(/_/g, ' ')}
                        </span>
                        <span>·</span>
                        <ProvenanceTag source={b.recordSource} lang={lang} />
                      </div>
                      <h4 className="mt-1.5 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                        {items.map((it) => `${it.qty}× ${it.productName}`).join(', ') || 'Water Order'}
                      </h4>
                      <div className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
                        {b.fulfillmentMode} · {b.slotLabel} · {localityName(b.localityId)} · {b.address}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
                        {formatInr(b.totalAmount)}
                      </div>
                      <div className="text-[11px] text-[#5b7188] dark:text-[#93adc8]">Simulated</div>
                    </div>
                  </div>

                  {updates[0] && (
                    <div className="mt-3 rounded-lg bg-[#f6f9fc] px-3 py-2 text-xs text-[#334e68] dark:bg-[#071324] dark:text-[#cbd9e8]">
                      Latest: {updates[0].message}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {NEXT_ACTIONS.map((act) => (
                      <button
                        key={act.status}
                        type="button"
                        disabled={b.status === act.status}
                        onClick={() => onAdvanceBooking(b.id, act.status, act.msg)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                          act.status === 'rejected'
                            ? 'border border-[#ef4444]/40 text-[#b91c1c] hover:bg-[#fef2f2] dark:text-[#f87171]'
                            : act.status === 'completed'
                            ? 'bg-[#0d9488] text-white hover:bg-[#0f766e]'
                            : 'border border-[#d8e3ee] bg-[#f6f9fc] text-[#0b2545] hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]'
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'fleet' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {supplierVehicles.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div>
                  <div className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{v.label}</div>
                  <div className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
                    <span className="tabular-nums">{v.capacityLiters.toLocaleString('en-IN')} L</span> ·{' '}
                    {v.waterType.replace(/_/g, ' ')} · {v.registrationMasked} ·{' '}
                    {v.hasFlowMeter ? 'Flow meter' : 'No meter'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleVehicleAvailability(v.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    v.isAvailable
                      ? 'bg-[#0d9488]/15 text-[#0f766e] dark:text-[#2dd4bf]'
                      : 'bg-[#f1f5f9] text-[#5b7188] dark:bg-[#071324] dark:text-[#93adc8]'
                  }`}
                >
                  {v.isAvailable ? 'Available' : 'Maintenance'}
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!vehLabel.trim()) return;
              await onAddVehicle({
                supplierId: supplier.id,
                label: vehLabel.trim(),
                capacityLiters: vehCap,
                waterType: vehWater,
                hasFlowMeter: true,
                isAvailable: true,
                registrationMasked: vehReg.trim() || 'AP-39-XX-0000',
              });
              setVehLabel('');
            }}
            className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-4 lg:col-span-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
          >
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Add Fleet Vehicle</h4>
            <input
              type="text"
              required
              value={vehLabel}
              onChange={(e) => setVehLabel(e.target.value)}
              placeholder="e.g. 5kL Stainless Tanker"
              className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={200}
                value={vehCap}
                onChange={(e) => setVehCap(Number(e.target.value) || 5000)}
                className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              />
              <select
                value={vehWater}
                onChange={(e) => setVehWater(e.target.value as WaterType)}
                className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              >
                <option value="ro_drinking">RO Drinking</option>
                <option value="tanker_domestic">Tanker Domestic</option>
                <option value="municipal_filtered">Municipal Filtered</option>
                <option value="borewell">Borewell</option>
              </select>
            </div>
            <input
              type="text"
              value={vehReg}
              onChange={(e) => setVehReg(e.target.value)}
              placeholder="Masked Registration"
              className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-[#0369a1] py-2 text-sm font-semibold text-white hover:bg-[#025686] dark:bg-[#38bdf8] dark:text-[#071324]"
            >
              Add Vehicle Locally
            </button>
          </form>
        </div>
      )}

      {subTab === 'pricing' && (
        <div className="space-y-3">
          {supplierProducts.map((p) => (
            <div
              key={p.id}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 sm:grid-cols-12 sm:items-center dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div className="sm:col-span-4">
                <div className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                  {lang === 'te' ? p.nameTe : p.nameEn}
                </div>
                <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  {p.volumeLiters.toLocaleString('en-IN')} L · {p.supportsPickup ? 'Pickup + Delivery' : 'Delivery only'}
                </div>
              </div>
              <label className="text-xs text-[#5b7188] sm:col-span-2 dark:text-[#93adc8]">
                Pickup (₹)
                <input
                  type="number"
                  disabled={!p.supportsPickup}
                  value={p.pickupPrice ?? 0}
                  onChange={(e) => onSaveProduct({ ...p, pickupPrice: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 text-sm tabular-nums disabled:opacity-40 dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                />
              </label>
              <label className="text-xs text-[#5b7188] sm:col-span-2 dark:text-[#93adc8]">
                Base Deliv (₹)
                <input
                  type="number"
                  value={p.baseDeliveryPrice}
                  onChange={(e) => onSaveProduct({ ...p, baseDeliveryPrice: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 text-sm tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                />
              </label>
              <label className="text-xs text-[#5b7188] sm:col-span-2 dark:text-[#93adc8]">
                Max Deliv (₹)
                <input
                  type="number"
                  value={p.maxDeliveryPrice}
                  onChange={(e) => onSaveProduct({ ...p, maxDeliveryPrice: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 text-sm tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                />
              </label>
              <div className="sm:col-span-2 sm:text-right">
                <button
                  type="button"
                  onClick={() => onSaveProduct({ ...p, active: !p.active })}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    p.active
                      ? 'bg-[#0d9488]/15 text-[#0f766e] dark:text-[#2dd4bf]'
                      : 'bg-[#f1f5f9] text-[#5b7188] dark:bg-[#071324] dark:text-[#93adc8]'
                  }`}
                >
                  {p.active ? 'Active' : 'Paused'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'profile' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Supplier Profile & Areas</h4>
            <label className="block text-xs text-[#5b7188] dark:text-[#93adc8]">
              Operating Hours
              <input
                type="text"
                value={supplier.operatingHours}
                onChange={(e) => onSaveSupplier({ ...supplier, operatingHours: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              />
            </label>
            <label className="block text-xs text-[#5b7188] dark:text-[#93adc8]">
              Availability Note
              <textarea
                rows={2}
                value={supplier.availabilityNote}
                onChange={(e) => onSaveSupplier({ ...supplier, availabilityNote: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              />
            </label>
            <div>
              <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Service Localities</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {localities.map((loc) => {
                  const selected = supplier.serviceLocalityIds.includes(loc.id);
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        const next = selected
                          ? supplier.serviceLocalityIds.filter((id) => id !== loc.id)
                          : [...supplier.serviceLocalityIds, loc.id];
                        onSaveSupplier({ ...supplier, serviceLocalityIds: next });
                      }}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        selected
                          ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                          : 'border border-[#d8e3ee] text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]'
                      }`}
                    >
                      {lang === 'te' ? loc.nameTe : loc.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Availability Calendar (Blocked Dates)</h4>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="flex-1 rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!dateInput || supplier.unavailableDates.includes(dateInput)) return;
                  onSaveSupplier({
                    ...supplier,
                    unavailableDates: [...supplier.unavailableDates, dateInput].sort(),
                  });
                  setDateInput('');
                }}
                className="rounded-lg bg-[#0b2545] px-4 py-2 text-sm font-semibold text-white dark:bg-[#38bdf8] dark:text-[#071324]"
              >
                Mark Off
              </button>
            </div>
            <div className="space-y-2 pt-1">
              {supplier.unavailableDates.length === 0 ? (
                <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  All upcoming dates are open for demo orders.
                </p>
              ) : (
                supplier.unavailableDates.map((d) => (
                  <div
                    key={d}
                    className="flex items-center justify-between rounded-lg bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums dark:bg-[#071324]"
                  >
                    <span className="text-[#0b2545] dark:text-[#f0f6fc]">{d}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveSupplier({
                          ...supplier,
                          unavailableDates: supplier.unavailableDates.filter((x) => x !== d),
                        })
                      }
                      className="text-xs font-medium text-[#b91c1c] dark:text-[#f87171]"
                    >
                      Reopen
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Delivery History</h4>
            {historyBookings.length === 0 ? (
              <p className="text-sm text-[#5b7188] dark:text-[#93adc8]">No completed/closed deliveries yet.</p>
            ) : (
              historyBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#0b2545] dark:text-[#f0f6fc]">{b.id}</span>
                    <span className={`font-semibold uppercase ${bookingStatusStyle(b.status)}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-[#334e68] dark:text-[#cbd9e8]">{localityName(b.localityId)}</span>
                    <span className="font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
                      {formatInr(b.totalAmount)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="space-y-3">
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Customer Feedback</h4>
            {supplierReviews.length === 0 ? (
              <p className="text-sm text-[#5b7188] dark:text-[#93adc8]">No reviews yet.</p>
            ) : (
              supplierReviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
                >
                  <div className="flex items-center justify-between text-xs text-[#5b7188] dark:text-[#93adc8]">
                    <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{r.authorName}</span>
                    <span className="tabular-nums text-[#b45309] dark:text-[#fbbf24]">★ {r.rating}/5</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#334e68] dark:text-[#cbd9e8]">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'register' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!regBiz.trim() || !regOwner.trim()) return;
            await onRegisterSupplier({
              businessName: regBiz.trim(),
              ownerName: regOwner.trim(),
              phoneDisplay: regPhone.trim() || '+91 98480 00000 (Demo)',
              address: regAddr.trim() || 'Visakhapatnam',
              serviceLocalityIds: regLocIds.length ? regLocIds : ['LOC-MDW'],
              waterTypes: regWaterTypes.length ? regWaterTypes : ['ro_drinking'],
              operatingHours: regHours.trim() || '6:00 AM – 9:00 PM',
            });
            setRegBiz('');
            setRegOwner('');
            setRegPhone('');
            setRegAddr('');
            setSubTab('profile');
          }}
          className="max-w-2xl space-y-4 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
        >
          <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
            Local Supplier Registration (Demo Only)
          </h4>
          <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
            Adds a new supplier record to this device&apos;s IndexedDB catalogue. No verification backend is connected.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={regBiz}
              onChange={(e) => setRegBiz(e.target.value)}
              placeholder="Business / Hub Name"
              className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
            <input
              type="text"
              required
              value={regOwner}
              onChange={(e) => setRegOwner(e.target.value)}
              placeholder="Owner Name"
              className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
            <input
              type="text"
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="Masked / Demo Phone"
              className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
            <input
              type="text"
              value={regHours}
              onChange={(e) => setRegHours(e.target.value)}
              placeholder="Operating Hours"
              className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            />
          </div>
          <input
            type="text"
            value={regAddr}
            onChange={(e) => setRegAddr(e.target.value)}
            placeholder="Hub Address / Landmark"
            className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
          />
          <div>
            <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Water Types</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(['ro_drinking', 'tanker_domestic', 'municipal_filtered', 'borewell'] as WaterType[]).map((wt) => {
                const selected = regWaterTypes.includes(wt);
                return (
                  <button
                    key={wt}
                    type="button"
                    onClick={() =>
                      setRegWaterTypes((prev) => (selected ? prev.filter((x) => x !== wt) : [...prev, wt]))
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      selected
                        ? 'bg-[#0d9488] text-white'
                        : 'border border-[#d8e3ee] text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]'
                    }`}
                  >
                    {wt.replace(/_/g, ' ')}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Service Localities</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {localities.map((loc) => {
                const selected = regLocIds.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() =>
                      setRegLocIds((prev) => (selected ? prev.filter((x) => x !== loc.id) : [...prev, loc.id]))
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      selected
                        ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                        : 'border border-[#d8e3ee] text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]'
                    }`}
                  >
                    {loc.nameEn}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#0369a1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#025686] dark:bg-[#38bdf8] dark:text-[#071324]"
          >
            Register Demo Supplier
          </button>
        </form>
      )}
    </div>
  );
};
