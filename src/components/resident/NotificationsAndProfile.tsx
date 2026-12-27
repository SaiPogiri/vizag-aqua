import React, { useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CloudSun,
  Download,
  Droplets,
  FileText,
  MapPin,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Store,
  Sun,
  Truck,
  Upload,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import type {
  AppSection,
  Language,
  LocalPreferences,
  Locality,
  NotificationItem,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../../types/v2';
import { ProvenanceTag } from '../common/ProvenanceTag';
import { TermsModal } from '../common/TermsModal';
import { GlassCard, GlassServiceCard, GlassStatusChip } from '../ui/GlassPrimitives';

interface NotificationsViewProps {
  lang: Language;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  lang,
  notifications,
  onMarkRead,
  onMarkAllRead,
}) => {
  const sorted = [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#071B35] dark:text-[#eef7fb]">
          {t(lang, 'navAlerts')}
        </h1>
        <button
          type="button"
          onClick={() => void onMarkAllRead()}
          className="min-h-[40px] rounded-2xl border border-[#087CA7]/20 bg-white/75 px-4 text-xs font-semibold text-[#071B35] transition hover:border-[#087CA7]/40 dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
        >
          {lang === 'te' ? 'అన్నీ చదివినట్లు గుర్తించు' : 'Mark all read'}
        </button>
      </div>

      <GlassCard className="divide-y divide-[#087CA7]/10 overflow-hidden dark:divide-white/10">
        {sorted.map((n) => (
          <div key={n.id} className="flex items-start justify-between gap-4 p-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                  {lang === 'te' ? n.titleTe : n.titleEn}
                </p>
                {!n.isRead && (
                  <GlassStatusChip
                    label={lang === 'te' ? 'కొత్తది' : 'New'}
                    tone="ocean"
                  />
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#637989] dark:text-[#9cb6c7]">
                {lang === 'te' ? n.bodyTe : n.bodyEn}
              </p>
              <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                {n.category} · {n.isRead ? 'Read' : 'Unread'} ·{' '}
                <ProvenanceTag source={n.recordSource} lang={lang} />
              </p>
            </div>
            {!n.isRead && (
              <button
                type="button"
                onClick={() => void onMarkRead(n.id)}
                className="va-gradient-cta min-h-[38px] shrink-0 rounded-2xl px-3.5 text-xs font-semibold cursor-pointer"
              >
                {lang === 'te' ? 'చదివాను' : 'Mark read'}
              </button>
            )}
          </div>
        ))}
      </GlassCard>
    </div>
  );
};

interface ProfilePreferencesProps {
  profile: UserProfile;
  prefs: LocalPreferences;
  localities: Locality[];
  unreadCount: number;
  onNavigate: (section: AppSection) => void;
  onUpdatePrefs: (patch: Partial<LocalPreferences>) => void;
  onUpdateProfileName: (name: string) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (text: string) => Promise<void>;
  onResetDemo: () => Promise<void>;
}

const THEME_OPTIONS: { id: ThemeMode; labelEn: string; labelTe: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'light', labelEn: 'Light', labelTe: 'లైట్', icon: Sun },
  { id: 'dark', labelEn: 'Dark', labelTe: 'డార్క్', icon: Moon },
  { id: 'system', labelEn: 'System', labelTe: 'సిస్టమ్', icon: Monitor },
];

export const ProfilePreferences: React.FC<ProfilePreferencesProps> = ({
  profile,
  prefs,
  localities,
  unreadCount,
  onNavigate,
  onUpdatePrefs,
  onUpdateProfileName,
  onExportBackup,
  onImportBackup,
  onResetDemo,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lang = prefs.language;
  const te = lang === 'te';

  const activeLocality =
    localities.find((l) => l.id === prefs.activeLocalityId) ?? localities[0];

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await onImportBackup(text);
      setStatus('Backup imported safely into IndexedDB.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Invalid backup JSON.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Profile Identity Hero Card */}
      <GlassCard strong className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="va-gradient-cta grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-xl font-extrabold">
              {profile.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
                {t(lang, 'navProfile')}
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#071B35] dark:text-[#eef7fb]">
                {profile.name}
              </h1>
              <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                {activeLocality ? (te ? activeLocality.nameTe : activeLocality.nameEn) : 'Visakhapatnam'} ·{' '}
                {prefs.activeRole.charAt(0).toUpperCase() + prefs.activeRole.slice(1)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-2xl border border-[#087CA7]/20 bg-[#E7F8FA]/80 px-4 py-2.5 dark:border-[#19C7D8]/30 dark:bg-[#087CA7]/20">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#087CA7] dark:text-[#7de6f0]">
                <Droplets className="h-3.5 w-3.5" />
                <span>{te ? 'ఆక్వా డ్రాప్స్' : 'Aqua Drops'}</span>
              </div>
              <div className="text-lg font-extrabold tabular-nums text-[#071B35] dark:text-[#eef7fb]">
                {profile.aquaDrops}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Bento Quick Access to Secondary Utility Views */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#637989] dark:text-[#8fb0c4]">
          {te ? 'మరిన్ని సేవలు & సాధనాలు' : 'Explore Services & Tools'}
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <GlassServiceCard
            title={t(lang, 'navWeather')}
            subtitle={te ? 'ప్రత్యక్ష వాతావరణం, 7 రోజుల అంచనా & IMD లింక్‌లు' : 'Live forecast, rain intelligence & IMD links'}
            icon={CloudSun}
            accent="cyan"
            onClick={() => onNavigate('weather')}
          />
          <GlassServiceCard
            title={t(lang, 'navMap')}
            subtitle={te ? 'విశాఖ RO హబ్స్, సప్లయర్ల మ్యాప్' : 'OpenStreetMap of hubs, suppliers & reports'}
            icon={MapPin}
            accent="ocean"
            onClick={() => onNavigate('map')}
          />
          <GlassServiceCard
            title={t(lang, 'navIntelligence')}
            subtitle={te ? 'TDS, pH, నాణ్యత & వార్డు స్థితి' : 'Supply status, water quality & RWH tools'}
            icon={Activity}
            accent="cyan"
            onClick={() => onNavigate('intelligence')}
          />
          <GlassServiceCard
            title={t(lang, 'navSuppliers')}
            subtitle={te ? 'స్థానిక సరఫరాదారులు & సమీక్షలు' : 'Verified sample directory & ratings'}
            icon={Truck}
            accent="ocean"
            onClick={() => onNavigate('suppliers')}
          />
          <GlassServiceCard
            title={t(lang, 'navReports')}
            subtitle={te ? 'లీకేజ్ & కొరత నివేదికలు' : 'Log & confirm local leakage or shortage'}
            icon={AlertTriangle}
            accent="amber"
            onClick={() => onNavigate('reports')}
          />
          <GlassServiceCard
            title={t(lang, 'navAlerts')}
            subtitle={te ? 'స్థానిక అప్‌డేట్‌లు & హెచ్చరికలు' : 'Local booking & water status alerts'}
            meta={unreadCount > 0 ? `${unreadCount} new` : undefined}
            icon={Bell}
            accent="ocean"
            onClick={() => onNavigate('alerts')}
          />
          <GlassServiceCard
            title={t(lang, 'navSupplierPortal')}
            subtitle={te ? 'డెలివరీ క్యూ, వాహనాలు & ధరలు' : 'Fleet, pricing & fulfillment queue'}
            icon={Store}
            accent="navy"
            onClick={() => onNavigate('supplier_portal')}
          />
          <GlassServiceCard
            title={t(lang, 'navAdmin')}
            subtitle={te ? 'ప్రాంతాల స్థితి & మోడరేషన్' : 'Locality matrix, moderation & analytics'}
            icon={Shield}
            accent="navy"
            onClick={() => onNavigate('admin_demo')}
          />
        </div>
      </section>

      {/* Profile, Appearance & Accessibility */}
      <GlassCard className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
            {te ? 'రూపం & ప్రాప్యత సెట్టింగ్‌లు' : 'Appearance & Accessibility'}
          </h2>
          <GlassStatusChip label={te ? 'లోకల్ సేవ్' : 'Saved on device'} tone="neutral" />
        </div>

        {/* Light / Dark / System Segmented Switch */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#637989] dark:text-[#9cb6c7]">
            {t(lang, 'theme')}
          </span>
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#071B35]/[0.04] p-1 dark:bg-white/[0.06]">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = prefs.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePrefs({ theme: opt.id })}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#071B35] text-white shadow-sm dark:bg-[#19C7D8] dark:text-[#071B35]'
                      : 'text-[#637989] hover:text-[#071B35] dark:text-[#9cb6c7] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{te ? opt.labelTe : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#637989] dark:text-[#9cb6c7]">
              {te ? 'పేరు' : 'Display Name'}
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="min-h-[44px] flex-1 rounded-2xl border border-[#087CA7]/20 bg-white/80 px-3.5 text-sm text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb]"
              />
              <button
                type="button"
                onClick={() => {
                  void onUpdateProfileName(nameInput.trim() || profile.name);
                  setStatus('Profile name saved locally.');
                }}
                className="va-gradient-cta min-h-[44px] rounded-2xl px-4 text-xs font-semibold cursor-pointer"
              >
                {te ? 'సేవ్' : 'Save'}
              </button>
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#637989] dark:text-[#9cb6c7]">
              {te ? 'యాప్ వీక్షణ పాత్ర' : 'Active Role'}
            </span>
            <select
              value={prefs.activeRole}
              onChange={(e) => onUpdatePrefs({ activeRole: e.target.value as UserRole })}
              className="min-h-[44px] w-full rounded-2xl border border-[#087CA7]/20 bg-white/80 px-3.5 text-sm text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#0c2138] dark:text-[#eef7fb]"
            >
              <option value="resident">{t(lang, 'roleResident')}</option>
              <option value="supplier">{t(lang, 'roleSupplier')}</option>
              <option value="moderator">{t(lang, 'roleModerator')}</option>
              <option value="admin">{t(lang, 'roleAdmin')}</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#637989] dark:text-[#9cb6c7]">
              {t(lang, 'language')}
            </span>
            <select
              value={prefs.language}
              onChange={(e) => onUpdatePrefs({ language: e.target.value as Language })}
              className="min-h-[44px] w-full rounded-2xl border border-[#087CA7]/20 bg-white/80 px-3.5 text-sm text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#0c2138] dark:text-[#eef7fb]"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#637989] dark:text-[#9cb6c7]">
              {t(lang, 'activeLocality')}
            </span>
            <select
              value={prefs.activeLocalityId}
              onChange={(e) => onUpdatePrefs({ activeLocalityId: e.target.value })}
              className="min-h-[44px] w-full rounded-2xl border border-[#087CA7]/20 bg-white/80 px-3.5 text-sm text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#0c2138] dark:text-[#eef7fb]"
            >
              {localities.map((l) => (
                <option key={l.id} value={l.id}>
                  {te ? l.nameTe : l.nameEn}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-[#087CA7]/15 bg-[#E7F8FA]/45 px-4 py-3 text-sm font-medium text-[#142D40] dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer">
          <input
            type="checkbox"
            checked={prefs.largeText}
            onChange={(e) => onUpdatePrefs({ largeText: e.target.checked })}
            className="h-5 w-5 accent-[#087CA7]"
          />
          <span>{t(lang, 'largeText')}</span>
        </label>
      </GlassCard>

      {/* Local Data Backup & Restore */}
      <GlassCard className="space-y-4 p-6">
        <div>
          <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
            {te ? 'స్థానిక డేటా బ్యాకప్ & రీసెట్' : 'Local Data Management'}
          </h2>
          <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
            Schema version {prefs.schemaVersion} · IndexedDB + localStorage
            {prefs.v1BackupExists ? ' · Legacy v1 backup preserved safely' : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void onExportBackup()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#087CA7]/20 bg-white/80 px-4 text-xs font-semibold text-[#071B35] transition hover:border-[#087CA7]/40 dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {t(lang, 'exportBackup')}
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#087CA7]/20 bg-white/80 px-4 text-xs font-semibold text-[#071B35] transition hover:border-[#087CA7]/40 dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            {t(lang, 'importBackup')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleFile(e)}
          />

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50/70 px-4 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/70 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {t(lang, 'resetDemo')}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmingReset(false);
                  void onResetDemo().then(() => setStatus('Local data restored cleanly.'));
                }}
                className="min-h-[44px] rounded-2xl bg-rose-600 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {t(lang, 'confirmReset')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[44px] rounded-2xl border border-[#087CA7]/20 px-4 text-xs font-semibold text-[#142D40] dark:border-white/15 dark:text-[#eef7fb] cursor-pointer"
              >
                {t(lang, 'cancel')}
              </button>
            </div>
          )}
        </div>

        {status && (
          <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {status}
          </p>
        )}
      </GlassCard>

      {/* Terms, Pricing Notice & Copyright */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
            <FileText className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
            {te ? 'నిబంధనలు, షరతులు & కాపీరైట్' : 'Terms & Conditions & Copyright'}
          </h2>
          <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
            {te
              ? 'ధరలు డిమాండ్ ఆధారంగా మారవచ్చు · © 2026 వైజాగ్ ఆక్వా.'
              : 'Prices may vary on demand · Prototype preview · © 2026 Vizag Aqua.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTermsOpen(true)}
          className="min-h-[40px] rounded-2xl border border-[#087CA7]/25 bg-[#E7F8FA]/70 px-4 text-xs font-bold text-[#087CA7] hover:bg-[#E7F8FA] dark:border-[#19C7D8]/30 dark:bg-[#087CA7]/20 dark:text-[#7de6f0] cursor-pointer"
        >
          {te ? 'వివరాలు చూడండి' : 'View Terms'}
        </button>
      </GlassCard>

      <TermsModal open={termsOpen} lang={lang} onClose={() => setTermsOpen(false)} />
    </div>
  );
};
