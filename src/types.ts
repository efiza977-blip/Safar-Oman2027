export type Language = 'en' | 'ar';

export type ThemeMode = 'light' | 'dark';

export type TravelerRole = 'tourist' | 'resident';

export type DoorMode = 'welcome' | 'explore' | 'shop';

export type ExploreTabId = 'home' | 'planner' | 'radar';

export type ShopTabId = 'home' | 'browse' | 'saved';

export type TabId = ExploreTabId | ShopTabId;

export type ShopCategoryId =
  | 'all'
  | 'gifts'
  | 'food-honey'
  | 'crafts'
  | 'perfume-frankincense'
  | 'stays-camps'
  | 'guides-4x4';

export type ShopRegionId =
  | 'all'
  | 'jebel-akhdar'
  | 'nizwa'
  | 'muscat'
  | 'dhofar'
  | 'sharqiyah'
  | 'batinah';

export type ShopBusinessType = 'maker' | 'guide' | 'rental' | 'camp';

export type MembershipTier = 'explorer' | 'plus';

export interface SmeProduct {
  id: string;
  safarCode: string;
  nameEn: string;
  nameAr: string;
  artisanEn: string;
  artisanAr: string;
  villageEn: string;
  villageAr: string;
  category: 'botanicals' | 'pottery' | 'culinary' | 'stays' | 'guides' | 'gifts';
  shopCategory: Exclude<ShopCategoryId, 'all'>;
  shopRegionId: Exclude<ShopRegionId, 'all'>;
  regionLabelEn: string;
  regionLabelAr: string;
  categoryLabelEn: string;
  categoryLabelAr: string;
  priceOmr: number;
  unitEn: string;
  unitAr: string;
  imageUrl: string;
  placeImageUrl?: string;
  shortDescEn: string;
  shortDescAr: string;
  storyEn: string;
  storyAr: string;
  harvestMethodEn: string;
  harvestMethodAr: string;
  pickupDeliveryOptionsEn: string[];
  pickupDeliveryOptionsAr: string[];
  listingStatus: 'sample' | 'pending';
  featuredPartner?: boolean;
  whatsappPhone: string;
  inStock: boolean;
}

export interface UserShopListing {
  id: string;
  safarCode: string;
  businessName: string;
  businessType: ShopBusinessType;
  regionId: Exclude<ShopRegionId, 'all'>;
  regionLabelEn: string;
  regionLabelAr: string;
  shortDescription: string;
  whatsappNumber: string;
  crOrRiyadaNumber?: string;
  sampleItemName: string;
  samplePriceOmr: number;
  featuredRequested: boolean;
  listingStatus: 'pending';
  confirmedSalesCount: number;
  submittedAt: string;
  synced: boolean;
}

export interface TripWeatherDayForecast {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  precipitationProbMax: number;
  weatherCode: number;
  conditionEn: string;
  conditionAr: string;
}

export interface TripLocationForecast {
  cityId: string;
  nameEn: string;
  nameAr: string;
  matchedPlaceEn: string;
  matchedPlaceAr: string;
  elevationM: number;
  days: TripWeatherDayForecast[];
  updatedAt: string;
}

export type SmePartnerCraftCategory =
  | 'botanicals'
  | 'pottery'
  | 'culinary'
  | 'textiles'
  | 'frankincense'
  | 'guide'
  | 'rental'
  | 'camp';

export interface SmePartnerApplication {
  id: string;
  safarCode: string;
  businessName: string;
  businessType: ShopBusinessType;
  villageWilayat: string;
  region: string;
  shortDescription: string;
  craftCategory: SmePartnerCraftCategory;
  crOrRiyadaNumber?: string;
  sampleItemName?: string;
  samplePriceOmr?: number;
  featureRequested: boolean;
  listingStatus: 'Pending check';
  whatsappNumber: string;
  notes: string;
  submittedAt: string;
  synced: boolean;
}

export interface TripPlanItem {
  id: string;
  type: 'sme' | 'booking';
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  priceOmr: number;
  originalPriceOmr?: number;
  quantity: number;
  imageUrl?: string;
}

export interface ItineraryActivity {
  timeWindow: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  heatSafetyNoteEn: string;
  heatSafetyNoteAr: string;
  estimatedCostOmr: number;
  isMiddayShaded: boolean;
}

export interface ItineraryDay {
  dayNumber: number;
  regionEn: string;
  regionAr: string;
  themeEn: string;
  themeAr: string;
  peacefulDaysEn: string;
  peacefulDaysAr: string;
  crowdedDaysEn: string;
  crowdedDaysAr: string;
  activities: ItineraryActivity[];
  estimatedDayCostOmr: number;
}

export interface GuideComparison {
  id: string;
  tierNameEn: string;
  tierNameAr: string;
  dailyRateOmr: number;
  includesEn: string;
  includesAr: string;
  recommended: boolean;
}

export interface BudgetAllocation {
  accommodationOmr: number;
  fourByFourOmr: number;
  campingGearOmr: number;
  tourGuideOmr: number;
  baqalaFoodOmr: number;
  activitiesAndEntryOmr: number;
}

export interface SadeeqGemRecommendation {
  id: string;
  nameEn: string;
  nameAr: string;
  governorateEn: string;
  governorateAr: string;
  fourByFourRequired: boolean;
  accessNoteEn: string;
  accessNoteAr: string;
  whyItFitsMoodEn: string;
  whyItFitsMoodAr: string;
  insiderTipEn: string;
  insiderTipAr: string;
  crowdForecast: {
    bestPeacefulDaysEn: string;
    bestPeacefulDaysAr: string;
    peakCrowdedDaysEn: string;
    peakCrowdedDaysAr: string;
    bestTimeWindow: string;
    vibeLabelEn: string;
    vibeLabelAr: string;
  };
  estimatedCostsOmr: {
    fuelAndFourByFourOmr: number;
    guideCostOmr: number;
    entryOrLocalFeeOmr: number;
  };
}

export interface SadeeqPlannerResponse {
  sadeeqReplyEn: string;
  sadeeqReplyAr: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  recommendedGems: SadeeqGemRecommendation[];
  budgetAllocation: BudgetAllocation;
  guideComparisons: GuideComparison[];
  days: ItineraryDay[];
}

export interface SadeeqChatMessage {
  id: string;
  role: 'user' | 'assistant';
  textEn: string;
  textAr: string;
}

export interface TripRating {
  planTitle: string;
  rating: number;
  comment: string;
  travelerRole: TravelerRole;
  submittedAt: string;
}

export type AppFeedbackCategory =
  | 'planner'
  | 'radar'
  | 'marketplace'
  | 'performance'
  | 'suggestion';

export interface AppFeedbackEntry {
  id: string;
  rating: number;
  category: AppFeedbackCategory;
  tags: string[];
  confusingNote?: string;
  wouldUseOnTrip?: 'yes' | 'maybe' | 'no';
  comment: string;
  createdAt: string;
  synced: boolean;
}

export interface PilotWaitlistEntry {
  id: string;
  name: string;
  contact: string;
  tripTiming: string;
  note?: string;
  createdAt: string;
  synced: boolean;
}

export interface DailyChatUsage {
  dateKey: string;
  count: number;
}

export interface HeritageStampEntry {
  stopId: string;
  packId: string;
  stampTitleEn: string;
  stampTitleAr: string;
  points: number;
  method: 'gps' | 'manual';
  unlockedAt: string;
}

export interface OfflineStoryPackRecord {
  packId: string;
  savedAt: string;
}

export interface SpotReviewEntry {
  id: string;
  spotId: string;
  spotNameEn: string;
  spotNameAr: string;
  rating: number;
  safetyCrowdTags: string[];
  comment: string;
  authorName: string;
  isUserSubmitted: boolean;
  createdAt: string;
}

export type OmanRegionId =
  | 'muscat'
  | 'batinah'
  | 'dakhiliyah'
  | 'sharqiyah'
  | 'dhofar'
  | 'dhahirah-buraimi'
  | 'musandam-wusta';

export type DayKey = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface OmanRegionDef {
  id: OmanRegionId;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
}

export interface OmanCityDef {
  id: string;
  regionId: OmanRegionId;
  nameEn: string;
  nameAr: string;
  latitude: number;
  longitude: number;
  elevationM: number;
}

export interface WeatherZone {
  id: string;
  regionId: OmanRegionId;
  nameEn: string;
  nameAr: string;
  regionEn: string;
  regionAr: string;
  latitude: number;
  longitude: number;
  elevationM: number;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  precipitationMm: number;
  precipitationProbMax: number;
  weatherCode: number;
  conditionEn: string;
  conditionAr: string;
  floodRisk: 'low' | 'moderate' | 'high';
  heatRisk: 'comfortable' | 'caution' | 'extreme';
  safetyAdviceEn: string;
  safetyAdviceAr: string;
  updatedAt: string;
}

export interface HeritageGeofence {
  id: string;
  regionId: OmanRegionId;
  nameEn: string;
  nameAr: string;
  governorateEn: string;
  governorateAr: string;
  lat: number;
  lng: number;
  radiusKm: number;
  dressCodeEn: string;
  dressCodeAr: string;
  etiquetteRulesEn: string[];
  etiquetteRulesAr: string[];
  visitingHoursEn: string;
  visitingHoursAr: string;
}

export interface SayItPhrase {
  id: string;
  english: string;
  arabic: string;
  transliteration: string;
}

export interface OmanRealFact {
  id: string;
  stat: string;
  labelEn: string;
  labelAr: string;
  sourceEn: string;
  sourceAr: string;
  featuredInShop?: boolean;
}
