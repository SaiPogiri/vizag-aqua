import React from 'react';
import { AlertTriangle, BadgeCheck, Droplets, FileCheck2 } from 'lucide-react';
import { QUALITY_SOURCE_META } from '../../services/marketplaceStore';
import type { VerificationStatus, WaterSourceQuality } from '../../types/marketplace';

interface QualityBadgeProps {
  sourceType: WaterSourceQuality;
  tdsPpm: number;
  verificationStatus: VerificationStatus;
  lastTestedDate?: string;
  compact?: boolean;
  te?: boolean;
}

export const QualityBadge: React.FC<QualityBadgeProps> = ({
  sourceType,
  tdsPpm,
  verificationStatus,
  lastTestedDate,
  compact = false,
  te = false,
}) => {
  const meta = QUALITY_SOURCE_META[sourceType];
  const isVerified = verificationStatus === 'verified_lab';
  const Icon = meta.safeForDrinking ? Droplets : AlertTriangle;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.tintClass}`}
      >
        <Icon className="h-3 w-3 shrink-0" />
        <span>{te ? meta.labelTe : meta.label}</span>
      </span>

      <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#101828] dark:border-white/12 dark:bg-white/[0.05] dark:text-[#f4f4f7]">
        TDS {tdsPpm} ppm
      </span>

      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
          isVerified
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-[#10B981]'
            : 'border-white/15 bg-black/[0.03] text-[#667085] dark:bg-white/[0.04] dark:text-[#9a9aa6]'
        }`}
      >
        {isVerified ? (
          <BadgeCheck className="h-3 w-3 shrink-0" />
        ) : (
          <FileCheck2 className="h-3 w-3 shrink-0" />
        )}
        <span>
          {isVerified
            ? te
              ? 'ల్యాబ్ ధృవీకృతం'
              : 'Verified Lab'
            : te
              ? 'స్వీయ నివేదిక'
              : 'Self-Reported'}
        </span>
      </span>

      {!compact && lastTestedDate && (
        <span className="text-[10px] text-[#667085] dark:text-[#9a9aa6]">
          Tested {lastTestedDate}
        </span>
      )}
    </div>
  );
};
