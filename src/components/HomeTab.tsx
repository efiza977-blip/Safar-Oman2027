import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CloudRain,
  Compass,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  ShoppingBasket,
  Thermometer,
  WifiOff,
} from 'lucide-react';
import type { ExploreTabId, Language, WeatherZone } from '../types';
import { HERO_BANNER_URL, SME_PRODUCTS } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';
import { fetchLiveOmanWeather } from '../services/openMeteoClient';
import { readCachedWeather, saveWeatherCache } from '../utils/offlineStorage';
import { ImageWithFallback } from './ImageWithFallback';
import { OfflineMajlisGames } from './OfflineMajlisGames';
import { SayItInArabicCard } from './SayItInArabicCard';

const SAFAR_BRAND_EMBLEM_URL = '/src/assets/images/safar_brand_emblem_1795791147893.jpg';
const HOME_SPOT_IDS = ['jebel-akhdar', 'nizwa', 'mabela'];

interface HomeTabProps {
  lang: Language;
  isOffline: boolean;
  totalOmr: number;
  onNavigateTab: (tab: ExploreTabId) => void;
  onOpenShopLocal: () => void;
}

export function HomeTab({
  lang,
  isOffline,
  totalOmr,
  onNavigateTab,
  onOpenShopLocal,
}: HomeTabProps) {
  const t = UI_COPY[lang];
  const home = t.home;
  const radarT = t.radar;
  const shopT = t.shopLocal;
  const isAr = lang === 'ar';

  const [weatherZones, setWeatherZones] = useState<WeatherZone[]>(() => {
    const cached = readCachedWeather();
    return HOME_SPOT_IDS.map((id) => cached[id]).filter(Boolean);
  });
  const [liveLoaded, setLiveLoaded] = useState(false);
  const [lastUpdatedIso, setLastUpdatedIso] = useState<string | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    if (isOffline) {
      setLiveLoaded(false);
      return;
    }
    let cancelled = false;
    setWeatherLoading(true);
    fetchLiveOmanWeather(HOME_SPOT_IDS, false)
      .then((res) => {
        if (cancelled) return;
        setWeatherZones(res.zones);
        setLiveLoaded(Boolean(res.liveLoaded));
        setLastUpdatedIso(res.fetchedAt || res.zones[0]?.updatedAt || new Date().toISOString());
        const existing = readCachedWeather();
        const next = { ...existing };
        res.zones.forEach((z) => {
          next[z.id] = z;
        });
        saveWeatherCache(next);
      })
      .catch(() => {
        if (!cancelled) setLiveLoaded(false);
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOffline]);

  const featuredFinds = SME_PRODUCTS.filter((p) => p.featuredPartner).slice(0, 3);
  const highlightZone = weatherZones[0] ?? null;

  return (
    <div className="space-y-6">
      {/* 1. Clean Hero + Big Primary CTA ("Plan my trip with Sadeeqti") */}
      <section
        aria-labelledby="home-hero-heading"
        className="relative rounded-3xl overflow-hidden border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#0D2326]"
      >
        <div className="min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] w-full relative flex items-end">
          <ImageWithFallback
            src={HERO_BANNER_URL}
            alt="Jebel Akhdar terraced mountains and Omani sandstone fort at golden hour"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091A1C]/95 via-[#091A1C]/65 to-[#091A1C]/25" />

          <div className="relative z-10 w-full px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-[#E4B887]/55 bg-[#091A1C] shrink-0 shadow-md">
                  <ImageWithFallback
                    src={SAFAR_BRAND_EMBLEM_URL}
                    alt={`${t.brandName} emblem`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-sm font-medium text-[#E4B887]">
                  {t.brandName} · {home.heroEmblemKicker}
                </div>
              </div>

              <h1
                id="home-hero-heading"
                className="font-display-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight [text-wrap:balance]"
              >
                {home.heroTitle}
              </h1>

              <p className="text-base text-white/90 leading-relaxed max-w-xl">
                {home.heroSubtitle}
              </p>

              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateTab('planner')}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-[#B56E37] hover:bg-[#9E5E2D] text-white text-base font-semibold transition-colors cursor-pointer"
                >
                  <Compass className="w-5 h-5 shrink-0" />
                  <span>{home.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('radar')}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/14 hover:bg-white/24 border border-white/30 text-white text-base font-semibold backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <CloudRain className="w-5 h-5 shrink-0" />
                  <span>{home.weatherCardCta}</span>
                </button>
              </div>
            </div>

            {totalOmr > 0 && (
              <div className="text-sm font-mono tabular-nums text-[#E4B887] font-semibold shrink-0">
                {totalOmr.toFixed(3)} {t.currency}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Quick 3-Chip Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('planner')}
          className="min-h-[48px] inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#0E4D52] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#5DC2C9] text-sm font-semibold transition-colors cursor-pointer"
        >
          <Compass className="w-4 h-4 shrink-0" />
          <span>{home.quickChips.sadeeqti}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('radar')}
          className="min-h-[48px] inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#0E4D52] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#5DC2C9] text-sm font-semibold transition-colors cursor-pointer"
        >
          <CloudRain className="w-4 h-4 shrink-0" />
          <span>{home.quickChips.radar}</span>
        </button>

        <button
          type="button"
          onClick={onOpenShopLocal}
          className="min-h-[48px] inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#8B4E20] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#E4B887] text-sm font-semibold transition-colors cursor-pointer"
        >
          <ShoppingBasket className="w-4 h-4 shrink-0" />
          <span>{home.quickChips.shop}</span>
        </button>
      </div>

      {/* 3. Live Wadi Radar Weather & Flood Card */}
      <section
        aria-label={home.weatherCardTitle}
        className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
              <CloudRain className="w-4 h-4 shrink-0" />
              <span>{home.weatherCardTitle}</span>
            </div>
            {lastUpdatedIso && liveLoaded ? (
              <div className="text-xs font-mono tabular-nums text-[#5C554C] dark:text-[#BDB4A6]">
                {radarT.lastUpdatedLabel}{' '}
                {new Date(lastUpdatedIso).toLocaleString(isAr ? 'ar-OM' : 'en-GB', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('radar')}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <span>{home.weatherCardCta}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        {isOffline || (!liveLoaded && !weatherLoading) ? (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/60 flex items-center gap-2.5 text-sm text-amber-950 dark:text-amber-100">
            <WifiOff className="w-4 h-4 shrink-0 text-amber-800 dark:text-amber-300" />
            <span>{radarT.map.liveWeatherUnavailable}</span>
          </div>
        ) : weatherLoading && weatherZones.length === 0 ? (
          <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6]">{radarT.syncing}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {weatherZones.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => onNavigateTab('radar')}
                className="text-start p-3.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 hover:border-[#0E4D52]/40 transition-colors space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                    {isAr ? zone.nameAr : zone.nameEn}
                  </span>
                  <span className="font-mono tabular-nums text-lg font-bold text-[#0E4D52] dark:text-[#5DC2C9] shrink-0">
                    {zone.temperatureC.toFixed(0)}°C
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                  {zone.floodRisk === 'low' ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                  )}
                  <span className="truncate">{radarT.floodRiskLabels[zone.floodRisk]}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {highlightZone && liveLoaded && (
          <div className="flex items-center gap-2 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
            <Thermometer className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
            <span>
              {isAr ? highlightZone.safetyAdviceAr : highlightZone.safetyAdviceEn}
            </span>
          </div>
        )}
      </section>

      {/* 4. Say it in Arabic (4 phrases only) */}
      <SayItInArabicCard lang={lang} />

      {/* 5. Authentic Omani Finds Strip linking to Shop Local */}
      <section
        aria-label={home.authenticFindsTitle}
        className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
              {home.authenticFindsTitle}
            </h2>
            <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6]">
              {home.authenticFindsSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenShopLocal}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#B56E37] hover:bg-[#9E5E2D] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <ShoppingBasket className="w-4 h-4 shrink-0" />
            <span>{home.authenticFindsCta}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {featuredFinds.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={onOpenShopLocal}
              className="group text-start rounded-2xl overflow-hidden bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 hover:border-[#B56E37]/50 transition-colors flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFE9DF] dark:bg-[#13191B]">
                <ImageWithFallback
                  src={item.imageUrl}
                  alt={isAr ? item.nameAr : item.nameEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-3.5 space-y-1">
                <div className="text-xs font-medium text-[#8B4E20] dark:text-[#E4B887]">
                  {isAr ? item.regionLabelAr : item.regionLabelEn}
                </div>
                <div className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                  {isAr ? item.nameAr : item.nameEn}
                </div>
                <div className="text-sm font-mono tabular-nums font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                  {shopT.samplePriceLabel}: {item.priceOmr.toFixed(3)} {t.currency}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Always-Free 9999 Emergency Card */}
      <section
        aria-label={radarT.ropCardTitle}
        className="rounded-2xl bg-red-50/85 border border-red-300/80 dark:bg-red-950/40 dark:border-red-700/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-800 dark:text-red-300">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{radarT.ropBadge}</span>
          </div>
          <h2 className="font-display-serif text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
            {radarT.ropCardTitle}
          </h2>
          <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6]">
            {radarT.ropDisclaimer}
          </p>
        </div>

        <a
          href="tel:9999"
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-base font-semibold whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-4 h-4" />
          <span className="font-mono tabular-nums">{radarT.tapToCall} 9999</span>
        </a>
      </section>

      {/* 7. Offline Majlis Games (Lower down on Explore Oman Home, kept completely intact) */}
      <OfflineMajlisGames lang={lang} isOffline={isOffline} />
    </div>
  );
}
