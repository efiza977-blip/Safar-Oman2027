import { useEffect, useState } from 'react';
import {
  Home,
  Camera,
  Compass,
  CloudRain,
  Store,
  LayoutDashboard,
  Globe,
  Wifi,
  WifiOff,
  BookOpen,
  ShieldAlert,
  Sun,
  Moon,
  Star,
  Sparkles,
} from 'lucide-react';
import type {
  Language,
  MembershipTier,
  SmeProduct,
  TabId,
  ThemeMode,
  TripPlanItem,
} from './types';
import { HERO_BANNER_URL } from './data/omanData';
import { UI_COPY } from './i18n/translations';
import {
  STORAGE_KEYS,
  getSmeDiscountRate,
  initializeOfflineKnowledgeCache,
  readCachedTripItems,
  readCachedWishlist,
  readMembershipTier,
  safeReadJson,
  safeWriteJson,
  saveMembershipTier,
  saveTripItemsCache,
  saveWishlistCache,
} from './utils/offlineStorage';
import { ImageWithFallback } from './components/ImageWithFallback';
import { HomeTab } from './components/HomeTab';
import { ScannerTab } from './components/ScannerTab';
import { SadeeqPlannerTab } from './components/SadeeqPlannerTab';
import { WadiRadarTab } from './components/WadiRadarTab';
import { MarketplaceTab } from './components/MarketplaceTab';
import {
  MySafarDashboardModal,
  type DashboardSection,
} from './components/MySafarDashboardModal';
import { OfflineCheatSheetModal } from './components/OfflineCheatSheetPanel';
import { SafarPlusModal } from './components/SafarPlusModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { AboutSafetyModal } from './components/AboutSafetyModal';

const TAB_BANNER_CROP: Record<Exclude<TabId, 'home'>, string> = {
  scanner: 'object-[center_20%]',
  planner: 'object-[center_45%]',
  radar: 'object-[center_70%]',
  marketplace: 'object-[center_85%]',
};

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>(() =>
    safeReadJson<ThemeMode>(STORAGE_KEYS.theme, 'light')
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardSection, setDashboardSection] = useState<DashboardSection>('overview');
  const [safarPlusOpen, setSafarPlusOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [membershipTier, setMembershipTier] = useState<MembershipTier>(() =>
    readMembershipTier()
  );
  const [phrasebookModalOpen, setPhrasebookModalOpen] = useState(false);
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);

  const openDashboard = (section: DashboardSection) => {
    setDashboardSection(section);
    setDashboardOpen(true);
  };

  // Automatic localStorage-backed state for Trip Plan & Jebel SME Wishlist
  const [tripItems, setTripItems] = useState<TripPlanItem[]>(() => readCachedTripItems());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readCachedWishlist());

  // Live connectivity + demo simulator toggle for judges
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(() =>
    safeReadJson<boolean>(STORAGE_KEYS.simulatedOffline, false)
  );

  const isOffline = !browserOnline || simulatedOffline;

  useEffect(() => {
    initializeOfflineKnowledgeCache();
  }, []);

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    saveTripItemsCache(tripItems);
  }, [tripItems]);

  useEffect(() => {
    saveWishlistCache(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.simulatedOffline, simulatedOffline);
  }, [simulatedOffline]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    safeWriteJson(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = UI_COPY[lang];
  const totalCount = tripItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalOmr = tripItems.reduce((sum, item) => sum + item.priceOmr * item.quantity, 0);

  const handleSelectMembershipTier = (tier: MembershipTier) => {
    setMembershipTier(tier);
    saveMembershipTier(tier);
    const smeRate = getSmeDiscountRate(tier);
    setTripItems((prev) =>
      prev.map((item) => {
        if (item.type === 'sme') {
          const base = item.originalPriceOmr ?? item.priceOmr;
          return {
            ...item,
            originalPriceOmr: base,
            priceOmr: Number((base * (1 - smeRate)).toFixed(3)),
          };
        }
        return item;
      })
    );
  };

  const handleAddSmeToPlan = (
    product: SmeProduct,
    fulfillmentOption?: { en: string; ar: string }
  ) => {
    const optionEn = fulfillmentOption?.en ?? product.pickupDeliveryOptionsEn[0] ?? '';
    const optionAr = fulfillmentOption?.ar ?? product.pickupDeliveryOptionsAr[0] ?? '';
    const subtitleEn = optionEn ? `${product.artisanEn} · ${optionEn}` : product.artisanEn;
    const subtitleAr = optionAr ? `${product.artisanAr} · ${optionAr}` : product.artisanAr;
    const smeRate = getSmeDiscountRate(membershipTier);
    const discountedPrice = Number((product.priceOmr * (1 - smeRate)).toFixed(3));

    setTripItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? {
                ...i,
                quantity: i.quantity + 1,
                subtitleEn,
                subtitleAr,
                originalPriceOmr: product.priceOmr,
                priceOmr: discountedPrice,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          type: 'sme',
          titleEn: product.nameEn,
          titleAr: product.nameAr,
          subtitleEn,
          subtitleAr,
          priceOmr: discountedPrice,
          originalPriceOmr: product.priceOmr,
          quantity: 1,
          imageUrl: product.imageUrl,
        },
      ];
    });
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddBookingToPlan = (booking: Omit<TripPlanItem, 'quantity'>) => {
    setTripItems((prev) => {
      if (prev.some((i) => i.id === booking.id)) {
        return prev.map((i) => (i.id === booking.id ? { ...booking, quantity: 1 } : i));
      }
      return [...prev, { ...booking, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setTripItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setTripItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleOpenMarketplaceProduct = (productId: string) => {
    setFocusedProductId(productId);
    setActiveTab('marketplace');
  };

  const navItems: { id: TabId; label: string; icon: typeof Camera }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'scanner', label: t.nav.scanner, icon: Camera },
    { id: 'planner', label: t.nav.planner, icon: Compass },
    { id: 'radar', label: t.nav.radar, icon: CloudRain },
    { id: 'marketplace', label: t.nav.marketplace, icon: Store },
  ];

  const renderConnectionControls = (compactMobile = false) => (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg border text-[10.5px] sm:text-[11px] font-medium min-w-0 max-w-full ${
          isOffline
            ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700/60 dark:text-amber-200'
            : 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-700/60 dark:text-emerald-200'
        }`}
      >
        <span
          aria-hidden="true"
          className={`w-2 h-2 rounded-full shrink-0 ${
            isOffline ? 'bg-amber-600 dark:bg-amber-400' : 'bg-emerald-600 dark:bg-emerald-400'
          }`}
        />
        {isOffline ? (
          <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
        ) : (
          <Wifi className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
        )}
        <span className={compactMobile ? 'truncate max-w-[200px] sm:max-w-none' : 'max-w-[260px] xl:max-w-none truncate'}>
          {isOffline ? t.offlineMode.offlineBadge : t.offlineMode.onlineBadge}
        </span>
      </div>

      {browserOnline ? (
        <button
          type="button"
          onClick={() => setSimulatedOffline((prev) => !prev)}
          className={`min-h-[32px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg border text-[10.5px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            simulatedOffline
              ? 'bg-amber-700 hover:bg-amber-800 border-amber-800 text-white'
              : 'bg-white hover:bg-[#EFE9DF] border-[#1D1B18]/15 text-[#1D1B18] dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
          }`}
        >
          <span>
            {simulatedOffline ? t.offlineMode.goOnlineBtn : t.offlineMode.simulateOfflineBtn}
          </span>
        </button>
      ) : (
        <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap">
          {t.offlineMode.deviceOfflineNote}
        </span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-[#F6F2EA] text-[#1D1B18] dark:bg-[#0D1112] dark:text-[#F4EFE6] pb-20 lg:pb-12 transition-colors duration-200">
      {/* Top Bar: Fits phones & tablets cleanly without overflow; full single-row nav on laptops/desktops (lg+) */}
      <header className="safar-top-header sticky top-0 z-30 h-[50px] sm:h-[56px] bg-[#FBF9F5]/95 dark:bg-[#13191B]/95 backdrop-blur-md border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 transition-colors">
        <div className="max-w-7xl mx-auto h-full px-2.5 sm:px-5 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display-serif text-[17px] sm:text-xl lg:text-2xl font-bold tracking-tight text-[#0E4D52] dark:text-[#5DC2C9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandName}
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Tabs on Laptop/Desktop (lg+, 1024px+); mobile & tablet use bottom bar */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center lg:justify-start xl:justify-center gap-3.5 xl:gap-5 h-full min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative h-full inline-flex items-center text-[12.5px] xl:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#0E4D52] dark:text-[#5DC2C9] font-semibold'
                      : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#0E4D52] dark:bg-[#5DC2C9]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Symbol-only Theme Toggle + Language + Safar Plus + Trip Plan Action */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.theme.toggleToDark : t.theme.toggleToLight}
              title={theme === 'light' ? t.theme.toggleToDark : t.theme.toggleToLight}
              className="min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center p-1 sm:p-1.5 rounded-lg border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] shrink-0 cursor-pointer transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0E4D52]" />
              ) : (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E4B887]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
              className="min-h-[32px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-[11px] sm:text-xs font-medium text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Globe className="hidden lg:inline w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
              <span>{t.langSwitchLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setSafarPlusOpen(true)}
              className={`min-h-[32px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                membershipTier === 'explorer'
                  ? 'border-[#B56E37]/40 bg-[#B56E37]/10 hover:bg-[#B56E37]/18 text-[#8B4E20] dark:border-[#E4B887]/40 dark:bg-[#B56E37]/20 dark:hover:bg-[#B56E37]/30 dark:text-[#E4B887]'
                  : 'border-emerald-700/40 bg-emerald-700 hover:bg-emerald-800 text-white dark:border-emerald-500/40 dark:bg-emerald-700 dark:hover:bg-emerald-600'
              }`}
            >
              {membershipTier === 'explorer' ? (
                <Compass className="hidden lg:inline w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="hidden lg:inline w-3.5 h-3.5 shrink-0" />
              )}
              <span className="max-w-[74px] sm:max-w-[120px] lg:max-w-none truncate">
                {membershipTier === 'family'
                  ? t.safarPlus.navBadgeFamily
                  : membershipTier === 'plus'
                    ? t.safarPlus.navBadgePlus
                    : t.safarPlus.navBadgeDefault}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openDashboard('overview')}
              aria-label={t.tripPlanButton}
              className="min-h-[32px] sm:min-h-[36px] inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 lg:px-3 py-1 sm:py-1.5 rounded-lg bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <LayoutDashboard className="hidden lg:inline w-3.5 h-3.5 shrink-0" />
              <span>{t.tripPlanButton}</span>
              <span className="font-mono tabular-nums text-[10px] sm:text-[11px] opacity-90">
                ({totalCount})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Slim Connection Status & Demo Toggle Strip aligned to banner width */}
      <div className="bg-[#FBF9F5] dark:bg-[#13191B] border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 px-3 sm:px-5 lg:px-8 py-1.5 sm:py-2 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          {renderConnectionControls(true)}
          <PWAInstallButton lang={lang} />
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 lg:px-8 pt-3 sm:pt-4 space-y-4 sm:space-y-5">
        {/* Friendly Graceful Offline Banner */}
        {isOffline && (
          <div
            role="region"
            aria-label={t.offlineMode.offlineBadge}
            className="rounded-2xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <WifiOff className="w-5 h-5 text-amber-800 dark:text-amber-300 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                {t.offlineMode.bannerMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPhrasebookModalOpen(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:border-amber-700/60 dark:text-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{t.offlineMode.openPhrasebookBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('planner')}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:border-amber-700/60 dark:text-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                <span>{t.offlineMode.openSavedTripBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:border-amber-700/60 dark:text-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                <span>{t.offlineMode.openSafetyRulesBtn}</span>
              </button>

              {browserOnline && simulatedOffline && (
                <button
                  type="button"
                  onClick={() => setSimulatedOffline(false)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>{t.offlineMode.returnOnlineBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Slimmer Inner-Tab Heritage Banner (full hero + stats appear on Home only) */}
        {activeTab !== 'home' && (
          <section className="relative rounded-2xl overflow-hidden border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#0D2326]">
            <div className="min-h-[120px] sm:min-h-[145px] lg:min-h-[175px] w-full relative flex items-end">
              <ImageWithFallback
                src={HERO_BANNER_URL}
                alt="Jebel Akhdar terraced mountains and Omani sandstone fort at golden hour"
                className={`absolute inset-0 w-full h-full object-cover ${TAB_BANNER_CROP[activeTab]}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091A1C]/92 via-[#091A1C]/58 to-[#091A1C]/20" />

              <div className="relative z-10 w-full px-4 py-3.5 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
                <div className="max-w-2xl space-y-1 sm:space-y-1.5">
                  <div className="text-[11px] sm:text-xs font-medium text-[#E4B887]">{t.heroKicker}</div>
                  <h1 className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-white leading-tight [text-wrap:balance]">
                    {t.tabBanners[activeTab].title}
                  </h1>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-xl">
                    {t.tabBanners[activeTab].subtitle}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active Tab Workspace */}
        {activeTab === 'home' && (
          <HomeTab
            lang={lang}
            isOffline={isOffline}
            totalOmr={totalOmr}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'scanner' && (
          <ScannerTab
            lang={lang}
            isOffline={isOffline}
            onAddSmeToPlan={handleAddSmeToPlan}
            onOpenMarketplaceProduct={handleOpenMarketplaceProduct}
            onOpenSadeeqtiTab={() => setActiveTab('planner')}
          />
        )}
        {activeTab === 'planner' && (
          <SadeeqPlannerTab
            lang={lang}
            isOffline={isOffline}
            membershipTier={membershipTier}
            tripItems={tripItems}
            onAddBookingToPlan={handleAddBookingToPlan}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'radar' && <WadiRadarTab lang={lang} isOffline={isOffline} />}
        {activeTab === 'marketplace' && (
          <MarketplaceTab
            lang={lang}
            isOffline={isOffline}
            membershipTier={membershipTier}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            focusedProductId={focusedProductId}
            onClearFocusedProduct={() => setFocusedProductId(null)}
            onAddSmeToPlan={handleAddSmeToPlan}
          />
        )}

        {/* Footer Strip with Tagline, About & Safety Modal Trigger, and Feedback Pill */}
        <footer className="pt-3 pb-5 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#6B6257] dark:text-[#A49B8D]">
            {t.footerTagline}
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:hover:bg-[#1D2629] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
              <span>{t.aboutSafetyLink}</span>
            </button>

            <button
              type="button"
              onClick={() => openDashboard('feedback')}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:hover:bg-[#1D2629] text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9] shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-[#B56E37] text-[#B56E37] dark:fill-[#E4B887] dark:text-[#E4B887]" />
              <span>{t.feedbackPill}</span>
            </button>
          </div>
        </footer>
      </main>

      {/* Mobile & Portrait Tablet Fixed Bottom 5-Tab Bar (< lg) */}
      <nav
        aria-label="Mobile Navigation"
        className="safar-mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 h-[58px] sm:h-16 bg-[#FBF9F5]/95 dark:bg-[#13191B]/95 backdrop-blur-md border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 grid grid-cols-5 items-center transition-colors"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 sm:gap-1 px-0.5 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0E4D52] dark:text-[#5DC2C9] font-semibold'
                  : 'text-[#5C554C] dark:text-[#BDB4A6]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5 shrink-0" strokeWidth={isActive ? 2.2 : 1.75} />
              <span className="text-[9.5px] sm:text-[11px] leading-tight tracking-tight truncate max-w-full px-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* My Safar Dashboard Modal (Stats, Active Plan, Subscription, SME Cart, Feedback & Community Reviews) */}
      <MySafarDashboardModal
        open={dashboardOpen}
        initialSection={dashboardSection}
        lang={lang}
        isOffline={isOffline}
        membershipTier={membershipTier}
        items={tripItems}
        wishlistIds={wishlistIds}
        onClose={() => setDashboardOpen(false)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenSafarPlus={() => setSafarPlusOpen(true)}
        onSelectMembershipTier={handleSelectMembershipTier}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearAll={() => setTripItems([])}
      />

      {/* Quick Offline Phrasebook & Fair Baqala Price Cheat Sheet Modal */}
      <OfflineCheatSheetModal
        open={phrasebookModalOpen}
        lang={lang}
        isOffline={isOffline}
        onClose={() => setPhrasebookModalOpen(false)}
      />

      {/* Safar Plus Membership & Pilot Waitlist Modal */}
      <SafarPlusModal
        open={safarPlusOpen}
        lang={lang}
        activeTier={membershipTier}
        onSelectTier={handleSelectMembershipTier}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenManageSubscription={() => openDashboard('subscription')}
        onClose={() => setSafarPlusOpen(false)}
      />

      {/* About & Safety Disclaimer + Data Sources + Privacy Modal */}
      <AboutSafetyModal
        open={aboutModalOpen}
        lang={lang}
        onClose={() => setAboutModalOpen(false)}
      />
    </div>
  );
}
