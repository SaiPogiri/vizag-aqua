import React from 'react';
import { ORDER_STEPS_DELIVERY, ORDER_STEPS_PICKUP } from '../data/vizagData';
import { formatInr } from '../lib/pricing';
import type { OrderRecord } from '../types/aqua';

interface VendorViewProps {
  orders: OrderRecord[];
  vendorOnline: boolean;
  onToggleOnline: () => void;
  onUpdateStatus: (id: string, nextStatus: number) => void;
  onRejectOrder: (id: string) => void;
}

function badgeClass(status: number): string {
  if (status === 0) return 'border-amber-400/40 bg-amber-400/15 text-amber-200';
  if (status === 1) return 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200';
  if (status === 2) return 'border-blue-400/45 bg-blue-400/20 text-blue-200';
  return 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200';
}

export const VendorView: React.FC<VendorViewProps> = ({
  orders,
  vendorOnline,
  onToggleOnline,
  onUpdateStatus,
  onRejectOrder,
}) => {
  const delivered = orders.filter((o) => o.status === 3);
  const earnings = delivered.reduce((s, o) => s + o.vendorPayout, 0);

  return (
    <div className="flex flex-col gap-4">
      <section className="vizag-glass p-[18px] flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
              Driver / Supplier Hub
            </div>
            <h2 className="text-[17px] font-bold text-[#f5f9ff] mt-0.5">Sri Sai Water Supply</h2>
          </div>

          <button
            type="button"
            onClick={onToggleOnline}
            className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[12px] font-semibold cursor-pointer"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: vendorOnline ? 'var(--green)' : 'var(--red)' }}
            />
            <span>{vendorOnline ? 'Online' : 'Offline'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[14px] border border-white/12 bg-white/[0.04] p-3">
            <div className="text-[11px] text-[#93a4b8]">Today&apos;s Deliveries</div>
            <div className="text-[20px] font-bold mt-0.5 tabular-nums">{delivered.length}</div>
          </div>
          <div className="rounded-[14px] border border-white/12 bg-white/[0.04] p-3">
            <div className="text-[11px] text-[#93a4b8]">Estimated Earnings</div>
            <div className="text-[20px] font-bold mt-0.5 text-[#22d3ee] tabular-nums">
              {formatInr(earnings)}
            </div>
          </div>
        </div>
      </section>

      <section className="vizag-glass p-[18px] flex flex-col gap-3">
        <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
          Incoming &amp; Active Requests
        </span>

        {orders.length === 0 ? (
          <div className="text-center text-[13px] text-[#93a4b8] py-4">
            No incoming requests yet. Switch to Customer mode to book.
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
                        {o.qty}× {o.productName} • {formatInr(o.totalPrice)}
                      </strong>
                      <div className="text-[12px] text-[#93a4b8] mt-0.5">
                        📍 {o.address}, {o.area}
                      </div>
                      <div className="text-[11px] text-[#93a4b8] tabular-nums">
                        {o.id} • {o.slot} • Payout {formatInr(o.vendorPayout)}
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

                  <div className="flex flex-wrap gap-2">
                    {o.status === 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(o.id, 1)}
                          className="rounded-[10px] border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-[12px] font-semibold text-emerald-200 cursor-pointer"
                        >
                          Accept Order
                        </button>
                        <button
                          type="button"
                          onClick={() => onRejectOrder(o.id)}
                          className="rounded-[10px] border border-red-400/45 bg-red-500/15 px-3 py-2 text-[12px] font-semibold text-red-200 cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {o.status === 1 && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(o.id, 2)}
                        className="rounded-[10px] border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-[12px] font-semibold text-emerald-200 cursor-pointer"
                      >
                        {o.mode === 'pickup' ? 'Ready at Counter' : 'Start Delivery'}
                      </button>
                    )}
                    {o.status === 2 && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(o.id, 3)}
                        className="rounded-[10px] border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-[12px] font-semibold text-emerald-200 cursor-pointer"
                      >
                        {o.mode === 'pickup' ? 'Picked Up' : 'Mark Delivered'}
                      </button>
                    )}
                    <a
                      className="rounded-[10px] border border-white/12 bg-white/[0.06] px-3 py-2 text-[12px] font-semibold text-[#f5f9ff] no-underline"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(
                        `${o.address} ${o.area} Visakhapatnam`,
                      )}`}
                    >
                      Open Map
                    </a>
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
