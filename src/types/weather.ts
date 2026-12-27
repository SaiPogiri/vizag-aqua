export interface WeatherLocation {
  id: string;
  nameEn: string;
  nameTe: string;
  lat: number;
  lng: number;
  source: 'locality' | 'city' | 'gps' | 'search';
}

export interface CurrentWeather {
  tempC: number;
  feelsLikeC: number;
  humidityPct: number;
  windKmh: number;
  windDirectionDeg: number;
  windGustsKmh: number | null;
  pressureHpa: number | null;
  precipitationMm: number | null;
  uvIndex: number | null;
  weatherCode: number;
  isDay: boolean;
  sunrise: string | null;
  sunset: string | null;
  observedAt: string;
}

export interface HourlyForecastPoint {
  time: string;
  tempC: number;
  rainProbPct: number | null;
  precipMm: number;
  humidityPct: number | null;
  windKmh: number | null;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecastPoint {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  rainProbPct: number | null;
  precipSumMm: number;
  windMaxKmh: number | null;
  uvMax: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface MonthlyRainfallPoint {
  month: string; // e.g. "Jan"
  monthIndex: number; // 0..11
  totalMm: number;
  year: number;
}

export interface WeatherPayload {
  providerId: string;
  providerName: string;
  providerResolutionNote: string;
  location: WeatherLocation;
  fetchedAt: string; // ISO string when successfully fetched
  current: CurrentWeather;
  hourly: HourlyForecastPoint[]; // next 24h
  daily: DailyForecastPoint[]; // 7 days
  monthlyHistory: MonthlyRainfallPoint[] | null;
}

export interface WeatherCacheRecord {
  schemaVersion: 1;
  lastLocationId: string;
  preferredLocation: WeatherLocation | null;
  entries: Record<string, WeatherPayload>; // keyed by location cache key (lat,lng rounded)
}

export interface WeatherLoadResult {
  data: WeatherPayload | null;
  status: 'fresh' | 'cached' | 'stale' | 'offline_cached' | 'error_no_cache';
  errorMessage?: string;
}

export interface WeatherAdvisory {
  id: string;
  kind: 'rain' | 'heavy_rain' | 'heat' | 'dry' | 'wind' | 'thunderstorm' | 'cyclone_ref';
  severity: 'info' | 'advisory' | 'caution';
  titleEn: string;
  titleTe: string;
  detailEn: string;
  detailTe: string;
  actionEn: string;
  actionTe: string;
  isOfficialWarning: false;
  basisEn: string;
  basisTe: string;
}

export interface GeocodingResult {
  id: string;
  name: string;
  admin1?: string;
  country?: string;
  lat: number;
  lng: number;
}

export interface WeatherProvider {
  readonly id: string;
  readonly name: string;
  readonly resolutionNote: string;
  fetchWeather(location: WeatherLocation, signal?: AbortSignal): Promise<WeatherPayload>;
  fetchMonthlyHistory?(
    lat: number,
    lng: number,
    signal?: AbortSignal,
  ): Promise<MonthlyRainfallPoint[] | null>;
  searchLocations?(query: string, signal?: AbortSignal): Promise<GeocodingResult[]>;
}
