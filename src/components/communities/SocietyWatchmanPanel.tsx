import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Droplets,
  Plus,
  Receipt,
  Share2,
  Users,
} from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import type { SumpLevelState, TankerLedgerEntry } from '../../types/marketplace';
import type { Language } from '../../types/v2';

interface SocietyWatchmanPanelProps {
  lang: Language;
  sump: SumpLevelState;
  ledger: TankerLedgerEntry[];
  onChangeSump: (next: SumpLevelState) => void;
  onAddLedgerEntry: (entry: TankerLedgerEntry) => void;
  onToggleBilled: (id: string) => void;
  onBookTanker: () => void;
}

export const SocietyWatchmanPanel: React.FC<SocietyWatchmanPanelProps> = ({
  lang,
  sump,
  ledger,
  onChangeSump,
  onAddLedgerEntry,
  onToggleBilled,
  onBookTanker,
}) => {
  const te = lang === 'te';
  const [showAddTrip, setShowAddTrip] = useState(false);
  const [vendorName, setVendorName] = useState('Kailasa Tanker Fleet');
  const [capacity, setCapacity] = useState(10000);
  const [amount, setAmount] = useState(1950);
  const [billed, setBilled] = useState(false);
  const [splitSize, setSplitSize] = useState<2 | 3>(3);
  const [splitLoad, setSplitLoad] = useState<5000 | 10000>(5000);
  const [copiedSplit, setCopiedSplit] = useState(false);

  const currentLiters = Math.round((sump.levelPct / 100) * sump.capacityLiters);
  const daysLeft = sump.dailyUsageLiters > 0 ? (currentLiters / sump.dailyUsageLiters).toFixed(1) : '—';
  const lowAlert = sump.levelPct < 25;

  const stats = useMemo(() => {
    const billedTotal = ledger.filter((e) => e.billed).reduce((sum, e) => sum + e.amount, 0);
    const unbilledTotal = ledger.filter((e) => !e.billed).reduce((sum, e) => sum + e.amount, 0);
    const byVendor: Record<string, { trips: number; total: number }> = {};
    ledger.forEach((e) => {
      byVendor[e.vendorName] = byVendor[e.vendorName] || { trips: 0, total: 0 };
      byVendor[e.vendorName].trips += 1;
      byVendor[e.vendorName].total += e.amount;
    });
    return { billedTotal, unbilledTotal, byVendor };
  }, [ledger]);

  const splitTotal = splitLoad === 5000 ? 1050 : 1950;
  const splitEach = Math.ceil(splitTotal / splitSize);
  const splitLitersEach = Math.round(splitLoad / splitSize);

  const handleExportCsv = () => {
    const header = 'ID,Date,Vendor,CapacityLiters,AmountINR,Status,InvoiceRef,OTPVerified\n';
    const rows = ledger
      .map(
        (e) =>
          `${e.id},${e.date},"${e.vendorName}",${e.capacityLiters},${e.amount},${e.billed ? 'Billed' : 'Unbilled'},${e.invoiceRef},${e.otpVerified ? 'Yes' : 'No'}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aquav-tanker-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim()) return;
    onAddLedgerEntry({
      id: `LED-${Math.floor(300 + Math.random() * 699)}`,
      date: new Date().toISOString().slice(0, 10),
      vendorName: vendorName.trim(),
      capacityLiters: capacity,
      amount,
      billed,
      invoiceRef: billed ? `INV-${Math.floor(500 + Math.random() * 499)}` : 'PENDING',
      otpVerified: true,
    });
    setShowAddTrip(false);
  };

  const handleCopySplit = async () => {
    const msg = `AquaV Group Tanker Split: ${splitLoad.toLocaleString()}L tanker (~${formatInr(splitTotal)}) split among ${splitSize} neighbors = ~${formatInr(splitEach)} & ~${splitLitersEach.toLocaleString()}L each. Reply to join!`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedSplit(true);
      window.setTimeout(() => setCopiedSplit(false), 2200);
    } catch {
      setCopiedSplit(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#101828] dark:text-[#f4f4f7]">
            {te ? 'అపార్ట్‌మెంట్ & వాచ్‌మెన్ మోడ్' : 'Apartment Society & Watchman Mode'}
          </h2>
          <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
            {te
              ? 'సంపీ/ట్యాంక్ స్థాయి అంచనా, నెలవారీ ట్యాంకర్ లెడ్జర్ & పొరుగువారి గ్రూప్ స్ప్లిట్.'
              : 'Track sump level, log monthly tanker trips with CSV export, or split loads with nearby lanes.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 1. Sump / Tank Level Estimator */}
        <article
          className={`va-glass rounded-[24px] p-5 space-y-4 lg:col-span-6 ${
            lowAlert ? 'border-rose-500/40 dark:border-[#FB7185]/45' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#087CA7] dark:text-[#00F0FF]">
                <Droplets className="h-4 w-4" />
                Sump / Tank Level Estimator
              </p>
              <h3 className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-[#101828] dark:text-white">
                {sump.levelPct}%
                <span className="ml-2 text-xs font-sans font-semibold text-[#667085] dark:text-[#9a9aa6]">
                  ({currentLiters.toLocaleString()} L left)
                </span>
              </h3>
            </div>
            <div className="rounded-2xl border border-white/12 bg-black/[0.04] px-3 py-2 text-right dark:bg-white/[0.05]">
              <span className="block text-[10px] uppercase tracking-wider text-[#667085] dark:text-[#9a9aa6]">
                Est. Remaining
              </span>
              <strong
                className={`font-mono text-base font-extrabold tabular-nums ${
                  lowAlert ? 'text-rose-600 dark:text-[#FB7185]' : 'text-emerald-600 dark:text-[#10B981]'
                }`}
              >
                {daysLeft} days
              </strong>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={sump.levelPct}
            onChange={(e) =>
              onChangeSump({
                ...sump,
                levelPct: Number(e.target.value),
                updatedAt: new Date().toISOString(),
              })
            }
            aria-label="Sump level percentage"
            className="w-full accent-[#00F0FF] cursor-pointer"
          />

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#667085] dark:text-[#9a9aa6]">Sump Capacity (L)</span>
              <input
                type="number"
                min={1000}
                step={1000}
                value={sump.capacityLiters}
                onChange={(e) =>
                  onChangeSump({ ...sump, capacityLiters: Math.max(1000, Number(e.target.value) || 1000) })
                }
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 font-mono text-sm dark:border-white/12 dark:bg-black/45"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#667085] dark:text-[#9a9aa6]">Daily Usage (L/day)</span>
              <input
                type="number"
                min={500}
                step={250}
                value={sump.dailyUsageLiters}
                onChange={(e) =>
                  onChangeSump({ ...sump, dailyUsageLiters: Math.max(500, Number(e.target.value) || 500) })
                }
                className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 font-mono text-sm dark:border-white/12 dark:bg-black/45"
              />
            </label>
          </div>

          {lowAlert && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/12 p-3.5 text-xs">
              <span className="flex items-center gap-2 font-bold text-rose-700 dark:text-[#FB7185]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Below 25% — Book Tanker Before Empty
              </span>
              <button
                type="button"
                onClick={onBookTanker}
                className="va-press rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#050507] cursor-pointer"
              >
                Book Tanker
              </button>
            </div>
          )}
        </article>

        {/* 2. Group / Split Tanker for Smaller Lanes (2-3 Neighbors) */}
        <article className="va-glass rounded-[24px] p-5 space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-[#FBBF24]">
                <Users className="h-4 w-4" />
                Group / Split Tanker (2–3 Neighbors)
              </p>
              <h3 className="mt-0.5 text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
                Ideal for smaller lanes &amp; independent houses
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex gap-1 rounded-full border border-white/10 bg-black/[0.04] p-1 dark:bg-white/[0.04]">
              {([5000, 10000] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSplitLoad(sz)}
                  className={`flex-1 rounded-full py-1.5 font-bold cursor-pointer ${
                    splitLoad === sz
                      ? 'bg-[#101828] text-white dark:bg-white dark:text-[#050507]'
                      : 'text-[#667085] dark:text-[#9a9aa6]'
                  }`}
                >
                  {sz / 1000}k L
                </button>
              ))}
            </div>
            <div className="flex gap-1 rounded-full border border-white/10 bg-black/[0.04] p-1 dark:bg-white/[0.04]">
              {([2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSplitSize(n)}
                  className={`flex-1 rounded-full py-1.5 font-bold cursor-pointer ${
                    splitSize === n
                      ? 'bg-amber-500/20 text-amber-700 dark:text-[#FBBF24]'
                      : 'text-[#667085] dark:text-[#9a9aa6]'
                  }`}
                >
                  {n} Houses
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-black/10 rounded-2xl border border-white/12 bg-black/[0.03] py-3 text-center dark:divide-white/10 dark:bg-white/[0.04]">
            <div>
              <span className="block text-[10px] text-[#667085] dark:text-[#9a9aa6]">Est. Load</span>
              <strong className="font-mono text-sm tabular-nums">{formatInr(splitTotal)}</strong>
            </div>
            <div>
              <span className="block text-[10px] text-[#667085] dark:text-[#9a9aa6]">Per House</span>
              <strong className="font-mono text-sm tabular-nums text-[#087CA7] dark:text-[#00F0FF]">
                {formatInr(splitEach)}
              </strong>
            </div>
            <div>
              <span className="block text-[10px] text-[#667085] dark:text-[#9a9aa6]">Share (L)</span>
              <strong className="font-mono text-sm tabular-nums text-emerald-600 dark:text-[#10B981]">
                ~{splitLitersEach.toLocaleString()} L
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBookTanker}
              className="va-press flex-1 min-h-[40px] rounded-full bg-white px-4 text-xs font-bold text-[#050507] cursor-pointer"
            >
              Book {splitLoad / 1000}kL Load
            </button>
            <button
              type="button"
              onClick={() => void handleCopySplit()}
              className="va-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold cursor-pointer"
            >
              {copiedSplit ? <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" /> : <Share2 className="h-3.5 w-3.5" />}
              {copiedSplit ? 'Copied!' : 'Copy Invite'}
            </button>
          </div>
        </article>
      </div>

      {/* 3. Monthly Tanker Ledger */}
      <article className="va-glass rounded-[24px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
              <Receipt className="h-4 w-4 text-[#087CA7] dark:text-[#00F0FF]" />
              Monthly Tanker Ledger ({ledger.length} trips)
            </h3>
            <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
              Billed: <strong className="font-mono text-emerald-600 dark:text-[#10B981]">{formatInr(stats.billedTotal)}</strong> · Unbilled: <strong className="font-mono text-amber-600 dark:text-[#FBBF24]">{formatInr(stats.unbilledTotal)}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowAddTrip((v) => !v)}
              className="va-press inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Trip
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="va-press inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3.5 text-xs font-bold text-[#087CA7] dark:text-[#00F0FF] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {showAddTrip && (
          <form onSubmit={handleAddTrip} className="grid grid-cols-1 gap-2 rounded-2xl border border-white/12 bg-black/[0.03] p-3.5 sm:grid-cols-5 dark:bg-white/[0.04]">
            <input
              type="text"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              placeholder="Vendor name"
              className="rounded-xl border border-white/12 bg-white/80 px-3 py-2 text-xs dark:bg-black/45 sm:col-span-2"
            />
            <select
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="rounded-xl border border-white/12 bg-white/80 px-3 py-2 text-xs dark:bg-black/45"
            >
              <option value={3000}>3,000L</option>
              <option value={5000}>5,000L</option>
              <option value={10000}>10,000L</option>
              <option value={20000}>20,000L</option>
            </select>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="rounded-xl border border-white/12 bg-white/80 px-3 py-2 font-mono text-xs dark:bg-black/45"
            />
            <div className="flex items-center gap-2">
              <label className="text-[11px] flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={billed} onChange={(e) => setBilled(e.target.checked)} />
                Billed
              </label>
              <button
                type="submit"
                className="flex-1 rounded-full bg-white py-2 text-xs font-bold text-[#050507] cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-black/10 text-[#667085] dark:border-white/10 dark:text-[#9a9aa6]">
                <th className="py-2 font-semibold">Date</th>
                <th className="py-2 font-semibold">Vendor</th>
                <th className="py-2 font-semibold">Volume</th>
                <th className="py-2 font-semibold">Amount</th>
                <th className="py-2 font-semibold">OTP</th>
                <th className="py-2 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/8">
              {ledger.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 font-mono text-[#667085] dark:text-[#9a9aa6]">{row.date}</td>
                  <td className="py-2.5 font-semibold text-[#101828] dark:text-[#f4f4f7]">
                    {row.vendorName}
                    {row.splitNeighbors ? (
                      <span className="ml-1.5 text-[10px] text-amber-600 dark:text-[#FBBF24]">
                        ({row.splitNeighbors}-way split)
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2.5 font-mono tabular-nums">{row.capacityLiters.toLocaleString()} L</td>
                  <td className="py-2.5 font-mono font-bold tabular-nums">{formatInr(row.amount)}</td>
                  <td className="py-2.5">
                    {row.otpVerified ? (
                      <span className="text-emerald-600 dark:text-[#10B981] font-semibold">Verified</span>
                    ) : (
                      <span className="text-[#667085] dark:text-[#9a9aa6]">Pending</span>
                    )}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleBilled(row.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        row.billed
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-[#10B981]'
                          : 'bg-amber-500/15 text-amber-700 dark:text-[#FBBF24]'
                      }`}
                    >
                      {row.billed ? 'Billed' : 'Unbilled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Vendor Totals */}
        <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
          {Object.entries(stats.byVendor).map(([vendor, info]) => (
            <span
              key={vendor}
              className="rounded-full border border-white/12 bg-black/[0.03] px-3 py-1 dark:bg-white/[0.04]"
            >
              <strong>{vendor}:</strong> {info.trips} trip{info.trips > 1 ? 's' : ''} ·{' '}
              <span className="font-mono">{formatInr(info.total)}</span>
            </span>
          ))}
        </div>
      </article>
    </section>
  );
};
