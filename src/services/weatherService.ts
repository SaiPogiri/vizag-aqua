import { defaultWeatherProvider } from './weatherProviders';
import type {
  GeocodingResult,
  MonthlyRainfallPoint,
  WeatherAdvisory,
  WeatherCacheRecord,
  WeatherLoadResult,
  WeatherLocation,
  WeatherPayload,
  WeatherProvider,
} from '../types/weather';

const CACHE_KEY = 'vizag_aqua_weather_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes fresh
const STALE_THRESHOLD_MS = 60 * 60 * 1000; // > 60 minutes flagged stale
const MAX_CACHE_ENTRIES = 12;

export const VIZAG_CITY_LOCATION: WeatherLocation = {
  id: 'CITY-VIZAG',
  nameEn: 'Visakhapatnam (City Center)',
  nameTe: 'విశాఖపట్నం (నగర కేంద్రం)',
  lat: 17.6868,
  lng: 83.2185,
  source: 'city',
};

export const OFFICIAL_ALERT_SOURCES = [
  {
    name: 'IMD Mausam — Warnings & Nowcast',
    org: 'India Meteorological Department (GoI)',
    url: 'https://mausam.imd.gov.in/',
    scope: 'Official all-India & Andhra Pradesh weather warnings, cyclone bulletins, heatwaves & heavy rain.',
  },
  {
    name: 'IMD Visakhapatnam Cyclone Warning Centre',
    org: 'CWC Visakhapatnam (IMD)',
    url: 'https://mausam.imd.gov.in/visakhapatnam/',
    scope: 'Regional coastal AP & Visakhapatnam port/cyclone warnings and rainfall bulletins.',
  },
  {
    name: 'AP SDMA — State Disaster Management',
    org: 'Andhra Pradesh State Disaster Management Authority',
    url: 'https://apsdma.ap.gov.in/',
    scope: 'District preparedness alerts, cyclone advisories, and emergency contact updates.',
  },
];

function locationKey(lat: number, lng: number): string {
  // Round to ~1 km so adjacent points share cache sensibly without redundant fetches
  return `${lat.toFixed(2)},${lng.toFixed(2)}`;
}

function readCache(): WeatherCacheRecord {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return {
        schemaVersion: 1,
        lastLocationId: VIZAG_CITY_LOCATION.id,
        preferredLocation: null,
        entries: {},
      };
    }
    const parsed = JSON.parse(raw) as WeatherCacheRecord;
    if (parsed && parsed.schemaVersion === 1 && parsed.entries) {
      return parsed;
    }
  } catch {
    // Ignore corrupted cache cleanly
  }
  return {
    schemaVersion: 1,
    lastLocationId: VIZAG_CITY_LOCATION.id,
    preferredLocation: null,
    entries: {},
  };
}

function writeCache(cache: WeatherCacheRecord): void {
  try {
    const keys = Object.keys(cache.entries);
    if (keys.length > MAX_CACHE_ENTRIES) {
      keys
        .sort((a, b) => cache.entries[a].fetchedAt.localeCompare(cache.entries[b].fetchedAt))
        .slice(0, keys.length - MAX_CACHE_ENTRIES)
        .forEach((k) => {
          delete cache.entries[k];
        });
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage quota exceeded or disabled; continue without throwing
  }
}

export function getPreferredWeatherLocation(): WeatherLocation | null {
  return readCache().preferredLocation;
}

export function setPreferredWeatherLocation(location: WeatherLocation | null): void {
  const cache = readCache();
  cache.preferredLocation = location;
  if (location) cache.lastLocationId = location.id;
  writeCache(cache);
}

export function getCachedWeather(location: WeatherLocation): WeatherPayload | null {
  const cache = readCache();
  return cache.entries[locationKey(location.lat, location.lng)] ?? null;
}

export function ageMinutes(iso: string): number {
  const diff = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.round(diff / 60000));
}

export function isWeatherStale(payload: WeatherPayload): boolean {
  return Date.now() - new Date(payload.fetchedAt).getTime() > STALE_THRESHOLD_MS;
}

export class WeatherService {
  constructor(private readonly provider: WeatherProvider = defaultWeatherProvider) {}

  getProviderName(): string {
    return this.provider.name;
  }

  getResolutionNote(): string {
    return this.provider.resolutionNote;
  }

  async loadWeather(
    location: WeatherLocation,
    options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
  ): Promise<WeatherLoadResult> {
    const cache = readCache();
    const key = locationKey(location.lat, location.lng);
    const cached = cache.entries[key] ?? null;
    const online = typeof navigator === 'undefined' ? true : navigator.onLine;

    if (!online) {
      if (cached) {
        return {
          data: { ...cached, location },
          status: 'offline_cached',
        };
      }
      return {
        data: null,
        status: 'error_no_cache',
        errorMessage: 'You are offline and no weather data is cached for this location yet.',
      };
    }

    if (cached && !options.forceRefresh) {
      const ageMs = Date.now() - new Date(cached.fetchedAt).getTime();
      if (ageMs < CACHE_TTL_MS) {
        return {
          data: { ...cached, location },
          status: 'cached',
        };
      }
    }

    try {
      const fresh = await this.provider.fetchWeather(location, options.signal);
      // Preserve existing monthly history for this coordinate if already fetched
      if (cached?.monthlyHistory) {
        fresh.monthlyHistory = cached.monthlyHistory;
      }
      cache.entries[key] = fresh;
      cache.lastLocationId = location.id;
      writeCache(cache);
      return { data: fresh, status: 'fresh' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach weather provider.';
      if (cached) {
        return {
          data: { ...cached, location },
          status: isWeatherStale(cached) ? 'stale' : 'cached',
          errorMessage: msg,
        };
      }
      return {
        data: null,
        status: 'error_no_cache',
        errorMessage: msg,
      };
    }
  }

  async loadMonthlyRainfallHistory(
    location: WeatherLocation,
    signal?: AbortSignal,
  ): Promise<MonthlyRainfallPoint[] | null> {
    const cache = readCache();
    const key = locationKey(location.lat, location.lng);
    const cached = cache.entries[key];
    if (cached?.monthlyHistory && cached.monthlyHistory.length === 12) {
      return cached.monthlyHistory;
    }
    if (!this.provider.fetchMonthlyHistory || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return null;
    }
    try {
      const history = await this.provider.fetchMonthlyHistory(location.lat, location.lng, signal);
      if (history && cache.entries[key]) {
        cache.entries[key] = { ...cache.entries[key], monthlyHistory: history };
        writeCache(cache);
      }
      return history;
    } catch {
      return null;
    }
  }

  async searchLocations(query: string, signal?: AbortSignal): Promise<GeocodingResult[]> {
    if (!this.provider.searchLocations || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return [];
    }
    try {
      return await this.provider.searchLocations(query, signal);
    } catch {
      return [];
    }
  }
}

export const weatherService = new WeatherService();

/**
 * Generates transparent, educational Weather + Water recommendations strictly from
 * live provider forecast values. NEVER claims to be an official IMD warning or
 * live municipal water supply status.
 */
export function buildWeatherWaterAdvisories(data: WeatherPayload): WeatherAdvisory[] {
  const advisories: WeatherAdvisory[] = [];
  const today = data.daily[0];
  const next3RainMm = data.daily.slice(0, 3).reduce((sum, d) => sum + d.precipSumMm, 0);
  const next7RainMm = data.daily.reduce((sum, d) => sum + d.precipSumMm, 0);
  const maxRainProbToday = today?.rainProbPct ?? 0;
  const maxTempToday = today?.tempMaxC ?? data.current.tempC;
  const maxGusts = Math.max(
    data.current.windGustsKmh ?? 0,
    today?.windMaxKmh ?? 0,
  );
  const hasStormCode = data.daily
    .slice(0, 2)
    .some((d) => d.weatherCode >= 95 && d.weatherCode <= 99);

  if (hasStormCode) {
    advisories.push({
      id: 'adv-storm',
      kind: 'thunderstorm',
      severity: 'caution',
      titleEn: 'Thunderstorm forecast in model data',
      titleTe: 'ఉరుములతో కూడిన వర్షం అంచనా',
      detailEn: 'The forecast model shows thunderstorm weather codes in the next 48 hours. Verify official warnings on IMD Mausam before travel.',
      detailTe: 'రాబోయే 48 గంటల్లో ఉరుములతో వర్షం సూచన ఉంది. అధికారిక హెచ్చరికల కోసం IMD వెబ్‌సైట్ చూడండి.',
      actionEn: 'Disconnect rooftop pumps during lightning and clear roof drains beforehand.',
      actionTe: 'పిడుగుల సమయంలో మోటార్లు ఆపివేసి, పైకప్పు డ్రెయిన్లను ముందే శుభ్రం చేయండి.',
      isOfficialWarning: false,
      basisEn: 'Derived from Open-Meteo WMO code (≥ 95)',
      basisTe: 'Open-Meteo WMO కోడ్ (≥ 95) ఆధారంగా',
    });
  }

  if (next3RainMm >= 25 || (today?.precipSumMm ?? 0) >= 15) {
    advisories.push({
      id: 'adv-heavy-rain',
      kind: 'heavy_rain',
      severity: 'caution',
      titleEn: 'Significant rainfall estimated (3-day window)',
      titleTe: 'భారీ వర్షపాతం అంచనా (3 రోజుల వ్యవధి)',
      detailEn: `Estimated ~${next3RainMm.toFixed(1)} mm rainfall over the next 3 days (forecast estimate, not guaranteed).`,
      detailTe: `రాబోయే 3 రోజుల్లో సుమారు ${next3RainMm.toFixed(1)} మి.మీ. వర్షపాతం అంచనా (గ్యారంటీ కాదు).`,
      actionEn: 'Ensure drinking water storage tanks stay tightly covered, check rooftop drainage, and avoid waterlogging around sump lids.',
      actionTe: 'తాగునీటి ట్యాంకుల మూతలు గట్టిగా మూసి ఉంచండి, డ్రెయిన్లను శుభ్రం చేసి సంప్ వద్ద నీరు నిల్వకుండా చూడండి.',
      isOfficialWarning: false,
      basisEn: `3-day forecast sum: ${next3RainMm.toFixed(1)} mm`,
      basisTe: `3 రోజుల అంచనా: ${next3RainMm.toFixed(1)} మి.మీ.`,
    });
  } else if (maxRainProbToday >= 45 || next3RainMm >= 3) {
    advisories.push({
      id: 'adv-rain-rwh',
      kind: 'rain',
      severity: 'info',
      titleEn: 'Rain expected — check Rainwater Harvesting',
      titleTe: 'వర్షం సూచన — RWH వ్యవస్థను తనిఖీ చేయండి',
      detailEn: `Rain probability up to ${maxRainProbToday}% today (~${(today?.precipSumMm ?? 0).toFixed(1)} mm estimated).`,
      detailTe: `ఈరోజు ${maxRainProbToday}% వర్షపు అవకాశం (~${(today?.precipSumMm ?? 0).toFixed(1)} మి.మీ. అంచనా).`,
      actionEn: 'Inspect rooftop gutters, clear leaf screens, and test the first-flush diverter so clean runoff reaches your recharge pit or tank.',
      actionTe: 'పైకప్పు గొట్టాలు, ఆకుల జాలీలను శుభ్రం చేసి, ఫస్ట్-ఫ్లష్ డైవర్టర్ సిద్ధంగా ఉంచుకోండి.',
      isOfficialWarning: false,
      basisEn: `Today rain chance: ${maxRainProbToday}%`,
      basisTe: `ఈరోజు వర్షపు అవకాశం: ${maxRainProbToday}%`,
    });
  }

  if (maxTempToday >= 35 || data.current.feelsLikeC >= 37) {
    advisories.push({
      id: 'adv-heat',
      kind: 'heat',
      severity: 'advisory',
      titleEn: 'Warm / high heat conditions forecast',
      titleTe: 'అధిక వేడి / ఎండ సూచన',
      detailEn: `High temperature near ${Math.round(maxTempToday)}°C (feels like ${Math.round(data.current.feelsLikeC)}°C right now).`,
      detailTe: `గరిష్ట ఉష్ణోగ్రత ${Math.round(maxTempToday)}°C దగ్గరగా ఉండవచ్చు (ప్రస్తుత ఫీల్ ${Math.round(data.current.feelsLikeC)}°C).`,
      actionEn: 'Keep drinking water cool in covered clay/steel vessels, avoid washing cars with running hoses, and water plants after sunset to cut evaporation.',
      actionTe: 'తాగునీటిని మూతపెట్టిన కుండ/స్టీల్ పాత్రలలో ఉంచండి. మొక్కలకు సాయంత్రం మాత్రమే నీళ్లు పోయండి.',
      isOfficialWarning: false,
      basisEn: `Forecast max ${Math.round(maxTempToday)}°C / feels-like ${Math.round(data.current.feelsLikeC)}°C`,
      basisTe: `గరిష్టం ${Math.round(maxTempToday)}°C / ఫీల్ ${Math.round(data.current.feelsLikeC)}°C`,
    });
  }

  if (maxGusts >= 40) {
    advisories.push({
      id: 'adv-wind',
      kind: 'wind',
      severity: 'advisory',
      titleEn: 'Strong coastal wind gusts forecast',
      titleTe: 'బలమైన గాలుల సూచన',
      detailEn: `Wind speeds/gusts may reach ~${Math.round(maxGusts)} km/h. Always check IMD Visakhapatnam Cyclone Warning Centre for coastal advisories.`,
      detailTe: `గాలుల వేగం ~${Math.round(maxGusts)} కి.మీ./గం. చేరవచ్చు. అధికారిక సమాచారం కోసం IMD విశాఖ కేంద్రాన్ని చూడండి.`,
      actionEn: 'Secure loose rooftop tank lids, solar heaters, and overhead cables before wind picks up.',
      actionTe: 'పైకప్పు ట్యాంక్ మూతలు, సోలార్ హీటర్లు మరియు వదులుగా ఉన్న వస్తువులను సురక్షితంగా కట్టండి.',
      isOfficialWarning: false,
      basisEn: `Peak forecast wind/gust: ${Math.round(maxGusts)} km/h`,
      basisTe: `అంచనా గాలి వేగం: ${Math.round(maxGusts)} కి.మీ./గం.`,
    });
  }

  if (next7RainMm < 2) {
    advisories.push({
      id: 'adv-dry',
      kind: 'dry',
      severity: 'info',
      titleEn: 'Dry 7-day forecast — conserve groundwater',
      titleTe: 'రాబోయే 7 రోజులు పొడి వాతావరణం',
      detailEn: 'Little to no rainfall is estimated this week. This does not indicate actual municipal supply hours.',
      detailTe: 'ఈ వారం వర్షం సూచన తక్కువగా ఉంది. ఇది మునిసిపల్ సరఫరా సమయాన్ని సూచించదు.',
      actionEn: 'Check leaking taps, reuse clean kitchen rinse water for garden soil, and avoid overhead tank overflows to ease borewell demand.',
      actionTe: 'లీక్ అవుతున్న కుళాయిలను సరిచేయండి, బోర్‌వెల్ వాడకాన్ని తగ్గించేందుకు నీటిని పొదుపుగా వాడండి.',
      isOfficialWarning: false,
      basisEn: `7-day forecast total: ${next7RainMm.toFixed(1)} mm`,
      basisTe: `7 రోజుల అంచనా: ${next7RainMm.toFixed(1)} మి.మీ.`,
    });
  }

  return advisories;
}

/** Browser geolocation request — ONLY call after explicit user button click. */
export function requestDeviceCoordinates(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission denied. You can still choose any Vizag locality manually.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('Location request timed out. Please try again or pick a locality manually.'));
        } else {
          reject(new Error('Unable to read device location right now.'));
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  });
}
