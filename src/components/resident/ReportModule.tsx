import React, { useMemo, useRef, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import type { Language, Locality, ReportCategory, Severity, WaterReport } from '../../types/v2';
import { ProvenanceTag } from '../common/ProvenanceTag';

interface ReportModuleProps {
  lang: Language;
  localities: Locality[];
  activeLocalityId: string;
  reports: WaterReport[];
  onCreateReport: (report: WaterReport) => Promise<void>;
  onConfirmReport: (id: string) => Promise<void>;
}

export const ReportModule: React.FC<ReportModuleProps> = ({
  lang,
  localities,
  activeLocalityId,
  reports,
  onCreateReport,
  onConfirmReport,
}) => {
  const [category, setCategory] = useState<ReportCategory>('leakage');
  const [localityId, setLocalityId] = useState(activeLocalityId);
  const [severity, setSeverity] = useState<Severity>('high');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | ReportCategory>('all');
  const [notice, setNotice] = useState<string | null>(null);
  const lastSigRef = useRef<{ sig: string; at: number } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loc = localities.find((l) => l.id === localityId) ?? localities[0];
    const cleanLandmark = landmark.trim() || `${loc.nameEn} Main Road`;
    const sig = `${category}|${loc.id}|${cleanLandmark.toLowerCase()}`;
    if (lastSigRef.current && lastSigRef.current.sig === sig && Date.now() - lastSigRef.current.at < 10000) {
      setNotice('Duplicate report blocked. Wait a moment before submitting again.');
      return;
    }

    const estLoss =
      category === 'leakage'
        ? severity === 'high' ? 2200 : severity === 'medium' ? 1100 : 400
        : category === 'overflow'
        ? 900
        : 0;
    const now = new Date().toISOString();
    const report: WaterReport = {
      id: `RPT-${Math.floor(1000 + Math.random() * 9000)}`,
      idempotencyKey: sig,
      localityId: loc.id,
      category,
      severity,
      landmark: cleanLandmark,
      description: description.trim() || 'User-entered local water report (not live government telemetry).',
      estimatedLitersPerDay: estLoss,
      lat: Number((loc.lat + (Math.random() - 0.5) * 0.01).toFixed(5)),
      lng: Number((loc.lng + (Math.random() - 0.5) * 0.01).toFixed(5)),
      status: 'open',
      confirmations: 1,
      reporterName: 'Resident (You)',
      createdAt: now,
      updatedAt: now,
      recordSource: 'user',
    };
    lastSigRef.current = { sig, at: Date.now() };
    await onCreateReport(report);
    setLandmark('');
    setDescription('');
    setNotice(`${report.id} saved locally and pinned on the OpenStreetMap view.`);
  };

  const visibleReports = useMemo(() => {
    return [...reports]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((r) => (filterCat === 'all' ? true : r.category === filterCat));
  }, [reports, filterCat]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">Shortage &amp; Leakage Reports</h1>
        <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
          Saved locally on this device · Distinguishes sample baseline, verified sample, and user-created alerts.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-xl border border-[#dde6ef] bg-white p-5 space-y-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ReportCategory)}
            className="min-h-[42px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm dark:border-[#2a4361] dark:bg-[#071324]"
          >
            <option value="leakage">Pipeline Leakage</option>
            <option value="shortage">Water Shortage</option>
            <option value="overflow">Tank Overflow</option>
            <option value="dry_borewell">Dry Borewell</option>
            <option value="contamination">Contamination</option>
          </select>

          <select
            value={localityId}
            onChange={(e) => setLocalityId(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm dark:border-[#2a4361] dark:bg-[#071324]"
          >
            {localities.map((l) => (
              <option key={l.id} value={l.id}>{lang === 'te' ? l.nameTe : l.nameEn}</option>
            ))}
          </select>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as Severity)}
            className="min-h-[42px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm dark:border-[#2a4361] dark:bg-[#071324]"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High (Urgent)</option>
          </select>
        </div>

        <input
          type="text"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
          placeholder="Landmark / street name"
          className="min-h-[42px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm dark:border-[#2a4361] dark:bg-[#071324]"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of issue"
          className="min-h-[42px] w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm dark:border-[#2a4361] dark:bg-[#071324]"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="min-h-[44px] rounded-lg bg-[#0369a1] px-5 text-sm font-semibold text-white cursor-pointer"
          >
            Submit Local Report
          </button>
          {notice && <span role="status" className="text-xs font-medium text-[#0f766e] dark:text-[#2dd4bf]">{notice}</span>}
        </div>
      </form>

      <section className="rounded-xl border border-[#dde6ef] bg-white p-5 space-y-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
        <div className="flex flex-wrap gap-1 rounded-lg bg-[#eef3f8] p-1 w-fit dark:bg-[#071324]">
          {(['all', 'leakage', 'shortage', 'overflow', 'dry_borewell', 'contamination'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilterCat(c)}
              className={`min-h-[34px] rounded-md px-3 text-xs font-semibold capitalize cursor-pointer ${
                filterCat === c
                  ? 'bg-white text-[#0b2545] shadow-xs dark:bg-[#132944] dark:text-[#f0f6fc]'
                  : 'text-[#475569] dark:text-[#93adc8]'
              }`}
            >
              {c.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#eef3f8] dark:divide-[#1e3552]">
          {visibleReports.map((r) => {
            const loc = localities.find((l) => l.id === r.localityId);
            return (
              <article key={r.id} className="py-4 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                    {r.landmark} · <span className="capitalize text-[#b45309] dark:text-[#fbbf24]">{r.category.replace('_', ' ')}</span>
                  </p>
                  <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                    {loc ? (lang === 'te' ? loc.nameTe : loc.nameEn) : r.localityId} · {r.severity} severity ·{' '}
                    status: <span className="capitalize">{r.status.replace('_', ' ')}</span> ·{' '}
                    <ProvenanceTag source={r.recordSource} lang={lang} />
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#b6c6d8]">{r.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void onConfirmReport(r.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#cbd5e1] px-3 text-xs font-semibold text-[#0b2545] hover:bg-[#f1f5f9] tabular-nums dark:border-[#2a4361] dark:text-[#f0f6fc] cursor-pointer"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Confirm ({r.confirmations})
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
