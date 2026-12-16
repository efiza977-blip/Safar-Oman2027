import type {
  AppFeedbackEntry,
  DailyChatUsage,
  DoorMode,
  HeritageGeofence,
  HeritageStampEntry,
  OfflineStoryPackRecord,
  PilotWaitlistEntry,
  SadeeqChatMessage,
  SadeeqPlannerResponse,
  ShopRegionId,
  SmePartnerApplication,
  SmeProduct,
  SpotReviewEntry,
  TravelerRole,
  TripLocationForecast,
  TripPlanItem,
  TripRating,
  UserShopListing,
  WeatherZone,
} from '../types';
import {
  HERITAGE_GEOFENCES,
  HERO_BANNER_URL,
  SAMPLE_HALWA_URL,
  SHOP_CATEGORIES,
  SHOP_REGIONS,
  SME_PRODUCTS,
} from '../data/omanData';
import { PACDA_EMERGENCY_BY_REGION } from '../data/omanLocations';

export const STORAGE_KEYS = {
  doorMode: 'safar_oman_door_mode_v1',
  safarPlusSubscribed: 'safar_oman_plus_subscribed_v1',
  sadeeqState: 'safar_oman_sadeeq_cache_v1',
  sadeeqHistory: 'safar_oman_sadeeq_history_v1',
  tripItems: 'safar_oman_trip_items_v1',
  smeWishlist: 'safar_oman_sme_wishlist_v1',
  smeCatalog: 'safar_oman_sme_catalog_v3',
  userShopListings: 'safar_oman_user_shop_listings_v1',
  etiquetteRules: 'safar_oman_etiquette_cache_v2',
  weatherCache: 'safar_oman_weather_cache_v1',
  simulatedOffline: 'safar_oman_sim_offline_v1',
  theme: 'safar_oman_theme_v1',
  tripRatings: 'safar_oman_trip_ratings_v1',
  appFeedback: 'safar_oman_app_feedback_v1',
  pilotWaitlist: 'safar_oman_pilot_waitlist_v1',
  spotReviews: 'safar_oman_spot_reviews_v1',
  smePartnerApps: 'safar_oman_sme_partner_apps_v1',
  checklist4x4: 'safar_oman_4x4_checklist_v1',
  tripForecastCache: 'safar_oman_trip_forecast_v1',
  majlisGames: 'safar_oman_majlis_games_v1',
  tripProgressMeta: 'safar_oman_trip_progress_v1',
  dailyChatUsage: 'safar_oman_daily_chat_usage_v1',
  heritageStamps: 'safar_oman_heritage_stamps_v1',
  offlineStoryPacks: 'safar_oman_offline_story_packs_v1',
} as const;

export const SAFAR_STATE_EVENT = 'safar-oman-state-updated';

export function notifySafarStateChange(): void {
  try {
    window.dispatchEvent(new CustomEvent(SAFAR_STATE_EVENT));
  } catch {
    // Ignore in SSR/non-browser environments
  }
}

export interface CachedSadeeqState {
  plan: SadeeqPlannerResponse | null;
  messages: SadeeqChatMessage[];
  travelerRole?: TravelerRole;
  budgetInput: string;
  durationUnit: 'days' | 'months';
  durationInput: string;
  startingCity: 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar';
  vehiclePlan: 'personal_4x4' | 'personal_2wd' | 'rental_4x4' | 'rental_2wd';
  rentalCostInput: string;
  selectedMoodId: string;
  selectedGuideId: string | null;
  excludedGemIds: string[];
  savedAt: string;
}

export interface SavedSadeeqPlanEntry {
  id: string;
  savedAt: string;
  budgetOmr: number;
  totalDays: number;
  startingCity: 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar';
  vehiclePlan: 'personal_4x4' | 'personal_2wd' | 'rental_4x4' | 'rental_2wd';
  plan: SadeeqPlannerResponse;
}

export interface CachedEtiquettePayload {
  geofences: HeritageGeofence[];
  pacdaByRegion: typeof PACDA_EMERGENCY_BY_REGION;
  updatedAt: string;
}

export function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readDoorMode(): DoorMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.doorMode);
    if (raw === 'explore' || raw === 'shop' || raw === 'welcome') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'welcome';
}

export function saveDoorMode(mode: DoorMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.doorMode, mode);
    notifySafarStateChange();
  } catch {
    // Ignore
  }
}

export function readSafarPlusSubscribed(): boolean {
  return safeReadJson<boolean>(STORAGE_KEYS.safarPlusSubscribed, false) === true;
}

export function saveSafarPlusSubscribed(subscribed: boolean): void {
  safeWriteJson(STORAGE_KEYS.safarPlusSubscribed, subscribed);
  notifySafarStateChange();
}

export function isSafarPlusUnlocked(isDemoMode = false): boolean {
  return isDemoMode || readSafarPlusSubscribed();
}

/**
 * Ensures Cultural Etiquette Rules, Emergency Numbers, and Shop Local Catalog
 * are automatically cached in localStorage on boot.
 */
export function initializeOfflineKnowledgeCache(): void {
  const existingEtiquette = safeReadJson<CachedEtiquettePayload | null>(
    STORAGE_KEYS.etiquetteRules,
    null
  );
  if (!existingEtiquette || existingEtiquette.geofences.length !== HERITAGE_GEOFENCES.length) {
    safeWriteJson(STORAGE_KEYS.etiquetteRules, {
      geofences: HERITAGE_GEOFENCES,
      pacdaByRegion: PACDA_EMERGENCY_BY_REGION,
      updatedAt: new Date().toISOString(),
    });
  }

  const existingCatalog = safeReadJson<SmeProduct[] | null>(STORAGE_KEYS.smeCatalog, null);
  const catalogIsCurrent =
    Array.isArray(existingCatalog) &&
    existingCatalog.length === SME_PRODUCTS.length &&
    existingCatalog.every((p) => Boolean(p.safarCode) && Boolean(p.shopCategory));
  if (!catalogIsCurrent) {
    safeWriteJson(STORAGE_KEYS.smeCatalog, SME_PRODUCTS);
  }
}

export function readCachedEtiquetteRules(): HeritageGeofence[] {
  const cached = safeReadJson<CachedEtiquettePayload | null>(STORAGE_KEYS.etiquetteRules, null);
  if (cached && Array.isArray(cached.geofences) && cached.geofences.length > 0) {
    return cached.geofences;
  }
  return HERITAGE_GEOFENCES;
}

export function readCachedSmeCatalog(): SmeProduct[] {
  const cached = safeReadJson<SmeProduct[] | null>(STORAGE_KEYS.smeCatalog, null);
  if (
    cached &&
    Array.isArray(cached) &&
    cached.length === SME_PRODUCTS.length &&
    cached.every((p) => Boolean(p.safarCode) && Boolean(p.shopCategory))
  ) {
    return cached;
  }
  safeWriteJson(STORAGE_KEYS.smeCatalog, SME_PRODUCTS);
  return SME_PRODUCTS;
}

export function readUserShopListings(): UserShopListing[] {
  const stored = safeReadJson<UserShopListing[]>(STORAGE_KEYS.userShopListings, []);
  return Array.isArray(stored) ? stored : [];
}

export function appendUserShopListing(listing: UserShopListing): UserShopListing[] {
  const prev = readUserShopListings();
  const next = [listing, ...prev].slice(0, 20);
  safeWriteJson(STORAGE_KEYS.userShopListings, next);
  notifySafarStateChange();
  return next;
}

export function toggleFeatureUserShopListing(id: string): UserShopListing[] {
  const prev = readUserShopListings();
  const next = prev.map((item) =>
    item.id === id ? { ...item, featuredRequested: !item.featuredRequested } : item
  );
  safeWriteJson(STORAGE_KEYS.userShopListings, next);
  notifySafarStateChange();
  return next;
}

export function incrementConfirmedShopSale(id: string): UserShopListing[] {
  const prev = readUserShopListings();
  const next = prev.map((item) =>
    item.id === id ? { ...item, confirmedSalesCount: item.confirmedSalesCount + 1 } : item
  );
  safeWriteJson(STORAGE_KEYS.userShopListings, next);
  notifySafarStateChange();
  return next;
}

export function userListingToSmeProduct(listing: UserShopListing): SmeProduct {
  const categoryMap: Record<UserShopListing['businessType'], SmeProduct['shopCategory']> = {
    maker: 'crafts',
    guide: 'guides-4x4',
    rental: 'guides-4x4',
    camp: 'stays-camps',
  };
  const legacyCategoryMap: Record<UserShopListing['businessType'], SmeProduct['category']> = {
    maker: 'pottery',
    guide: 'guides',
    rental: 'guides',
    camp: 'stays',
  };
  const shopCat = categoryMap[listing.businessType];
  const catMeta = SHOP_CATEGORIES.find((c) => c.id === shopCat) ?? SHOP_CATEGORIES[0];
  const regionMeta =
    SHOP_REGIONS.find((r) => r.id === listing.regionId) ?? SHOP_REGIONS[0];

  return {
    id: listing.id,
    safarCode: listing.safarCode,
    nameEn: listing.sampleItemName || listing.businessName,
    nameAr: listing.sampleItemName || listing.businessName,
    artisanEn: listing.businessName,
    artisanAr: listing.businessName,
    villageEn: regionMeta.labelEn,
    villageAr: regionMeta.labelAr,
    category: legacyCategoryMap[listing.businessType],
    shopCategory: shopCat,
    shopRegionId: regionMeta.id as Exclude<ShopRegionId, 'all'>,
    regionLabelEn: regionMeta.labelEn,
    regionLabelAr: regionMeta.labelAr,
    categoryLabelEn: catMeta.labelEn,
    categoryLabelAr: catMeta.labelAr,
    priceOmr: listing.samplePriceOmr,
    unitEn: 'Sample listing',
    unitAr: 'عرض تجريبي',
    imageUrl: catMeta.imageUrl,
    placeImageUrl: HERO_BANNER_URL,
    shortDescEn: listing.shortDescription,
    shortDescAr: listing.shortDescription,
    storyEn: listing.shortDescription,
    storyAr: listing.shortDescription,
    harvestMethodEn:
      listing.businessType === 'maker'
        ? 'Local Omani maker'
        : listing.businessType === 'camp'
          ? 'Local Omani stay'
          : 'Local Omani guide / 4x4',
    harvestMethodAr:
      listing.businessType === 'maker'
        ? 'صانع عُماني محلي'
        : listing.businessType === 'camp'
          ? 'إقامة عُمانية محلية'
          : 'مرشد / دفع رباعي محلي',
    pickupDeliveryOptionsEn: ['Arranged directly on WhatsApp'],
    pickupDeliveryOptionsAr: ['يُرتب مباشرة عبر واتساب'],
    listingStatus: 'pending',
    featuredPartner: listing.featuredRequested,
    whatsappPhone: listing.whatsappNumber,
    inStock: true,
  };
}

export function readAllShopProducts(): SmeProduct[] {
  const builtIn = readCachedSmeCatalog();
  const userItems = readUserShopListings().map(userListingToSmeProduct);
  return [...userItems, ...builtIn];
}

export function readCachedTripItems(): TripPlanItem[] {
  return safeReadJson<TripPlanItem[]>(STORAGE_KEYS.tripItems, []);
}

export function saveTripItemsCache(items: TripPlanItem[]): void {
  safeWriteJson(STORAGE_KEYS.tripItems, items);
  notifySafarStateChange();
}

export function readCachedWishlist(): string[] {
  return safeReadJson<string[]>(STORAGE_KEYS.smeWishlist, []);
}

export function saveWishlistCache(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.smeWishlist, ids);
  notifySafarStateChange();
}

export function readCachedWeather(): Record<string, WeatherZone> {
  return safeReadJson<Record<string, WeatherZone>>(STORAGE_KEYS.weatherCache, {});
}

export function saveWeatherCache(byId: Record<string, WeatherZone>): void {
  safeWriteJson(STORAGE_KEYS.weatherCache, byId);
}

export function readCachedTripForecast(): Record<string, TripLocationForecast> {
  return safeReadJson<Record<string, TripLocationForecast>>(STORAGE_KEYS.tripForecastCache, {});
}

export function saveTripForecastCache(byCityId: Record<string, TripLocationForecast>): void {
  safeWriteJson(STORAGE_KEYS.tripForecastCache, byCityId);
}

export type MajlisGameId = 'dialect' | 'landmark' | 'baqala' | 'wadi';

export interface MajlisGameScores {
  dialectBest: number;
  dialectPlayed: number;
  landmarkBest: number;
  landmarkPlayed: number;
  baqalaBest: number;
  baqalaPlayed: number;
  wadiBest: number;
  wadiPlayed: number;
}

const DEFAULT_MAJLIS_SCORES: MajlisGameScores = {
  dialectBest: 0,
  dialectPlayed: 0,
  landmarkBest: 0,
  landmarkPlayed: 0,
  baqalaBest: 0,
  baqalaPlayed: 0,
  wadiBest: 0,
  wadiPlayed: 0,
};

export function readMajlisGameScores(): MajlisGameScores {
  const stored = safeReadJson<Partial<MajlisGameScores>>(
    STORAGE_KEYS.majlisGames,
    DEFAULT_MAJLIS_SCORES
  );
  return {
    dialectBest: stored.dialectBest ?? 0,
    dialectPlayed: stored.dialectPlayed ?? 0,
    landmarkBest: stored.landmarkBest ?? 0,
    landmarkPlayed: stored.landmarkPlayed ?? 0,
    baqalaBest: stored.baqalaBest ?? 0,
    baqalaPlayed: stored.baqalaPlayed ?? 0,
    wadiBest: stored.wadiBest ?? 0,
    wadiPlayed: stored.wadiPlayed ?? 0,
  };
}

export function getHeritageHuntPoints(stamps: HeritageStampEntry[] = readHeritageStamps()): number {
  return stamps.reduce((sum, s) => sum + (Number(s.points) || 0), 0);
}

export function getSafarExplorerScore(scores: MajlisGameScores): number {
  return (
    scores.dialectBest +
    scores.landmarkBest +
    scores.baqalaBest +
    scores.wadiBest +
    getHeritageHuntPoints()
  );
}

export function recordMajlisGameScore(
  gameId: MajlisGameId,
  score: number
): MajlisGameScores {
  const current = readMajlisGameScores();
  let next: MajlisGameScores;
  switch (gameId) {
    case 'dialect':
      next = {
        ...current,
        dialectBest: Math.max(current.dialectBest, score),
        dialectPlayed: current.dialectPlayed + 1,
      };
      break;
    case 'landmark':
      next = {
        ...current,
        landmarkBest: Math.max(current.landmarkBest, score),
        landmarkPlayed: current.landmarkPlayed + 1,
      };
      break;
    case 'baqala':
      next = {
        ...current,
        baqalaBest: Math.max(current.baqalaBest, score),
        baqalaPlayed: current.baqalaPlayed + 1,
      };
      break;
    case 'wadi':
      next = {
        ...current,
        wadiBest: Math.max(current.wadiBest, score),
        wadiPlayed: current.wadiPlayed + 1,
      };
      break;
  }
  safeWriteJson(STORAGE_KEYS.majlisGames, next);
  return next;
}

export function readCachedSadeeqState(): CachedSadeeqState | null {
  return safeReadJson<CachedSadeeqState | null>(STORAGE_KEYS.sadeeqState, null);
}

export function saveSadeeqState(state: CachedSadeeqState): void {
  safeWriteJson(STORAGE_KEYS.sadeeqState, state);
}

export function readSadeeqHistory(): SavedSadeeqPlanEntry[] {
  return safeReadJson<SavedSadeeqPlanEntry[]>(STORAGE_KEYS.sadeeqHistory, []);
}

export function appendSadeeqHistory(entry: SavedSadeeqPlanEntry): SavedSadeeqPlanEntry[] {
  const prev = readSadeeqHistory();
  const deduped = [entry, ...prev.filter((item) => item.plan.titleEn !== entry.plan.titleEn)].slice(
    0,
    5
  );
  safeWriteJson(STORAGE_KEYS.sadeeqHistory, deduped);
  return deduped;
}

export function readTripRatings(): TripRating[] {
  return safeReadJson<TripRating[]>(STORAGE_KEYS.tripRatings, []);
}

export function saveTripRating(entry: TripRating): TripRating[] {
  const prev = readTripRatings();
  const next = [entry, ...prev.filter((item) => item.planTitle !== entry.planTitle)].slice(0, 10);
  safeWriteJson(STORAGE_KEYS.tripRatings, next);
  return next;
}

export function readAppFeedback(): AppFeedbackEntry[] {
  return safeReadJson<AppFeedbackEntry[]>(STORAGE_KEYS.appFeedback, []);
}

export function appendAppFeedback(entry: AppFeedbackEntry): AppFeedbackEntry[] {
  const prev = readAppFeedback();
  const next = [entry, ...prev].slice(0, 15);
  safeWriteJson(STORAGE_KEYS.appFeedback, next);
  notifySafarStateChange();
  return next;
}

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DAILY_CHAT_LIMIT = 15;

export function readDailyChatUsage(): DailyChatUsage {
  const today = getLocalTodayKey();
  const stored = safeReadJson<DailyChatUsage | null>(STORAGE_KEYS.dailyChatUsage, null);
  if (stored && stored.dateKey === today && typeof stored.count === 'number') {
    return { dateKey: today, count: Math.max(0, stored.count) };
  }
  return { dateKey: today, count: 0 };
}

export function incrementDailyChatUsage(): DailyChatUsage {
  const current = readDailyChatUsage();
  const next: DailyChatUsage = {
    dateKey: getLocalTodayKey(),
    count: current.count + 1,
  };
  safeWriteJson(STORAGE_KEYS.dailyChatUsage, next);
  notifySafarStateChange();
  return next;
}

export function getRemainingDailyChats(): number {
  const usage = readDailyChatUsage();
  return Math.max(0, DAILY_CHAT_LIMIT - usage.count);
}

export function readHeritageStamps(): HeritageStampEntry[] {
  const stored = safeReadJson<HeritageStampEntry[]>(STORAGE_KEYS.heritageStamps, []);
  return Array.isArray(stored) ? stored : [];
}

export function unlockHeritageStamp(entry: HeritageStampEntry): {
  stamps: HeritageStampEntry[];
  newlyUnlocked: boolean;
} {
  const prev = readHeritageStamps();
  if (prev.some((s) => s.stopId === entry.stopId)) {
    return { stamps: prev, newlyUnlocked: false };
  }
  const next = [entry, ...prev];
  safeWriteJson(STORAGE_KEYS.heritageStamps, next);
  notifySafarStateChange();
  return { stamps: next, newlyUnlocked: true };
}

export function readSavedOfflineStoryPacks(): OfflineStoryPackRecord[] {
  const stored = safeReadJson<OfflineStoryPackRecord[]>(STORAGE_KEYS.offlineStoryPacks, []);
  return Array.isArray(stored) ? stored : [];
}

export function isStoryPackSavedOffline(packId: string): boolean {
  return readSavedOfflineStoryPacks().some((rec) => rec.packId === packId);
}

export function saveStoryPackOffline(packId: string): OfflineStoryPackRecord[] {
  const prev = readSavedOfflineStoryPacks();
  const record: OfflineStoryPackRecord = {
    packId,
    savedAt: new Date().toISOString(),
  };
  const next = [record, ...prev.filter((r) => r.packId !== packId)];
  safeWriteJson(STORAGE_KEYS.offlineStoryPacks, next);
  notifySafarStateChange();
  return next;
}

export function readPilotWaitlistEntry(): PilotWaitlistEntry | null {
  return safeReadJson<PilotWaitlistEntry | null>(STORAGE_KEYS.pilotWaitlist, null);
}

export function savePilotWaitlistEntry(entry: PilotWaitlistEntry): void {
  safeWriteJson(STORAGE_KEYS.pilotWaitlist, entry);
  notifySafarStateChange();
}

export function readDownloadedMapIds(): string[] {
  return safeReadJson<string[]>('safar-oman-offline-maps', []);
}

export function readSpotReviews(): SpotReviewEntry[] {
  const stored = safeReadJson<SpotReviewEntry[] | null>(STORAGE_KEYS.spotReviews, null);
  if (stored && Array.isArray(stored)) {
    return stored;
  }
  return [];
}

export function appendSpotReview(entry: SpotReviewEntry): SpotReviewEntry[] {
  const prev = readSpotReviews();
  const next = [entry, ...prev].slice(0, 25);
  safeWriteJson(STORAGE_KEYS.spotReviews, next);
  notifySafarStateChange();
  return next;
}

export function readSmePartnerApplications(): SmePartnerApplication[] {
  return safeReadJson<SmePartnerApplication[]>(STORAGE_KEYS.smePartnerApps, []);
}

export function appendSmePartnerApplication(
  entry: SmePartnerApplication
): SmePartnerApplication[] {
  const prev = readSmePartnerApplications();
  const next = [entry, ...prev].slice(0, 20);
  safeWriteJson(STORAGE_KEYS.smePartnerApps, next);
  notifySafarStateChange();
  return next;
}

export function readFourByFourChecklist(): string[] {
  return safeReadJson<string[]>(STORAGE_KEYS.checklist4x4, []);
}

export function saveFourByFourChecklist(checkedIds: string[]): void {
  safeWriteJson(STORAGE_KEYS.checklist4x4, checkedIds);
}

export interface TripProgressPlanState {
  accommodationConfirmed: boolean;
  guideConfirmed: boolean;
  confirmedActivityKeys: string[];
  shareUrl?: string;
}

export function readTripProgressMeta(planTitle: string): TripProgressPlanState {
  const all = safeReadJson<Record<string, TripProgressPlanState>>(
    STORAGE_KEYS.tripProgressMeta,
    {}
  );
  const existing = all[planTitle];
  if (existing && Array.isArray(existing.confirmedActivityKeys)) {
    return {
      accommodationConfirmed: Boolean(existing.accommodationConfirmed),
      guideConfirmed: Boolean(existing.guideConfirmed),
      confirmedActivityKeys: existing.confirmedActivityKeys,
      shareUrl: existing.shareUrl,
    };
  }
  return {
    accommodationConfirmed: false,
    guideConfirmed: false,
    confirmedActivityKeys: [],
  };
}

export function saveTripProgressMeta(
  planTitle: string,
  state: TripProgressPlanState
): void {
  const all = safeReadJson<Record<string, TripProgressPlanState>>(
    STORAGE_KEYS.tripProgressMeta,
    {}
  );
  all[planTitle] = state;
  safeWriteJson(STORAGE_KEYS.tripProgressMeta, all);
}

/**
 * Proactively warms browser Cache Storage with SME product images, hero/sample
 * images, and the static SME catalog JSON on app boot.
 */
export async function prewarmOfflineAssetsCache(): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine) return;

  const assetUrls = Array.from(
    new Set([
      HERO_BANNER_URL,
      SAMPLE_HALWA_URL,
      '/offline-sme-catalog.json',
      ...SME_PRODUCTS.map((p) => p.imageUrl),
    ])
  ).filter(Boolean);

  try {
    if ('caches' in window) {
      const cache = await window.caches.open('safar-oman-images-v1');
      await Promise.allSettled(
        assetUrls.map(async (url) => {
          const existing = await cache.match(url);
          if (!existing) {
            const response = await fetch(url, { cache: 'force-cache' }).catch(() => null);
            if (response && response.ok) {
              await cache.put(url, response);
            }
          }
        })
      );
    }
  } catch {
    // Cache Storage may be restricted in some private contexts
  }
}
