import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ShieldAlert, Plus } from 'lucide-react';
import { t } from '../../i18n/translations';
import { formatInr } from '../../lib/pricing';
import type {
  AdminContent,
  Booking,
  BookingStatus,
  CommunityPost,
  ContentType,
  DemandLevel,
  Language,
  Locality,
  ReportStatus,
  WaterQualityReport,
  WaterReport,
  WaterStatus,
  WaterSupplier,
} from '../../types/v2';
import { bookingStatusStyle, ProvenanceTag, waterStatusStyle } from '../common/ProvenanceTag';

interface AdminDemoViewProps {
  lang: Language;
  localities: Locality[];
  suppliers: WaterSupplier[];
  posts: CommunityPost[];
  reports: WaterReport[];
  bookings: Booking[];
  qualityReports: WaterQualityReport[];
  content: AdminContent[];
  onUpdateLocality: (loc: Locality) => Promise<void>;
  onUpdateSupplier: (sup: WaterSupplier) => Promise<void>;
  onModeratePost: (postId: string, status: 'visible' | 'hidden' | 'resolved') => Promise<void>;
  onUpdateReportStatus: (reportId: string, status: ReportStatus) => Promise<void>;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus, msg: string) => Promise<void>;
  onAddQualityReport: (input: Omit<WaterQualityReport, 'id' | 'recordSource'>) => Promise<void>;
  onToggleContentPublish: (id: string) => Promise<void>;
  onCreateContent: (input: Omit<AdminContent, 'id' | 'updatedAt' | 'recordSource'>) => Promise<void>;
}

const PIE_COLORS = ['#0369a1', '#0d9488', '#f59e0b', '#dc2626', '#64748b'];

export const AdminDemoView: React.FC<AdminDemoViewProps> = ({
  lang,
  localities,
  suppliers,
  posts,
  reports,
  bookings,
  qualityReports,
  content,
  onUpdateLocality,
  onUpdateSupplier,
  onModeratePost,
  onUpdateReportStatus,
  onUpdateBookingStatus,
  onAddQualityReport,
  onToggleContentPublish,
  onCreateContent,
}) => {
  const [tab, setTab] = useState<'analytics' | 'localities' | 'suppliers' | 'moderation' | 'reports' | 'bookings' | 'quality' | 'cms'>('analytics');

  // Quality form
  const [qLocId, setQLocId] = useState(localities[0]?.id ?? 'LOC-MDW');
  const [qTds, setQTds] = useState(110);
  const [qPh, setQPh] = useState(7.3);
  const [qCl, setQCl] = useState(0.25);
  const [qTurb, setQTurb] = useState(0.4);
  const [qSource, setQSource] = useState('Local Test Kit (Demo)');
  const [qNotes, setQNotes] = useState('');

  // CMS form
  const [cType, setCType] = useState<ContentType>('conservation_tip');
  const [cTitleEn, setCTitleEn] = useState('');
  const [cTitleTe, setCTitleTe] = useState('');
  const [cBodyEn, setCBodyEn] = useState('');
  const [cCat, setCCat] = useState('Conservation');

  const reportsByLocality = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r.localityId, (counts.get(r.localityId) ?? 0) + 1));
    return localities
      .map((l) => ({ name: l.nameEn.split(' ')[0], reports: counts.get(l.id) ?? 0 }))
      .filter((d) => d.reports > 0);
  }, [localities, reports]);

  const bookingsByStatus = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => map.set(b.status, (map.get(b.status) ?? 0) + 1));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [bookings]);

  const flaggedCount = posts.filter((p) => p.flagged || p.moderationStatus === 'hidden').length;
  const openReports = reports.filter((r) => r.status !== 'resolved').length;
  const localityName = (id: string) => localities.find((l) => l.id === id)?.nameEn ?? id;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#f59e0b]/50 bg-[#fffbeb] px-4 py-3 text-sm text-[#78350f] dark:border-[#f59e0b]/40 dark:bg-[#2a1f0a] dark:text-[#fde68a]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="font-medium">{t(lang, 'adminNotice')}</p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0b2545] dark:text-[#f0f6fc]">
          {t(lang, 'navAdmin')}
        </h2>
        <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
          City-level operations, moderation queue, water quality logs, and content publishing on local IndexedDB.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Localities</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">{localities.length}</div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Suppliers</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0369a1] dark:text-[#38bdf8]">{suppliers.length}</div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Open Reports</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#b45309] dark:text-[#fbbf24]">{openReports}</div>
        </div>
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Flagged / Hidden Posts</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#b91c1c] dark:text-[#f87171]">{flaggedCount}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-[#e5edf5] pb-3 dark:border-[#1e3552]">
        {[
          { id: 'analytics', label: 'Analytics' },
          { id: 'localities', label: 'Localities' },
          { id: 'suppliers', label: 'Suppliers' },
          { id: 'moderation', label: `Moderation (${flaggedCount})` },
          { id: 'reports', label: `Reports (${openReports})` },
          { id: 'bookings', label: `Bookings (${bookings.length})` },
          { id: 'quality', label: 'Water Quality' },
          { id: 'cms', label: 'Content CMS' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              tab === item.id
                ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                : 'text-[#334e68] hover:bg-white dark:text-[#cbd9e8] dark:hover:bg-[#0f2138]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <h3 className="text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
              Reports by Locality (Sample + Local)
            </h3>
            <div className="mt-4 h-64">
              {reportsByLocality.length === 0 ? (
                <p className="text-sm text-[#5b7188]">No report data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportsByLocality}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="reports" fill="#0369a1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <h3 className="text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
              Bookings by Status (Simulated)
            </h3>
            <div className="mt-4 h-64">
              {bookingsByStatus.length === 0 ? (
                <p className="text-sm text-[#5b7188]">No bookings available.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={bookingsByStatus} dataKey="value" nameKey="name" outerRadius={88} label>
                      {bookingsByStatus.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'localities' && (
        <div className="overflow-x-auto rounded-xl border border-[#d8e3ee] bg-white dark:border-[#1e3552] dark:bg-[#0f2138]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#e5edf5] text-xs uppercase text-[#5b7188] dark:border-[#1e3552] dark:text-[#93adc8]">
              <tr>
                <th className="px-4 py-3">Locality</th>
                <th className="px-4 py-3">Ward</th>
                <th className="px-4 py-3">Water Status</th>
                <th className="px-4 py-3">Demand</th>
                <th className="px-4 py-3">Supply Hrs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3f8] dark:divide-[#1a2f4a]">
              {localities.map((loc) => (
                <tr key={loc.id}>
                  <td className="px-4 py-3 font-medium text-[#0b2545] dark:text-[#f0f6fc]">
                    {loc.nameEn}
                    <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">{loc.zone}</div>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#334e68] dark:text-[#cbd9e8]">W-{loc.wardNumber}</td>
                  <td className="px-4 py-3">
                    <select
                      value={loc.waterStatus}
                      onChange={(e) =>
                        onUpdateLocality({
                          ...loc,
                          waterStatus: e.target.value as WaterStatus,
                          lastUpdatedAt: new Date().toISOString(),
                        })
                      }
                      className={`rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1 text-xs font-semibold dark:border-[#1e3552] dark:bg-[#071324] ${waterStatusStyle(loc.waterStatus)}`}
                    >
                      <option value="adequate">adequate</option>
                      <option value="limited">limited</option>
                      <option value="critical">critical</option>
                      <option value="unknown">unknown</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={loc.demandLevel}
                      onChange={(e) =>
                        onUpdateLocality({
                          ...loc,
                          demandLevel: e.target.value as DemandLevel,
                          lastUpdatedAt: new Date().toISOString(),
                        })
                      }
                      className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1 text-xs text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                    >
                      <option value="low">low</option>
                      <option value="normal">normal</option>
                      <option value="high">high</option>
                      <option value="peak">peak</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#334e68] dark:text-[#cbd9e8]">{loc.dailySupplyHours}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="space-y-3">
          {suppliers.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{s.businessName}</span>
                  <ProvenanceTag source={s.recordSource} lang={lang} />
                </div>
                <div className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
                  {s.ownerName} · {s.operatingHours} · {s.waterTypes.join(', ')}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSupplier({ ...s, isVerifiedSample: !s.isVerifiedSample })}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    s.isVerifiedSample
                      ? 'bg-[#0d9488]/15 text-[#0f766e] dark:text-[#2dd4bf]'
                      : 'border border-[#d8e3ee] text-[#5b7188] dark:border-[#1e3552] dark:text-[#93adc8]'
                  }`}
                >
                  {s.isVerifiedSample ? 'Verified Sample' : 'Mark Verified Sample'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSupplier({ ...s, isOnline: !s.isOnline })}
                  className="rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-semibold text-[#0b2545] dark:border-[#1e3552] dark:text-[#f0f6fc]"
                >
                  {s.isOnline ? 'Online' : 'Offline'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'moderation' && (
        <div className="space-y-3">
          {posts.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div className="max-w-2xl">
                <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  {p.postType} · {p.authorName} · {p.moderationStatus}
                  {p.flagged ? ' · FLAGGED' : ''}
                </div>
                <div className="mt-1 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{p.title}</div>
                <p className="mt-0.5 text-sm text-[#334e68] dark:text-[#cbd9e8]">{p.body}</p>
              </div>
              <div className="flex gap-2">
                {(['visible', 'resolved', 'hidden'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onModeratePost(p.id, st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      p.moderationStatus === st
                        ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                        : 'border border-[#d8e3ee] text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div>
                <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  <span className="font-mono">{r.id}</span> · {r.category} · {r.severity} · {localityName(r.localityId)}
                </div>
                <div className="mt-1 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{r.landmark}</div>
                <div className="text-xs text-[#334e68] dark:text-[#cbd9e8]">{r.description}</div>
              </div>
              <select
                value={r.status}
                onChange={(e) => onUpdateReportStatus(r.id, e.target.value as ReportStatus)}
                className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-1.5 text-xs font-semibold text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
              >
                <option value="open">open</option>
                <option value="acknowledged">acknowledged</option>
                <option value="in_progress">in_progress</option>
                <option value="resolved">resolved</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div>
                <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                  <span className="font-mono font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{b.id}</span> ·{' '}
                  {localityName(b.localityId)} · {b.fulfillmentMode} ·{' '}
                  <span className="tabular-nums font-semibold">{formatInr(b.totalAmount)}</span>
                </div>
                <div className="mt-0.5 text-xs text-[#334e68] dark:text-[#cbd9e8]">{b.slotLabel} · {b.address}</div>
              </div>
              <select
                value={b.status}
                onChange={(e) =>
                  onUpdateBookingStatus(b.id, e.target.value as BookingStatus, `Admin Demo set status to ${e.target.value}.`)
                }
                className={`rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-1.5 text-xs font-semibold dark:border-[#1e3552] dark:bg-[#071324] ${bookingStatusStyle(b.status)}`}
              >
                {(['pending', 'accepted', 'preparing', 'out_for_delivery', 'completed', 'cancelled', 'rejected'] as BookingStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ),
                )}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'quality' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {qualityReports.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                  <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                    {localityName(q.localityId)} · {q.sourceLabel}
                  </span>
                  <ProvenanceTag source={q.recordSource} lang={lang} />
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2 text-sm tabular-nums">
                  <div><span className="text-xs text-[#5b7188]">TDS:</span> {q.tdsPpm} ppm</div>
                  <div><span className="text-xs text-[#5b7188]">pH:</span> {q.ph}</div>
                  <div><span className="text-xs text-[#5b7188]">Cl:</span> {q.chlorineMgL}</div>
                  <div><span className="text-xs text-[#5b7188]">NTU:</span> {q.turbidityNtu}</div>
                </div>
                {q.notes && <p className="mt-1.5 text-xs text-[#334e68] dark:text-[#cbd9e8]">{q.notes}</p>}
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onAddQualityReport({
                localityId: qLocId,
                tdsPpm: qTds,
                ph: qPh,
                chlorineMgL: qCl,
                turbidityNtu: qTurb,
                testedAt: new Date().toISOString(),
                sourceLabel: qSource.trim() || 'Local Test Kit (Demo)',
                notes: qNotes.trim(),
              });
              setQNotes('');
            }}
            className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-4 lg:col-span-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
          >
            <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">Log Water Quality Sample</h4>
            <select
              value={qLocId}
              onChange={(e) => setQLocId(e.target.value)}
              className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
            >
              {localities.map((l) => (
                <option key={l.id} value={l.id}>{l.nameEn}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label>TDS (ppm)<input type="number" value={qTds} onChange={(e) => setQTds(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" /></label>
              <label>pH<input type="number" step="0.1" value={qPh} onChange={(e) => setQPh(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" /></label>
              <label>Chlorine (mg/L)<input type="number" step="0.05" value={qCl} onChange={(e) => setQCl(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" /></label>
              <label>Turbidity (NTU)<input type="number" step="0.1" value={qTurb} onChange={(e) => setQTurb(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-1.5 tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" /></label>
            </div>
            <input type="text" value={qSource} onChange={(e) => setQSource(e.target.value)} placeholder="Source label" className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            <input type="text" value={qNotes} onChange={(e) => setQNotes(e.target.value)} placeholder="Notes" className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            <button type="submit" className="w-full rounded-lg bg-[#0369a1] py-2 text-sm font-semibold text-white dark:bg-[#38bdf8] dark:text-[#071324]">
              Save Quality Record
            </button>
          </form>
        </div>
      )}

      {tab === 'cms' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {content.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="max-w-xl">
                  <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                    {item.contentType.replace(/_/g, ' ')} · {item.category} ·{' '}
                    <ProvenanceTag source={item.recordSource} lang={lang} />
                  </div>
                  <div className="mt-1 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{item.titleEn}</div>
                  <p className="mt-1 text-xs text-[#334e68] dark:text-[#cbd9e8]">{item.bodyEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleContentPublish(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    item.published
                      ? 'bg-[#0d9488]/15 text-[#0f766e] dark:text-[#2dd4bf]'
                      : 'bg-[#f1f5f9] text-[#5b7188] dark:bg-[#071324] dark:text-[#93adc8]'
                  }`}
                >
                  {item.published ? 'Published' : 'Draft'}
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!cTitleEn.trim() || !cBodyEn.trim()) return;
              await onCreateContent({
                contentType: cType,
                titleEn: cTitleEn.trim(),
                titleTe: cTitleTe.trim() || cTitleEn.trim(),
                bodyEn: cBodyEn.trim(),
                bodyTe: cBodyEn.trim(),
                category: cCat.trim() || 'General',
                published: true,
              });
              setCTitleEn('');
              setCTitleTe('');
              setCBodyEn('');
            }}
            className="space-y-3 rounded-xl border border-[#d8e3ee] bg-white p-4 lg:col-span-5 dark:border-[#1e3552] dark:bg-[#0f2138]"
          >
            <h4 className="flex items-center gap-1.5 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
              <Plus className="h-4 w-4" /> Add Published Tip / Guide
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <select value={cType} onChange={(e) => setCType(e.target.value as ContentType)} className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]">
                <option value="conservation_tip">Conservation Tip</option>
                <option value="rwh_guide">RWH Guide</option>
                <option value="civic_idea">Civic Idea</option>
                <option value="faq">FAQ</option>
                <option value="banner">Banner</option>
              </select>
              <input type="text" value={cCat} onChange={(e) => setCCat(e.target.value)} placeholder="Category" className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            </div>
            <input type="text" required value={cTitleEn} onChange={(e) => setCTitleEn(e.target.value)} placeholder="Title (English)" className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            <input type="text" value={cTitleTe} onChange={(e) => setCTitleTe(e.target.value)} placeholder="Title (Telugu, optional)" className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            <textarea required rows={3} value={cBodyEn} onChange={(e) => setCBodyEn(e.target.value)} placeholder="Content body" className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]" />
            <button type="submit" className="w-full rounded-lg bg-[#0d9488] py-2 text-sm font-semibold text-white hover:bg-[#0f766e]">
              Publish Locally
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
