import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CloudRain,
  Compass,
  Droplets,
  ExternalLink,
  Gauge,
  Info,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  WifiOff,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { windCompass, wmoCondition } from '../../services/weatherProviders';
import {
  ageMinutes,
  buildWeatherWaterAdvisories,
  OFFICIAL_ALERT_SOURCES,
  requestDeviceCoordinates,
  VIZAG_CITY_LOCATION,
  weatherService,
} from '../../services/weatherService';
import type { AppSection, Language, Locality } from '../../types/v2';
import type {
  GeocodingResult,
  MonthlyRainfallPoint,
  WeatherLoadResult,
  WeatherLocation,
} from '../../types/weather';
import { BentoGrid, GlassCard, GlassStatusChip } from '../ui/GlassPrimitives';
import { WeatherIcon } from './WeatherIcon';

interface AquaWeatherViewProps {
  lang: Language;
  localities: Locality[];
  selectedLocation: WeatherLocation;
  preferredLocation: WeatherLocation | null;
  result: WeatherLoadResult | null;
  monthlyHistory: MonthlyRainfallPoint[] | null;
  loadingHistory: boolean;
  loading: boolean;
  onSelectLocation: (loc: WeatherLocation) => void;
  onSetPreferred: (loc: WeatherLocation | null) => void;
  onRefresh: () => void;
  onNavigate: (section: AppSection) => void;
}

type WeatherTab = 'overview' | 'rain' | 'alerts';

function formatClock(iso: string | null): string {
  if (!iso) return '—';
  const parts = iso.split('T');
  return parts[1] ? parts[1].slice(0, 5) : iso;
}

function formatDayShort(dateStr: string, lang: Language, idx: number): string {
  if (idx === 0) return lang === 'te' ? 'ఈరోజు' : 'Today';
  if (idx === 1) return lang === 'te' ? 'రేపు' : 'Tomorrow';
  const d = new Date(`${dateStr}T12:00:00`);
  return d.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', { weekday: 'short', day: 'numeric' });
}

function heroGradientByCode(code: number, isDay: boolean): string {
  const { group } = wmoCondition(code, 'en');
  if (!isDay) return 'from-[#071B35] via-[#0B2C52] to-[#085D82]';
  if (group === 'storm') return 'from-[#071B35] via-[#1B334D] to-[#2B506B]';
  if (group === 'rain' || group === 'drizzle') return 'from-[#071B35] via-[#0A4566] to-[#087CA7]';
  if (group === 'clear') return 'from-[#071B35] via-[#085985] to-[#1199B8]';
  return 'from-[#071B35] via-[#08456A] to-[#0C82A4]';
}

export const AquaWeatherView: React.FC<AquaWeatherViewProps> = ({
  lang,
  localities,
  selectedLocation,
  preferredLocation,
  result,
  monthlyHistory,
  loadingHistory,
  loading,
  onSelectLocation,
  onSetPreferred,
  onRefresh,
  onNavigate,
}) => {
  const te = lang === 'te';
  const [tab, setTab] = useState<WeatherTab>('overview');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);

  const data = result?.data ?? null;
  const advisories = useMemo(() => (data ? buildWeatherWaterAdvisories(data) : []), [data]);

  const hourlyChartData = useMemo(
    () =>
      (data?.hourly ?? []).slice(0, 18).map((h) => ({
        label: h.time.slice(11, 16),
        temp: Number(h.tempC.toFixed(1)),
        rainProb: h.rainProbPct ?? 0,
        precip: Number(h.precipMm.toFixed(2)),
      })),
    [data],
  );

  const dailyRainSummary = useMemo(() => {
    const days = data?.daily ?? [];
    const total7d = days.reduce((sum, d) => sum + d.precipSumMm, 0);
    const maxProb = days.reduce((m, d) => Math.max(m, d.rainProbPct ?? 0), 0);
    const wetDays = days.filter((d) => (d.rainProbPct ?? 0) >= 40 || d.precipSumMm >= 1).length;
    return { total7d, maxProb, wetDays };
  }, [data]);

  const handleUseGps = async () => {
    setGpsStatus(null);
    setGpsLoading(true);
    try {
      const coords = await requestDeviceCoordinates();
      onSelectLocation({
        id: `GPS-${coords.lat.toFixed(2)}-${coords.lng.toFixed(2)}`,
        nameEn: `My Location (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
        nameTe: `నా ప్రాంతం (${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)})`,
        lat: coords.lat,
        lng: coords.lng,
        source: 'gps',
      });
      setGpsStatus(te ? 'పరికర స్థానం నవీకరించబడింది.' : 'Using your device coordinates for this forecast.');
    } catch (err) {
      setGpsStatus(err instanceof Error ? err.message : 'Unable to get device location.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    try {
      const found = await weatherService.searchLocations(searchQuery);
      setSearchResults(found);
    } finally {
      setSearching(false);
    }
  };

  const isPreferred = preferredLocation?.id === selectedLocation.id;

  const statusChipTone =
    result?.status === 'fresh'
      ? 'success'
      : result?.status === 'cached'
      ? 'ocean'
      : result?.status === 'stale' || result?.status === 'offline_cached'
      ? 'warning'
      : 'danger';

  const statusLabel =
    result?.status === 'fresh'
      ? te ? 'తాజా డేటా' : 'Live update'
      : result?.status === 'cached'
      ? te ? 'క్యాష్ డేటా' : 'Cached'
      : result?.status === 'offline_cached'
      ? te ? 'ఆఫ్‌లైన్ క్యాష్' : 'Offline cache'
      : result?.status === 'stale'
      ? te ? 'పాత డేటా' : 'Stale data'
      : te ? 'అందుబాటులో లేదు' : 'Unavailable';

  return (
    <div className="space-y-6">
      {/* Header + Provider Note */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#071B35] sm:text-3xl dark:text-[#eef7fb]">
              {te ? 'ఆక్వా వాతావరణం & వర్ష సమాచారం' : 'Aqua Weather & Rain Intelligence'}
            </h1>
            {result && <GlassStatusChip label={statusLabel} tone={statusChipTone} />}
          </div>
          <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
            {te
              ? 'Open-Meteo ఉచిత ఓపెన్-సోర్స్ వాతావరణ మోడల్ (~9 కి.మీ. గ్రిడ్). వీధి-స్థాయి సెన్సార్ డేటా కాదు.'
              : `Provider: ${weatherService.getProviderName()} · ${weatherService.getResolutionNote()}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#087CA7]/20 bg-white/80 px-4 text-xs font-bold text-[#071B35] transition hover:border-[#087CA7]/45 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? (te ? 'లోడ్ అవుతోంది…' : 'Refreshing…') : te ? 'రిఫ్రెష్' : 'Refresh'}</span>
        </button>
      </div>

      {/* Location Selector Bar */}
      <GlassCard className="space-y-3 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <label className="block lg:col-span-5">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#637989] dark:text-[#8fb0c4]">
              <MapPin className="h-3.5 w-3.5 text-[#087CA7] dark:text-[#19C7D8]" />
              {te ? 'ప్రాంతాన్ని ఎంచుకోండి (విశాఖ డిఫాల్ట్)' : 'Vizag Locality / Default City'}
            </span>
            <select
              value={
                selectedLocation.source === 'locality' || selectedLocation.source === 'city'
                  ? selectedLocation.id
                  : '__custom__'
              }
              onChange={(e) => {
                const val = e.target.value;
                if (val === VIZAG_CITY_LOCATION.id) {
                  onSelectLocation(VIZAG_CITY_LOCATION);
                  return;
                }
                const loc = localities.find((l) => l.id === val);
                if (loc) {
                  onSelectLocation({
                    id: loc.id,
                    nameEn: loc.nameEn,
                    nameTe: loc.nameTe,
                    lat: loc.lat,
                    lng: loc.lng,
                    source: 'locality',
                  });
                }
              }}
              className="min-h-[42px] w-full rounded-2xl border border-[#087CA7]/20 bg-white/85 px-3.5 text-sm font-semibold text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-[#0c2138] dark:text-[#eef7fb]"
            >
              <option value={VIZAG_CITY_LOCATION.id}>
                {te ? VIZAG_CITY_LOCATION.nameTe : VIZAG_CITY_LOCATION.nameEn}
              </option>
              {localities.map((l) => (
                <option key={l.id} value={l.id}>
                  {te ? l.nameTe : l.nameEn}
                </option>
              ))}
              {selectedLocation.source !== 'locality' && selectedLocation.source !== 'city' && (
                <option value="__custom__">{te ? selectedLocation.nameTe : selectedLocation.nameEn}</option>
              )}
            </select>
          </label>

          <form onSubmit={(e) => void handleSearch(e)} className="lg:col-span-4">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#637989] dark:text-[#8fb0c4]">
              <Search className="h-3.5 w-3.5 text-[#087CA7] dark:text-[#19C7D8]" />
              {te ? 'మరో ప్రాంతం వెతకండి' : 'Check Another Location'}
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={te ? 'ఉదా: అనకాపల్లి, విజయనగరం...' : 'e.g. Anakapalle, Vizianagaram…'}
                className="min-h-[42px] flex-1 rounded-2xl border border-[#087CA7]/20 bg-white/85 px-3.5 text-sm text-[#142D40] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb]"
              />
              <button
                type="submit"
                disabled={searching}
                className="min-h-[42px] rounded-2xl bg-[#071B35] px-3.5 text-xs font-bold text-white dark:bg-[#19C7D8] dark:text-[#071B35] cursor-pointer"
              >
                {searching ? '…' : te ? 'వెతుకు' : 'Go'}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-end gap-2 lg:col-span-3">
            <button
              type="button"
              onClick={() => void handleUseGps()}
              disabled={gpsLoading}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#087CA7]/20 bg-[#E7F8FA]/80 px-3 text-xs font-bold text-[#087CA7] transition hover:bg-[#d5f3f7] dark:border-[#19C7D8]/30 dark:bg-[#087CA7]/20 dark:text-[#7de6f0] cursor-pointer"
            >
              <LocateFixed className="h-4 w-4 shrink-0" />
              <span>{gpsLoading ? '…' : te ? 'నా స్థానం' : 'Use GPS'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSetPreferred(isPreferred ? null : selectedLocation)}
              title={isPreferred ? 'Clear preferred location' : 'Save as preferred location'}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1 rounded-2xl border px-3 text-xs font-bold transition cursor-pointer ${
                isPreferred
                  ? 'border-[#087CA7] bg-[#087CA7] text-white dark:border-[#19C7D8] dark:bg-[#19C7D8] dark:text-[#071B35]'
                  : 'border-[#087CA7]/20 bg-white/75 text-[#142D40] dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb]'
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">{isPreferred ? (te ? 'సేవ్ అయింది' : 'Saved') : te ? 'సేవ్' : 'Pin'}</span>
            </button>
          </div>
        </div>

        {gpsStatus && (
          <p role="status" className="text-xs font-medium text-[#087CA7] dark:text-[#7de6f0]">
            {gpsStatus}
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-[#087CA7]/10 pt-3 dark:border-white/10">
            {searchResults.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onSelectLocation({
                    id: r.id,
                    nameEn: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
                    nameTe: [r.name, r.admin1].filter(Boolean).join(', '),
                    lat: r.lat,
                    lng: r.lng,
                    source: 'search',
                  });
                  setSearchResults([]);
                  setSearchQuery('');
                }}
                className="rounded-full border border-[#087CA7]/25 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#142D40] hover:bg-[#E7F8FA] dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
              >
                {r.name}
                {r.admin1 ? `, ${r.admin1}` : ''}
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl bg-[#071B35]/[0.05] p-1.5 dark:bg-white/[0.06]">
        {(
          [
            { id: 'overview' as WeatherTab, labelEn: 'Dashboard & Forecast', labelTe: 'డ్యాష్‌బోర్డ్ & అంచనా' },
            { id: 'rain' as WeatherTab, labelEn: 'Rain Intelligence', labelTe: 'వర్ష సమాచారం' },
            { id: 'alerts' as WeatherTab, labelEn: 'Alerts & Water Tips', labelTe: 'హెచ్చరికలు & సలహాలు' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] flex-1 rounded-xl px-4 text-xs font-bold transition sm:flex-none sm:text-sm cursor-pointer ${
              tab === item.id
                ? 'bg-[#071B35] text-white shadow-sm dark:bg-[#19C7D8] dark:text-[#071B35]'
                : 'text-[#637989] hover:text-[#071B35] dark:text-[#9cb6c7] dark:hover:text-white'
            }`}
          >
            {te ? item.labelTe : item.labelEn}
          </button>
        ))}
      </div>

      {/* Offline / Stale / Error Banner */}
      {(result?.status === 'offline_cached' || result?.status === 'stale' || result?.errorMessage) && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-bold">
              {result.status === 'offline_cached'
                ? te ? 'ఆఫ్‌లైన్ మోడ్ — సేవ్ చేసిన పాత డేటా చూపుతున్నాం' : 'Offline — showing cached weather data'
                : result.status === 'stale'
                ? te ? 'పాత డేటా (> 60 నిమిషాలు)' : 'Showing stale cached data (> 60 min old)'
                : te ? 'వాతావరణ సేవను చేరుకోలేకపోయాము' : 'Weather provider temporarily unavailable'}
            </p>
            <p className="opacity-90">
              {result.errorMessage ||
                (data
                  ? `Last successful update: ${new Date(data.fetchedAt).toLocaleString()} (${ageMinutes(data.fetchedAt)} min ago).`
                  : '')}
            </p>
          </div>
        </div>
      )}

      {/* Unavailable State (no live response AND no cache) */}
      {!data && !loading && (
        <GlassCard className="p-8 text-center">
          <CloudRain className="mx-auto h-10 w-10 text-[#087CA7] dark:text-[#19C7D8]" />
          <h2 className="mt-3 text-lg font-bold text-[#071B35] dark:text-[#eef7fb]">
            {te ? 'వాతావరణ డేటా అందుబాటులో లేదు' : 'Weather data unavailable'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">
            {result?.errorMessage ||
              (te
                ? 'కల్పిత వాతావరణ డేటాను మేము చూపించము. దయచేసి ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.'
                : 'Vizag Aqua never shows fabricated fallback weather as live data. Check connectivity and tap Refresh.')}
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="va-gradient-cta mt-4 min-h-[42px] rounded-2xl px-5 text-xs font-bold cursor-pointer"
          >
            {te ? 'మళ్లీ ప్రయత్నించండి' : 'Retry Weather Fetch'}
          </button>
        </GlassCard>
      )}

      {loading && !data && (
        <GlassCard className="p-10 text-center text-sm font-semibold text-[#637989] dark:text-[#8fb0c4]">
          {te ? 'Open-Meteo నుండి తాజా వాతావరణ సమాచారం తెస్తున్నాము…' : 'Fetching live forecast from Open-Meteo…'}
        </GlassCard>
      )}

      {/* TAB 1: DASHBOARD & FORECAST */}
      {data && tab === 'overview' && (
        <div className="space-y-6">
          {/* Hero Current Weather Card */}
          <section
            className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${heroGradientByCode(
              data.current.weatherCode,
              data.current.isDay,
            )} p-6 text-white shadow-xl sm:p-8`}
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#19C7D8]/20 blur-3xl" />
            <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-semibold backdrop-blur-md">
                    <MapPin className="h-3.5 w-3.5 text-[#7de6f0]" />
                    {te ? data.location.nameTe : data.location.nameEn}
                  </span>
                  <span>
                    {te ? 'చివరి అప్‌డేట్' : 'Updated'}: {new Date(data.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-5">
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md">
                    <WeatherIcon code={data.current.weatherCode} isDay={data.current.isDay} className="h-12 w-12" />
                  </div>
                  <div>
                    <div className="text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                      {Math.round(data.current.tempC)}°C
                    </div>
                    <div className="text-base font-semibold text-[#d2fbff]">
                      {wmoCondition(data.current.weatherCode, lang).label}
                    </div>
                    <div className="text-xs text-white/75">
                      {te ? 'అనిపించే ఉష్ణోగ్రత' : 'Feels like'} {Math.round(data.current.feelsLikeC)}°C
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-6">
                {[
                  {
                    icon: Droplets,
                    label: te ? 'తేమ' : 'Humidity',
                    value: `${data.current.humidityPct}%`,
                  },
                  {
                    icon: Wind,
                    label: te ? 'గాలి' : 'Wind',
                    value: `${Math.round(data.current.windKmh)} km/h ${windCompass(data.current.windDirectionDeg)}`,
                  },
                  {
                    icon: Sun,
                    label: te ? 'UV ఇండెక్స్' : 'UV Index',
                    value: data.current.uvIndex !== null ? `${data.current.uvIndex.toFixed(1)}` : '—',
                  },
                  {
                    icon: Gauge,
                    label: te ? 'వాయు పీడనం' : 'Pressure',
                    value: data.current.pressureHpa !== null ? `${Math.round(data.current.pressureHpa)} hPa` : '—',
                  },
                  {
                    icon: CloudRain,
                    label: te ? 'ప్రస్తుత వర్షం' : 'Current Rain',
                    value: data.current.precipitationMm !== null ? `${data.current.precipitationMm.toFixed(1)} mm` : '—',
                  },
                  {
                    icon: Compass,
                    label: te ? 'సూర్యోదయం / అస్తమయం' : 'Sun',
                    value: `${formatClock(data.current.sunrise)} / ${formatClock(data.current.sunset)}`,
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div
                      key={m.label}
                      className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                        <Icon className="h-3.5 w-3.5 text-[#7de6f0]" />
                        <span className="truncate">{m.label}</span>
                      </div>
                      <div className="mt-1 text-sm font-bold tabular-nums text-white">{m.value}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 24-Hour Horizontal Strip */}
          <GlassCard className="p-5">
            <h2 className="mb-3 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? 'తదుపరి 24 గంటల సూచన' : 'Next 24 Hours'}
            </h2>
            <div className="va-scroll-hide flex gap-2.5 overflow-x-auto pb-2">
              {data.hourly.map((h) => (
                <div
                  key={h.time}
                  className="flex min-w-[78px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-[#087CA7]/12 bg-white/70 px-2.5 py-3 text-center dark:border-white/10 dark:bg-white/5"
                >
                  <span className="text-[11px] font-semibold text-[#637989] dark:text-[#8fb0c4]">
                    {h.time.slice(11, 16)}
                  </span>
                  <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-6 w-6" />
                  <span className="text-sm font-extrabold tabular-nums text-[#071B35] dark:text-[#eef7fb]">
                    {Math.round(h.tempC)}°
                  </span>
                  <span className="text-[10px] font-semibold tabular-nums text-[#087CA7] dark:text-[#7de6f0]">
                    {h.rainProbPct ?? 0}% rain
                  </span>
                  <span className="text-[10px] tabular-nums text-[#637989] dark:text-[#8fb0c4]">
                    {h.humidityPct ?? '—'}% · {h.windKmh !== null ? Math.round(h.windKmh) : '—'} km/h
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Charts: Temperature Trend & Rain Probability */}
          <BentoGrid>
            <GlassCard className="p-5 lg:col-span-6">
              <h2 className="mb-1 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'ఉష్ణోగ్రత ధోరణి (18 గంటలు)' : 'Temperature Trend (18h)'}
              </h2>
              <p className="mb-4 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te ? 'సెల్సియస్ (°C) లో అంచనా' : 'Forecast ambient temperature (°C)'}
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyChartData}>
                    <defs>
                      <linearGradient id="vaTempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#087CA7" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#19C7D8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis unit="°" tick={{ fontSize: 11 }} domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="temp"
                      name="Temp (°C)"
                      stroke="#087CA7"
                      strokeWidth={2.5}
                      fill="url(#vaTempGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-5 lg:col-span-6">
              <h2 className="mb-1 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'వర్షపు అవకాశం (18 గంటలు)' : 'Rain Probability (18h)'}
              </h2>
              <p className="mb-4 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te ? 'అంచనా శాతం మాత్రమే — గ్యారంటీ కాదు' : 'Estimated chance of precipitation (%)'}
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="rainProb" name="Rain %" fill="#19C7D8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </BentoGrid>

          {/* 7-Day Forecast List */}
          <GlassCard className="overflow-hidden">
            <div className="border-b border-[#087CA7]/10 px-5 py-4 dark:border-white/10">
              <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? '7 రోజుల వాతావరణ అంచనా' : '7-Day Forecast'}
              </h2>
            </div>
            <div className="divide-y divide-[#087CA7]/10 dark:divide-white/10">
              {data.daily.map((d, idx) => (
                <div
                  key={d.date}
                  className="grid grid-cols-12 items-center gap-2 px-5 py-3.5 text-sm"
                >
                  <div className="col-span-4 sm:col-span-3">
                    <div className="font-bold text-[#071B35] dark:text-[#eef7fb]">
                      {formatDayShort(d.date, lang, idx)}
                    </div>
                    <div className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
                      {wmoCondition(d.weatherCode, lang).label}
                    </div>
                  </div>
                  <div className="col-span-2 flex justify-center sm:col-span-1">
                    <WeatherIcon code={d.weatherCode} className="h-6 w-6" />
                  </div>
                  <div className="col-span-3 text-xs font-semibold tabular-nums text-[#087CA7] dark:text-[#7de6f0] sm:col-span-3">
                    {d.rainProbPct ?? 0}% · {d.precipSumMm.toFixed(1)} mm
                  </div>
                  <div className="hidden text-xs text-[#637989] sm:col-span-2 sm:flex sm:items-center sm:gap-2 dark:text-[#8fb0c4]">
                    <span>UV {d.uvMax !== null ? d.uvMax.toFixed(0) : '—'}</span>
                    <span>·</span>
                    <span>{d.windMaxKmh !== null ? Math.round(d.windMaxKmh) : '—'} km/h</span>
                  </div>
                  <div className="col-span-3 text-right font-bold tabular-nums text-[#071B35] dark:text-[#eef7fb] sm:col-span-3">
                    <span>{Math.round(d.tempMaxC)}°</span>
                    <span className="ml-2 font-medium text-[#637989] dark:text-[#8fb0c4]">
                      {Math.round(d.tempMinC)}°
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#087CA7]/10 bg-[#E7F8FA]/40 px-5 py-3 text-xs text-[#637989] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#8fb0c4]">
              <span className="inline-flex items-center gap-1.5">
                <Sunrise className="h-3.5 w-3.5 text-amber-500" />
                {formatClock(data.current.sunrise)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sunset className="h-3.5 w-3.5 text-orange-500" />
                {formatClock(data.current.sunset)}
              </span>
              <span>Model: Open-Meteo (Asia/Kolkata)</span>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 2: RAIN INTELLIGENCE */}
      {data && tab === 'rain' && (
        <div className="space-y-6">
          <BentoGrid>
            <GlassCard className="p-6 lg:col-span-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
                {te ? 'రాబోయే 7 రోజుల అంచనా' : '7-Day Estimated Rain'}
              </div>
              <div className="mt-2 text-3xl font-extrabold tabular-nums text-[#071B35] dark:text-[#eef7fb]">
                {dailyRainSummary.total7d.toFixed(1)} mm
              </div>
              <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'మోడల్ అంచనా మాత్రమే — ఖచ్చితమైన హామీ కాదు.'
                  : 'Forecast estimate only — actual rainfall may vary locally.'}
              </p>
            </GlassCard>

            <GlassCard className="p-6 lg:col-span-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#087CA7] dark:text-[#19C7D8]">
                {te ? 'గరిష్ట వర్షపు అవకాశం' : 'Peak Rain Chance'}
              </div>
              <div className="mt-2 text-3xl font-extrabold tabular-nums text-[#087CA7] dark:text-[#19C7D8]">
                {dailyRainSummary.maxProb}%
              </div>
              <p className="mt-1 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {dailyRainSummary.wetDays} {te ? 'రోజులలో వర్ష సూచన' : 'days with rain signal'}
              </p>
            </GlassCard>

            <GlassCard className="flex flex-col justify-between p-6 lg:col-span-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-[#2dd4bf]">
                  {te ? 'RWH కాలిక్యులేటర్' : 'Harvesting Potential'}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">
                  {te
                    ? 'మీ ఇంటి పైకప్పు విస్తీర్ణంతో ఎన్ని లీటర్ల వర్షపు నీరు సేకరించవచ్చో తెలుసుకోండి.'
                    : 'Calculate annual rainwater capture from your roof area inside Learn.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('awareness')}
                className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-2xl bg-[#E7F8FA] px-4 text-xs font-bold text-[#087CA7] dark:bg-[#087CA7]/25 dark:text-[#7de6f0] cursor-pointer"
              >
                {te ? 'RWH ల్యాబ్ తెరవండి →' : 'Open RWH Calculator →'}
              </button>
            </GlassCard>
          </BentoGrid>

          {/* Daily Rainfall Bars */}
          <GlassCard className="p-6">
            <h2 className="mb-1 text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
              {te ? 'రోజువారీ వర్షపాతం అంచనా (మి.మీ.)' : 'Daily Rainfall Estimate (mm)'}
            </h2>
            <p className="mb-4 text-xs text-[#637989] dark:text-[#8fb0c4]">
              {te ? 'Open-Meteo అంచనా — గ్యారంటీ కాదు' : 'Estimated precipitation from Open-Meteo regional model'}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.daily.map((d, i) => ({
                    day: formatDayShort(d.date, lang, i),
                    mm: Number(d.precipSumMm.toFixed(1)),
                    prob: d.rainProbPct ?? 0,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis unit="mm" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="mm" name="Est. Rainfall (mm)" fill="#087CA7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Monthly Historical Rainfall Trend */}
          <GlassCard className="p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                  {te ? 'నెలవారీ చారిత్రక వర్షపాతం' : 'Monthly Historical Rainfall Trend'}
                </h2>
                <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                  {monthlyHistory && monthlyHistory.length > 0
                    ? `Open-Meteo ERA5 Archive · Calendar year ${monthlyHistory[0].year}`
                    : te
                    ? 'ఇంటర్నెట్ అందుబాటులో ఉన్నప్పుడు ERA5 ఆర్కైవ్ డేటా లోడ్ అవుతుంది.'
                    : 'Fetched from Open-Meteo ERA5 archive when online.'}
                </p>
              </div>
              {monthlyHistory && <GlassStatusChip label="ERA5 Archive" tone="ocean" />}
            </div>

            {loadingHistory && !monthlyHistory ? (
              <p className="py-10 text-center text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te ? 'చారిత్రక వర్షపాతం లోడ్ అవుతోంది…' : 'Loading monthly rainfall history…'}
              </p>
            ) : monthlyHistory && monthlyHistory.length > 0 ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis unit="mm" tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="totalMm" name="Total Rainfall (mm)" fill="#19C7D8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'నెలవారీ చారిత్రక డేటా ప్రస్తుతం అందుబాటులో లేదు.'
                  : 'Monthly historical archive is unavailable offline or temporarily unreachable.'}
              </p>
            )}
          </GlassCard>

          {/* Monsoon Awareness & Groundwater Recharge */}
          <BentoGrid>
            <GlassCard className="space-y-2.5 p-6 lg:col-span-6">
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'విశాఖ రుతుపవన అవగాహన' : 'Visakhapatnam Monsoon Awareness'}
              </h3>
              <p className="text-xs leading-relaxed text-[#637989] dark:text-[#9cb6c7]">
                {te
                  ? 'విశాఖపట్నంకు నైరుతి రుతుపవనాలు (జూన్–సెప్టెంబర్) మరియు ఈశాన్య రుతుపవనాలు (అక్టోబర్–డిసెంబర్) రెండింటి వల్ల వర్షపాతం లభిస్తుంది. అక్టోబర్–నవంబర్ కాలంలో బంగాళాఖాతం తుఫానుల పట్ల IMD హెచ్చరికలను అనుసరించండి.'
                  : 'Visakhapatnam receives rainfall across both the Southwest Monsoon (Jun–Sep) and the Northeast / retreating monsoon (Oct–Dec). Bay of Bengal cyclones peak around Oct–Nov — always rely on official IMD bulletins.'}
              </p>
              <ul className="space-y-1.5 pt-1 text-xs text-[#142D40] dark:text-[#eef7fb]">
                <li>• {te ? 'వర్షానికి ముందే పైకప్పు & గొట్టాల ఆకులను శుభ్రం చేయండి.' : 'Clean roof gutters and mesh filters before the first monsoon showers.'}</li>
                <li>• {te ? 'మొదటి 5–10 నిమిషాల వర్షపు నీటిని ఫస్ట్-ఫ్లష్ ద్వారా వదిలేయండి.' : 'Divert the first 5–10 minutes of runoff via a first-flush valve.'}</li>
                <li>• {te ? 'సంప్/ఓవర్‌హెడ్ ట్యాంక్ మూతలను గట్టిగా మూసి ఉంచండి.' : 'Keep underground sump lids sealed above ground-level drainage.'}</li>
              </ul>
            </GlassCard>

            <GlassCard className="space-y-2.5 p-6 lg:col-span-6">
              <h3 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'భూగర్భ జల రీఛార్జ్' : 'Groundwater Recharge Education'}
              </h3>
              <p className="text-xs leading-relaxed text-[#637989] dark:text-[#9cb6c7]">
                {te
                  ? 'వర్షపు నీరు కాంక్రీట్ రోడ్లపై వృథా కాకుండా రీఛార్జ్ గుంతలు (Recharge Pits) లేదా పెర్కోలేషన్ ట్రెంచ్‌ల ద్వారా భూమిలోకి ఇంకిస్తే వేసవిలో బోర్‌వెల్ నీటి మట్టం మెరుగవుతుంది.'
                  : 'Channeling filtered rooftop rainwater into recharge pits or percolation trenches slows runoff and supports local shallow aquifers, reducing borewell stress in summer.'}
              </p>
              <div className="rounded-2xl bg-[#E7F8FA]/70 p-3.5 text-xs text-[#142D40] dark:bg-white/5 dark:text-[#eef7fb]">
                <strong className="font-bold">
                  {te ? 'భద్రతా సూచన: ' : 'Safety note: '}
                </strong>
                {te
                  ? 'వాహనాల నూనె, సబ్బు నీరు లేదా డ్రైనేజ్ నీటిని ఎప్పుడూ రీఛార్జ్ గుంతలోకి పంపకండి.'
                  : 'Never route sewage, soap water, or oily driveway runoff into groundwater recharge structures.'}
              </div>
            </GlassCard>
          </BentoGrid>
        </div>
      )}

      {/* TAB 3: ALERTS & WATER CONNECTION */}
      {tab === 'alerts' && (
        <div className="space-y-6">
          {/* Official Warning Sources (Never Fabricated) */}
          <GlassCard strong className="space-y-4 p-6">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#071B35] text-[#19C7D8]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                  {te ? 'అధికారిక IMD హెచ్చరిక వనరులు' : 'Official Severe Weather Warnings (Authoritative Sources)'}
                </h2>
                <p className="text-xs leading-relaxed text-[#637989] dark:text-[#9cb6c7]">
                  {te
                    ? 'ఈ వెబ్/ఆఫ్‌లైన్ యాప్ అధికారిక IMD హెచ్చరికలను కల్పించదు. బ్రౌజర్ CORS పరిమితుల వల్ల ప్రత్యక్ష IMD ఫీడ్‌ను నేరుగా పొందలేము — తుఫాను, భారీ వర్షం, వడగాల్పు హెచ్చరికల కోసం దిగువ అధికారిక వెబ్‌సైట్‌లను చూడండి.'
                    : 'Vizag Aqua never fabricates official cyclone, heatwave, or heavy-rain warnings. Because this app is 100% backend-free and official IMD CAP/RSS bulletins require direct portal access, verify severe weather alerts from these authoritative sources:'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {OFFICIAL_ALERT_SOURCES.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="va-bento-interactive flex flex-col justify-between gap-2 rounded-2xl border border-[#087CA7]/20 bg-white/80 p-4 transition hover:border-[#087CA7]/50 dark:border-white/15 dark:bg-white/5"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                        {src.name}
                      </span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
                    </div>
                    <p className="text-[11px] font-semibold text-[#087CA7] dark:text-[#7de6f0]">
                      {src.org}
                    </p>
                    <p className="text-xs leading-relaxed text-[#637989] dark:text-[#8fb0c4]">
                      {src.scope}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </GlassCard>

          {/* Forecast-derived Educational Water Advisories */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'వాతావరణం + నీటి పొదుపు సూచనలు' : 'Weather + Water Connection (Educational)'}
              </h2>
              <GlassStatusChip
                label={te ? 'అధికారిక IMD హెచ్చరిక కాదు' : 'Not an official IMD warning'}
                tone="neutral"
              />
            </div>

            {!data ? (
              <GlassCard className="p-6 text-xs text-[#637989] dark:text-[#8fb0c4]">
                {te
                  ? 'వాతావరణ డేటా లోడ్ అయిన తర్వాత సూచనలు కనిపిస్తాయి.'
                  : 'Connect online to load forecast-based water conservation advisories.'}
              </GlassCard>
            ) : advisories.length === 0 ? (
              <GlassCard className="flex items-start gap-3 p-5 text-xs text-[#142D40] dark:text-[#eef7fb]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#087CA7] dark:text-[#19C7D8]" />
                <div>
                  <p className="font-bold">
                    {te ? 'సాధారణ వాతావరణ పరిస్థితులు' : 'Moderate forecast conditions'}
                  </p>
                  <p className="mt-0.5 text-[#637989] dark:text-[#8fb0c4]">
                    {te
                      ? 'ప్రస్తుత మోడల్ అంచనాలలో తీవ్ర వర్షం, వేడి లేదా బలమైన గాలుల సూచనలు లేవు. రోజువారీ నీటి పొదుపు కొనసాగించండి.'
                      : 'No heavy rain, extreme heat, or high-wind thresholds triggered in the current Open-Meteo model. Continue everyday conservation.'}
                  </p>
                </div>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {advisories.map((adv) => (
                  <GlassCard key={adv.id} className="space-y-2.5 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                        {adv.kind === 'heat' ? (
                          <Thermometer className="h-4 w-4 text-amber-500" />
                        ) : adv.kind === 'wind' ? (
                          <Wind className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-[#087CA7] dark:text-[#19C7D8]" />
                        )}
                        <span>{te ? adv.titleTe : adv.titleEn}</span>
                      </div>
                      <GlassStatusChip
                        label={adv.severity}
                        tone={adv.severity === 'caution' ? 'warning' : 'ocean'}
                      />
                    </div>
                    <p className="text-xs leading-relaxed text-[#637989] dark:text-[#9cb6c7]">
                      {te ? adv.detailTe : adv.detailEn}
                    </p>
                    <div className="rounded-2xl bg-[#E7F8FA]/70 p-3 text-xs font-medium text-[#142D40] dark:bg-white/5 dark:text-[#eef7fb]">
                      {te ? adv.actionTe : adv.actionEn}
                    </div>
                    <p className="text-[11px] text-[#637989] dark:text-[#8fb0c4]">
                      {te ? adv.basisTe : adv.basisEn} · {te ? 'విద్యాపరమైన సూచన మాత్రమే' : 'Educational tip only (non-official)'}
                    </p>
                  </GlassCard>
                ))}
              </div>
            )}

            <p className="text-xs text-[#637989] dark:text-[#8fb0c4]">
              {te
                ? 'గమనిక: వాతావరణ అంచనాల ఆధారంగా మీ వీధిలో మునిసిపల్ నీటి సరఫరా సమయాన్ని మేము అంచనా వేయము.'
                : 'Note: Weather forecasts are used solely for conservation & preparedness education and do not indicate live municipal water supply hours.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
