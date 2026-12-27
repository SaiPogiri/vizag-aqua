import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CloudRain, Droplets, FlaskConical, Leaf } from 'lucide-react';
import { t } from '../../i18n/translations';
import type {
  AdminContent,
  Language,
  Locality,
  WaterQualityReport,
  WaterReport,
  WaterSupplier,
} from '../../types/v2';
import { ProvenanceTag, waterStatusStyle } from '../common/ProvenanceTag';

interface WaterIntelligenceViewProps {
  lang: Language;
  localities: Locality[];
  reports: WaterReport[];
  qualityReports: WaterQualityReport[];
  suppliers: WaterSupplier[];
  content: AdminContent[];
}

const VIZAG_ANNUAL_RAINFALL_MM = 1050;
const RUNOFF_COEFFICIENT = 0.8;

export const WaterIntelligenceView: React.FC<WaterIntelligenceViewProps> = ({
  lang,
  localities,
  reports,
  qualityReports,
  suppliers,
  content,
}) => {
  const [selectedLocalityId, setSelectedLocalityId] = useState<string>('all');
  const [roofSqFt, setRoofSqFt] = useState<number>(1200);

  const roofSqM = roofSqFt * 0.092903;
  const annualHarvestLiters = Math.round(roofSqM * VIZAG_ANNUAL_RAINFALL_MM * RUNOFF_COEFFICIENT);
  const monthlyAvgLiters = Math.round(annualHarvestLiters / 12);
  const tankerEquivalents = (annualHarvestLiters / 5000).toFixed(1);

  const filteredReports = useMemo(
    () => reports.filter((r) => selectedLocalityId === 'all' || r.localityId === selectedLocalityId),
    [reports, selectedLocalityId],
  );
  const filteredQuality = useMemo(
    () => qualityReports.filter((q) => selectedLocalityId === 'all' || q.localityId === selectedLocalityId),
    [qualityReports, selectedLocalityId],
  );

  const chartData = useMemo(
    () =>
      localities.map((loc) => {
        const locQuality = qualityReports.filter((q) => q.localityId === loc.id);
        const avgTds =
          locQuality.length > 0
            ? Math.round(locQuality.reduce((s, q) => s + q.tdsPpm, 0) / locQuality.length)
            : 0;
        return {
          name: loc.nameEn.split(' ')[0],
          supplyHrs: loc.dailySupplyHours,
          reports: reports.filter((r) => r.localityId === loc.id).length,
          tds: avgTds,
        };
      }),
    [localities, qualityReports, reports],
  );

  const publishedGuides = useMemo(
    () =>
      content.filter(
        (c) =>
          c.published &&
          (c.contentType === 'conservation_tip' ||
            c.contentType === 'rwh_guide' ||
            c.contentType === 'civic_idea'),
      ),
    [content],
  );

  const localityName = (id: string) => {
    const loc = localities.find((l) => l.id === id);
    return loc ? (lang === 'te' ? loc.nameTe : loc.nameEn) : id;
  };

  const supplierCountFor = (locId: string) =>
    suppliers.filter((s) => s.serviceLocalityIds.includes(locId)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b2545] dark:text-[#f0f6fc]">
            {lang === 'te' ? 'నీటి సమాచారం & సంరక్షణ' : 'Water Intelligence & Conservation'}
          </h2>
          <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
            {lang === 'te'
              ? 'ప్రాంతాల వారీగా సరఫరా, నాణ్యత (TDS/pH), కొరత పోకడలు మరియు వర్షపు నీటి సంరక్షణ.'
              : 'Locality supply status, TDS/pH records, supplier coverage, and rainwater harvesting estimates.'}
          </p>
        </div>

        <select
          value={selectedLocalityId}
          onChange={(e) => setSelectedLocalityId(e.target.value)}
          className="rounded-lg border border-[#d8e3ee] bg-white px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
        >
          <option value="all">{t(lang, 'allLocalities')}</option>
          {localities.map((l) => (
            <option key={l.id} value={l.id}>
              {lang === 'te' ? l.nameTe : l.nameEn}
            </option>
          ))}
        </select>
      </div>

      {/* Locality Matrix */}
      <div className="overflow-x-auto rounded-xl border border-[#d8e3ee] bg-white dark:border-[#1e3552] dark:bg-[#0f2138]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#e5edf5] text-xs uppercase text-[#5b7188] dark:border-[#1e3552] dark:text-[#93adc8]">
            <tr>
              <th className="px-4 py-3">Locality</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Demand</th>
              <th className="px-4 py-3">Est. Supply</th>
              <th className="px-4 py-3">Suppliers</th>
              <th className="px-4 py-3">Reports</th>
              <th className="px-4 py-3">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef3f8] dark:divide-[#1a2f4a]">
            {localities
              .filter((l) => selectedLocalityId === 'all' || l.id === selectedLocalityId)
              .map((loc) => (
                <tr key={loc.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                      {lang === 'te' ? loc.nameTe : loc.nameEn}
                    </div>
                    <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                      Ward {loc.wardNumber} · {loc.zone}
                    </div>
                  </td>
                  <td className={`px-4 py-3 font-semibold uppercase ${waterStatusStyle(loc.waterStatus)}`}>
                    {loc.waterStatus}
                  </td>
                  <td className="px-4 py-3 capitalize text-[#334e68] dark:text-[#cbd9e8]">{loc.demandLevel}</td>
                  <td className="px-4 py-3 tabular-nums text-[#334e68] dark:text-[#cbd9e8]">
                    {loc.dailySupplyHours} hrs/day
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#0369a1] dark:text-[#38bdf8]">
                    {supplierCountFor(loc.id)}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#334e68] dark:text-[#cbd9e8]">
                    {reports.filter((r) => r.localityId === loc.id).length}
                  </td>
                  <td className="px-4 py-3">
                    <ProvenanceTag source={loc.recordSource} lang={lang} />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
            <Droplets className="h-4 w-4 text-[#0369a1] dark:text-[#38bdf8]" />
            Estimated Supply Hours & Reports by Locality (Sample)
          </h3>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="supplyHrs" name="Supply hrs" fill="#0369a1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reports" name="Reports" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
            <FlaskConical className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
            Average Sample TDS (ppm) by Locality
          </h3>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.filter((d) => d.tds > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="tds" name="Avg TDS (ppm)" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quality Records & Rainwater Harvesting Calculator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h3 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
            Water Quality Records ({filteredQuality.length})
          </h3>
          {filteredQuality.length === 0 ? (
            <p className="rounded-xl border border-[#d8e3ee] bg-white p-4 text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138]">
              No quality logs recorded for this locality yet.
            </p>
          ) : (
            filteredQuality.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                    {localityName(q.localityId)} · {q.sourceLabel}
                  </span>
                  <ProvenanceTag source={q.recordSource} lang={lang} />
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2 text-sm tabular-nums">
                  <div><div className="text-[11px] text-[#5b7188]">TDS</div><span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{q.tdsPpm}</span></div>
                  <div><div className="text-[11px] text-[#5b7188]">pH</div><span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{q.ph}</span></div>
                  <div><div className="text-[11px] text-[#5b7188]">Chlorine</div><span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{q.chlorineMgL}</span></div>
                  <div><div className="text-[11px] text-[#5b7188]">Turbidity</div><span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{q.turbidityNtu}</span></div>
                </div>
                {q.notes && <p className="mt-1.5 text-xs text-[#334e68] dark:text-[#cbd9e8]">{q.notes}</p>}
              </div>
            ))
          )}
          <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">
            Showing {filteredReports.length} shortage/leakage reports in current filter.
          </div>
        </div>

        <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 lg:col-span-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div className="flex items-center gap-2 text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
            <CloudRain className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
            {t(lang, 'rwhTitle')}
          </div>
          <p className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
            Uses Visakhapatnam reference annual rainfall (~1,050 mm/yr, 0.8 runoff coefficient). Educational estimate only.
          </p>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
              <span>{t(lang, 'roofArea')}</span>
              <span className="tabular-nums font-bold">{roofSqFt.toLocaleString('en-IN')} sq ft</span>
            </div>
            <input
              type="range"
              min={200}
              max={6000}
              step={100}
              value={roofSqFt}
              onChange={(e) => setRoofSqFt(Number(e.target.value))}
              className="mt-2 w-full accent-[#0d9488]"
            />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#e5edf5] pt-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 dark:border-[#1e3552]">
            <div>
              <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Annual Harvest</div>
              <div className="text-xl font-bold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                {annualHarvestLiters.toLocaleString('en-IN')} L
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">Monthly Avg</div>
              <div className="text-xl font-bold tabular-nums text-[#0369a1] dark:text-[#38bdf8]">
                {monthlyAvgLiters.toLocaleString('en-IN')} L
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5b7188] dark:text-[#93adc8]">5kL Tankers Saved</div>
              <div className="text-xl font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
                {tankerEquivalents}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conservation Tips & RWH Guides */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
          <Leaf className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
          {lang === 'te' ? 'నీటి సంరక్షణ సూచనలు & మార్గదర్శకాలు' : 'Conservation Tips & Vizag Guides'}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {publishedGuides.map((g) => (
            <div
              key={g.id}
              className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
            >
              <div className="flex items-center justify-between text-xs text-[#5b7188] dark:text-[#93adc8]">
                <span className="font-medium text-[#0d9488] dark:text-[#2dd4bf]">{g.category}</span>
                <ProvenanceTag source={g.recordSource} lang={lang} />
              </div>
              <h4 className="mt-1.5 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                {lang === 'te' ? g.titleTe : g.titleEn}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#334e68] dark:text-[#cbd9e8]">
                {lang === 'te' ? g.bodyTe : g.bodyEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
