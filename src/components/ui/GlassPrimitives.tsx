import React from 'react';
import { Search, X } from 'lucide-react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  strong?: boolean;
  interactive?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  strong = false,
  interactive = false,
}) => (
  <div
    className={`rounded-[24px] ${strong ? 'va-glass-strong' : 'va-glass'} ${
      interactive ? 'va-bento-interactive' : ''
    } ${className}`}
  >
    {children}
  </div>
);

interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ children, className = '' }) => (
  <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5 ${className}`}>
    {children}
  </div>
);

interface GlassStatusChipProps {
  label: string;
  tone?: 'ocean' | 'success' | 'warning' | 'danger' | 'neutral';
  className?: string;
}

const TONE_MAP = {
  ocean: 'bg-cyan-500/10 text-cyan-800 border-cyan-500/20 dark:bg-cyan-400/10 dark:text-cyan-200 dark:border-cyan-300/25',
  success: 'bg-emerald-500/10 text-emerald-800 border-emerald-500/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:border-emerald-400/25',
  warning: 'bg-amber-500/10 text-amber-800 border-amber-500/20 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/25',
  danger: 'bg-rose-500/10 text-rose-800 border-rose-500/20 dark:bg-rose-400/10 dark:text-rose-300 dark:border-rose-400/25',
  neutral: 'bg-black/[0.04] text-[#667085] border-black/10 dark:bg-white/[0.06] dark:text-[#b4b4c0] dark:border-white/12',
};

export const GlassStatusChip: React.FC<GlassStatusChipProps> = ({
  label,
  tone = 'ocean',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${TONE_MAP[tone]} ${className}`}
  >
    {label}
  </span>
);

interface GlassProgressProps {
  value: number;
  max: number;
  label?: string;
  showValue?: boolean;
  tone?: 'aqua' | 'teal';
}

export const GlassProgress: React.FC<GlassProgressProps> = ({
  value,
  max,
  label,
  showValue = true,
  tone = 'aqua',
}) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#667085] dark:text-[#9a9aa6]">
          <span>{label}</span>
          {showValue && <span className="tabular-nums font-semibold text-[#101828] dark:text-[#f4f4f7]">{pct}%</span>}
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            tone === 'teal'
              ? 'bg-gradient-to-r from-[#10B981] to-[#00F0FF]'
              : 'bg-gradient-to-r from-[#6366F1] to-[#00F0FF]'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

interface GlassSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
}

export const GlassSearchBar: React.FC<GlassSearchBarProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
}) => (
  <div className="va-glass flex items-center gap-2.5 rounded-[20px] px-3.5 py-2.5">
    <Search className="h-4 w-4 shrink-0 text-[#667085] dark:text-[#00F0FF]" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel || placeholder}
      className="w-full bg-transparent text-sm text-[#101828] placeholder-[#667085] focus:outline-none dark:text-[#f4f4f7] dark:placeholder-[#8a8a98]"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="rounded-full p-1 text-[#667085] hover:bg-black/5 hover:text-[#101828] dark:text-[#9a9aa6] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    )}
  </div>
);

interface GlassServiceCardProps {
  title: string;
  subtitle: string;
  meta?: string;
  icon: React.FC<{ className?: string }>;
  onClick: () => void;
  accent?: 'ocean' | 'cyan' | 'navy' | 'amber';
}

const ACCENT_ICON_BG = {
  ocean: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/12 dark:text-[#00F0FF]',
  cyan: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/12 dark:text-[#10B981]',
  navy: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-[#a5b4fc]',
  amber: 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/12 dark:text-amber-300',
};

export const GlassServiceCard: React.FC<GlassServiceCardProps> = ({
  title,
  subtitle,
  meta,
  icon: Icon,
  onClick,
  accent = 'ocean',
}) => (
  <button
    type="button"
    onClick={onClick}
    className="va-glass va-bento-interactive va-press group flex w-full flex-col justify-between gap-3 rounded-[24px] p-5 text-left cursor-pointer"
  >
    <div className="flex items-start justify-between gap-3">
      <div className={`grid h-11 w-11 place-items-center rounded-2xl ${ACCENT_ICON_BG[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
      {meta && (
        <span className="text-xs font-semibold tabular-nums text-[#087CA7] dark:text-[#00F0FF]">
          {meta}
        </span>
      )}
    </div>
    <div>
      <h3 className="text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[#667085] dark:text-[#9a9aa6]">{subtitle}</p>
    </div>
  </button>
);

interface GlassModalSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const GlassModalSheet: React.FC<GlassModalSheetProps> = ({
  open,
  title,
  onClose,
  children,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-md sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="va-glass-strong va-sheet-enter w-full max-w-lg rounded-[28px] p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#101828] dark:text-[#f4f4f7]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-[#667085] hover:bg-black/5 dark:text-[#9a9aa6] dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
