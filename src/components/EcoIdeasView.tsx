import React, { useMemo, useState } from 'react';
import { VIZAG_AREAS, VIZAG_IDEAS } from '../data/vizagData';
import { formatInr } from '../lib/pricing';
import type { OrderRecord, ReportCategory, WaterReportRecord } from '../types/aqua';

interface EcoIdeasViewProps {
  orders: OrderRecord[];
  reports: WaterReportRecord[];
  onSubmitReport: (report: WaterReportRecord) => void;
}

export const EcoIdeasView: React.FC<EcoIdeasViewProps> = ({
  orders,
  reports,
  onSubmitReport,
}) => {
  const [roofSqFt, setRoofSqFt] = useState(2000);
  const [category, setCategory] = useState<ReportCategory>('leak');
  const [areaName, setAreaName] = useState(VIZAG_AREAS[0].name);
  const [landmark, setLandmark] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const ecoDrops = useMemo(() => orders.reduce((s, o) => s + o.ecoPointsEarned, 0), [orders]);
  const ecoFund = useMemo(() => orders.reduce((s, o) => s + o.ecoFund, 0), [orders]);

  const annualLiters = Math.round(roofSqFt * 0.0929 * 1.05 * 0.8 * 1000);
  const tankersSaved = Math.max(1, Math.round(annualLiters / 5000));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const area = VIZAG_AREAS.find((a) => a.name === areaName) ?? VIZAG_AREAS[0];
    const rpt: WaterReportRecord = {
      id: `RPT-${Math.floor(1000 + Math.random() * 9000)}`,
      category,
      area: area.name,
      landmark: landmark.trim() || `${area.name} Main Road`,
      severity: category === 'leak' ? 'high' : 'medium',
      estimatedLitersPerDay: category === 'leak' ? 1800 : 800,
      description: 'Saved locally in browser cache',
      lat: Number((area.lat + (Math.random() - 0.5) * 0.01).toFixed(5)),
      lng: Number((area.lng + (Math.random() - 0.5) * 0.01).toFixed(5)),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    onSubmitReport(rpt);
    setLandmark('');
    setMsg(`Saved ${rpt.id} — pinned on Hubs map`);
    window.setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="vizag-glass p-[18px] flex flex-col gap-3">
        <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
          Save Water • Save Earth
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[14px] border border-white/12 bg-white/[0.04] p-3">
            <div className="text-[11px] text-[#93a4b8]">Your Aqua Drops</div>
            <div className="text-[20px] font-bold text-[#10b981] tabular-nums">{ecoDrops}</div>
          </div>
          <div className="rounded-[14px] border border-white/12 bg-white/[0.04] p-3">
            <div className="text-[11px] text-[#93a4b8]">Leak-Fix Fund</div>
            <div className="text-[20px] font-bold text-[#22d3ee] tabular-nums">{formatInr(ecoFund)}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 space-y-2">
          <div className="flex justify-between text-[12px]">
            <span className="text-[#93a4b8]">Roof Rainwater Estimate</span>
            <span className="font-bold text-[#f5f9ff] tabular-nums">{roofSqFt.toLocaleString('en-IN')} sq ft</span>
          </div>
          <input
            type="range"
            min={600}
            max={12000}
            step={200}
            value={roofSqFt}
            onChange={(e) => setRoofSqFt(Number(e.target.value))}
            className="w-full accent-[#22d3ee]"
          />
          <p className="text-[12px] text-[#10b981] font-medium tabular-nums">
            ~{annualLiters.toLocaleString('en-IN')} L/year saved ({tankersSaved} tanker loads · {formatInr(tankersSaved * 750)})
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="vizag-glass p-[18px] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
            Report Leak / Shortage
          </span>
          <span className="text-[11px] text-[#93a4b8] tabular-nums">{reports.length} alerts</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ReportCategory)}
            className="min-h-[40px] rounded-xl border border-white/12 bg-white/[0.05] px-2.5 text-[13px] text-[#f5f9ff]"
          >
            <option value="leak">Pipe Leak</option>
            <option value="overflow">Tank Overflow</option>
            <option value="dry_borewell">Dry Borewell</option>
            <option value="contamination">Dirty Water</option>
          </select>

          <select
            value={areaName}
            onChange={(e) => setAreaName(e.target.value)}
            className="min-h-[40px] rounded-xl border border-white/12 bg-white/[0.05] px-2.5 text-[13px] text-[#f5f9ff]"
          >
            {VIZAG_AREAS.map((a) => (
              <option key={a.name} value={a.name}>
                {a.name.split(' ')[0]}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
          placeholder="Landmark (e.g., Lane 2 near temple)"
          className="min-h-[40px] rounded-xl border border-white/12 bg-white/[0.05] px-3 text-[13px] text-[#f5f9ff] placeholder:text-[#6f8196]"
        />

        <button
          type="submit"
          className="vizag-btn-primary min-h-[42px] rounded-xl text-[13px] font-bold cursor-pointer"
        >
          Pin Leak Alert to Map
        </button>

        {msg && <p className="text-center text-[12px] text-emerald-300">{msg}</p>}
      </form>

      <section className="vizag-glass p-[18px] flex flex-col gap-2.5">
        <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
          Best Ideas for Vizag Water
        </span>
        {VIZAG_IDEAS.slice(0, 5).map((idea) => (
          <div key={idea.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="text-[13px] font-semibold text-[#f5f9ff]">{idea.title}</div>
            <div className="text-[11px] text-[#22d3ee] mt-0.5">{idea.impact}</div>
            <p className="text-[11px] text-[#93a4b8] mt-1 leading-relaxed">{idea.summary}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
