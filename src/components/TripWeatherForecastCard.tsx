import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CloudRain,
  Sun,
  CloudSun,
  CloudLightning,
  RefreshCw,
  Droplets,
  WifiOff,
  MapPin,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { Language, SadeeqGemRecommendation, TripLocationForecast } from '../types';
import { resolveTripLocationsForForecast } from '../data/partnerCatalog';
import { readCachedTripForecast, saveTripForecastCache } from '../utils/offlineStorage';
import { fetchTripForecast3Day } from '../services/openMeteoClient';

interface TripWeatherForecastCardProps {
  lang: Language;
  isOffline: boolean;
  gems: SadeeqGemRecommendation[];
  excludedGemIds: string[];
  startingCity: 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar';
}

function formatDayLabel(dateStr: string, idx: number, isAr: boolean): string {
  if (idx === 0) return isAr ? 'اليوم' : 'Today';
  if (idx === 1) return isAr ? 'غداً' : 'Tomorrow';
  try {
    const dt = new Date(`${dateStr}T12:00:00`);
    return dt.toLocaleDateString(isAr ? 'ar-OM' : 'en-US', {
      weekday: 'short',
    });
  } catch {
    return dateStr;
  }
}

function WeatherCodeIcon({ code }: { code: number }) {
  if (code >= 95) {
    return <CloudLightning className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />;
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />;
  }
  if (code >= 1 && code <= 48) {
    return <CloudSun className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />;
  }
  return <Sun className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />;
}

export function TripWeatherForecastCard({
  lang,
  isOffline,
  gems,
  excludedGemIds,
  startingCity,
}: TripWeatherForecastCardProps) {
  const isAr = lang === 'ar';
  const [collapsed, setCollapsed] = useState(false);

  const targets = useMemo(
    () => resolveTripLocationsForForecast(gems, excludedGemIds, startingCity).slice(0, 3),
    [gems, excludedGemIds, startingCity]
  );

  const cityIdsKey = useMemo(() => targets.map((t) => t.cityId).join(','), [targets]);

  const [forecastByCity, setForecastByCity] = useState<Record<string, TripLocationForecast>>(() =>
    readCachedTripForecast()
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLiveForecast, setHasLiveForecast] = useState(false);
  const [lastUpdatedIso, setLastUpdatedIso] = useState<string | null>(() => {
    const existing = Object.values(readCachedTripForecast())[0];
    return existing?.updatedAt ?? null;
  });

  const fetchForecasts = useCallback(
    async (forceRefresh = false) => {
      if (isOffline || !cityIdsKey) return;
      setLoading(true);
      setError(null);
      try {
        const cityIds = cityIdsKey.split(',').filter(Boolean);
        const data = await fetchTripForecast3Day(cityIds, forceRefresh);
        const list = data.forecasts;
        const ts = data.fetchedAt ?? new Date().toISOString();
        setForecastByCity((prev) => {
          const next = { ...prev };
          list.forEach((item) => {
            next[item.cityId] = item;
          });
          saveTripForecastCache(next);
          return next;
        });
        setHasLiveForecast(Boolean(data.liveLoaded && !data.cached));
        setLastUpdatedIso(ts);
      } catch (err) {
        setHasLiveForecast(false);
        setError(err instanceof Error ? err.message : 'Unable to reach Open-Meteo.');
      } finally {
        setLoading(false);
      }
    },
    [cityIdsKey, isOffline]
  );

  useEffect(() => {
    if (!isOffline) {
      fetchForecasts(false);
    } else {
      setLoading(false);
      setError(null);
      setHasLiveForecast(false);
    }
  }, [fetchForecasts, isOffline]);

  const visibleLocations = useMemo(() => {
    return targets
      .map((target) => {
        const data = forecastByCity[target.cityId];
        return data ? { target, data } : null;
      })
      .filter((x): x is { target: (typeof targets)[number]; data: TripLocationForecast } =>
        Boolean(x)
      );
  }, [targets, forecastByCity]);

  return (
    <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CloudSun className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
          <h3 className="text-sm sm:text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
            {isAr ? 'توقعات طقس الرحلة (٣ أيام)' : 'Trip Weather Forecast'}
          </h3>
          <span className="px-2 py-0.5 rounded bg-[#0E4D52]/10 text-[#0E4D52] dark:bg-[#146B72]/30 dark:text-[#5DC2C9] text-[10px] font-semibold">
            {isAr ? 'بيانات Open-Meteo (٣ أيام)' : '3-Day Open-Meteo'}
          </span>
          {lastUpdatedIso && (
            <span className="font-mono tabular-nums text-[10px] text-[#5C554C] dark:text-[#BDB4A6]">
              {isAr ? 'آخر تحديث:' : 'Last updated:'}{' '}
              {new Date(lastUpdatedIso).toLocaleTimeString(isAr ? 'ar-OM' : 'en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
          {(isOffline || !hasLiveForecast) && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 text-[10px] font-semibold">
              <WifiOff className="w-3 h-3" />
              <span>{isAr ? 'محفوظ أوفلاين' : 'Cached'}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fetchForecasts(true)}
            disabled={loading || isOffline}
            aria-label={isAr ? 'تحديث توقعات الطقس' : 'Refresh forecast'}
            className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-[11px] font-medium text-[#1D1B18] dark:text-[#F4EFE6] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-[#5C554C] dark:text-[#BDB4A6] cursor-pointer"
          >
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {(error || isOffline || (!hasLiveForecast && !loading)) && (
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
              <span>
                {isAr
                  ? 'بيانات الطقس المباشرة غير متوفرة حالياً. لا تعتمد عليها وحدها وتحقق من التنبيهات الرسمية.'
                  : 'Live weather unavailable. Do not rely on this. Check official warnings.'}
              </span>
              {!isOffline && (
                <button
                  type="button"
                  onClick={() => fetchForecasts(true)}
                  className="underline font-semibold whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'إعادة المحاولة' : 'Retry'}
                </button>
              )}
            </div>
          )}

          {loading && visibleLocations.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {targets.map((t) => (
                <div
                  key={t.cityId}
                  className="h-24 rounded-xl bg-[#F6F2EA] dark:bg-[#1B2326] animate-pulse border border-[#1D1B18]/8 dark:border-[#F4EFE6]/10"
                />
              ))}
            </div>
          ) : visibleLocations.length === 0 ? (
            <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
              {isAr
                ? 'لا توجد توقعات مخزنة حالياً لهذه الوجهات. أعد الاتصال لجلب بيانات Open-Meteo.'
                : 'No cached 3-day forecast stored yet. Reconnect online to sync Open-Meteo.'}
            </p>
          ) : (
            <div
              className={`grid grid-cols-1 gap-3 ${
                visibleLocations.length === 1
                  ? ''
                  : visibleLocations.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-3'
              }`}
            >
              {visibleLocations.map(({ target, data }) => {
                const hasRainRisk = data.days.some(
                  (d) => d.precipitationProbMax >= 30 || d.precipitationMm >= 0.5
                );
                const hasHighHeat = data.days.some((d) => d.tempMaxC >= 38);

                return (
                  <div
                    key={data.cityId}
                    className="rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                        <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                          {isAr ? target.matchedPlaceAr : target.matchedPlaceEn}
                        </span>
                      </div>
                      {(hasRainRisk || hasHighHeat) && (
                        <span
                          title={
                            hasRainRisk
                              ? isAr
                                ? 'احتمال أمطار في الوادي'
                                : 'Rain probability — check Wadi Radar'
                              : isAr
                                ? 'حرارة عالية — ظل ١٢-٤'
                                : 'High heat — shade 12–4 PM'
                          }
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300 shrink-0"
                        >
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            {hasRainRisk
                              ? isAr
                                ? 'احتمال مطر'
                                : 'Rain Risk'
                              : isAr
                                ? 'حرارة عالية'
                                : 'Peak Heat'}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Sleek 3-Day Compact Forecast Strip */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {data.days.slice(0, 3).map((day, idx) => (
                        <div
                          key={day.date}
                          className="rounded-lg bg-white dark:bg-[#151C1E] border border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 px-1.5 py-1.5 sm:px-2 space-y-0.5 min-w-0"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-semibold text-[#5C554C] dark:text-[#BDB4A6] truncate">
                              {formatDayLabel(day.date, idx, isAr)}
                            </span>
                            <WeatherCodeIcon code={day.weatherCode} />
                          </div>
                          <div className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {Math.round(day.tempMaxC)}°/{Math.round(day.tempMinC)}°
                          </div>
                          <div className="flex flex-wrap items-center gap-x-1 gap-y-0 font-mono tabular-nums text-[10px] text-[#0E4D52] dark:text-[#5DC2C9]">
                            <Droplets className="w-2.5 h-2.5 shrink-0" />
                            <span>
                              {day.precipitationProbMax}% · {day.precipitationMm.toFixed(1)}mm
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
