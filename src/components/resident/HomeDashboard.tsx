import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CloudSun,
  Droplets,
  MapPin,
  Users,
} from 'lucide-react';
import roCanImg from '../../assets/images/ro_can_pickup_1798356460433.jpg';
import tankerImg from '../../assets/images/water_tanker_vizag_1798356462333.jpg';
import awarenessHeroImg from '../../assets/images/aqua_awareness_hero_1798358952846.jpg';
import { t } from '../../i18n/translations';
import { formatInr } from '../../lib/pricing';
import type {
  AppSection,
  Booking,
  CommunityPost,
  Language,
  Locality,
  UserProfile,
  WaterReport,
  WaterSupplier,
} from '../../types/v2';
import { bookingStatusStyle, ProvenanceTag } from '../common/ProvenanceTag';
import {
  BentoGrid,
  GlassCard,
  GlassProgress,
  GlassSearchBar,
} from '../ui/GlassPrimitives';
import { WeatherCompactCard } from '../weather/WeatherCompactCard';
import { WardPulseAndCivicCard } from '../common/WardPulseAndCivicCard';
import type { WeatherLoadResult } from '../../types/weather';
import type { WardPulseReport, WardPulseStatus } from '../../types/marketplace';

interface HomeDashboardProps {
  lang: Language;
  profile: UserProfile;
  localities: Locality[];
  activeLocality: Locality;
  onChangeLocality: (id: string) => void;
  bookings: Booking[];
  reports: WaterReport[];
  suppliers: WaterSupplier[];
  communityPosts: CommunityPost[];
  learningCompleted: number;
  learningTotal: number;
  badgesEarned: number;
  weatherResult: WeatherLoadResult | null;
  weatherLoading: boolean;
  onRefreshWeather: () => void;
  onNavigate: (section: AppSection) => void;
  wardReports?: WardPulseReport[];
  onSubmitWardReport?: (localityKey: string, localityName: string, status: WardPulseStatus) => void;
}

function statusMeta(status: Locality['waterStatus']) {
  if (status === 'critical') {
    return {
      dotClass: 'va-dot-coral',
      textClass: 'text-rose-600 dark:text-[#FB7185]',
      barClass: 'bg-gradient-to-r from-[#FB7185] to-[#F43F5E]',
      cardTint: 'border-rose-500/25 bg-rose-500/[0.04] dark:border-[#FB7185]/30 dark:bg-[#FB7185]/[0.06]',
    };
  }
  if (status === 'limited') {
    return {
      dotClass: 'va-dot-amber',
      textClass: 'text-amber-700 dark:text-[#F59E0B]',
      barClass: 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]',
      cardTint: 'border-amber-500/25 bg-amber-500/[0.04] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/[0.06]',
    };
  }
  return {
    dotClass: 'va-dot-emerald',
    textClass: 'text-emerald-700 dark:text-[#10B981]',
    barClass: 'bg-gradient-to-r from-[#10B981] to-[#00F0FF]',
    cardTint: 'border-emerald-500/25 bg-emerald-500/[0.04] dark:border-[#10B981]/30 dark:bg-[#10B981]/[0.06]',
  };
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  lang,
  profile,
  localities,
  activeLocality,
  onChangeLocality,
  bookings,
  reports,
  suppliers,
  communityPosts,
  learningCompleted,
  learningTotal,
  badgesEarned,
  weatherResult,
  weatherLoading,
  onRefreshWeather,
  onNavigate,
  wardReports = [],
  onSubmitWardReport,
}) => {
  const te = lang === 'te';
  const [query, setQuery] = useState('');

  const localReports = reports.filter((r) => r.localityId === activeLocality.id);
  const activeBookings = bookings.filter((b) => !['completed', 'cancelled', 'rejected'].includes(b.status));
  const localSuppliers = suppliers.filter((s) => s.serviceLocalityIds.includes(activeLocality.id));
  const activeStatus = statusMeta(activeLocality.waterStatus);
  const supplyRatio = Math.min(100, Math.round((activeLocality.dailySupplyHours / 8) * 100));

  const quickResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: { label: string; sub: string; action: () => void }[] = [];
    localities.forEach((l) => {
      if (l.nameEn.toLowerCase().includes(q) || l.nameTe.includes(q)) {
        items.push({
          label: te ? l.nameTe : l.nameEn,
          sub: `${l.waterStatus} · ${l.dailySupplyHours}h / 8h`,
          action: () => {
            onChangeLocality(l.id);
            setQuery('');
          },
        });
      }
    });
    const routes: { label: string; keys: string; section: AppSection; sub: string }[] = [
      { label: 'Book 20L RO Can (₹15 hub pickup)', keys: 'can ro 15 20 book pickup', section: 'book', sub: 'Self-pickup' },
      { label: 'Bulk Delivery (Companies & Gated Communities)', keys: 'b2b bulk company office hotel gated community apartment partner deliver', section: 'book', sub: 'Partner delivery' },
      { label: 'Book Water Tanker (3k / 5k / 10k)', keys: 'tanker water book bulk', section: 'book', sub: 'Partner delivery' },
      { label: 'Report Leak or Shortage', keys: 'leak shortage report pipe borewell', section: 'reports', sub: 'Civic alert' },
      { label: 'Aqua Communities & Tanker Split', keys: 'community colony apartment share split', section: 'communities', sub: 'Community' },
      { label: 'Rainwater Harvesting Calculator', keys: 'rwh rain harvest calculator learn', section: 'awareness', sub: 'Learn' },
      { label: 'Water Knowledge Quiz & Myths', keys: 'quiz myth tds ph learn safety', section: 'awareness', sub: 'Learn' },
      { label: 'Aqua Weather & Rain Intelligence', keys: 'weather rain forecast cyclone uv humidity temp imd', section: 'weather', sub: 'Live Forecast' },
      { label: 'Vizag Water Map & List', keys: 'map hub location osm', section: 'map', sub: 'Explore' },
      { label: 'Subscriptions Marketplace (Cans / Cases / Tankers)', keys: 'subscription recurring plan monthly gst case', section: 'book', sub: 'Recurring' },
      { label: 'Supplier Directory', keys: 'supplier vendor directory review', section: 'suppliers', sub: 'Services' },
    ];
    routes.forEach((r) => {
      if (r.keys.includes(q) || r.label.toLowerCase().includes(q)) {
        items.push({
          label: r.label,
          sub: r.sub,
          action: () => {
            onNavigate(r.section);
            setQuery('');
          },
        });
      }
    });
    return items.slice(0, 6);
  }, [query, localities, te, onChangeLocality, onNavigate]);

  const quickActions: {
    id: string;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
    glowClass: string;
    action: () => void;
  }[] = [
    {
      id: 'can',
      label: te ? '₹15 క్యాన్' : '₹15 Can',
      sub: te ? 'హబ్ పికప్' : 'Hub pickup',
      icon: Droplets,
      glowClass: 'border-cyan-500/25 bg-cyan-500/12 text-[#087CA7] dark:border-cyan-300/25 dark:bg-cyan-400/12 dark:text-[#00F0FF] dark:shadow-[0_0_22px_rgba(0,240,255,0.2)]',
      action: () => onNavigate('book'),
    },
    {
      id: 'weather',
      label: te ? 'వాతావరణం' : 'Weather',
      sub: te ? 'ప్రత్యక్ష సూచన' : 'Live forecast',
      icon: CloudSun,
      glowClass: 'border-indigo-500/25 bg-indigo-500/12 text-indigo-700 dark:border-indigo-300/25 dark:bg-indigo-400/15 dark:text-[#a5b4fc] dark:shadow-[0_0_22px_rgba(99,102,241,0.22)]',
      action: () => onNavigate('weather'),
    },
    {
      id: 'rwh',
      label: te ? 'RWH ల్యాబ్' : 'RWH Lab',
      sub: te ? 'కాలిక్యులేటర్' : 'Calculator',
      icon: BookOpen,
      glowClass: 'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:border-emerald-300/25 dark:bg-emerald-400/12 dark:text-[#10B981] dark:shadow-[0_0_22px_rgba(16,185,129,0.22)]',
      action: () => onNavigate('awareness'),
    },
    {
      id: 'groups',
      label: te ? 'కమ్యూనిటీ' : 'Groups',
      sub: te ? 'ట్యాంకర్ షేర్' : 'Tanker split',
      icon: Users,
      glowClass: 'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:border-amber-300/25 dark:bg-amber-400/12 dark:text-[#FBBF24] dark:shadow-[0_0_22px_rgba(245,158,11,0.18)]',
      action: () => onNavigate('communities'),
    },
  ];

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* 1. MESH-GLASS HERO CARD (Neutral Obsidian Spatial Aesthetics) */}
      <section className="va-hero-mesh relative overflow-hidden rounded-[28px] p-6 sm:p-9 lg:p-10">
        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 text-white lg:col-span-8">
            <div className="text-xs font-medium tracking-wide text-white/65">
              {activeLocality.zone} · Ward {activeLocality.wardNumber} · Visakhapatnam Water Hub
            </div>

            <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl [text-wrap:balance]">
              {te
                ? 'విశాఖపట్నం కోసం స్వచ్ఛమైన నీరు & స్మార్ట్ సంరక్షణ.'
                : 'Pure water access & everyday resilience for Visakhapatnam.'}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              {t(lang, 'heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="va-press inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-[#050507] shadow-[0_0_28px_rgba(255,255,255,0.28)] hover:bg-white/92 cursor-pointer"
              >
                <Droplets className="h-4 w-4" />
                {te ? 'నీరు బుక్ చేయండి' : 'Book Water'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('awareness')}
                className="va-press inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/[0.14] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                {te ? 'నేర్చుకోండి' : 'Learn'}
              </button>
            </div>
          </div>

          {/* Active Locality Glass Strip inside Hero */}
          <div className="lg:col-span-4">
            <div className="rounded-[24px] border border-white/14 bg-white/[0.06] p-5 text-white backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2 text-xs text-white/70">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className={`h-2.5 w-2.5 rounded-full ${activeStatus.dotClass}`} />
                  {t(lang, 'activeLocality')}
                </span>
                <ProvenanceTag source={activeLocality.recordSource} lang={lang} />
              </div>

              <select
                value={activeLocality.id}
                onChange={(e) => onChangeLocality(e.target.value)}
                aria-label={t(lang, 'activeLocality')}
                className="mt-2.5 w-full rounded-2xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-white/35 focus:outline-none"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id} className="bg-[#111116] text-white">
                    {te ? loc.nameTe : loc.nameEn}
                  </option>
                ))}
              </select>

              {/* Sleek Horizontal Water-Supply Bar */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold capitalize text-white/90">
                    {activeLocality.waterStatus} · {activeLocality.demandLevel}
                  </span>
                  <span className="font-mono tabular-nums text-white/75">
                    {activeLocality.dailySupplyHours} hrs / 8 hrs
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/12">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${activeStatus.barClass}`}
                    style={{ width: `${supplyRatio}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK DISCOVER SEARCH */}
      <div className="relative">
        <GlassSearchBar
          value={query}
          onChange={setQuery}
          placeholder={
            te
              ? 'ప్రాంతాలు, ₹15 క్యాన్, ట్యాంకర్, RWH, క్విజ్ లేదా లీక్ నివేదిక వెతకండి...'
              : 'Search localities, ₹15 RO can, tankers, RWH calculator, quiz, or leak report…'
          }
        />
        {quickResults.length > 0 && (
          <div className="va-glass-strong absolute inset-x-0 top-14 z-20 divide-y divide-black/[0.06] overflow-hidden rounded-[22px] dark:divide-white/10">
            {quickResults.map((res, i) => (
              <button
                key={i}
                type="button"
                onClick={res.action}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-black/[0.03] dark:hover:bg-white/[0.06] cursor-pointer"
              >
                <span className="font-semibold text-[#101828] dark:text-[#f4f4f7]">{res.label}</span>
                <span className="text-xs text-[#667085] dark:text-[#9a9aa6]">{res.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. ASYMMETRICAL BENTO GRID: Weather Widget + 4 Tactile Quick-Action Tiles */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-12 lg:gap-4">
        <div className="col-span-2 lg:col-span-5">
          <WeatherCompactCard
            lang={lang}
            result={weatherResult}
            loading={weatherLoading}
            onOpenWeather={() => onNavigate('weather')}
            onRefresh={onRefreshWeather}
          />
        </div>

        <div className="col-span-2 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-7">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="va-glass va-bento-interactive va-press flex min-h-[112px] flex-col justify-between rounded-[24px] p-4 text-left cursor-pointer"
              >
                <div className={`grid h-10 w-10 place-items-center rounded-2xl border ${item.glowClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">{item.label}</div>
                  <div className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">{item.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. UNIFIED TRANSLUCENT METRICS STRIP (Hairline Vertical Dividers) */}
      <section className="va-glass rounded-[24px] px-2 py-4">
        <div className="grid grid-cols-3 divide-x divide-black/[0.08] text-center dark:divide-white/10">
          <button
            type="button"
            onClick={() => onNavigate('suppliers')}
            className="va-press px-3 py-1 cursor-pointer"
          >
            <div className="text-2xl font-extrabold tabular-nums text-[#101828] dark:text-[#f4f4f7]">
              {suppliers.length}
            </div>
            <div className="text-xs font-medium text-[#667085] dark:text-[#9a9aa6]">
              {te ? 'సరఫరాదారులు' : 'Suppliers'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="va-press px-3 py-1 cursor-pointer"
          >
            <div className="text-2xl font-extrabold tabular-nums text-[#087CA7] dark:text-[#00F0FF]">
              {bookings.length}
            </div>
            <div className="text-xs font-medium text-[#667085] dark:text-[#9a9aa6]">
              {te ? 'బుకింగ్‌లు' : 'Bookings'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="va-press px-3 py-1 cursor-pointer"
          >
            <div className="text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-[#10B981]">
              {reports.length}
            </div>
            <div className="text-xs font-medium text-[#667085] dark:text-[#9a9aa6]">
              {te ? 'నివేదికలు' : 'Reports'}
            </div>
          </button>
        </div>
      </section>

      {/* 5. SMARTER LOCALITY SELECTION (Sleek Neutral Glass Cards + Status-Tinted Dot Glows) */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#101828] dark:text-[#f4f4f7]">
              {te ? 'ప్రాంతాన్ని ఎంచుకోండి' : 'Select Vizag Locality'}
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
              {localSuppliers.length} suppliers · {localReports.length} alerts in {te ? activeLocality.nameTe : activeLocality.nameEn}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-xs font-semibold text-[#087CA7] hover:underline dark:text-[#00F0FF] cursor-pointer"
          >
            {te ? 'మ్యాప్ →' : 'Map →'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {localities.map((loc) => {
            const meta = statusMeta(loc.waterStatus);
            const selected = loc.id === activeLocality.id;
            const pct = Math.min(100, Math.round((loc.dailySupplyHours / 8) * 100));
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onChangeLocality(loc.id)}
                className={`va-glass va-press flex flex-col gap-3 rounded-[24px] p-4 text-left transition cursor-pointer ${
                  selected ? meta.cardTint : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`} />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">
                        {te ? loc.nameTe : loc.nameEn}
                      </div>
                      <div className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                        Ward {loc.wardNumber} · {loc.dailySupplyHours}h / 8h
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 text-[11px] font-bold capitalize ${meta.textClass}`}>
                    {loc.waterStatus}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${meta.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. BENTO ROW: My Aqua Progress & Community Highlights */}
      <BentoGrid>
        <GlassCard className="p-6 lg:col-span-6" interactive>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#667085] dark:text-[#9a9aa6]">
              {te ? 'మీ ఆక్వా ప్రగతి' : 'My Aqua Activity'}
            </span>
            <Award className="h-4 w-4 text-[#087CA7] dark:text-[#00F0FF]" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[#101828] dark:text-[#f4f4f7]">
                {activeBookings.length}
              </div>
              <div className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                {te ? 'బుకింగ్స్' : 'Bookings'}
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[#087CA7] dark:text-[#00F0FF]">
                {profile.aquaDrops}
              </div>
              <div className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">Aqua Drops</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-[#10B981]">
                {badgesEarned}
              </div>
              <div className="text-[11px] text-[#667085] dark:text-[#9a9aa6]">
                {te ? 'బ్యాడ్జీలు' : 'Badges'}
              </div>
            </div>
          </div>
          <div className="mt-5">
            <GlassProgress
              value={learningCompleted}
              max={Math.max(1, learningTotal)}
              label={te ? `అభ్యాస పురోగతి (${learningCompleted}/${learningTotal})` : `Learning progress (${learningCompleted}/${learningTotal})`}
              tone="teal"
            />
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between p-6 lg:col-span-6" interactive>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#667085] dark:text-[#9a9aa6]">
                {te ? 'కమ్యూనిటీ ముఖ్యాంశాలు' : 'Community Highlights'}
              </span>
              <Users className="h-4 w-4 text-emerald-600 dark:text-[#10B981]" />
            </div>
            <div className="space-y-2">
              {communityPosts.slice(0, 2).map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-black/[0.06] bg-black/[0.02] px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="truncate font-semibold text-[#101828] dark:text-[#f4f4f7]">
                    {p.title}
                  </div>
                  <div className="mt-0.5 text-[#667085] dark:text-[#9a9aa6]">
                    {p.authorName} · {p.postType.replace(/_/g, ' ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('communities')}
            className="va-press mt-4 inline-flex items-center gap-1 self-start text-xs font-bold text-[#087CA7] hover:underline dark:text-[#00F0FF] cursor-pointer"
          >
            {te ? 'కమ్యూనిటీలో చేరండి' : 'Open Aqua Communities'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>
      </BentoGrid>

      {/* 7. Featured Local Services */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#101828] dark:text-[#f4f4f7]">
              {te ? 'ప్రధాన నీటి సేవలు' : 'Featured Local Services'}
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
              {te ? 'పారదర్శక ధరలు · ధరలు డిమాండ్ ఆధారంగా మారవచ్చు' : 'Transparent pricing · rates may vary on demand'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('suppliers')}
            className="text-xs font-bold text-[#087CA7] hover:underline dark:text-[#00F0FF] cursor-pointer"
          >
            {te ? 'అన్ని సప్లయర్లు →' : 'All suppliers →'}
          </button>
        </div>

        <BentoGrid>
          {[
            {
              img: roCanImg,
              alt: '20L RO drinking water can hub pickup',
              price: '₹15 Pickup',
              title: te ? '20L RO వాటర్ క్యాన్' : '20L RO Drinking Can',
              body: te
                ? 'వ్యక్తుల కోసం RO హబ్ వద్ద ₹15 పికప్. కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు పార్ట్‌నర్ బల్క్ డెలివరీ.'
                : 'Flat ₹15 self-pickup at RO hubs. Partner delivery available for companies & gated communities.',
              section: 'book' as AppSection,
            },
            {
              img: tankerImg,
              alt: 'Water tanker delivery in Visakhapatnam',
              price: '3k · 5k · 10k L',
              title: te ? 'వాటర్ ట్యాంకర్ బుకింగ్' : 'Bulk Water Tankers',
              body: te
                ? 'కంపెనీలు, గేటెడ్ కమ్యూనిటీలు & కాలనీలకు పార్ట్‌నర్ ట్యాంకర్ డెలివరీ & ఖర్చు విభజన.'
                : 'Partner delivery of 3kL, 5kL & 10kL tankers for companies and gated communities.',
              section: 'book' as AppSection,
            },
            {
              img: awarenessHeroImg,
              alt: 'Visakhapatnam rainwater harvesting and water awareness',
              price: 'RWH · Quiz',
              title: te ? 'నేర్చుకోండి & సంరక్షించండి' : 'Learn & Conserve',
              body: te
                ? 'గృహ పొదుపు గైడ్లు, RWH కాలిక్యులేటర్, క్విజ్‌లు మరియు ఛాలెంజ్‌లు.'
                : '10 home guides, interactive RWH calculator, quizzes & local challenges.',
              section: 'awareness' as AppSection,
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.section)}
              className="va-glass va-bento-interactive va-press group overflow-hidden rounded-[24px] text-left lg:col-span-4 cursor-pointer"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={card.img}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-4 text-xs font-bold text-white">
                  {card.price}
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#667085] dark:text-[#9a9aa6]">
                  {card.body}
                </p>
              </div>
            </button>
          ))}
        </BentoGrid>
      </section>

      {/* 7b. Hyperlocal Ward Status & GVMC Civic Fallback */}
      {onSubmitWardReport && (
        <WardPulseAndCivicCard
          lang={lang}
          wardReports={wardReports}
          onSubmitReport={onSubmitWardReport}
        />
      )}

      {/* 8. Active Bookings & Quick Explore */}
      <BentoGrid>
        <GlassCard className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
              {te ? `యాక్టివ్ బుకింగ్స్ (${activeBookings.length})` : `Active Bookings (${activeBookings.length})`}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="text-xs font-bold text-[#087CA7] hover:underline dark:text-[#00F0FF] cursor-pointer"
            >
              {te ? 'అన్నీ చూడండి' : 'View all'}
            </button>
          </div>
          {activeBookings.length === 0 ? (
            <p className="mt-4 text-sm text-[#667085] dark:text-[#9a9aa6]">{t(lang, 'noBookings')}</p>
          ) : (
            <div className="mt-3 divide-y divide-black/[0.06] dark:divide-white/10">
              {activeBookings.slice(0, 3).map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">
                      <span className="font-mono">{b.id}</span> ·{' '}
                      <span className="tabular-nums">{formatInr(b.totalAmount)}</span>
                    </div>
                    <div className="text-xs text-[#667085] dark:text-[#9a9aa6]">
                      {b.fulfillmentMode === 'pickup' ? '₹15 Hub Pickup' : 'Partner Delivery'} · {b.slotLabel}
                    </div>
                  </div>
                  <span className={`text-xs font-bold capitalize ${bookingStatusStyle(b.status)}`}>
                    {b.status.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-[#101828] dark:text-[#f4f4f7]">
            {te ? 'వేగవంతమైన సేవలు' : 'Explore More'}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: te ? 'వాతావరణం' : 'Weather & Rain', section: 'weather' as AppSection, icon: CloudSun },
              { label: te ? 'నీటి మ్యాప్' : 'Water Map', section: 'map' as AppSection, icon: MapPin },
              { label: te ? 'లీక్ నివేదిక' : 'Report Leak', section: 'reports' as AppSection, icon: AlertTriangle },
              { label: te ? 'నీటి సమాచారం' : 'Water Intel', section: 'intelligence' as AppSection, icon: Activity },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => onNavigate(item.section)}
                  className="va-press flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-black/[0.02] px-3.5 py-3 text-left text-xs font-bold text-[#101828] hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#f4f4f7] dark:hover:bg-white/10 cursor-pointer"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#00F0FF]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      </BentoGrid>
    </div>
  );
};
