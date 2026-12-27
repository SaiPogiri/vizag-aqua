import type {
  DailyForecastPoint,
  GeocodingResult,
  HourlyForecastPoint,
  MonthlyRainfallPoint,
  WeatherLocation,
  WeatherPayload,
  WeatherProvider,
} from '../types/weather';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function wmoCondition(
  code: number,
  lang: 'en' | 'te',
): { label: string; group: 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'storm' } {
  const te = lang === 'te';
  if (code === 0) return { label: te ? 'స్పష్టమైన ఆకాశం' : 'Clear sky', group: 'clear' };
  if (code === 1) return { label: te ? 'ఎక్కువగా స్పష్టంగా' : 'Mainly clear', group: 'clear' };
  if (code === 2) return { label: te ? 'పాక్షికంగా మేఘావృతం' : 'Partly cloudy', group: 'partly' };
  if (code === 3) return { label: te ? 'మేఘావృతం' : 'Overcast', group: 'cloudy' };
  if (code === 45 || code === 48) return { label: te ? 'పొగమంచు' : 'Foggy', group: 'fog' };
  if (code >= 51 && code <= 57) return { label: te ? 'చినుకులు' : 'Drizzle', group: 'drizzle' };
  if (code === 61 || code === 80) return { label: te ? 'తేలికపాటి వర్షం' : 'Light rain', group: 'rain' };
  if (code === 63 || code === 81) return { label: te ? 'మధ్యస్థ వర్షం' : 'Moderate rain', group: 'rain' };
  if (code === 65 || code === 82) return { label: te ? 'భారీ వర్షం' : 'Heavy rain', group: 'rain' };
  if (code >= 66 && code <= 67) return { label: te ? 'చల్లని వర్షం' : 'Freezing rain', group: 'rain' };
  if (code >= 95 && code <= 99) return { label: te ? 'ఉరుములతో వర్షం' : 'Thunderstorm', group: 'storm' };
  return { label: te ? 'సాధారణ వాతావరణం' : 'Variable sky', group: 'partly' };
}

export function windCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalized / 45) % 8];
}

interface OpenMeteoForecastResponse {
  current?: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation?: number;
    weather_code: number;
    surface_pressure?: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m?: number[];
    precipitation_probability?: number[];
    precipitation?: number[];
    weather_code?: number[];
    wind_speed_10m?: number[];
    uv_index?: number[];
    is_day?: number[];
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise?: string[];
    sunset?: string[];
    uv_index_max?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
}

interface OpenMeteoArchiveResponse {
  daily?: {
    time: string[];
    precipitation_sum?: (number | null)[];
  };
}

interface OpenMeteoGeoResponse {
  results?: {
    id: number;
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }[];
}

/**
 * Open-Meteo Provider (free, open-source weather model API, zero API key required).
 * Uses ~9 km regional NWP grid model resolution — city/zone level, NOT street-level telemetry.
 */
export class OpenMeteoProvider implements WeatherProvider {
  readonly id = 'open-meteo';
  readonly name = 'Open-Meteo';
  readonly resolutionNote = 'Regional forecast model (~9 km grid). Not street/neighbourhood sensor telemetry.';

  async fetchWeather(location: WeatherLocation, signal?: AbortSignal): Promise<WeatherPayload> {
    const params = new URLSearchParams({
      latitude: location.lat.toFixed(4),
      longitude: location.lng.toFixed(4),
      timezone: 'Asia/Kolkata',
      forecast_days: '7',
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'precipitation',
        'weather_code',
        'surface_pressure',
        'wind_speed_10m',
        'wind_direction_10m',
        'wind_gusts_10m',
      ].join(','),
      hourly: [
        'temperature_2m',
        'relative_humidity_2m',
        'precipitation_probability',
        'precipitation',
        'weather_code',
        'wind_speed_10m',
        'uv_index',
        'is_day',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
        'uv_index_max',
        'precipitation_sum',
        'precipitation_probability_max',
        'wind_speed_10m_max',
      ].join(','),
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Open-Meteo returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as OpenMeteoForecastResponse;
    if (!json.current || !json.hourly || !json.daily) {
      throw new Error('Incomplete forecast payload from Open-Meteo');
    }

    // Find current hour index inside hourly array for current UV index & next-24h slice
    const currentHourPrefix = json.current.time.slice(0, 13);
    const startIdx = Math.max(
      0,
      json.hourly.time.findIndex((t) => t.slice(0, 13) >= currentHourPrefix),
    );
    const currentUv = json.hourly.uv_index?.[startIdx] ?? null;

    const hourly: HourlyForecastPoint[] = json.hourly.time
      .slice(startIdx, startIdx + 24)
      .map((time, offset) => {
        const i = startIdx + offset;
        return {
          time,
          tempC: json.hourly?.temperature_2m[i] ?? 0,
          rainProbPct: json.hourly?.precipitation_probability?.[i] ?? null,
          precipMm: json.hourly?.precipitation?.[i] ?? 0,
          humidityPct: json.hourly?.relative_humidity_2m?.[i] ?? null,
          windKmh: json.hourly?.wind_speed_10m?.[i] ?? null,
          weatherCode: json.hourly?.weather_code?.[i] ?? 0,
          isDay: (json.hourly?.is_day?.[i] ?? 1) === 1,
        };
      });

    const daily: DailyForecastPoint[] = json.daily.time.map((date, i) => ({
      date,
      weatherCode: json.daily?.weather_code[i] ?? 0,
      tempMaxC: json.daily?.temperature_2m_max[i] ?? 0,
      tempMinC: json.daily?.temperature_2m_min[i] ?? 0,
      rainProbPct: json.daily?.precipitation_probability_max?.[i] ?? null,
      precipSumMm: json.daily?.precipitation_sum?.[i] ?? 0,
      windMaxKmh: json.daily?.wind_speed_10m_max?.[i] ?? null,
      uvMax: json.daily?.uv_index_max?.[i] ?? null,
      sunrise: json.daily?.sunrise?.[i] ?? null,
      sunset: json.daily?.sunset?.[i] ?? null,
    }));

    return {
      providerId: this.id,
      providerName: this.name,
      providerResolutionNote: this.resolutionNote,
      location,
      fetchedAt: new Date().toISOString(),
      current: {
        tempC: json.current.temperature_2m,
        feelsLikeC: json.current.apparent_temperature,
        humidityPct: json.current.relative_humidity_2m,
        windKmh: json.current.wind_speed_10m,
        windDirectionDeg: json.current.wind_direction_10m,
        windGustsKmh: json.current.wind_gusts_10m ?? null,
        pressureHpa: json.current.surface_pressure ?? null,
        precipitationMm: json.current.precipitation ?? null,
        uvIndex: currentUv,
        weatherCode: json.current.weather_code,
        isDay: json.current.is_day === 1,
        sunrise: daily[0]?.sunrise ?? null,
        sunset: daily[0]?.sunset ?? null,
        observedAt: json.current.time,
      },
      hourly,
      daily,
      monthlyHistory: null,
    };
  }

  /** Fetches the last complete calendar year of daily precipitation from Open-Meteo ERA5 archive. */
  async fetchMonthlyHistory(
    lat: number,
    lng: number,
    signal?: AbortSignal,
  ): Promise<MonthlyRainfallPoint[] | null> {
    const now = new Date();
    const lastFullYear = Math.min(now.getUTCFullYear() - 1, 2025);
    const params = new URLSearchParams({
      latitude: lat.toFixed(4),
      longitude: lng.toFixed(4),
      start_date: `${lastFullYear}-01-01`,
      end_date: `${lastFullYear}-12-31`,
      daily: 'precipitation_sum',
      timezone: 'Asia/Kolkata',
    });
    const url = `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const json = (await res.json()) as OpenMeteoArchiveResponse;
    const times = json.daily?.time ?? [];
    const sums = json.daily?.precipitation_sum ?? [];
    if (times.length === 0) return null;

    const buckets = new Array<number>(12).fill(0);
    times.forEach((dateStr, idx) => {
      const m = Number(dateStr.slice(5, 7)) - 1;
      const val = sums[idx];
      if (m >= 0 && m < 12 && typeof val === 'number' && !Number.isNaN(val)) {
        buckets[m] += val;
      }
    });

    return buckets.map((total, idx) => ({
      month: MONTH_LABELS[idx],
      monthIndex: idx,
      totalMm: Math.round(total * 10) / 10,
      year: lastFullYear,
    }));
  }

  /** Searches places via free Open-Meteo Geocoding API (no API key). */
  async searchLocations(query: string, signal?: AbortSignal): Promise<GeocodingResult[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];
    const params = new URLSearchParams({
      name: trimmed,
      count: '6',
      language: 'en',
      format: 'json',
    });
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`, {
      signal,
    });
    if (!res.ok) return [];
    const json = (await res.json()) as OpenMeteoGeoResponse;
    return (json.results ?? []).map((r) => ({
      id: `GEO-${r.id}`,
      name: r.name,
      admin1: r.admin1,
      country: r.country,
      lat: r.latitude,
      lng: r.longitude,
    }));
  }
}

export const defaultWeatherProvider: WeatherProvider = new OpenMeteoProvider();
