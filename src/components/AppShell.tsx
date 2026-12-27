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
    // Highlight My Aqua when viewing nested utility screens on mobile bottom dock
    if (id === 'profile' && UTILITY_NAV.some((u) => u.id === activeSection)) return true;
    return false;
  };

  const ThemeIcon = theme === 'system' ? Monitor : resolvedDark ? Sun : Moon;
  const themeLabel =
    theme === 'system' ? 'System theme' : resolvedDark ? 'Dark theme' : 'Light theme';

  return (
    <div className="va-ambient-bg min-h-screen text-[#142D40] transition-colors dark:text-[#eef7fb]">
      <OfflineIndicator lang={lang} />

      {/* Frosted Floating Top Navigation */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="va-glass-strong mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-3xl px-4 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt="Vizag Aqua logo"
              className="h-9 w-9 rounded-2xl shadow-sm"
            />
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-tight text-[#071B35] dark:text-[#eef7fb]">
                {t(lang, 'appName')}
              </div>
              <div className="hidden text-[11px] font-medium text-[#637989] sm:block dark:text-[#8fb0c4]">
                Visakhapatnam
              </div>
            </div>
          </button>

          {/* Desktop Centered Pill Navigation */}
          <nav
            className="hidden items-center gap-1 rounded-2xl bg-[#071B35]/[0.04] p-1 lg:flex dark:bg-white/[0.06]"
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
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#071B35] text-white shadow-sm dark:bg-[#19C7D8] dark:text-[#071B35]'
                      : 'text-[#637989] hover:text-[#071B35] dark:text-[#9cb6c7] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(lang, item.labelKey)}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectSection('alerts')}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-[#087CA7]/15 bg-white/70 text-[#142D40] transition hover:border-[#087CA7]/40 dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
              aria-label={t(lang, 'navAlerts')}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-[#087CA7] px-1 text-[10px] font-bold tabular-nums text-white dark:bg-[#19C7D8] dark:text-[#071B35]">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-9 rounded-xl border border-[#087CA7]/15 bg-white/70 px-3 text-xs font-bold text-[#142D40] transition hover:border-[#087CA7]/40 dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
              aria-label="Switch language between English and Telugu"
            >
              {lang === 'en' ? 'తెలుగు' : 'EN'}
            </button>

            <button
              type="button"
              onClick={onCycleTheme}
              title={`${themeLabel} (click to cycle)`}
              className="grid h-9 w-9 place-items-center rounded-xl border border-[#087CA7]/15 bg-white/70 text-[#142D40] transition hover:border-[#087CA7]/40 dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
              aria-label={themeLabel}
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-6 lg:pt-6">
        {/* Contextual secondary service pills (subtle, accessible, never cluttered) */}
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
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#087CA7] bg-[#087CA7] text-white dark:border-[#19C7D8] dark:bg-[#19C7D8] dark:text-[#071B35]'
                      : 'border-[#087CA7]/15 bg-white/70 text-[#637989] hover:text-[#142D40] dark:border-white/10 dark:bg-white/5 dark:text-[#9cb6c7] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t(lang, item.labelKey)}</span>
                </button>
              );
            })}
          </div>
        )}

        {children}
      </main>

      {/* Modern Footer: Get APK + Terms, Copyright & Prototype Notice */}
      <footer className="mx-auto max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:pb-12">
        <div className="va-glass rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#087CA7]/20 bg-[#E7F8FA] px-3 py-1 text-[11px] font-bold text-[#087CA7] dark:border-[#19C7D8]/30 dark:bg-[#087CA7]/25 dark:text-[#7de6f0]">
                {te ? 'ప్రోటోటైప్ · లోకల్-ఫస్ట్ ప్రివ్యూ' : 'Prototype · Local-First Preview'}
              </div>
              <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te
                  ? 'వైజాగ్ ఆక్వా — మీ పరికరంలోనే సురక్షితంగా పనిచేస్తుంది'
                  : 'Get Vizag Aqua on Android & Web (Offline-Ready)'}
              </h2>
              <p className="text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">
                {t(lang, 'demoBanner')}
              </p>
            </div>

            <div className="shrink-0">
              <PWAInstallButton lang={lang} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#087CA7]/10 pt-4 text-xs text-[#637989] dark:border-white/10 dark:text-[#8fb0c4]">
            <span>© 2026 Vizag Aqua. All rights reserved.</span>
            <div className="flex flex-wrap gap-4">
              {UTILITY_NAV.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className="font-medium hover:text-[#087CA7] dark:hover:text-[#19C7D8] cursor-pointer"
                >
                  {t(lang, item.labelKey)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-semibold text-[#087CA7] hover:underline dark:text-[#7de6f0] cursor-pointer"
              >
                {te ? 'నిబంధనలు & కాపీరైట్' : 'Terms & Conditions'}
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('profile')}
                className="font-medium hover:text-[#087CA7] dark:hover:text-[#19C7D8] cursor-pointer"
              >
                {te ? 'బ్యాకప్ & సెట్టింగ్స్' : 'Backup & Settings'}
              </button>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-[#637989]/85 dark:text-[#8fb0c4]/80">
            {te
              ? 'ధరలు డిమాండ్, దూరం & పార్ట్‌నర్ లభ్యత ఆధారంగా మారవచ్చు. పూర్తి వివరాలకు నిబంధనలు & షరతులు చూడండి.'
              : 'Prices may vary based on demand, distance, slot, and partner availability. See Terms & Conditions for details.'}
          </p>
        </div>
      </footer>

      <TermsModal open={termsOpen} lang={lang} onClose={() => setTermsOpen(false)} />

      {/* Mobile Floating Translucent Bottom Navigation Dock */}
      <nav
        className="pb-safe fixed inset-x-3 bottom-3 z-30 lg:hidden"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="va-glass-strong grid grid-cols-5 rounded-3xl px-1.5 py-1.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isPrimaryActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#071B35] text-white dark:bg-[#19C7D8] dark:text-[#071B35]'
                    : 'text-[#637989] dark:text-[#8fb0c4]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="max-w-full truncate px-1">{t(lang, item.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
