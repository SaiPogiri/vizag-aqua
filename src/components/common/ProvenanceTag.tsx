import React from 'react';
import { t } from '../../i18n/translations';
import type { Language, RecordSource } from '../../types/v2';

interface ProvenanceTagProps {
  source: RecordSource;
  lang: Language;
}

export const ProvenanceTag: React.FC<ProvenanceTagProps> = ({ source, lang }) => {
  const label =
    source === 'verified'
      ? t(lang, 'verifiedLabel')
      : source === 'user'
      ? t(lang, 'userLabel')
      : t(lang, 'sampleLabel');

  const cls =
    source === 'verified'
      ? 'text-[#0d9488] dark:text-[#2dd4bf]'
      : source === 'user'
      ? 'text-[#0369a1] dark:text-[#38bdf8]'
      : 'text-[#5b7188] dark:text-[#93adc8]';

  return <span className={`text-xs font-medium ${cls}`}>{label}</span>;
};

export function waterStatusStyle(status: string): string {
  if (status === 'adequate') return 'text-[#0f766e] dark:text-[#2dd4bf]';
  if (status === 'limited') return 'text-[#b45309] dark:text-[#fbbf24]';
  if (status === 'critical') return 'text-[#b91c1c] dark:text-[#f87171]';
  return 'text-[#5b7188] dark:text-[#93adc8]';
}

export function bookingStatusStyle(status: string): string {
  if (status === 'completed') return 'text-[#0f766e] dark:text-[#2dd4bf]';
  if (status === 'accepted' || status === 'preparing' || status === 'out_for_delivery') {
    return 'text-[#0369a1] dark:text-[#38bdf8]';
  }
  if (status === 'cancelled' || status === 'rejected') {
    return 'text-[#b91c1c] dark:text-[#f87171]';
  }
  return 'text-[#b45309] dark:text-[#fbbf24]';
}
