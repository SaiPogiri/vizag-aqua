import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpen,
  CloudSun,
  Compass,
  Droplets,
  MapPin,
  Monitor,
  Moon,
  Shield,
  Store,
  Sun,
  Truck,
  User,
  Users,
} from 'lucide-react';
import { t } from '../i18n/translations';
import type { AppSection, Language, ThemeMode } from '../types/v2';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { TermsModal } from './common/TermsModal';

interface AppShellProps {
  lang: Language;
  theme: ThemeMode;
  resolvedDark: boolean;
  activeSection: AppSection;
  unreadCount: number;
  onSelectSection: (section: AppSection) => void;
  onToggleLanguage: () => void;
  onCycleTheme: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: AppSection;
  labelKey: string;
  icon: React.FC<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'home', labelKey: 'navHome', icon: Compass },
  { id: 'book', labelKey: 'navBook', icon: Droplets },
  { id: 'communities', labelKey: 'navCommunities', icon: Users },
  { id: 'awareness', labelKey: 'navAwareness', icon: BookOpen },
  { id: 'profile', labelKey: 'navProfile', icon: User },
];

const UTILITY_NAV: NavItem[] = [
  { id: 'weather', labelKey: 'navWeather', icon: CloudSun },
  { id: 'map', labelKey: 'navMap', icon: MapPin },
  { id: 'intelligence', labelKey: 'navIntelligence', icon: Activity },
  { id: 'suppliers', labelKey: 'navSuppliers', icon: Truck },
  { id: 'reports', labelKey: 'navReports', icon: AlertTriangle },
  { id: 'alerts', labelKey: 'navAlerts', icon: Bell },
  { id: 'supplier_portal', labelKey: 'navSupplierPortal', icon: Store },
  { id: 'admin_demo', labelKey: 'navAdmin', icon: Shield },
];

export const AppShell: React.FC<AppShellProps> = ({
  lang,
  theme,
  resolvedDark,
  activeSection,
  unreadCount,
  onSelectSection,
  onToggleLanguage,
  onCycleTheme,
  children,
}) => {
  const te = lang === 'te';
  const [termsOpen, setTermsOpen] = React.useState(false);

  const isPrimaryActive = (id: AppSection) => {
    if (activeSection === id) return true;
    if (id === 'profile' && UTILITY_NAV.some((u) => u.id === activeSection)) return true;
    return false;
  };

  const ThemeIcon = theme === 'system' ? Monitor : resolvedDark ? Sun : Moon;
  const themeLabel =
    theme === 'system' ? 'System theme' : resolvedDark ? 'Dark theme' : 'Light theme';

  return (
    <div className="va-ambient-bg min-h-screen overflow-x-clip text-[#101828] transition-colors dark:text-[#f4f4f7]">
      {/* Fixed Slow-Moving Ambient Aurora Gradient Orbs */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="va-aurora-orb va-aurora-cyan -left-24 -top-24 h-[380px] w-[380px] sm:h-[520px] sm:w-[520px]" />
        <div className="va-aurora-orb va-aurora-emerald -right-28 top-[30%] h-[340px] w-[340px] sm:h-[480px] sm:w-[480px]" />
        <div className="va-aurora-orb va-aurora-indigo bottom-[-120px] left-[22%] h-[360px] w-[360px] sm:h-[500px] sm:w-[500px]" />
      </div>

      <div className="relative z-10">
        <OfflineIndicator lang={lang} />

        {/* Sleek Translucent Top Header */}
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
          <div className="va-glass-strong mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full px-3.5 py-2 sm:px-5">
            <button
              type="button"
              onClick={() => onSelectSection('home')}
              className="va-press flex shrink-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <img
                src={`${import.meta.env.BASE_URL}icon.svg`}
                alt="Vizag Aqua logo"
                className="h-8 w-8 rounded-full shadow-sm ring-1 ring-white/15"
              />
              <span className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-[#101828] dark:text-[#f4f4f7]">
                {t(lang, 'appName')}
              </span>
            </button>

            {/* Desktop Centered Glass Pill Navigation */}
            <nav
              className="hidden items-center gap-1 rounded-full bg-black/[0.04] p-1 lg:flex dark:bg-white/[0.05]"
              aria-label="Primary Navigation"
            >
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isPrimaryActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className={`va-press inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#101828] text-white shadow-sm dark:bg-white dark:text-[#050507] dark:shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                        : 'text-[#667085] hover:text-[#101828] dark:text-[#a1a1aa] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t(lang, item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Bell · Telugu Toggle Pill · Theme Icon */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectSection('alerts')}
                className="va-press relative grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-[#101828] hover:border-black/20 dark:border-white/12 dark:bg-white/[0.06] dark:text-[#f4f4f7] dark:hover:bg-white/10 cursor-pointer"
                aria-label={t(lang, 'navAlerts')}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-[#087CA7] px-1 text-[10px] font-bold tabular-nums text-white dark:bg-[#00F0FF] dark:text-[#050507]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleLanguage}
                className="va-press h-9 whitespace-nowrap rounded-full border border-black/10 bg-black/[0.03] px-3.5 text-xs font-bold text-[#101828] hover:border-black/20 dark:border-white/12 dark:bg-white/[0.06] dark:text-[#f4f4f7] dark:hover:bg-white/10 cursor-pointer"
                aria-label="Switch language between English and Telugu"
              >
                {lang === 'en' ? 'తెలుగు' : 'EN'}
              </button>

              <button
                type="button"
                onClick={onCycleTheme}
                title={`${themeLabel} (click to cycle)`}
                className="va-press grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-[#101828] hover:border-black/20 dark:border-white/12 dark:bg-white/[0.06] dark:text-[#f4f4f7] dark:hover:bg-white/10 cursor-pointer"
                aria-label={themeLabel}
              >
                <ThemeIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 lg:pt-6">
          {activeSection !== 'home' && (
            <div className="va-scroll-hide mb-5 flex items-center gap-2 overflow-x-auto pb-1">
              {UTILITY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className={`va-press inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'border-[#101828] bg-[#101828] text-white dark:border-white dark:bg-white dark:text-[#050507]'
                        : 'border-black/10 bg-white/60 text-[#667085] hover:text-[#101828] dark:border-white/12 dark:bg-white/[0.05] dark:text-[#a1a1aa] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t(lang, item.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div key={activeSection} className="va-tab-enter">
            {children}
          </div>
        </main>

        {/* Modern Footer with 110px+ bottom clearance for Floating Dock & AI Button */}
        <footer className="mx-auto max-w-7xl px-4 pb-[118px] pt-4 sm:px-6 lg:pb-12">
          <div className="va-glass rounded-[28px] p-6 sm:p-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#087CA7] dark:text-[#00F0FF]">
                  {te ? 'ప్రోటోటైప్ · లోకల్-ఫస్ట్ ప్రివ్యూ' : 'Prototype · Local-First Preview'}
                </div>
                <h2 className="text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
                  {te
                    ? 'వైజాగ్ ఆక్వా — మీ పరికరంలోనే సురక్షితంగా పనిచేస్తుంది'
                    : 'Get Vizag Aqua on Android & Web (Offline-Ready)'}
                </h2>
                <p className="text-xs leading-relaxed text-[#667085] dark:text-[#9a9aa6]">
                  {t(lang, 'demoBanner')}
                </p>
              </div>

              <div className="shrink-0">
                <PWAInstallButton lang={lang} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-4 text-xs text-[#667085] dark:border-white/10 dark:text-[#9a9aa6]">
              <span>© 2026 Vizag Aqua. All rights reserved.</span>
              <div className="flex flex-wrap gap-4">
                {UTILITY_NAV.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className="font-medium hover:text-[#101828] dark:hover:text-white cursor-pointer"
                  >
                    {t(lang, item.labelKey)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="font-semibold text-[#087CA7] hover:underline dark:text-[#00F0FF] cursor-pointer"
                >
                  {te ? 'నిబంధనలు & కాపీరైట్' : 'Terms & Conditions'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('profile')}
                  className="font-medium hover:text-[#101828] dark:hover:text-white cursor-pointer"
                >
                  {te ? 'బ్యాకప్ & సెట్టింగ్స్' : 'Backup & Settings'}
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-[#667085]/90 dark:text-[#8a8a98]">
              {te
                ? 'ధరలు డిమాండ్, దూరం & పార్ట్‌నర్ లభ్యత ఆధారంగా మారవచ్చు. పూర్తి వివరాలకు నిబంధనలు & షరతులు చూడండి.'
                : 'Prices may vary based on demand, distance, slot, and partner availability. See Terms & Conditions for details.'}
            </p>
          </div>
        </footer>

        <TermsModal open={termsOpen} lang={lang} onClose={() => setTermsOpen(false)} />

        {/* Mobile Floating Liquid-Glass Pill Dock (detached from screen edges) */}
        <nav
          className="pb-safe fixed inset-x-4 bottom-3 z-30 lg:hidden"
          aria-label="Mobile Bottom Navigation"
        >
          <div className="va-glass-strong mx-auto grid max-w-md grid-cols-5 items-center rounded-full p-1.5 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.45)]">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isPrimaryActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`va-press relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#101828] text-white shadow-sm dark:bg-white/15 dark:text-white dark:shadow-[0_0_20px_rgba(0,240,255,0.22)] dark:ring-1 dark:ring-white/20'
                      : 'text-[#667085] dark:text-[#9a9aa6]'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      active ? 'dark:text-[#00F0FF]' : ''
                    }`}
                  />
                  <span className="max-w-full truncate px-1">{t(lang, item.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
