import React from 'react';
import { ArrowRight, CloudRain, Droplets, RefreshCw, WifiOff } from 'lucide-react';
import { wmoCondition } from '../../services/weatherProviders';
import { ageMinutes } from '../../services/weatherService';
import type { Language } from '../../types/v2';
import type { WeatherLoadResult } from '../../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface WeatherCompactCardProps {
  lang: Language;
  result: WeatherLoadResult | null;
  loading: boolean;
  onOpenWeather: () => void;
  onRefresh: () => void;
  className?: string;
}

/**
 * Neutral frosted liquid-glass weather tile designed for the asymmetrical Bento grid.
 */
export const WeatherCompactCard: React.FC<WeatherCompactCardProps> = ({
  lang,
  result,
  loading,
  onOpenWeather,
  onRefresh,
  className = '',
}) => {
  const te = lang === 'te';
  const data = result?.data ?? null;
  const todayRainProb = data?.daily[0]?.rainProbPct ?? null;
  const conditionLabel = data ? wmoCondition(data.current.weatherCode, lang).label : '';
  const isStaleOrOffline = result?.status === 'stale' || result?.status === 'offline_cached';

  return (
    <div
      className={`va-glass va-bento-interactive flex h-full flex-col justify-between gap-4 rounded-[24px] p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={onOpenWeather}
          className="va-press flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
        >
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-[#087CA7] shadow-[0_0_24px_rgba(0,240,255,0.16)] dark:border-cyan-300/25 dark:bg-cyan-400/12 dark:text-[#00F0FF]">
            {data ? (
              <WeatherIcon code={data.current.weatherCode} isDay={data.current.isDay} className="h-6 w-6" />
            ) : (
              <CloudRain className="h-6 w-6" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {loading && !data ? (
              <>
                <div className="text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">
                  {te ? 'వాతావరణం లోడ్ అవుతోంది…' : 'Loading weather…'}
                </div>
                <div className="text-xs text-[#667085] dark:text-[#9a9aa6]">Open-Meteo</div>
              </>
            ) : data ? (
              <>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-2xl font-extrabold tabular-nums tracking-tight text-[#101828] dark:text-[#f4f4f7]">
                    {Math.round(data.current.tempC)}°C
                  </span>
                  <span className="truncate text-xs font-semibold text-[#344054] dark:text-[#d4d4dc]">
                    {conditionLabel}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-[#667085] dark:text-[#9a9aa6]">
                  {te ? data.location.nameTe : data.location.nameEn}
                  {isStaleOrOffline ? ` · ${te ? 'ఆఫ్‌లైన్' : 'Cached'}` : ` · ${ageMinutes(data.fetchedAt)}m ago`}
                </div>
              </>
            ) : (
              <>
                <div className="text-sm font-bold text-[#101828] dark:text-[#f4f4f7]">
                  {te ? 'వాతావరణం & వర్ష సమాచారం' : 'Aqua Weather & Rain'}
                </div>
                <div className="text-xs text-[#667085] dark:text-[#9a9aa6]">
                  {result?.errorMessage
                    ? te ? 'ఆఫ్‌లైన్ — మళ్లీ ప్రయత్నించండి' : 'Unavailable offline — retry'
                    : te ? 'ప్రత్యక్ష సూచన & RWH సలహాలు' : 'Live Vizag forecast & RWH tips'}
                </div>
              </>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label={te ? 'వాతావరణం రిఫ్రెష్ చేయండి' : 'Refresh weather'}
          className="va-press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 bg-black/[0.03] text-[#101828] hover:bg-black/[0.06] disabled:opacity-50 dark:border-white/12 dark:bg-white/[0.06] dark:text-[#f4f4f7] dark:hover:bg-white/12 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.08] pt-3 text-xs dark:border-white/10">
        <div className="flex flex-wrap items-center gap-3 font-medium text-[#667085] dark:text-[#9a9aa6]">
          {todayRainProb !== null && (
            <span className="inline-flex items-center gap-1 text-[#087CA7] dark:text-[#00F0FF]">
              <CloudRain className="h-3.5 w-3.5" />
              <span className="tabular-nums">{todayRainProb}%</span>
              <span>{te ? 'వర్షం' : 'rain'}</span>
            </span>
          )}
          {data && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Droplets className="h-3.5 w-3.5" />
              {data.current.humidityPct}%
            </span>
          )}
          {isStaleOrOffline && (
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <WifiOff className="h-3 w-3" />
              {result?.status === 'offline_cached' ? 'Offline' : 'Stale'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenWeather}
          className="va-press inline-flex items-center gap-1 font-semibold text-[#101828] hover:text-[#087CA7] dark:text-[#f4f4f7] dark:hover:text-[#00F0FF] cursor-pointer"
        >
          <span>{te ? 'పూర్తి అంచనా' : 'Forecast'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
