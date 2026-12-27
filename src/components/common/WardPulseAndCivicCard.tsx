import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  ExternalLink,
  Gauge,
  PhoneCall,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { VIZAG_WARD_HUBS } from '../../services/marketplaceStore';
import type { WardPulseReport, WardPulseStatus } from '../../types/marketplace';
import type { Language } from '../../types/v2';

interface WardPulseAndCivicCardProps {
  lang: Language;
  wardReports: WardPulseReport[];
  onSubmitReport: (localityKey: string, localityName: string, status: WardPulseStatus) => void;
}

function relativeTime(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export const WardPulseAndCivicCard: React.FC<WardPulseAndCivicCardProps> = ({
  lang,
  wardReports,
  onSubmitReport,
}) => {
  const te = lang === 'te';
  const [selectedKey, setSelectedKey] = useState<string>(VIZAG_WARD_HUBS[0].key);
  const [justReported, setJustReported] = useState<string | null>(null);

  const selectedHub = VIZAG_WARD_HUBS.find((w) => w.key === selectedKey) ?? VIZAG_WARD_HUBS[0];

  const latestByLocality = useMemo(() => {
    const map: Record<string, WardPulseReport> = {};
    [...wardReports]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .forEach((r) => {
        if (!map[r.localityKey]) map[r.localityKey] = r;
      });
    return map;
  }, [wardReports]);

  const handleTap = (status: WardPulseStatus) => {
    onSubmitReport(selectedHub.key, selectedHub.nameEn, status);
    setJustReported(
      `${te ? selectedHub.nameTe : selectedHub.nameEn}: ${
        status === 'water_came' ? 'Water Came' : status === 'dry_tap' ? 'Dry Tap' : 'Low Pressure'
      } logged!`,
    );
    window.setTimeout(() => setJustReported(null), 2600);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* 1. Crowd-Sourced Ward Status Quick-Report Bar */}
      <article className="va-glass rounded-[24px] p-5 space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#101828] dark:text-[#f4f4f7]">
              <Radio className="h-4 w-4 text-[#10B981]" />
              {te ? 'వార్డు నీటి స్థితి (ప్రజల నివేదిక)' : 'Crowd-Sourced Ward Status'}
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
              {te
                ? 'మీ ప్రాంతం ఎంచుకుని తక్షణ స్థితిని నమోదు చేయండి.'
                : 'Tap your Vizag locality and share live tap status with neighbors.'}
            </p>
          </div>
          {justReported && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-[#10B981]">
              {justReported}
            </span>
          )}
        </div>

        {/* Locality Pills */}
        <div className="flex flex-wrap gap-1.5">
          {VIZAG_WARD_HUBS.map((hub) => {
            const latest = latestByLocality[hub.key];
            const dotClass =
              latest?.status === 'water_came'
                ? 'va-dot-emerald'
                : latest?.status === 'dry_tap'
                  ? 'va-dot-coral'
                  : latest?.status === 'low_pressure'
                    ? 'va-dot-amber'
                    : 'bg-white/30';
            const active = selectedKey === hub.key;
            return (
              <button
                key={hub.key}
                type="button"
                onClick={() => setSelectedKey(hub.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-white/40 bg-[#101828] text-white dark:bg-white dark:text-[#050507]'
                    : 'border-black/10 bg-black/[0.03] text-[#101828] hover:bg-black/[0.06] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f4f4f7]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                <span>{te ? hub.nameTe : hub.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* One-Tap Status Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleTap('water_came')}
            className="va-press flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/12 px-2 text-xs font-bold text-emerald-700 dark:text-[#10B981] cursor-pointer"
          >
            <Droplets className="h-3.5 w-3.5 shrink-0" />
            <span>Water Came</span>
          </button>
          <button
            type="button"
            onClick={() => handleTap('low_pressure')}
            className="va-press flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-amber-500/35 bg-amber-500/12 px-2 text-xs font-bold text-amber-700 dark:text-[#FBBF24] cursor-pointer"
          >
            <Gauge className="h-3.5 w-3.5 shrink-0" />
            <span>Low Pressure</span>
          </button>
          <button
            type="button"
            onClick={() => handleTap('dry_tap')}
            className="va-press flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-2 text-xs font-bold text-rose-700 dark:text-[#FB7185] cursor-pointer"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Dry Tap</span>
          </button>
        </div>

        {/* Latest Timestamps */}
        <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
          {wardReports.slice(0, 4).map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-black/[0.06] bg-black/[0.02] px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="font-bold text-[#101828] dark:text-[#f4f4f7] truncate">{r.localityName}</div>
              <div className="flex items-center justify-between gap-1 text-[10px] text-[#667085] dark:text-[#9a9aa6]">
                <span className="capitalize">
                  {r.status.replace('_', ' ')}
                </span>
                <span className="font-mono">{relativeTime(r.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* 2. GVMC Civic Fallback Quick-Access Card */}
      <article className="va-glass flex flex-col justify-between gap-4 rounded-[24px] border-cyan-500/25 p-5 lg:col-span-4 dark:border-[#00F0FF]/25">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#087CA7] dark:text-[#00F0FF]">
            <ShieldAlert className="h-4 w-4" />
            GVMC Civic Fallback
          </div>
          <h3 className="text-lg font-extrabold text-[#101828] dark:text-[#f4f4f7]">
            Dial-a-Tanker · Toll-Free
          </h3>
          <p className="font-mono text-2xl font-extrabold tracking-wide text-[#087CA7] dark:text-[#00F0FF]">
            1800 425 0009
          </p>
          <p className="text-[11px] leading-relaxed text-[#667085] dark:text-[#9a9aa6]">
            Official municipal helpline reference for Visakhapatnam residents. Subsidized civic tanker rates vary by capacity &amp; distance — please confirm current tariff directly with GVMC.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href="tel:18004250009"
            className="va-press inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#050507]"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call GVMC
          </a>
          <a
            href="https://www.gvmc.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="va-press inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-xs font-semibold text-[#101828] dark:text-[#f4f4f7]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Complaint
          </a>
        </div>
      </article>
    </div>
  );
};
