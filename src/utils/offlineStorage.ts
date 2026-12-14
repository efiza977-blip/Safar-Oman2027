import type {
  AppFeedbackEntry,
  DailyChatUsage,
  DailyScanUsage,
  HeritageGeofence,
  HeritageStampEntry,
  MembershipInvoiceEntry,
  MembershipSubscriptionState,
  MembershipTier,
  OfflineStoryPackRecord,
  PilotWaitlistEntry,
  SadeeqChatMessage,
  SadeeqPlannerResponse,
  ScanAnalysisResult,
  SmePartnerApplication,
  SmeProduct,
  TravelerRole,
  TripPlanItem,
  TripRating,
  SpotReviewEntry,
  TripLocationForecast,
  WeatherZone,
} from '../types';
import {
  HERITAGE_GEOFENCES,
  HERO_BANNER_URL,
  SAMPLE_HALWA_URL,
  SME_PRODUCTS,
} from '../data/omanData';
import { PACDA_EMERGENCY_BY_REGION } from '../data/omanLocations';
import {
  FAIR_BAQALA_PRICES,
  QUICK_ARABIC_PHRASES,
  type FairBaqalaPriceItem,
  type OfflineArabicPhrase,
} from '../data/offlineCheatSheet';

export const STORAGE_KEYS = {
  sadeeqState: 'safar_oman_sadeeq_cache_v1',
  sadeeqHistory: 'safar_oman_sadeeq_history_v1',
  tripItems: 'safar_oman_trip_items_v1',
  smeWishlist: 'safar_oman_sme_wishlist_v1',
  smeCatalog: 'safar_oman_sme_catalog_v2',
  etiquetteRules: 'safar_oman_etiquette_cache_v2',
  cheatSheet: 'safar_oman_phrase_baqala_cheatsheet_v2',
  weatherCache: 'safar_oman_weather_cache_v1',
  lastScan: 'safar_oman_last_scan_v1',
  simulatedOffline: 'safar_oman_sim_offline_v1',
  theme: 'safar_oman_theme_v1',
  tripRatings: 'safar_oman_trip_ratings_v1',
  appFeedback: 'safar_oman_app_feedback_v1',
  scanCount: 'safar_oman_scan_count_v1',
  dailyScanUsage: 'safar_oman_daily_scan_usage_v1',
  pilotWaitlist: 'safar_oman_pilot_waitlist_v1',
  spotReviews: 'safar_oman_spot_reviews_v1',
  smePartnerApps: 'safar_oman_sme_partner_apps_v1',
  membershipTier: 'safar_oman_membership_tier_v1',
  membershipReceipt: 'safar_oman_membership_receipt_v1',
  membershipSubscription: 'safar_oman_membership_sub_v2',
  membershipInvoices: 'safar_oman_membership_invoices_v2',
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

export interface CachedCheatSheet {
  phrases: OfflineArabicPhrase[];
  prices: FairBaqalaPriceItem[];
  updatedAt: string;
}

export interface CachedEtiquettePayload {
  geofences: HeritageGeofence[];
  pacdaByRegion: typeof PACDA_EMERGENCY_BY_REGION;
  updatedAt: string;
}

export interface CachedScanPayload {
  result: ScanAnalysisResult;
  previewUrl: string | null;
  savedAt: string;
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

/**
 * Ensures Cultural Etiquette Rules, PACDA Emergency Numbers, Jebel SME Catalog,
 * and the Quick Arabic Phrase & Fair Baqala Price Cheat Sheet are always
 * automatically cached in localStorage on boot for zero-signal readiness.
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

  const existingCheatSheet = safeReadJson<CachedCheatSheet | null>(STORAGE_KEYS.cheatSheet, null);
  if (
    !existingCheatSheet ||
    existingCheatSheet.phrases.length !== QUICK_ARABIC_PHRASES.length ||
    existingCheatSheet.prices.length !== FAIR_BAQALA_PRICES.length
  ) {
    safeWriteJson(STORAGE_KEYS.cheatSheet, {
      phrases: QUICK_ARABIC_PHRASES,
      prices: FAIR_BAQALA_PRICES,
      updatedAt: new Date().toISOString(),
    });
  }

  const existingCatalog = safeReadJson<SmeProduct[] | null>(STORAGE_KEYS.smeCatalog, null);
  const catalogIsCurrent =
    Array.isArray(existingCatalog) &&
    existingCatalog.length === SME_PRODUCTS.length &&
    existingCatalog[0]?.priceOmr === SME_PRODUCTS[0].priceOmr &&
    existingCatalog.every(
      (p) =>
        Boolean(p.whatsappPhone) &&
        Array.isArray(p.pickupDeliveryOptionsEn) &&
        p.pickupDeliveryOptionsEn.length > 0 &&
        !p.pickupDeliveryOptionsEn.includes('Hotel Drop-off in Muscat')
    );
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

export function readCachedCheatSheet(): CachedCheatSheet {
  const cached = safeReadJson<CachedCheatSheet | null>(STORAGE_KEYS.cheatSheet, null);
  if (cached && Array.isArray(cached.phrases) && Array.isArray(cached.prices)) {
    return cached;
  }
  return {
    phrases: QUICK_ARABIC_PHRASES,
    prices: FAIR_BAQALA_PRICES,
    updatedAt: new Date().toISOString(),
  };
}

export function readCachedSmeCatalog(): SmeProduct[] {
  const cached = safeReadJson<SmeProduct[] | null>(STORAGE_KEYS.smeCatalog, null);
  if (
    cached &&
    Array.isArray(cached) &&
    cached.length === SME_PRODUCTS.length &&
    cached[0]?.priceOmr === SME_PRODUCTS[0].priceOmr &&
    cached.every(
      (p) =>
        Array.isArray(p.pickupDeliveryOptionsEn) &&
        p.pickupDeliveryOptionsEn.length > 0 &&
        !p.pickupDeliveryOptionsEn.includes('Hotel Drop-off in Muscat')
    )
  ) {
    return cached;
  }
  safeWriteJson(STORAGE_KEYS.smeCatalog, SME_PRODUCTS);
  return SME_PRODUCTS;
}

export function readCachedTripItems(): TripPlanItem[] {
  return safeReadJson<TripPlanItem[]>(STORAGE_KEYS.tripItems, []);
}

export function saveTripItemsCache(items: TripPlanItem[]): void {
  safeWriteJson(STORAGE_KEYS.tripItems, items);
}

export function readCachedWishlist(): string[] {
  return safeReadJson<string[]>(STORAGE_KEYS.smeWishlist, []);
}

export function saveWishlistCache(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.smeWishlist, ids);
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

export function readCachedLastScan(): CachedScanPayload | null {
  return safeReadJson<CachedScanPayload | null>(STORAGE_KEYS.lastScan, null);
}

export function saveLastScanCache(payload: CachedScanPayload): void {
  // Attempt to store with previewUrl; if base64 exceeds localStorage quota, store analysis result alone
  const savedFull = safeWriteJson(STORAGE_KEYS.lastScan, payload);
  if (!savedFull) {
    safeWriteJson(STORAGE_KEYS.lastScan, {
      ...payload,
      previewUrl: payload.previewUrl?.startsWith('/') ? payload.previewUrl : null,
    });
  }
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

export const DAILY_FREE_SCAN_LIMIT = 5;

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function readDailyScanUsage(): DailyScanUsage {
  const today = getLocalTodayKey();
  const stored = safeReadJson<DailyScanUsage | null>(STORAGE_KEYS.dailyScanUsage, null);
  if (stored && stored.dateKey === today && typeof stored.count === 'number') {
    return { dateKey: today, count: Math.max(0, stored.count) };
  }
  return { dateKey: today, count: 0 };
}

export function incrementDailyScanUsage(): DailyScanUsage {
  const current = readDailyScanUsage();
  const next: DailyScanUsage = {
    dateKey: getLocalTodayKey(),
    count: current.count + 1,
  };
  safeWriteJson(STORAGE_KEYS.dailyScanUsage, next);
  notifySafarStateChange();
  return next;
}

export function getRemainingFreeScans(): number {
  const usage = readDailyScanUsage();
  return Math.max(0, DAILY_FREE_SCAN_LIMIT - usage.count);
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

export function readScanCount(): number {
  const stored = safeReadJson<number | null>(STORAGE_KEYS.scanCount, null);
  if (typeof stored === 'number' && Number.isFinite(stored) && stored >= 0) {
    return stored;
  }
  const hasCachedScan = Boolean(readCachedLastScan()?.result);
  return hasCachedScan ? 1 : 0;
}

export function incrementScanCount(): number {
  const next = readScanCount() + 1;
  safeWriteJson(STORAGE_KEYS.scanCount, next);
  notifySafarStateChange();
  return next;
}

export function readDownloadedMapIds(): string[] {
  return safeReadJson<string[]>('safar-oman-offline-maps', []);
}

const DEFAULT_COMMUNITY_SPOT_REVIEWS: SpotReviewEntry[] = [
  {
    id: 'comm-wadi-shab',
    spotId: 'wadi-shab',
    spotNameEn: 'Wadi Shab',
    spotNameAr: 'وادي شاب',
    rating: 5,
    safetyCrowdTags: ['Quiet before 08:30 AM', 'Low forecast risk'],
    comment: 'Arrived at 07:45 AM on Tuesday — first boat across and crystal-clear swimming pools before tour buses arrived.',
    authorName: 'Salim Al-Harthy',
    isUserSubmitted: false,
    createdAt: '2026-11-24T09:15:00.000Z',
  },
  {
    id: 'comm-jebel-akhdar',
    spotId: 'jebel-akhdar',
    spotNameEn: 'Jebel Akhdar (Saiq Plateau)',
    spotNameAr: 'الجبل الأخضر',
    rating: 5,
    safetyCrowdTags: ['4x4 Required', 'Cool Mountain Air'],
    comment: 'Police checkpoint checked 4L gear cleanly. Rose terraces around Al Aqur were serene in late afternoon.',
    authorName: 'Maya Lindqvist',
    isUserSubmitted: false,
    createdAt: '2026-11-22T16:40:00.000Z',
  },
  {
    id: 'comm-wahiba-sands',
    spotId: 'wahiba-sands',
    spotNameEn: 'Wahiba Sands (Bidiyah)',
    spotNameAr: 'رمال وهيبة (بدية)',
    rating: 4,
    safetyCrowdTags: ['Moderate Visitors', '4x4 Required'],
    comment: 'Deflating to 18 PSI at Bidiyah station made sunset dunes effortless. Friday evening camps had lively music.',
    authorName: 'Tariq Al-Balushi',
    isUserSubmitted: false,
    createdAt: '2026-11-20T18:10:00.000Z',
  },
];

export function readSpotReviews(): SpotReviewEntry[] {
  const stored = safeReadJson<SpotReviewEntry[] | null>(STORAGE_KEYS.spotReviews, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return DEFAULT_COMMUNITY_SPOT_REVIEWS;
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

export function readMembershipTier(): MembershipTier {
  // Pilot version runs on the free Explorer tier while Safar Plus is waitlist-only.
  return 'explorer';
}

export function saveMembershipTier(tier: MembershipTier): void {
  safeWriteJson(STORAGE_KEYS.membershipTier, tier);
  notifySafarStateChange();
}

export function getSmeDiscountRate(_tier: MembershipTier): number {
  // No member discounts active in pilot version.
  return 0;
}

export interface MembershipPaymentReceipt {
  receiptId: string;
  tier: MembershipTier;
  billingCycle: 'trip' | 'monthly';
  amountOmr: number;
  methodLabel: string;
  last4?: string;
  paidAt: string;
}

export function readMembershipReceipt(): MembershipPaymentReceipt | null {
  return safeReadJson<MembershipPaymentReceipt | null>(STORAGE_KEYS.membershipReceipt, null);
}

export function saveMembershipReceipt(receipt: MembershipPaymentReceipt | null): void {
  if (!receipt) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.membershipReceipt);
    } catch {
      // Ignore storage error
    }
    return;
  }
  safeWriteJson(STORAGE_KEYS.membershipReceipt, receipt);
  notifySafarStateChange();
}

export function computeRenewalDateIso(
  billingCycle: 'free' | 'trip' | 'monthly',
  fromDate: Date = new Date()
): string | null {
  if (billingCycle === 'free') return null;
  const next = new Date(fromDate);
  next.setDate(next.getDate() + (billingCycle === 'monthly' ? 30 : 14));
  return next.toISOString();
}

export function readMembershipSubscription(
  fallbackTier?: MembershipTier
): MembershipSubscriptionState {
  const stored = safeReadJson<MembershipSubscriptionState | null>(
    STORAGE_KEYS.membershipSubscription,
    null
  );
  const currentTier = fallbackTier ?? readMembershipTier();
  if (stored && stored.tier === currentTier) {
    return stored;
  }

  const receipt = readMembershipReceipt();
  if (currentTier !== 'explorer' && receipt && receipt.tier === currentTier) {
    return {
      tier: currentTier,
      status: 'active',
      billingCycle: receipt.billingCycle,
      activatedAt: receipt.paidAt,
      renewalDate: computeRenewalDateIso(receipt.billingCycle, new Date(receipt.paidAt)),
      autoRenew: receipt.billingCycle === 'monthly',
    };
  }

  const billingCycle = currentTier === 'explorer' ? 'free' : 'trip';
  return {
    tier: currentTier,
    status: 'active',
    billingCycle,
    activatedAt: new Date().toISOString(),
    renewalDate: computeRenewalDateIso(billingCycle),
    autoRenew: false,
  };
}

export function saveMembershipSubscription(sub: MembershipSubscriptionState): void {
  safeWriteJson(STORAGE_KEYS.membershipSubscription, sub);
  notifySafarStateChange();
}

const DEFAULT_SIMULATED_INVOICES: MembershipInvoiceEntry[] = [
  {
    invoiceId: 'SF-INV-2026-0814',
    tier: 'explorer',
    billingCycle: 'free',
    amountOmr: 0.0,
    methodLabel: 'Complimentary Traveler Activation',
    status: 'paid',
    paidAt: '2026-10-14T09:30:00.000Z',
    renewalDate: null,
  },
];

export function readMembershipInvoices(): MembershipInvoiceEntry[] {
  const stored = safeReadJson<MembershipInvoiceEntry[] | null>(
    STORAGE_KEYS.membershipInvoices,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  const receipt = readMembershipReceipt();
  if (receipt) {
    return [
      {
        invoiceId: receipt.receiptId.replace('SF-PAY-', 'SF-INV-'),
        tier: receipt.tier,
        billingCycle: receipt.billingCycle,
        amountOmr: receipt.amountOmr,
        methodLabel: receipt.methodLabel,
        last4: receipt.last4,
        status: 'paid',
        paidAt: receipt.paidAt,
        renewalDate: computeRenewalDateIso(receipt.billingCycle, new Date(receipt.paidAt)),
      },
      ...DEFAULT_SIMULATED_INVOICES,
    ];
  }
  return DEFAULT_SIMULATED_INVOICES;
}

export function appendMembershipInvoice(
  entry: MembershipInvoiceEntry
): MembershipInvoiceEntry[] {
  const prev = readMembershipInvoices();
  const next = [entry, ...prev.filter((i) => i.invoiceId !== entry.invoiceId)].slice(0, 20);
  safeWriteJson(STORAGE_KEYS.membershipInvoices, next);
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
 * images, and the static SME catalog JSON on app boot so Marketplace & Trip Planner
 * remain 100% functional during full offline sessions even if unvisited beforehand.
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
    // Cache Storage may be restricted in some private contexts; localStorage still serves data
  }
}


