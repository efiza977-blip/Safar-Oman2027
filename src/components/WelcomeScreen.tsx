import { ArrowRight, Compass, Globe, Moon, ShoppingBasket, Sun } from 'lucide-react';
import type { Language, ThemeMode } from '../types';
import { UI_COPY } from '../i18n/translations';
import { SadeeqtiAvatar } from './SadeeqtiAvatar';
import { ImageWithFallback } from './ImageWithFallback';

const SAFAR_BRAND_EMBLEM_URL = '/src/assets/images/safar_brand_emblem_1795791147893.jpg';

interface WelcomeScreenProps {
  lang: Language;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onSelectDoor: (door: 'explore' | 'shop') => void;
}

export function WelcomeScreen({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onSelectDoor,
}: WelcomeScreenProps) {
  const t = UI_COPY[lang];
  const w = t.welcome;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2EA] text-[#1D1B18] dark:bg-[#0D1112] dark:text-[#F4EFE6] transition-colors duration-200">
      {/* Minimal Top Bar with Brand, Dark/Light & Language Toggle */}
      <header className="px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between gap-3 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#B56E37]/50 bg-[#0E4D52] shrink-0">
            <ImageWithFallback
              src={SAFAR_BRAND_EMBLEM_URL}
              alt={t.brandName}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-display-serif text-xl sm:text-2xl font-bold text-[#0E4D52] dark:text-[#5DC2C9] truncate">
            {t.brandName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? t.theme.toggleToDark : t.theme.toggleToLight}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-2xl border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:text-[#F4EFE6] cursor-pointer transition-colors"
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5 text-[#0E4D52]" />
            ) : (
              <Sun className="w-5 h-5 text-[#E4B887]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-base font-semibold text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#151C1E] dark:hover:bg-[#1B2326] dark:text-[#F4EFE6] cursor-pointer transition-colors"
          >
            <Globe className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
            <span>{t.langSwitchLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Centered Dual-Door Choice */}
      <main className="flex-1 flex flex-col justify-center max-w-4xl w-full mx-auto px-4 sm:px-6 pb-10 pt-2 space-y-7">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <SadeeqtiAvatar size="lg" lang={lang} />
          </div>
          <h1 className="font-display-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1D1B18] dark:text-[#F4EFE6] leading-tight [text-wrap:balance]">
            {w.title}
          </h1>
          <p className="text-base sm:text-lg text-[#5C554C] dark:text-[#BDB4A6] max-w-xl mx-auto leading-relaxed">
            {w.subtitle}
          </p>
        </div>

        {/* Exactly Two Big Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onSelectDoor('explore')}
            className="group text-start rounded-3xl bg-white dark:bg-[#151C1E] border-2 border-[#0E4D52]/20 dark:border-[#5DC2C9]/25 hover:border-[#0E4D52] dark:hover:border-[#5DC2C9] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center">
                <Compass className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {w.exploreTitle}
                </h2>
                <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                  {w.exploreDesc}
                </p>
              </div>
            </div>

            <div className="min-h-[48px] w-full inline-flex items-center justify-between gap-3 px-5 py-3 rounded-2xl bg-[#0E4D52] group-hover:bg-[#093539] dark:bg-[#146B72] dark:group-hover:bg-[#197F87] text-white text-base font-semibold transition-colors">
              <span>{w.exploreCta}</span>
              <ArrowRight className="w-5 h-5 rtl:rotate-180 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectDoor('shop')}
            className="group text-start rounded-3xl bg-white dark:bg-[#151C1E] border-2 border-[#B56E37]/25 dark:border-[#E4B887]/25 hover:border-[#B56E37] dark:hover:border-[#E4B887] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#B56E37]/12 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center">
                <ShoppingBasket className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {w.shopTitle}
                </h2>
                <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                  {w.shopDesc}
                </p>
              </div>
            </div>

            <div className="min-h-[48px] w-full inline-flex items-center justify-between gap-3 px-5 py-3 rounded-2xl bg-[#B56E37] group-hover:bg-[#9E5E2D] text-white text-base font-semibold transition-colors">
              <span>{w.shopCta}</span>
              <ArrowRight className="w-5 h-5 rtl:rotate-180 shrink-0" />
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
