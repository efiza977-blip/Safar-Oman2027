import { useEffect, useState } from 'react';
import {
  Bookmark,
  CloudRain,
  Compass,
  Crown,
  Globe,
  Home,
  LayoutDashboard,
  Lock,
  Moon,
  Search,
  ShieldAlert,
  ShoppingBasket,
  Sparkles,
  Star,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  DoorMode,
  ExploreTabId,
  Language,
  ShopCategoryId,
  ShopRegionId,
  ShopTabId,
  ThemeMode,
  TripPlanItem,
} from './types';
import { HERO_BANNER_URL } from './data/omanData';
import { UI_COPY } from './i18n/translations';
import {
  STORAGE_KEYS,
  initializeOfflineKnowledgeCache,
  notifySafarStateChange,
  prewarmOfflineAssetsCache,
  readCachedSadeeqState,
  readCachedTripItems,
  readCachedWishlist,
  readDoorMode,
  readSafarPlusSubscribed,
  safeReadJson,
  safeWriteJson,
  saveDoorMode,
  saveSadeeqState,
  saveSafarPlusSubscribed,
  saveStoryPackOffline,
  saveTripItemsCache,
  saveWishlistCache,
} from './utils/offlineStorage';
import { JEBEL_AKHDAR_AL_AYN_PACK, buildJebelAkhdarDemoPlan } from './data/storyPacks';
import { OFFLINE_MAP_SEGMENTS } from './utils/offlineMaps';
import { ImageWithFallback } from './components/ImageWithFallback';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeTab } from './components/HomeTab';
import { SadeeqPlannerTab } from './components/SadeeqPlannerTab';
import { WadiRadarTab } from './components/WadiRadarTab';
import { MarketplaceTab } from './components/MarketplaceTab';
import {
  MySafarDashboardModal,
  type DashboardSection,
} from './components/MySafarDashboardModal';
import { SafarPlusModal } from './components/SafarPlusModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { AboutSafetyModal } from './components/AboutSafetyModal';

const SAFAR_BRAND_EMBLEM_URL = '/src/assets/images/safar_brand_emblem_1795791147893.jpg';

const EXPLORE_BANNER_CROP: Record<Exclude<ExploreTabId, 'home'>, string> = {
  planner: 'object-[center_45%]',
  radar: 'object-[center_70%]',
};

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>(() =>
    safeReadJson<ThemeMode>(STORAGE_KEYS.theme, 'light')
  );

  const [isDemoMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === '1';
  });

  const [doorMode, setDoorMode] = useState<DoorMode>(() =>
    isDemoMode ? 'explore' : readDoorMode()
  );
  const [exploreTab, setExploreTab] = useState<ExploreTabId>('home');
  const [shopTab, setShopTab] = useState<ShopTabId>('home');
  const [shopInitialCategory, setShopInitialCategory] = useState<ShopCategoryId>('all');
  const [shopInitialRegion, setShopInitialRegion] = useState<ShopRegionId>('all');

  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardSection, setDashboardSection] = useState<DashboardSection>('overview');
  const [safarPlusOpen, setSafarPlusOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);

  const [isPlusSubscribed, setIsPlusSubscribed] = useState<boolean>(() =>
    readSafarPlusSubscribed()
  );
  const isPlusActive = isDemoMode || isPlusSubscribed;

  // Automatic localStorage-backed state for Trip Services & Shop Local Wishlist
  const [tripItems, setTripItems] = useState<TripPlanItem[]>(() => readCachedTripItems());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readCachedWishlist());

  // Live connectivity + Safar Plus offline simulator toggle
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(() => {
    const saved = safeReadJson<boolean>(STORAGE_KEYS.simulatedOffline, false);
    return (isDemoMode || readSafarPlusSubscribed()) && saved;
  });

  const isOffline = !browserOnline || (isPlusActive && simulatedOffline);

  const openDashboard = (section: DashboardSection) => {
    setDashboardSection(section);
    setDashboardOpen(true);
  };

  const handleSelectDoor = (door: 'explore' | 'shop') => {
    setDoorMode(door);
    saveDoorMode(door);
    if (door === 'explore') {
      setExploreTab('home');
    } else {
      setShopTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenShopLocal = (
    category: ShopCategoryId = 'all',
    region: ShopRegionId = 'all',
    targetTab?: ShopTabId
  ) => {
    setShopInitialCategory(category);
    setShopInitialRegion(region);
    setDoorMode('shop');
    saveDoorMode('shop');
    if (targetTab) {
      setShopTab(targetTab);
    } else {
      setShopTab(category !== 'all' || region !== 'all' ? 'browse' : 'home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    initializeOfflineKnowledgeCache();
    void prewarmOfflineAssetsCache();

    if (isDemoMode) {
      saveStoryPackOffline(JEBEL_AKHDAR_AL_AYN_PACK.id);
      const jebelSeg =
        OFFLINE_MAP_SEGMENTS.find((s) => s.id === 'jebel-akhdar-plateau') ??
        OFFLINE_MAP_SEGMENTS[0];
      if (jebelSeg) {
        const existingSegs = safeReadJson<string[]>('safar-oman-offline-maps', []);
        if (!existingSegs.includes(jebelSeg.id)) {
          safeWriteJson('safar-oman-offline-maps', [...existingSegs, jebelSeg.id]);
        }
      }
      const cachedSadeeq = readCachedSadeeqState();
      const hasJebelPlan = Boolean(
        cachedSadeeq?.plan?.recommendedGems?.some((g) => g.id === 'jebel-akhdar-al-ayn')
      );
      if (!cachedSadeeq?.plan || !hasJebelPlan) {
        const demoPlan = buildJebelAkhdarDemoPlan({
          budgetOmr: Number(cachedSadeeq?.budgetInput) || 180,
          days: Number(cachedSadeeq?.durationInput) || 2,
          hasFourByFour: true,
          isRental: true,
          rentalCostOmr: Number(cachedSadeeq?.rentalCostInput) || 45,
        });
        saveSadeeqState({
          plan: demoPlan,
          messages: cachedSadeeq?.messages ?? [],
          travelerRole: cachedSadeeq?.travelerRole ?? 'tourist',
          budgetInput: cachedSadeeq?.budgetInput ?? '180',
          durationUnit: cachedSadeeq?.durationUnit ?? 'days',
          durationInput: cachedSadeeq?.durationInput ?? '2',
          startingCity: 'nizwa',
          vehiclePlan: 'rental_4x4',
          rentalCostInput: cachedSadeeq?.rentalCostInput ?? '45',
          selectedMoodId: cachedSadeeq?.selectedMoodId ?? 'quiet-wadi',
          selectedGuideId: 'self-guided',
          excludedGemIds: [],
          savedAt: new Date().toISOString(),
        });
      }
      notifySafarStateChange();
    }
  }, [isDemoMode]);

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
    safeWriteJson(STORAGE_KEYS.simulatedOffline, isPlusActive && simulatedOffline);
  }, [simulatedOffline, isPlusActive]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    safeWriteJson(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = UI_COPY[lang];
  const totalOmr = tripItems.reduce((sum, item) => sum + item.priceOmr * item.quantity, 0);
  const mySafarCount = wishlistIds.length + tripItems.reduce((sum, i) => sum + i.quantity, 0);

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

  const handleToggleSimulateOffline = () => {
    if (!isPlusActive) {
      setSafarPlusOpen(true);
      return;
    }
    setSimulatedOffline((prev) => !prev);
  };

  const handleSubscribeSafarPlusDemo = () => {
    saveSafarPlusSubscribed(true);
    setIsPlusSubscribed(true);
  };

  const handleResetSafarPlusFree = () => {
    saveSafarPlusSubscribed(false);
    setIsPlusSubscribed(false);
    setSimulatedOffline(false);
  };

  if (doorMode === 'welcome') {
    return (
      <WelcomeScreen
        lang={lang}
        theme={theme}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onSelectDoor={handleSelectDoor}
      />
    );
  }

  const exploreNavItems: { id: ExploreTabId; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'planner', label: t.nav.planner, icon: Compass },
    { id: 'radar', label: t.nav.radar, icon: CloudRain },
  ];

  const shopNavItems: { id: ShopTabId; label: string; icon: typeof Home; count?: number }[] = [
    { id: 'home', label: t.nav.shopHome, icon: Home },
    { id: 'browse', label: t.nav.shopBrowse, icon: Search },
    { id: 'saved', label: t.nav.shopSaved, icon: Bookmark, count: wishlistIds.length },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-[#F6F2EA] text-[#1D1B18] dark:bg-[#0D1112] dark:text-[#F4EFE6] pb-24 lg:pb-12 transition-colors duration-200">
      {/* Top Header with Brand, Dual-Door Switcher, Active 3-Tab Desktop Nav, Theme, Lang & My Safar */}
      <header className="safar-top-header sticky top-0 z-30 bg-[#FBF9F5]/95 dark:bg-[#13191B]/95 backdrop-blur-md border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
          {/* Brand Emblem + Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (doorMode === 'explore') setExploreTab('home');
              else setShopTab('home');
            }}
            className="inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#B56E37]/45 bg-[#0E4D52] shrink-0">
              <ImageWithFallback
                src={SAFAR_BRAND_EMBLEM_URL}
                alt={t.brandName}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-display-serif text-lg sm:text-xl font-bold tracking-tight text-[#0E4D52] dark:text-[#5DC2C9] whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          {/* Dual-Door Switcher: Explore | Shop Local */}
          <div
            role="group"
            aria-label={t.doors.switchLabel}
            className="order-3 md:order-2 w-full md:w-auto grid grid-cols-2 md:inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFE9DF]/85 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 shrink-0"
          >
            <button
              type="button"
              onClick={() => handleSelectDoor('explore')}
              className={`min-h-[44px] md:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                doorMode === 'explore'
                  ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white shadow-xs'
                  : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>{t.doors.explore}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectDoor('shop')}
              className={`min-h-[44px] md:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                doorMode === 'shop'
                  ? 'bg-[#B56E37] text-white shadow-xs'
                  : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
              }`}
            >
              <ShoppingBasket className="w-3.5 h-3.5 shrink-0" />
              <span>{t.doors.shop}</span>
            </button>
          </div>

          {/* Desktop 3-Tab Nav (lg+) */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex lg:order-3 items-center justify-center gap-5 flex-1 min-w-0"
          >
            {doorMode === 'explore'
              ? exploreNavItems.map((item) => {
                  const isActive = exploreTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setExploreTab(item.id)}
                      className={`relative py-2 inline-flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                })
              : shopNavItems.map((item) => {
                  const isActive = shopTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setShopTab(item.id)}
                      className={`relative py-2 inline-flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-[#8B4E20] dark:text-[#E4B887] font-semibold'
                          : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {typeof item.count === 'number' && item.count > 0 && (
                        <span className="font-mono text-xs text-[#8B4E20] dark:text-[#E4B887]">
                          ({item.count})
                        </span>
                      )}
                      {isActive && (
                        <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#B56E37] dark:bg-[#E4B887]" />
                      )}
                    </button>
                  );
                })}
          </nav>

          {/* Compact Right Utilities: Theme + Lang + My Safar */}
          <div className="order-2 md:order-3 lg:order-4 flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.theme.toggleToDark : t.theme.toggleToLight}
              title={theme === 'light' ? t.theme.toggleToDark : t.theme.toggleToLight}
              className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] cursor-pointer transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-[#0E4D52]" />
              ) : (
                <Sun className="w-4 h-4 text-[#E4B887]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-xs font-semibold text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] whitespace-nowrap cursor-pointer transition-colors"
            >
              <Globe className="hidden sm:inline w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
              <span>{t.langSwitchLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => openDashboard('overview')}
              aria-label={t.tripPlanButton}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              <LayoutDashboard className="hidden sm:inline w-3.5 h-3.5 shrink-0" />
              <span>{t.tripPlanButton}</span>
              {mySafarCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] opacity-90">
                  ({mySafarCount})
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slim Connection & Offline-Only Safar Plus Strip */}
      <div className="bg-[#FBF9F5] dark:bg-[#13191B] border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 px-3 sm:px-5 lg:px-8 py-2 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                isOffline
                  ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700/60 dark:text-amber-200'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-700/60 dark:text-emerald-200'
              }`}
            >
              {isOffline ? (
                <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
              ) : (
                <Wifi className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
              )}
              <span>{isOffline ? t.offlineMode.offlineBadge : t.offlineMode.onlineBadge}</span>
            </div>

            {browserOnline ? (
              <button
                type="button"
                onClick={handleToggleSimulateOffline}
                className={`min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  simulatedOffline && isPlusActive
                    ? 'bg-amber-700 hover:bg-amber-800 border-amber-800 text-white'
                    : 'bg-white hover:bg-[#EFE9DF] border-[#1D1B18]/15 text-[#1D1B18] dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
                }`}
              >
                {!isPlusActive && <Lock className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />}
                <span>
                  {simulatedOffline && isPlusActive
                    ? t.offlineMode.goOnlineBtn
                    : t.offlineMode.simulateOfflineBtn}
                </span>
              </button>
            ) : (
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap">
                {t.offlineMode.deviceOfflineNote}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSafarPlusOpen(true)}
              className={`min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                isPlusActive
                  ? 'border-emerald-700/40 bg-emerald-700 hover:bg-emerald-800 text-white'
                  : 'border-[#B56E37]/40 bg-[#B56E37]/10 hover:bg-[#B56E37]/18 text-[#8B4E20] dark:border-[#E4B887]/40 dark:bg-[#B56E37]/20 dark:text-[#E4B887]'
              }`}
            >
              {isPlusActive ? (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Crown className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {isPlusActive ? t.safarPlus.navBadgePlus : t.safarPlus.navBadgeDefault}
              </span>
            </button>

            <PWAInstallButton lang={lang} />
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 lg:px-8 pt-4 space-y-5">
        {/* Friendly Graceful Offline Banner */}
        {isOffline && (
          <div
            role="region"
            aria-label={t.offlineMode.offlineBadge}
            className="rounded-2xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <WifiOff className="w-5 h-5 text-amber-800 dark:text-amber-300 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                {t.offlineMode.bannerMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDoorMode('explore');
                  saveDoorMode('explore');
                  setExploreTab('planner');
                }}
                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 dark:bg-[#1B2326] dark:border-amber-700/60 dark:text-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                <span>{t.offlineMode.openSavedTripBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDoorMode('explore');
                  saveDoorMode('explore');
                  setExploreTab('radar');
                }}
                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 dark:bg-[#1B2326] dark:border-amber-700/60 dark:text-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                <span>{t.offlineMode.openSafetyRulesBtn}</span>
              </button>

              {browserOnline && simulatedOffline && (
                <button
                  type="button"
                  onClick={() => setSimulatedOffline(false)}
                  className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>{t.offlineMode.returnOnlineBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Slimmer Inner-Tab Heritage Banner inside Explore Oman */}
        {doorMode === 'explore' && exploreTab !== 'home' && (
          <section className="relative rounded-2xl overflow-hidden border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#0D2326]">
            <div className="min-h-[120px] sm:min-h-[145px] lg:min-h-[175px] w-full relative flex items-end">
              <ImageWithFallback
                src={HERO_BANNER_URL}
                alt="Jebel Akhdar terraced mountains and Omani sandstone fort at golden hour"
                className={`absolute inset-0 w-full h-full object-cover ${EXPLORE_BANNER_CROP[exploreTab]}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091A1C]/92 via-[#091A1C]/58 to-[#091A1C]/20" />

              <div className="relative z-10 w-full px-4 py-3.5 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
                <div className="max-w-2xl space-y-1 sm:space-y-1.5">
                  <div className="text-xs font-medium text-[#E4B887]">{t.heroKicker}</div>
                  <h1 className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-white leading-tight [text-wrap:balance]">
                    {t.tabBanners[exploreTab].title}
                  </h1>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-xl">
                    {t.tabBanners[exploreTab].subtitle}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active Door Workspace */}
        {doorMode === 'explore' ? (
          <>
            {exploreTab === 'home' && (
              <HomeTab
                lang={lang}
                isOffline={isOffline}
                totalOmr={totalOmr}
                onNavigateTab={setExploreTab}
                onOpenShopLocal={() => handleOpenShopLocal('all', 'all', 'home')}
              />
            )}
            {exploreTab === 'planner' && (
              <SadeeqPlannerTab
                lang={lang}
                isOffline={isOffline}
                isPlusActive={isPlusActive}
                tripItems={tripItems}
                wishlistIds={wishlistIds}
                onOpenSafarPlus={() => setSafarPlusOpen(true)}
                onAddBookingToPlan={handleAddBookingToPlan}
                onOpenShopLocal={(cat, reg) =>
                  handleOpenShopLocal(cat ?? 'all', reg ?? 'all', 'browse')
                }
              />
            )}
            {exploreTab === 'radar' && <WadiRadarTab lang={lang} isOffline={isOffline} />}
          </>
        ) : (
          <MarketplaceTab
            lang={lang}
            isOffline={isOffline}
            shopTab={shopTab}
            onChangeShopTab={setShopTab}
            initialCategory={shopInitialCategory}
            initialRegion={shopInitialRegion}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            focusedProductId={focusedProductId}
            onClearFocusedProduct={() => setFocusedProductId(null)}
            onClearExternalFilter={() => {
              setShopInitialCategory('all');
              setShopInitialRegion('all');
            }}
          />
        )}

        {/* Footer Strip */}
        <footer className="pt-3 pb-5 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">{t.footerTagline}</p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:hover:bg-[#1D2629] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
              <span>{t.aboutSafetyLink}</span>
            </button>

            <button
              type="button"
              onClick={() => openDashboard('feedback')}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:hover:bg-[#1D2629] text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9] shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-[#B56E37] text-[#B56E37] dark:fill-[#E4B887] dark:text-[#E4B887]" />
              <span>{t.feedbackPill}</span>
            </button>
          </div>
        </footer>
      </main>

      {/* Mobile & Tablet Fixed Bottom 3-Tab Bar (< lg) */}
      <nav
        aria-label="Mobile Navigation"
        className="safar-mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 h-[62px] bg-[#FBF9F5]/95 dark:bg-[#13191B]/95 backdrop-blur-md border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 grid grid-cols-3 items-center transition-colors"
      >
        {doorMode === 'explore'
          ? exploreNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = exploreTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setExploreTab(item.id)}
                  className={`min-h-[48px] h-full flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0E4D52] dark:text-[#5DC2C9] font-semibold'
                      : 'text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.2 : 1.75} />
                  <span className="text-xs leading-tight truncate max-w-full">{item.label}</span>
                </button>
              );
            })
          : shopNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = shopTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setShopTab(item.id)}
                  className={`min-h-[48px] h-full flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#8B4E20] dark:text-[#E4B887] font-semibold'
                      : 'text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.2 : 1.75} />
                  <span className="text-xs leading-tight truncate max-w-full">
                    {item.label}
                    {typeof item.count === 'number' && item.count > 0 ? ` (${item.count})` : ''}
                  </span>
                </button>
              );
            })}
      </nav>

      {/* My Safar Dashboard Modal */}
      <MySafarDashboardModal
        open={dashboardOpen}
        initialSection={dashboardSection}
        lang={lang}
        isOffline={isOffline}
        doorMode={doorMode}
        isPlusActive={isPlusActive}
        items={tripItems}
        wishlistIds={wishlistIds}
        onClose={() => setDashboardOpen(false)}
        onSwitchDoor={handleSelectDoor}
        onNavigateExploreTab={(tab) => {
          setDoorMode('explore');
          saveDoorMode('explore');
          setExploreTab(tab);
        }}
        onOpenShopLocal={(tab) => handleOpenShopLocal('all', 'all', tab ?? 'browse')}
        onOpenSafarPlus={() => setSafarPlusOpen(true)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearAll={() => setTripItems([])}
      />

      {/* Offline-Only Safar Plus Modal */}
      <SafarPlusModal
        open={safarPlusOpen}
        lang={lang}
        isPlusActive={isPlusActive}
        isDemoMode={isDemoMode}
        onSubscribeDemo={handleSubscribeSafarPlusDemo}
        onResetDemoFree={handleResetSafarPlusFree}
        onClose={() => setSafarPlusOpen(false)}
      />

      {/* About & Safety Disclaimer + Data Sources Modal */}
      <AboutSafetyModal
        open={aboutModalOpen}
        lang={lang}
        onClose={() => setAboutModalOpen(false)}
      />
    </div>
  );
}
