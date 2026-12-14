import { ArrowRight, Camera, CloudRain, Compass, Store } from 'lucide-react';
import type { Language, TabId } from '../types';
import { HERO_BANNER_URL } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';
import { ImageWithFallback } from './ImageWithFallback';
import { OfflineMajlisGames } from './OfflineMajlisGames';

const SAFAR_BRAND_EMBLEM_URL = '/src/assets/images/safar_brand_emblem_1795791147893.jpg';

interface HomeTabProps {
  lang: Language;
  isOffline: boolean;
  totalOmr: number;
  onNavigateTab: (tab: TabId) => void;
}

export function HomeTab({ lang, isOffline, totalOmr, onNavigateTab }: HomeTabProps) {
  const t = UI_COPY[lang];
  const home = t.home;

  const coreTools: Array<{
    tab: Exclude<TabId, 'home'>;
    indexLabel: string;
    meta: string;
    title: string;
    description: string;
    actionLabel: string;
    icon: typeof Camera;
  }> = [
    {
      tab: 'scanner',
      indexLabel: '01',
      meta: home.cards.scanner.meta,
      title: home.cards.scanner.title,
      description: home.cards.scanner.desc,
      actionLabel: home.cards.scanner.cta,
      icon: Camera,
    },
    {
      tab: 'planner',
      indexLabel: '02',
      meta: home.cards.planner.meta,
      title: home.cards.planner.title,
      description: home.cards.planner.desc,
      actionLabel: home.cards.planner.cta,
      icon: Compass,
    },
    {
      tab: 'radar',
      indexLabel: '03',
      meta: home.cards.radar.meta,
      title: home.cards.radar.title,
      description: home.cards.radar.desc,
      actionLabel: home.cards.radar.cta,
      icon: CloudRain,
    },
    {
      tab: 'marketplace',
      indexLabel: '04',
      meta: home.cards.marketplace.meta,
      title: home.cards.marketplace.title,
      description: home.cards.marketplace.desc,
      actionLabel: home.cards.marketplace.cta,
      icon: Store,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6 lg:space-y-8">
      {/* Bold Full-Width Luxury Omani Opening Hero */}
      <section
        aria-labelledby="home-hero-heading"
        className="relative rounded-2xl overflow-hidden border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#0D2326]"
      >
        <div className="min-h-[250px] sm:min-h-[310px] lg:min-h-[420px] w-full relative flex items-end">
          <ImageWithFallback
            src={HERO_BANNER_URL}
            alt="Jebel Akhdar terraced mountains and Omani sandstone fort at golden hour"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091A1C]/95 via-[#091A1C]/62 to-[#091A1C]/25" />

          <div className="relative z-10 w-full px-4 py-5 sm:px-7 sm:py-7 lg:px-10 lg:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <div className="max-w-3xl space-y-3 sm:space-y-4">
              {/* Luxury Brand Emblem + Unboxed Kicker */}
              <div className="flex items-center gap-3 sm:gap-3.5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full overflow-hidden border border-[#E4B887]/55 bg-[#091A1C] shrink-0 shadow-md">
                  <ImageWithFallback
                    src={SAFAR_BRAND_EMBLEM_URL}
                    alt={`${t.brandName} emblem`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#E4B887]">
                  {t.brandName} · {home.heroEmblemKicker}
                </div>
              </div>

              <h1
                id="home-hero-heading"
                className="font-display-serif text-[26px] sm:text-4xl lg:text-6xl font-semibold text-white tracking-tight leading-[1.08] [text-wrap:balance]"
              >
                {home.heroTitle}
              </h1>

              <p className="text-xs sm:text-sm lg:text-base text-white/88 leading-relaxed max-w-2xl">
                {home.heroSubtitle}
              </p>

              {/* Two Crisp Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('planner')}
                  className="min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 lg:px-6 py-2 lg:py-2.5 rounded-xl bg-[#B56E37] hover:bg-[#9E5E2D] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>{home.primaryCta}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('scanner')}
                  className="min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 lg:px-6 py-2 lg:py-2.5 rounded-xl bg-white/12 hover:bg-white/22 border border-white/30 text-white text-xs sm:text-sm font-semibold backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>{home.secondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Clean Unboxed Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-[11px] sm:text-xs text-white/85 shrink-0">
              <span>{t.metricZones}</span>
              <span aria-hidden="true">·</span>
              <span>{t.metricArtisans}</span>
              <span aria-hidden="true">·</span>
              <span>{t.metricShade}</span>
              {totalOmr > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#E4B887] font-semibold">
                    {totalOmr.toFixed(3)} {t.currency}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* One Small Row of Three Icon Chips Linking to Core Tabs */}
      <div
        aria-label="Quick destinations"
        className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5"
      >
        <button
          type="button"
          onClick={() => onNavigateTab('planner')}
          className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#0E4D52] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#5DC2C9] text-xs font-semibold transition-colors cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>{home.quickChips.sadeeqti}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('radar')}
          className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#0E4D52] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#5DC2C9] text-xs font-semibold transition-colors cursor-pointer"
        >
          <CloudRain className="w-3.5 h-3.5 shrink-0" />
          <span>{home.quickChips.radar}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('marketplace')}
          className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFE9DF] border border-[#1D1B18]/12 text-[#8B4E20] dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#E4B887] text-xs font-semibold transition-colors cursor-pointer"
        >
          <Store className="w-3.5 h-3.5 shrink-0" />
          <span>{home.quickChips.marketplace}</span>
        </button>
      </div>

      {/* Clean 4-Card Core Tools Overview Grid */}
      <section aria-labelledby="core-tools-heading" className="space-y-3.5 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 pb-3">
          <div className="space-y-1">
            <h2
              id="core-tools-heading"
              className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] tracking-tight"
            >
              {home.toolsHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
              {home.toolsSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {coreTools.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.tab}
                type="button"
                onClick={() => onNavigateTab(card.tab)}
                className="group text-start bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 hover:border-[#0E4D52]/40 dark:hover:border-[#5DC2C9]/45 p-4 lg:p-5 flex flex-col justify-between gap-3.5 lg:gap-5 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="space-y-2.5 lg:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono tabular-nums text-[11px] sm:text-xs text-[#8B4E20] dark:text-[#E4B887] font-semibold">
                      {card.indexLabel} · {card.meta}
                    </span>
                    <Icon className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                  </div>

                  <h3 className="font-display-serif text-lg lg:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-snug">
                    {card.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="pt-2.5 lg:pt-3 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 flex items-center justify-between text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Free 100% Offline Road-Trip Mini-Games Hub */}
      <OfflineMajlisGames lang={lang} isOffline={isOffline} />
    </div>
  );
}
