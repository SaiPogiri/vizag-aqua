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
    className={`rounded-3xl ${strong ? 'va-glass-strong' : 'va-glass'} ${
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
  ocean: 'bg-[#E7F8FA] text-[#087CA7] border-[#087CA7]/20 dark:bg-[#087CA7]/25 dark:text-[#7de6f0] dark:border-[#19C7D8]/30',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  danger: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  neutral: 'bg-white/75 text-[#637989] border-[#142D40]/10 dark:bg-white/5 dark:text-[#9cb6c7] dark:border-white/10',
};

export const GlassStatusChip: React.FC<GlassStatusChipProps> = ({
  label,
  tone = 'ocean',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${TONE_MAP[tone]} ${className}`}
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
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#637989] dark:text-[#9cb6c7]">
          <span>{label}</span>
          {showValue && <span className="tabular-nums font-semibold text-[#142D40] dark:text-[#eef7fb]">{pct}%</span>}
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-[#142D40]/10 dark:bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            tone === 'teal'
              ? 'bg-gradient-to-r from-[#0d9488] to-[#19C7D8]'
              : 'bg-gradient-to-r from-[#087CA7] to-[#19C7D8]'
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
  <div className="va-glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5">
    <Search className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel || placeholder}
      className="w-full bg-transparent text-sm text-[#142D40] placeholder-[#637989] focus:outline-none dark:text-[#eef7fb] dark:placeholder-[#8fb0c4]"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="rounded-full p-1 text-[#637989] hover:bg-[#E7F8FA] hover:text-[#142D40] dark:hover:bg-white/10 dark:hover:text-white"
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
  ocean: 'bg-[#E7F8FA] text-[#087CA7] dark:bg-[#087CA7]/25 dark:text-[#19C7D8]',
  cyan: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-[#2dd4bf]',
  navy: 'bg-[#071B35]/10 text-[#071B35] dark:bg-white/10 dark:text-[#eef7fb]',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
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
    className="va-glass va-bento-interactive group flex w-full flex-col justify-between gap-3 rounded-3xl p-5 text-left cursor-pointer"
  >
    <div className="flex items-start justify-between gap-3">
      <div className={`grid h-11 w-11 place-items-center rounded-2xl ${ACCENT_ICON_BG[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
      {meta && (
        <span className="text-xs font-semibold tabular-nums text-[#087CA7] dark:text-[#19C7D8]">
          {meta}
        </span>
      )}
    </div>
    <div>
      <h3 className="text-sm font-bold text-[#142D40] dark:text-[#eef7fb]">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">{subtitle}</p>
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071B35]/50 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="va-glass-strong w-full max-w-lg rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#142D40] dark:text-[#eef7fb]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-[#637989] hover:bg-[#E7F8FA] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
