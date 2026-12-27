import React from 'react';
import { ArrowRight, CloudRain, Droplets, RefreshCw, WifiOff } from 'lucide-react';
import { wmoCondition } from '../../services/weatherProviders';
import { ageMinutes } from '../../services/weatherService';
import type { Language } from '../../types/v2';
import type { WeatherLoadResult } from '../../types/weather';
import { GlassCard } from '../ui/GlassPrimitives';
import { WeatherIcon } from './WeatherIcon';

interface WeatherCompactCardProps {
  lang: Language;
  result: WeatherLoadResult | null;
  loading: boolean;
  onOpenWeather: () => void;
  onRefresh: () => void;
}

/**
 * Intentionally compact single-row weather snapshot for the Discover page
 * so weather intelligence stays accessible without taking over the home screen.
 */
export const WeatherCompactCard: React.FC<WeatherCompactCardProps> = ({
  lang,
  result,
  loading,
  onOpenWeather,
  onRefresh,
}) => {
  const te = lang === 'te';
  const data = result?.data ?? null;
  const todayRainProb = data?.daily[0]?.rainProbPct ?? null;
  const conditionLabel = data ? wmoCondition(data.current.weatherCode, lang).label : '';
  const isStaleOrOffline = result?.status === 'stale' || result?.status === 'offline_cached';

  return (
    <GlassCard className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5" interactive>
      <button
        type="button"
        onClick={onOpenWeather}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#071B35] to-[#087CA7] text-white shadow-sm">
          {data ? (
            <WeatherIcon code={data.current.weatherCode} isDay={data.current.isDay} className="h-6 w-6" />
          ) : (
            <CloudRain className="h-5 w-5 text-[#19C7D8]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {loading && !data ? (
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'వాతావరణం లోడ్ అవుతోంది…' : 'Loading Vizag weather…'}
              </div>
              <div className="text-xs text-[#637989] dark:text-[#8fb0c4]">Open-Meteo</div>
            </div>
          ) : data ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-lg font-extrabold tabular-nums text-[#071B35] dark:text-[#eef7fb]">
                  {Math.round(data.current.tempC)}°C
                </span>
                <span className="truncate text-xs font-semibold text-[#142D40] dark:text-[#eef7fb]">
                  {conditionLabel}
                </span>
                <span className="truncate text-xs text-[#637989] dark:text-[#8fb0c4]">
                  · {te ? data.location.nameTe : data.location.nameEn}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium text-[#637989] dark:text-[#8fb0c4]">
                {todayRainProb !== null && (
                  <span className="inline-flex items-center gap-1 text-[#087CA7] dark:text-[#7de6f0]">
                    <CloudRain className="h-3 w-3" />
                    {te ? `వర్షం ${todayRainProb}%` : `${todayRainProb}% rain`}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3 w-3" />
                  {data.current.humidityPct}%
                </span>
                {isStaleOrOffline ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                    <WifiOff className="h-3 w-3" />
                    {result?.status === 'offline_cached'
                      ? te ? 'ఆఫ్‌లైన్ క్యాష్' : 'Offline cache'
                      : te ? `${ageMinutes(data.fetchedAt)} ని. క్రితం` : `Stale · ${ageMinutes(data.fetchedAt)}m ago`}
                  </span>
                ) : (
                  <span>
                    {te ? `${ageMinutes(data.fetchedAt)} ని. క్రితం` : `Updated ${ageMinutes(data.fetchedAt)}m ago`}
                  </span>
                )}
              </div>
            </>
          ) : (
            <div>
              <div className="text-sm font-bold text-[#071B35] dark:text-[#eef7fb]">
                {te ? 'ఆక్వా వాతావరణం & వర్ష సమాచారం' : 'Aqua Weather & Rain Intelligence'}
              </div>
              <div className="text-xs text-[#637989] dark:text-[#8fb0c4]">
                {result?.errorMessage
                  ? te ? 'ప్రస్తుతం అందుబాటులో లేదు — మళ్లీ ప్రయత్నించండి' : 'Unavailable offline — tap to retry'
                  : te ? 'ప్రత్యక్ష సూచన & RWH సలహాలు చూడండి' : 'Live Vizag forecast & rainwater readiness'}
              </div>
            </div>
          )}
        </div>
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label={te ? 'వాతావరణం రిఫ్రెష్ చేయండి' : 'Refresh weather'}
          className="grid h-9 w-9 place-items-center rounded-xl border border-[#087CA7]/15 bg-white/75 text-[#142D40] transition hover:border-[#087CA7]/40 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-[#eef7fb] cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={onOpenWeather}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#E7F8FA] px-3 text-xs font-bold text-[#087CA7] transition hover:bg-[#d1f2f7] dark:bg-[#087CA7]/25 dark:text-[#7de6f0] cursor-pointer"
        >
          <span>{te ? 'వాతావరణం' : 'Forecast'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </GlassCard>
  );
};
