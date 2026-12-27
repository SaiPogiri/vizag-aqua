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
import liquidHeroImg from '../../assets/images/vizag_liquid_glass_hero_1798359445818.jpg';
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
  GlassStatusChip,
} from '../ui/GlassPrimitives';
import { WeatherCompactCard } from '../weather/WeatherCompactCard';
import type { WeatherLoadResult } from '../../types/weather';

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
}) => {
  const te = lang === 'te';
  const [query, setQuery] = useState('');

  const localReports = reports.filter((r) => r.localityId === activeLocality.id);
  const activeBookings = bookings.filter((b) => !['completed', 'cancelled', 'rejected'].includes(b.status));
  const localSuppliers = suppliers.filter((s) => s.serviceLocalityIds.includes(activeLocality.id));

  const quickResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: { label: string; sub: string; action: () => void }[] = [];
    localities.forEach((l) => {
      if (l.nameEn.toLowerCase().includes(q) || l.nameTe.includes(q)) {
        items.push({
          label: te ? l.nameTe : l.nameEn,
          sub: `${l.waterStatus} · ${l.dailySupplyHours}h/day`,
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

  const statusTone =
    activeLocality.waterStatus === 'critical'
      ? 'danger'
      : activeLocality.waterStatus === 'limited'
      ? 'warning'
      : 'success';

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* FULL-WIDTH LIQUID-GLASS HERO */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/40 shadow-xl dark:border-[#19C7D8]/20">
        <img
          src={liquidHeroImg}
          alt={te ? 'విశాఖపట్నం తీర జల దృశ్యం' : 'Translucent liquid water waves inspired by Visakhapatnam bay'}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#071B35]/88 via-[#071B35]/62 to-[#087CA7]/45" />

        <div className="relative grid grid-cols-1 gap-6 p-6 sm:p-9 lg:grid-cols-12 lg:items-end lg:p-11">
          <div className="space-y-4 text-white lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                {activeLocality.zone} · Ward {activeLocality.wardNumber}
              </span>
              <span className="inline-flex items-center rounded-full border border-[#19C7D8]/40 bg-[#19C7D8]/20 px-3 py-1 text-xs font-semibold text-[#d2fbff] backdrop-blur-md">
                {te ? 'విశాఖపట్నం' : 'Visakhapatnam Water Hub'}
              </span>
            </div>

            <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl [text-wrap:balance]">
              {te
                ? 'విశాఖపట్నం కోసం స్వచ్ఛమైన నీరు & స్మార్ట్ సంరక్షణ.'
                : 'Pure water access & everyday resilience for Visakhapatnam.'}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {t(lang, 'heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#19C7D8] px-5 py-2.5 text-sm font-bold text-[#071B35] shadow-lg transition hover:bg-[#5ce0ec] cursor-pointer"
              >
                <Droplets className="h-4 w-4" />
                {t(lang, 'quickBookCan')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4" />
                {t(lang, 'quickReportLeak')}
              </button>
            </div>
          </div>

          {/* Floating Hero Locality Pill Card */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-white/25 bg-white/12 p-5 text-white backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2 text-xs text-white/80">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-[#19C7D8]" />
                  {t(lang, 'activeLocality')}
                </span>
                <ProvenanceTag source={activeLocality.recordSource} lang={lang} />
              </div>
              <select
                value={activeLocality.id}
                onChange={(e) => onChangeLocality(e.target.value)}
                aria-label={t(lang, 'activeLocality')}
                className="mt-2.5 w-full rounded-2xl border border-white/25 bg-[#071B35]/70 px-3.5 py-2.5 text-sm font-semibold text-white focus:outline-none"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id} className="text-[#142D40] bg-white">
                    {te ? loc.nameTe : loc.nameEn}
                  </option>
                ))}
              </select>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-center">
                <div>
                  <div className="text-[11px] text-white/70">{te ? 'స్థితి' : 'Status'}</div>
                  <div className="text-sm font-bold capitalize">{activeLocality.waterStatus}</div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">{te ? 'సరఫరా' : 'Supply'}</div>
                  <div className="text-sm font-bold tabular-nums">{activeLocality.dailySupplyHours}h</div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">{te ? 'డిమాండ్' : 'Demand'}</div>
                  <div className="text-sm font-bold capitalize">{activeLocality.demandLevel}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK DISCOVER SEARCH */}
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
          <div className="va-glass-strong absolute inset-x-0 top-14 z-20 divide-y divide-[#087CA7]/10 overflow-hidden rounded-2xl dark:divide-white/10">
            {quickResults.map((res, i) => (
              <button
                key={i}
                type="button"
                onClick={res.action}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-[#E7F8FA]/70 dark:hover:bg-white/5 cursor-pointer"
              >
                <span className="font-semibold text-[#142D40] dark:text-[#eef7fb]">{res.label}</span>
                <span className="text-xs text-[#637989] dark:text-[#8fb0c4]">{res.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* COMPACT WEATHER & RAIN SNAPSHOT (single row, never crowds Discover) */}
      <WeatherCompactCard
        lang={lang}
        result={weatherResult}
        loading={weatherLoading}
        onOpenWeather={() => onNavigate('weather')}
        onRefresh={onRefreshWeather}
      />

      {/* BENTO ROW 1: Personal Activity · Locality Water Pulse · Community Highlights */}
      <BentoGrid>
        <GlassCard className="p-6 lg:col-span-4" interactive>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
              {te ? 'మీ ఆక్వా ప్రగతి' : 'My Aqua Activity'}
            </span>
            <Award className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[#071B35] dark:text-[#eef7fb]">
                {activeBookings.length}
              </div>
              <div className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
                {te ? 'బుకింగ్స్' : 'Bookings'}
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[#087CA7] dark:text-[#19C7D8]">
                {profile.aquaDrops}
              </div>
              <div className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">Aqua Drops</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-teal-600 dark:text-[#2dd4bf]">
                {badgesEarned}
              </div>
              <div className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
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

        <GlassCard className="flex flex-col justify-between p-6 lg:col-span-4" interactive>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
                {te ? 'ప్రాంతపు నీటి స్థితి' : 'Water Pulse'}
              </span>
              <GlassStatusChip label={activeLocality.waterStatus} tone={statusTone} />
            </div>
            <h2 className="text-lg font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? activeLocality.nameTe : activeLocality.nameEn}
            </h2>
            <p className="text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">
              {activeLocality.notes}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#087CA7]/10 pt-3 text-xs dark:border-white/10">
            <span className="text-[#637989] dark:text-[#8fb0c4]">
              {localSuppliers.length} suppliers · {localReports.length} alerts
            </span>
            <button
              type="button"
              onClick={() => onNavigate('intelligence')}
              className="inline-flex items-center gap-1 font-bold text-[#087CA7] hover:underline dark:text-[#19C7D8] cursor-pointer"
            >
              {te ? 'వివరాలు' : 'Water Intel'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between p-6 lg:col-span-4" interactive>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
                {te ? 'కమ్యూనిటీ ముఖ్యాంశాలు' : 'Community Highlights'}
              </span>
              <Users className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
            </div>
            <div className="space-y-2">
              {communityPosts.slice(0, 2).map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-[#E7F8FA]/65 px-3.5 py-2.5 text-xs dark:bg-white/5"
                >
                  <div className="truncate font-semibold text-[#142D40] dark:text-[#eef7fb]">
                    {p.title}
                  </div>
                  <div className="mt-0.5 text-[#637989] dark:text-[#8fb0c4]">
                    {p.authorName} · {p.postType.replace(/_/g, ' ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('communities')}
            className="mt-4 inline-flex items-center gap-1 self-start text-xs font-bold text-[#087CA7] hover:underline dark:text-[#19C7D8] cursor-pointer"
          >
            {te ? 'కమ్యూనిటీలో చేరండి' : 'Open Aqua Communities'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>
      </BentoGrid>

      {/* BENTO ROW 2: Featured Local Services (Visual Cards) */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071B35] dark:text-[#eef7fb]">
              {te ? 'ప్రధాన నీటి సేవలు' : 'Featured Local Services'}
            </h2>
            <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
              {te ? 'పారదర్శక ధరలు · ధరలు డిమాండ్ ఆధారంగా మారవచ్చు' : 'Transparent pricing · rates may vary on demand'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('suppliers')}
            className="text-xs font-bold text-[#087CA7] hover:underline dark:text-[#19C7D8] cursor-pointer"
          >
            {te ? 'అన్ని సప్లయర్లు →' : 'All suppliers →'}
          </button>
        </div>

        <BentoGrid>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="va-glass va-bento-interactive group overflow-hidden rounded-3xl text-left lg:col-span-4 cursor-pointer"
          >
            <div className="relative h-40 overflow-hidden">
              <img
                src={roCanImg}
                alt="20L RO drinking water can hub pickup"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute right-3 top-3 rounded-full bg-[#071B35]/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                ₹15 Pickup
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? '20L RO వాటర్ క్యాన్' : '20L RO Drinking Can'}
              </h3>
              <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'వ్యక్తుల కోసం RO హబ్ వద్ద ₹15 పికప్. కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు పార్ట్‌నర్ బల్క్ డెలివరీ.'
                  : 'Flat ₹15 self-pickup at RO hubs. Partner delivery available for companies & gated communities.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="va-glass va-bento-interactive group overflow-hidden rounded-3xl text-left lg:col-span-4 cursor-pointer"
          >
            <div className="relative h-40 overflow-hidden">
              <img
                src={tankerImg}
                alt="Water tanker delivery in Visakhapatnam"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute right-3 top-3 rounded-full bg-[#087CA7]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                3k · 5k · 10k L
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'వాటర్ ట్యాంకర్ బుకింగ్' : 'Bulk Water Tankers'}
              </h3>
              <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'కంపెనీలు, గేటెడ్ కమ్యూనిటీలు & కాలనీలకు పార్ట్‌నర్ ట్యాంకర్ డెలివరీ & ఖర్చు విభజన.'
                  : 'Partner delivery of 3kL, 5kL & 10kL tankers for companies and gated communities.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('awareness')}
            className="va-glass va-bento-interactive group overflow-hidden rounded-3xl text-left lg:col-span-4 cursor-pointer"
          >
            <div className="relative h-40 overflow-hidden">
              <img
                src={awarenessHeroImg}
                alt="Visakhapatnam rainwater harvesting and water awareness"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute right-3 top-3 rounded-full bg-teal-700/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                RWH · Quiz
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'నేర్చుకోండి & సంరక్షించండి' : 'Learn & Conserve'}
              </h3>
              <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'గృహ పొదుపు గైడ్లు, RWH కాలిక్యులేటర్, క్విజ్‌లు మరియు ఛాలెంజ్‌లు.'
                  : '10 home guides, interactive RWH calculator, quizzes & local challenges.'}
              </p>
            </div>
          </button>
        </BentoGrid>
      </section>

      {/* BENTO ROW 3: Active Bookings + Quick Utility Links */}
      <BentoGrid>
        <GlassCard className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? `యాక్టివ్ బుకింగ్స్ (${activeBookings.length})` : `Active Bookings (${activeBookings.length})`}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="text-xs font-bold text-[#087CA7] hover:underline dark:text-[#19C7D8] cursor-pointer"
            >
              {te ? 'అన్నీ చూడండి' : 'View all'}
            </button>
          </div>
          {activeBookings.length === 0 ? (
            <p className="mt-4 text-sm text-[#637989] dark:text-[#8fb0c4]">{t(lang, 'noBookings')}</p>
          ) : (
            <div className="mt-3 divide-y divide-[#087CA7]/10 dark:divide-white/10">
              {activeBookings.slice(0, 3).map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-bold text-[#142D40] dark:text-[#eef7fb]">
                      <span className="font-mono">{b.id}</span> ·{' '}
                      <span className="tabular-nums">{formatInr(b.totalAmount)}</span>
                    </div>
                    <div className="text-xs text-[#637989] dark:text-[#8fb0c4]">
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
          <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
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
                  className="flex items-center gap-2.5 rounded-2xl border border-[#087CA7]/12 bg-white/60 px-3.5 py-3 text-left text-xs font-bold text-[#142D40] transition hover:border-[#087CA7]/40 hover:bg-[#E7F8FA]/60 dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] dark:hover:bg-white/10 cursor-pointer"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('awareness')}
            className="mt-3 flex w-full items-center justify-between rounded-2xl bg-[#E7F8FA]/80 px-4 py-3 text-xs font-bold text-[#087CA7] transition hover:bg-[#E7F8FA] dark:bg-[#087CA7]/20 dark:text-[#7de6f0] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              {te ? 'ఈరోజు నీటి పొదుపు సూచన & క్విజ్' : 'Daily Water Tip, RWH Lab & Quiz'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>
      </BentoGrid>
    </div>
  );
};
