import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  BookmarkCheck,
  CalendarCheck2,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  CloudRain,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Flower2,
  Heart,
  Hotel,
  Link2,
  LocateFixed,
  Lock,
  Map,
  MapPin,
  MessageCircle,
  Mountain,
  Plane,
  RefreshCw,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Star,
  SunMedium,
  Trophy,
  UserCheck,
  Users,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  HeritageStampEntry,
  Language,
  SadeeqChatMessage,
  SadeeqGemRecommendation,
  SadeeqPlannerResponse,
  ShopCategoryId,
  ShopRegionId,
  TravelerRole,
  TripPlanItem,
  TripRating,
  WeatherZone,
} from '../types';
import { CHARACTER_NAME, CHARACTER_NAME_AR } from '../constants/character';
import {
  JEBEL_AKHDAR_AL_AYN_PACK,
  STORY_PACKS,
  buildJebelAkhdarDemoPlan,
  type HeritageHuntStop,
  type StoryPackStop,
} from '../data/storyPacks';
import {
  OFFLINE_MAP_SEGMENTS,
  downloadGpxSegment,
  downloadOfflineHtmlCard,
  resolveOfflineSegmentForGem,
  type OfflineMapSegment,
} from '../utils/offlineMaps';
import {
  DAILY_CHAT_LIMIT,
  appendSadeeqHistory,
  getRemainingDailyChats,
  getSafarExplorerScore,
  incrementDailyChatUsage,
  isStoryPackSavedOffline,
  notifySafarStateChange,
  readAllShopProducts,
  readCachedSadeeqState,
  readCachedWeather,
  readFourByFourChecklist,
  readHeritageStamps,
  readMajlisGameScores,
  readSadeeqHistory,
  readTripProgressMeta,
  readTripRatings,
  saveFourByFourChecklist,
  saveSadeeqState,
  saveStoryPackOffline,
  saveTripProgressMeta,
  saveTripRating,
  saveWeatherCache,
  unlockHeritageStamp,
  type SavedSadeeqPlanEntry,
  type TripProgressPlanState,
} from '../utils/offlineStorage';
import { UI_COPY } from '../i18n/translations';
import {
  SPECIALIZED_OMANI_GUIDES,
  buildHotelAffiliateLinks,
} from '../data/partnerCatalog';
import { TripWeatherForecastCard } from './TripWeatherForecastCard';
import { PreArrivalPartnerBookings } from './PreArrivalPartnerBookings';
import {
  FOUR_BY_FOUR_CHECKLIST_ITEMS,
  FourByFourChecklistModal,
} from './FourByFourChecklistModal';
import { OfflineMajlisGames } from './OfflineMajlisGames';
import { SayItInArabicCard } from './SayItInArabicCard';
import { SadeeqtiAvatar } from './SadeeqtiAvatar';
import {
  askSadeeqtiWithGemini,
  generateSadeeqPlanWithGemini,
} from '../services/geminiClient';
import { fetchLiveOmanWeather } from '../services/openMeteoClient';

interface SadeeqPlannerTabProps {
  lang: Language;
  isOffline: boolean;
  isPlusActive: boolean;
  tripItems: TripPlanItem[];
  wishlistIds: string[];
  onOpenSafarPlus: () => void;
  onAddBookingToPlan: (item: Omit<TripPlanItem, 'quantity'>) => void;
  onOpenShopLocal: (category?: ShopCategoryId, region?: ShopRegionId) => void;
}

type VehiclePlan = 'personal_4x4' | 'personal_2wd' | 'rental_4x4' | 'rental_2wd';
type PlannerSubTab = 'stops' | 'chat' | 'hunt' | 'budget';
type PlaceChipId = 'jebel-akhdar' | 'nizwa' | 'wahiba' | 'wadi-shab' | 'muscat' | 'other';

interface PlaceChoice {
  id: PlaceChipId;
  labelEn: string;
  labelAr: string;
  destinationEn: string;
  requires4x4: boolean;
  defaultCity: 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar';
}

const PLACE_CHOICES: PlaceChoice[] = [
  {
    id: 'jebel-akhdar',
    labelEn: 'Jebel Akhdar',
    labelAr: 'الجبل الأخضر',
    destinationEn: 'Jebel Akhdar and Al Ayn',
    requires4x4: true,
    defaultCity: 'nizwa',
  },
  {
    id: 'nizwa',
    labelEn: 'Nizwa',
    labelAr: 'نزوى',
    destinationEn: 'Nizwa Fort and Souq',
    requires4x4: false,
    defaultCity: 'nizwa',
  },
  {
    id: 'wahiba',
    labelEn: 'Wahiba Sands',
    labelAr: 'رمال وهيبة',
    destinationEn: 'Wahiba Sands (Bidiyah)',
    requires4x4: true,
    defaultCity: 'sur',
  },
  {
    id: 'wadi-shab',
    labelEn: 'Wadi Shab',
    labelAr: 'وادي شاب',
    destinationEn: 'Wadi Shab',
    requires4x4: false,
    defaultCity: 'muscat',
  },
  {
    id: 'muscat',
    labelEn: 'Muscat',
    labelAr: 'مسقط',
    destinationEn: 'Muscat Heritage & Coast',
    requires4x4: false,
    defaultCity: 'muscat',
  },
  {
    id: 'other',
    labelEn: 'Other',
    labelAr: 'أخرى',
    destinationEn: 'Oman',
    requires4x4: false,
    defaultCity: 'muscat',
  },
];

function formatOmr(val: number): string {
  return val.toFixed(3);
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateMockTripShareUrl(planTitle: string): string {
  const cleanSlug = planTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const token = Math.random().toString(36).slice(2, 8);
  return `https://safaroman.om/trip/${cleanSlug || 'oman-route'}-${token}`;
}

function buildProviderEnquiryWhatsAppHref(stopName: string, isAr: boolean): string {
  const msg = isAr
    ? `مرحباً، أستفسر عن خدمة محلية لـ: ${stopName} (عبر ${CHARACTER_NAME_AR} في سفر عُمان).`
    : `Marhaba! I would like to ask a local provider about: ${stopName} (via ${CHARACTER_NAME} in Safar Oman).`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

function buildItineraryWhatsAppUrl(
  plan: SadeeqPlannerResponse,
  totalOmr: number,
  totalDays: number,
  travelerRole: TravelerRole,
  lang: Language
): string {
  const isAr = lang === 'ar';
  const title = isAr ? plan.titleAr : plan.titleEn;
  const currency = UI_COPY[lang].currency;
  const gemsList = plan.recommendedGems
    .slice(0, 4)
    .map((g) => `• ${isAr ? g.nameAr : g.nameEn} (${isAr ? g.governorateAr : g.governorateEn})`)
    .join('\n');
  const firstDayHighlights = plan.days
    .slice(0, 2)
    .map((d) => {
      const prefix = isAr ? `اليوم ${d.dayNumber}` : `Day ${d.dayNumber}`;
      return `${prefix}: ${isAr ? d.themeAr : d.themeEn}`;
    })
    .join('\n');
  const roleLabel = UI_COPY[lang].planner.roles[travelerRole];

  const text = isAr
    ? `مسار سفر عُمان (${roleLabel})\n${title}\nالمدة: ${totalDays} يوم | الميزانية المقدرة: ${formatOmr(totalOmr)} ${currency}\n\nالوجهات المقترحة:\n${gemsList}\n\n${firstDayHighlights}\n\nتم التخطيط عبر ${CHARACTER_NAME_AR} في سفر عُمان (حماية ظل الظهيرة ١٢–٤ عصراً).`
    : `Safar Oman Itinerary (${roleLabel})\n${title}\nDuration: ${totalDays} days | Estimated Total: ${formatOmr(totalOmr)} ${currency}\n\nSelected Destinations:\n${gemsList}\n\n${firstDayHighlights}\n\nPlanned via ${CHARACTER_NAME} in Safar Oman (12:00–16:00 Midday Shade Protected).`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function StopCategoryIcon({ category }: { category: StoryPackStop['category'] }) {
  switch (category) {
    case 'checkpoint':
      return <Car className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />;
    case 'terrace':
      return <Mountain className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />;
    case 'rose_craft':
      return <Flower2 className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />;
    case 'shade':
      return <SunMedium className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />;
    case 'viewpoint':
    default:
      return <Compass className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />;
  }
}

export function SadeeqPlannerTab({
  lang,
  isOffline,
  isPlusActive,
  tripItems,
  wishlistIds,
  onOpenSafarPlus,
  onAddBookingToPlan,
  onOpenShopLocal,
}: SadeeqPlannerTabProps) {
  const t = UI_COPY[lang].planner;
  const ui = t.sadeeqtiUi;
  const safarPlusT = UI_COPY[lang].safarPlus;
  const radarT = UI_COPY[lang].radar;
  const approxDistanceNote = radarT.map.approxDistanceNote;
  const currency = UI_COPY[lang].currency;
  const isAr = lang === 'ar';
  const guideName = isAr ? CHARACTER_NAME_AR : CHARACTER_NAME;

  const initialCache = useMemo(() => readCachedSadeeqState(), []);

  // 1. Place Picker & Quick Setup visibility
  const [selectedPlaceId, setSelectedPlaceId] = useState<PlaceChipId | null>(() => {
    if (isPlusActive && !initialCache?.plan) return 'jebel-akhdar';
    if (initialCache?.plan) {
      const hay = `${initialCache.plan.titleEn} ${initialCache.plan.recommendedGems
        .map((g) => g.nameEn)
        .join(' ')}`.toLowerCase();
      if (hay.includes('jebel akhdar') || hay.includes('al ayn')) return 'jebel-akhdar';
      if (hay.includes('nizwa')) return 'nizwa';
      if (hay.includes('wahiba')) return 'wahiba';
      if (hay.includes('wadi shab')) return 'wadi-shab';
      if (hay.includes('muscat')) return 'muscat';
      return 'other';
    }
    return null;
  });
  const [customDestination, setCustomDestination] = useState('');
  const [setupExpanded, setSetupExpanded] = useState<boolean>(
    () => !initialCache?.plan
  );
  const [activeSubTab, setActiveSubTab] = useState<PlannerSubTab>('stops');
  const [fullScheduleOpen, setFullScheduleOpen] = useState(false);

  // Stop accordion state (Story vs Safety opens only when tapped)
  const [expandedStopId, setExpandedStopId] = useState<string | null>(null);
  const [stopDetailTab, setStopDetailTab] = useState<'story' | 'safety'>('story');

  // Offline pack status & Quick quests modal
  const [storyPackSaved, setStoryPackSaved] = useState<boolean>(() =>
    isStoryPackSavedOffline(JEBEL_AKHDAR_AL_AYN_PACK.id)
  );
  const [savedOfflineNotice, setSavedOfflineNotice] = useState(false);
  const [questsModalOpen, setQuestsModalOpen] = useState(false);

  // Traveler Role Switcher (Tourist vs. Oman Resident)
  const [travelerRole, setTravelerRole] = useState<TravelerRole>(
    () => initialCache?.travelerRole ?? 'tourist'
  );

  // Clearable string input for Total Budget (OMR) with min 10 OMR validation
  const [budgetInput, setBudgetInput] = useState<string>(
    () => initialCache?.budgetInput ?? '180'
  );

  // Flexible Days or Months duration
  const [durationUnit, setDurationUnit] = useState<'days' | 'months'>(
    () => initialCache?.durationUnit ?? 'days'
  );
  const [durationInput, setDurationInput] = useState<string>(
    () => initialCache?.durationInput ?? '2'
  );

  const [startingCity, setStartingCity] = useState<
    'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar'
  >(() => initialCache?.startingCity ?? 'nizwa');

  // Personal vs. Rental vehicle + rental cost input
  const [vehiclePlan, setVehiclePlan] = useState<VehiclePlan>(
    () => initialCache?.vehiclePlan ?? 'rental_4x4'
  );
  const [rentalCostInput, setRentalCostInput] = useState<string>(
    () => initialCache?.rentalCostInput ?? '45'
  );

  const [selectedMoodId, setSelectedMoodId] = useState<string>(
    () => initialCache?.selectedMoodId ?? 'quiet-wadi'
  );

  // Planner loading / error / plan state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [plan, setPlan] = useState<SadeeqPlannerResponse | null>(() => {
    if (initialCache?.plan) return initialCache.plan;
    return null;
  });
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(
    () => initialCache?.selectedGuideId ?? null
  );
  const [excludedGemIds, setExcludedGemIds] = useState<string[]>(
    () => initialCache?.excludedGemIds ?? []
  );
  const [savedHistory, setSavedHistory] = useState<SavedSadeeqPlanEntry[]>(() =>
    readSadeeqHistory()
  );
  const [downloadedSegmentIds, setDownloadedSegmentIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('safar-oman-offline-maps');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Ask Sadeeqti Q&A Chat state (15 messages/device/day during pilot)
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [remainingChats, setRemainingChats] = useState<number>(() => getRemainingDailyChats());
  const [chatMessages, setChatMessages] = useState<SadeeqChatMessage[]>(() => {
    if (initialCache?.messages && initialCache.messages.length > 0) {
      return initialCache.messages;
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        textEn: UI_COPY.en.planner.sadeeqtiUi.chatWelcome,
        textAr: UI_COPY.ar.planner.sadeeqtiUi.chatWelcome,
      },
    ];
  });

  // Heritage Hunt state
  const [heritageStamps, setHeritageStamps] = useState<HeritageStampEntry[]>(() =>
    readHeritageStamps()
  );
  const [gpsStatusByStop, setGpsStatusByStop] = useState<Record<string, string>>({});
  const [gpsCheckingStopId, setGpsCheckingStopId] = useState<string | null>(null);
  const [explorerScore, setExplorerScore] = useState<number>(() =>
    getSafarExplorerScore(readMajlisGameScores())
  );

  // 'Rate My Trip' state
  const [tripRatings, setTripRatings] = useState<TripRating[]>(() => readTripRatings());
  const [ratingStars, setRatingStars] = useState<number>(0);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [ratingComment, setRatingComment] = useState<string>('');
  const [ratingEditing, setRatingEditing] = useState<boolean>(false);
  const [ratingError, setRatingError] = useState<string | null>(null);

  // 4x4 Pre-Flight Checklist modal & persisted verification state
  const [checklistModalOpen, setChecklistModalOpen] = useState(false);
  const [checklist4x4Ids, setChecklist4x4Ids] = useState<string[]>(() =>
    readFourByFourChecklist()
  );

  // Free Wadi Radar live flood warning inside Sadeeqti trip view
  const [liveWadiZone, setLiveWadiZone] = useState<WeatherZone | null>(null);
  const [liveWadiLoaded, setLiveWadiLoaded] = useState(false);

  useEffect(() => {
    saveFourByFourChecklist(checklist4x4Ids);
  }, [checklist4x4Ids]);

  const activeRadarCityId = useMemo(() => {
    if (selectedPlaceId === 'jebel-akhdar') return 'jebel-akhdar';
    if (selectedPlaceId === 'nizwa') return 'nizwa';
    if (selectedPlaceId === 'wahiba') return 'wahiba-bidiyah';
    if (selectedPlaceId === 'wadi-shab') return 'wadi-shab-tiwi';
    if (selectedPlaceId === 'muscat') return 'muscat-city';
    if (startingCity === 'nizwa') return 'nizwa';
    if (startingCity === 'sur') return 'sur-ras-al-jinz';
    if (startingCity === 'salalah') return 'salalah';
    if (startingCity === 'sohar') return 'sohar';
    return 'muscat-city';
  }, [selectedPlaceId, startingCity]);

  const activeShopRegionId: Exclude<ShopRegionId, 'all'> = useMemo(() => {
    if (selectedPlaceId === 'jebel-akhdar') return 'jebel-akhdar';
    if (selectedPlaceId === 'nizwa') return 'nizwa';
    if (selectedPlaceId === 'wahiba' || selectedPlaceId === 'wadi-shab') return 'sharqiyah';
    if (selectedPlaceId === 'muscat') return 'muscat';
    if (startingCity === 'nizwa') return 'nizwa';
    if (startingCity === 'sur') return 'sharqiyah';
    if (startingCity === 'salalah') return 'dhofar';
    if (startingCity === 'sohar') return 'batinah';
    return 'muscat';
  }, [selectedPlaceId, startingCity]);

  useEffect(() => {
    const cached = readCachedWeather();
    if (cached[activeRadarCityId]) {
      setLiveWadiZone(cached[activeRadarCityId]);
    }
    if (isOffline) {
      setLiveWadiLoaded(false);
      return;
    }
    let cancelled = false;
    fetchLiveOmanWeather([activeRadarCityId], false)
      .then((res) => {
        if (cancelled || res.zones.length === 0) return;
        const zone = res.zones[0];
        setLiveWadiZone(zone);
        setLiveWadiLoaded(Boolean(res.liveLoaded));
        const prev = readCachedWeather();
        saveWeatherCache({ ...prev, [zone.id]: zone });
      })
      .catch(() => {
        if (!cancelled) setLiveWadiLoaded(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeRadarCityId, isOffline]);

  useEffect(() => {
    const refreshMeta = () => {
      setHeritageStamps(readHeritageStamps());
      setRemainingChats(getRemainingDailyChats());
      setExplorerScore(getSafarExplorerScore(readMajlisGameScores()));
      setStoryPackSaved(isStoryPackSavedOffline(JEBEL_AKHDAR_AL_AYN_PACK.id));
      const latestCache = readCachedSadeeqState();
      if (latestCache?.plan && !plan) {
        setPlan(latestCache.plan);
      }
    };
    window.addEventListener('safar-oman-state-updated', refreshMeta);
    return () => window.removeEventListener('safar-oman-state-updated', refreshMeta);
  }, [plan]);

  useEffect(() => {
    if (!questsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuestsModalOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [questsModalOpen]);

  const handleToggleChecklistItem = (id: string) => {
    setChecklist4x4Ids((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheckAllChecklist = () => {
    setChecklist4x4Ids(FOUR_BY_FOUR_CHECKLIST_ITEMS.map((item) => item.id));
  };

  const handleResetChecklist = () => {
    setChecklist4x4Ids([]);
  };

  const existingPlanRating = useMemo(() => {
    if (!plan) return null;
    return tripRatings.find((r) => r.planTitle === plan.titleEn) ?? null;
  }, [plan, tripRatings]);

  useEffect(() => {
    if (existingPlanRating) {
      setRatingStars(existingPlanRating.rating);
      setRatingComment(existingPlanRating.comment);
      setRatingEditing(false);
    } else {
      setRatingStars(0);
      setRatingComment('');
      setRatingEditing(true);
    }
    setRatingError(null);
  }, [existingPlanRating, plan?.titleEn]);

  // Trip Progress confirmation state & Share Trip link
  const [progressMeta, setProgressMeta] = useState<TripProgressPlanState>(() =>
    plan?.titleEn
      ? readTripProgressMeta(plan.titleEn)
      : { accommodationConfirmed: false, guideConfirmed: false, confirmedActivityKeys: [] }
  );
  const [activitiesDrawerOpen, setActivitiesDrawerOpen] = useState(false);
  const [sharePanelOpen, setSharePanelOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (!plan?.titleEn) return;
    setProgressMeta(readTripProgressMeta(plan.titleEn));
    setSharePanelOpen(false);
    setShareCopied(false);
  }, [plan?.titleEn]);

  const updateProgressMeta = (
    updater: (prev: TripProgressPlanState) => TripProgressPlanState
  ) => {
    setProgressMeta((prev) => {
      const next = updater(prev);
      if (plan?.titleEn) {
        saveTripProgressMeta(plan.titleEn, next);
      }
      return next;
    });
  };

  // Persist planner state to localStorage
  useEffect(() => {
    saveSadeeqState({
      plan,
      messages: chatMessages.slice(-16),
      travelerRole,
      budgetInput,
      durationUnit,
      durationInput,
      startingCity,
      vehiclePlan,
      rentalCostInput,
      selectedMoodId,
      selectedGuideId,
      excludedGemIds,
      savedAt: new Date().toISOString(),
    });
    notifySafarStateChange();
  }, [
    plan,
    chatMessages,
    travelerRole,
    budgetInput,
    durationUnit,
    durationInput,
    startingCity,
    vehiclePlan,
    rentalCostInput,
    selectedMoodId,
    selectedGuideId,
    excludedGemIds,
  ]);

  const markSegmentSaved = (segmentId: string) => {
    setDownloadedSegmentIds((prev) => {
      if (prev.includes(segmentId)) return prev;
      const next = [...prev, segmentId];
      try {
        window.localStorage.setItem('safar-oman-offline-maps', JSON.stringify(next));
        notifySafarStateChange();
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const handleDownloadGpx = (segment: OfflineMapSegment) => {
    if (!isPlusActive) {
      onOpenSafarPlus();
      return;
    }
    downloadGpxSegment(segment, lang);
    markSegmentSaved(segment.id);
  };

  const handleDownloadCard = (segment: OfflineMapSegment) => {
    if (!isPlusActive) {
      onOpenSafarPlus();
      return;
    }
    downloadOfflineHtmlCard(segment, lang);
    markSegmentSaved(segment.id);
  };

  const handleDownloadAllPlannedSegments = (gems: SadeeqGemRecommendation[]) => {
    if (!isPlusActive) {
      onOpenSafarPlus();
      return;
    }
    const uniqueSegments: OfflineMapSegment[] = [];
    const seen = new Set<string>();
    gems.forEach((gem) => {
      const segment = resolveOfflineSegmentForGem(gem);
      if (!seen.has(segment.id)) {
        seen.add(segment.id);
        uniqueSegments.push(segment);
      }
    });
    uniqueSegments.forEach((segment, idx) => {
      if (idx === 0) {
        handleDownloadGpx(segment);
      } else {
        window.setTimeout(() => handleDownloadGpx(segment), idx * 180);
      }
    });
  };

  const parsedBudget = Number(budgetInput);
  const isBudgetTooLow =
    budgetInput.trim() === '' || !Number.isFinite(parsedBudget) || parsedBudget < 10;

  const parsedDurationVal = Math.max(1, Math.round(Number(durationInput) || 1));
  const totalDays = Math.min(
    365,
    durationUnit === 'months' ? parsedDurationVal * 30 : parsedDurationVal
  );

  const isRental = vehiclePlan === 'rental_4x4' || vehiclePlan === 'rental_2wd';
  const hasFourByFour = vehiclePlan === 'personal_4x4' || vehiclePlan === 'rental_4x4';
  const parsedRentalCost = isRental ? Math.max(0, Number(rentalCostInput) || 0) : 0;

  const activeMoodLabel =
    t.moodPresets.find((m) => m.id === selectedMoodId)?.label ?? t.moodPresets[0].label;

  const selectedPlaceChoice = PLACE_CHOICES.find((p) => p.id === selectedPlaceId) ?? null;
  const resolvedDestinationEn =
    selectedPlaceId === 'other'
      ? customDestination.trim() || 'Oman'
      : selectedPlaceChoice?.destinationEn ?? 'Jebel Akhdar and Al Ayn';

  const isJebelAkhdarActive =
    selectedPlaceId === 'jebel-akhdar' ||
    Boolean(plan?.recommendedGems.some((g) => g.id === 'jebel-akhdar-al-ayn'));

  const handleSelectPlaceChip = (choice: PlaceChoice) => {
    setSelectedPlaceId(choice.id);
    setStartingCity(choice.defaultCity);
    setSetupExpanded(true);
    setErrorMsg(null);
  };

  const handleBuildPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading || isBudgetTooLow) return;

    // For Jebel Akhdar and Al Ayn demo destination, build from verified STORY_PACKS immediately (works offline & online without inventing details)
    if (selectedPlaceId === 'jebel-akhdar' || isOffline) {
      const demoPlan = buildJebelAkhdarDemoPlan({
        budgetOmr: parsedBudget,
        days: totalDays,
        hasFourByFour,
        isRental,
        rentalCostOmr: parsedRentalCost,
      });
      setPlan(demoPlan);
      setSelectedPlaceId('jebel-akhdar');
      setSelectedGuideId('self-guided');
      setExcludedGemIds([]);
      setSetupExpanded(false);
      setActiveSubTab('stops');
      setErrorMsg(null);
      const updatedHistory = appendSadeeqHistory({
        id: `plan-${Date.now()}`,
        savedAt: new Date().toISOString(),
        budgetOmr: parsedBudget,
        totalDays,
        startingCity,
        vehiclePlan,
        plan: demoPlan,
      });
      setSavedHistory(updatedHistory);
      return;
    }

    const moodToUse =
      UI_COPY.en.planner.moodPresets.find((m) => m.id === selectedMoodId)?.label ?? activeMoodLabel;

    setLoading(true);
    setErrorMsg(null);
    setExcludedGemIds([]);

    try {
      const generated = await generateSadeeqPlanWithGemini({
        budgetOmr: parsedBudget,
        days: totalDays,
        startingCity: UI_COPY.en.planner.cities[startingCity],
        destination: resolvedDestinationEn,
        hasFourByFour,
        vehicleOwnership: isRental ? 'rental' : 'personal',
        rentalCostOmr: parsedRentalCost,
        travelerRole,
        mood: moodToUse,
        message: `Focus on ${resolvedDestinationEn}. Start in ${UI_COPY.en.planner.cities[startingCity]}.`,
      });
      setPlan(generated);
      const hay = generated.recommendedGems
        .map((g) => `${g.nameEn} ${g.governorateEn}`)
        .join(' ')
        .toLowerCase();
      const matchedSpecGuide = SPECIALIZED_OMANI_GUIDES.find((guide) =>
        guide.regionMatchKeywords.some((kw) => hay.includes(kw))
      );
      setSelectedGuideId(matchedSpecGuide?.id ?? SPECIALIZED_OMANI_GUIDES[0].id);

      const updatedHistory = appendSadeeqHistory({
        id: `plan-${Date.now()}`,
        savedAt: new Date().toISOString(),
        budgetOmr: parsedBudget,
        totalDays,
        startingCity,
        vehiclePlan,
        plan: generated,
      });
      setSavedHistory(updatedHistory);
      setSetupExpanded(false);
      setActiveSubTab('stops');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `${guideName} could not build that plan right now.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveForOffline = () => {
    if (!isPlusActive) {
      onOpenSafarPlus();
      return;
    }
    saveStoryPackOffline(JEBEL_AKHDAR_AL_AYN_PACK.id);
    const offlinePlan =
      plan ??
      buildJebelAkhdarDemoPlan({
        budgetOmr: Number.isFinite(parsedBudget) && parsedBudget >= 10 ? parsedBudget : 180,
        days: totalDays,
        hasFourByFour,
        isRental,
        rentalCostOmr: parsedRentalCost,
      });
    if (!plan) {
      setPlan(offlinePlan);
      setSelectedPlaceId('jebel-akhdar');
      setSelectedGuideId('self-guided');
    }
    const seg = OFFLINE_MAP_SEGMENTS.find((s) => s.id === 'jebel-akhdar-plateau') ?? OFFLINE_MAP_SEGMENTS[0];
    if (seg) markSegmentSaved(seg.id);
    saveSadeeqState({
      plan: offlinePlan,
      messages: chatMessages.slice(-16),
      travelerRole,
      budgetInput,
      durationUnit,
      durationInput,
      startingCity,
      vehiclePlan,
      rentalCostInput,
      selectedMoodId,
      selectedGuideId: selectedGuideId ?? 'self-guided',
      excludedGemIds,
      savedAt: new Date().toISOString(),
    });
    setStoryPackSaved(true);
    setSavedOfflineNotice(true);
    notifySafarStateChange();
    window.setTimeout(() => setSavedOfflineNotice(false), 4000);
  };

  const effectiveRemainingChats = Math.max(0, remainingChats);

  const handleSendAskSadeeqti = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading || isOffline || effectiveRemainingChats <= 0) return;

    const userMsg: SadeeqChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      textEn: trimmed,
      textAr: trimmed,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const payload = await askSadeeqtiWithGemini({
        message: trimmed,
        lang,
        destination: resolvedDestinationEn,
        history: nextHistory.slice(-6).map((m) => ({
          role: m.role,
          text: isAr ? m.textAr : m.textEn,
        })),
      });
      incrementDailyChatUsage();
      setRemainingChats(getRemainingDailyChats());
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          textEn: payload.reply,
          textAr: payload.reply,
        },
      ]);
    } catch (err) {
      const fallback =
        err instanceof Error && err.message
          ? err.message
          : isAr
            ? 'لستُ متأكدة، يُرجى التأكد من الأهالي أو الجهات الرسمية.'
            : "I'm not sure, please check with locals or official sources.";
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          textEn: fallback,
          textAr: fallback,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleUnlockHuntStop = (stop: HeritageHuntStop, method: 'gps' | 'manual') => {
    const res = unlockHeritageStamp({
      stopId: stop.id,
      packId: JEBEL_AKHDAR_AL_AYN_PACK.id,
      stampTitleEn: stop.stampTitleEn,
      stampTitleAr: stop.stampTitleAr,
      points: stop.points,
      method,
      unlockedAt: new Date().toISOString(),
    });
    setHeritageStamps(res.stamps);
    setExplorerScore(getSafarExplorerScore(readMajlisGameScores()));
    setGpsStatusByStop((prev) => {
      const copy = { ...prev };
      delete copy[stop.id];
      return copy;
    });
  };

  const handleCheckGpsForHuntStop = (stop: HeritageHuntStop) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatusByStop((prev) => ({
        ...prev,
        [stop.id]: ui.huntGpsUnavailable,
      }));
      return;
    }
    setGpsCheckingStopId(stop.id);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCheckingStopId(null);
        const distKm = haversineKm(pos.coords.latitude, pos.coords.longitude, stop.lat, stop.lng);
        if (distKm <= 0.6) {
          handleUnlockHuntStop(stop, 'gps');
        } else {
          setGpsStatusByStop((prev) => ({
            ...prev,
            [stop.id]: `${ui.huntGpsTooFar} (~${distKm.toFixed(1)} km)`,
          }));
        }
      },
      () => {
        setGpsCheckingStopId(null);
        setGpsStatusByStop((prev) => ({
          ...prev,
          [stop.id]: ui.huntGpsUnavailable,
        }));
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 }
    );
  };

  const handleLoadSavedPlan = (entry: SavedSadeeqPlanEntry) => {
    setPlan(entry.plan);
    setBudgetInput(String(entry.budgetOmr));
    setDurationUnit('days');
    setDurationInput(String(entry.totalDays));
    setStartingCity(entry.startingCity);
    setVehiclePlan(entry.vehiclePlan);
    const hay = entry.plan.recommendedGems
      .map((g) => `${g.nameEn} ${g.governorateEn}`)
      .join(' ')
      .toLowerCase();
    const matchedSpecGuide = SPECIALIZED_OMANI_GUIDES.find((guide) =>
      guide.regionMatchKeywords.some((kw) => hay.includes(kw))
    );
    setSelectedGuideId(matchedSpecGuide?.id ?? SPECIALIZED_OMANI_GUIDES[0].id);
    setExcludedGemIds([]);
    setSetupExpanded(false);
    setActiveSubTab('stops');
    setErrorMsg(null);
  };

  // Timeline stops derived either from curated JEBEL_AKHDAR_AL_AYN_PACK or active plan days
  const activeTimelineStops: StoryPackStop[] = useMemo(() => {
    if (isJebelAkhdarActive || !plan) {
      return STORY_PACKS[0].stops;
    }
    const day = plan.days[0];
    if (!day || day.activities.length === 0) {
      return STORY_PACKS[0].stops;
    }
    return day.activities.slice(0, 5).map((act, idx) => ({
      id: `plan-stop-${day.dayNumber}-${idx}`,
      order: idx + 1,
      category: act.isMiddayShaded ? 'shade' : idx === 0 ? 'checkpoint' : 'viewpoint',
      nameEn: act.titleEn,
      nameAr: act.titleAr,
      timeWindow: act.timeWindow,
      oneLineEn: act.descriptionEn,
      oneLineAr: act.descriptionAr,
      storyEn: act.descriptionEn,
      storyAr: act.descriptionAr,
      safetyTipEn: act.heatSafetyNoteEn,
      safetyTipAr: act.heatSafetyNoteAr,
      bestTimeOfDayEn: act.timeWindow,
      bestTimeOfDayAr: act.timeWindow,
      lat: 23.0715,
      lng: 57.6651,
      source: 'Draft - to verify',
      isDraft: true,
      providerType: idx === 0 ? 'guide' : undefined,
    }));
  }, [isJebelAkhdarActive, plan]);

  const recommendedSpecGuideId = useMemo(() => {
    if (!plan) return SPECIALIZED_OMANI_GUIDES[0].id;
    const hay = plan.recommendedGems
      .map((g) => `${g.nameEn} ${g.governorateEn}`)
      .join(' ')
      .toLowerCase();
    const matched = SPECIALIZED_OMANI_GUIDES.find((guide) =>
      guide.regionMatchKeywords.some((kw) => hay.includes(kw))
    );
    return matched?.id ?? SPECIALIZED_OMANI_GUIDES[0].id;
  }, [plan]);

  const activeSpecGuide = useMemo(() => {
    if (selectedGuideId === 'self-guided') return null;
    return (
      SPECIALIZED_OMANI_GUIDES.find((g) => g.id === selectedGuideId) ??
      SPECIALIZED_OMANI_GUIDES.find((g) => g.id === recommendedSpecGuideId) ??
      SPECIALIZED_OMANI_GUIDES[0]
    );
  }, [selectedGuideId, recommendedSpecGuideId]);

  const excludedDelta = useMemo(() => {
    if (!plan) return { fuel: 0, guide: 0, entry: 0 };
    return plan.recommendedGems
      .filter((g) => excludedGemIds.includes(g.id))
      .reduce(
        (acc, g) => ({
          fuel: acc.fuel + g.estimatedCostsOmr.fuelAndFourByFourOmr,
          guide: acc.guide + g.estimatedCostsOmr.guideCostOmr,
          entry: acc.entry + g.estimatedCostsOmr.entryOrLocalFeeOmr,
        }),
        { fuel: 0, guide: 0, entry: 0 }
      );
  }, [plan, excludedGemIds]);

  const effectiveBudgetBreakdown = useMemo(() => {
    if (!plan) return null;
    const base = plan.budgetAllocation;
    const rawFourByFour = isRental ? Math.max(0, base.fourByFourOmr - excludedDelta.fuel) : 0;
    const guideBase =
      selectedGuideId === 'self-guided'
        ? 0
        : activeSpecGuide
          ? activeSpecGuide.dailyRateOmr * totalDays
          : base.tourGuideOmr;
    const rawGuide = Math.max(0, guideBase - excludedDelta.guide);
    const rawActivities = Math.max(0, base.activitiesAndEntryOmr - excludedDelta.entry);
    const rawCamping = Math.max(0, base.campingGearOmr);

    const round3 = (n: number) => Number(n.toFixed(3));
    const total = round3(
      base.accommodationOmr +
        rawFourByFour +
        rawCamping +
        rawGuide +
        base.baqalaFoodOmr +
        rawActivities
    );
    const target = Number.isFinite(parsedBudget) ? parsedBudget : 0;

    return {
      ...base,
      fourByFourOmr: rawFourByFour,
      campingGearOmr: rawCamping,
      tourGuideOmr: rawGuide,
      activitiesAndEntryOmr: rawActivities,
      total,
      difference: target - total,
    };
  }, [plan, activeSpecGuide, selectedGuideId, totalDays, parsedBudget, excludedDelta, isRental]);

  const handleSubmitTripRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    if (ratingStars < 1) {
      setRatingError(t.rating.selectStarError);
      return;
    }
    setRatingError(null);
    const entry: TripRating = {
      planTitle: plan.titleEn,
      rating: ratingStars,
      comment: ratingComment.trim(),
      travelerRole,
      submittedAt: new Date().toISOString(),
    };
    const updated = saveTripRating(entry);
    setTripRatings(updated);
    setRatingEditing(false);
    notifySafarStateChange();
  };

  // Computed Trip Progress (Accommodation, Guides, Activities)
  const tripProgress = useMemo(() => {
    if (!plan) return null;
    const isStayBookedInTrip = tripItems.some(
      (item) => item.id.startsWith('partner-stay-') || item.id.startsWith('stay-')
    );
    const accommodationConfirmed = isStayBookedInTrip || progressMeta.accommodationConfirmed;

    const isGuideBookedInTrip = tripItems.some((item) => item.id.startsWith('partner-guide-'));
    const isSelfGuided = selectedGuideId === 'self-guided';
    const guideConfirmed = isSelfGuided || isGuideBookedInTrip || progressMeta.guideConfirmed;

    const activityEntries = plan.days.flatMap((day) =>
      day.activities.map((act, idx) => ({
        key: `d${day.dayNumber}-a${idx}`,
        dayNumber: day.dayNumber,
        timeWindow: act.timeWindow,
        titleEn: act.titleEn,
        titleAr: act.titleAr,
      }))
    );
    const confirmedSet = new Set(progressMeta.confirmedActivityKeys);
    const activitiesConfirmed = activityEntries.filter((a) => confirmedSet.has(a.key)).length;
    const activitiesTotal = activityEntries.length;

    const totalItems = 2 + activitiesTotal;
    const confirmedItems =
      (accommodationConfirmed ? 1 : 0) + (guideConfirmed ? 1 : 0) + activitiesConfirmed;
    const pendingItems = Math.max(0, totalItems - confirmedItems);
    const percent = totalItems > 0 ? Math.round((confirmedItems / totalItems) * 100) : 0;

    return {
      accommodationConfirmed,
      guideConfirmed,
      isSelfGuided,
      isGuideBookedInTrip,
      activityEntries,
      confirmedSet,
      activitiesConfirmed,
      activitiesTotal,
      activitiesPending: Math.max(0, activitiesTotal - activitiesConfirmed),
      totalItems,
      confirmedItems,
      pendingItems,
      percent,
    };
  }, [plan, tripItems, progressMeta, selectedGuideId]);

  const handleToggleActivityConfirmed = (activityKey: string) => {
    updateProgressMeta((prev) => {
      const exists = prev.confirmedActivityKeys.includes(activityKey);
      return {
        ...prev,
        confirmedActivityKeys: exists
          ? prev.confirmedActivityKeys.filter((k) => k !== activityKey)
          : [...prev.confirmedActivityKeys, activityKey],
      };
    });
  };

  const handleShareTripClick = () => {
    if (!plan) return;
    if (!progressMeta.shareUrl) {
      const freshUrl = generateMockTripShareUrl(plan.titleEn);
      updateProgressMeta((prev) => ({ ...prev, shareUrl: freshUrl }));
    }
    setSharePanelOpen((open) => !open);
    setShareCopied(false);
  };

  const handleRegenerateShareUrl = () => {
    if (!plan) return;
    const freshUrl = generateMockTripShareUrl(plan.titleEn);
    updateProgressMeta((prev) => ({ ...prev, shareUrl: freshUrl }));
    setShareCopied(false);
  };

  const handleCopyShareUrl = async () => {
    const url = progressMeta.shareUrl;
    if (!url) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const el = document.createElement('textarea');
        el.value = url;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    }
  };

  const unlockedHuntCount = heritageStamps.filter(
    (s) => s.packId === JEBEL_AKHDAR_AL_AYN_PACK.id
  ).length;

  const currentStep = selectedPlaceId === null ? 1 : setupExpanded ? 2 : 3;
  const stepLabel = t.stepProgress
    .replace('{current}', String(currentStep))
    .replace('{total}', '3');

  const allShopProducts = useMemo(() => readAllShopProducts(), [wishlistIds.length]);
  const savedWishlistProducts = useMemo(
    () => allShopProducts.filter((p) => wishlistIds.includes(p.id)),
    [allShopProducts, wishlistIds]
  );
  const regionalShopMatches = useMemo(() => {
    const regional = allShopProducts.filter((p) => p.shopRegionId === activeShopRegionId);
    const base = regional.length > 0 ? regional : allShopProducts;
    return base.slice(0, 3);
  }, [allShopProducts, activeShopRegionId]);

  return (
    <section aria-labelledby="planner-heading" className="space-y-4">
      {/* 1. Sadeeqti Intro Card + Step Progress + Big Destination Chips */}
      <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-3.5 sm:gap-4">
          <SadeeqtiAvatar size="lg" lang={lang} />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                  <Sparkles className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                  <span>{guideName}</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#EFE9DF] dark:bg-[#1B2326] text-[11px] font-mono font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                  {stepLabel}
                </span>
              </div>
              {selectedPlaceId && (
                <button
                  type="button"
                  onClick={() => setSetupExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
                >
                  <span>{ui.setupTitle}</span>
                  {setupExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            <h2
              id="planner-heading"
              className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-snug"
            >
              {ui.introPrompt}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
              {ui.introHint}
            </p>
          </div>
        </div>

        {/* 6 Big Destination Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PLACE_CHOICES.map((choice) => {
            const active = selectedPlaceId === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectPlaceChip(choice)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 text-center cursor-pointer ${
                  active
                    ? 'bg-[#0E4D52] border-[#0E4D52] dark:bg-[#146B72] dark:border-[#146B72] text-white shadow-xs'
                    : 'bg-[#FBF9F5] border-[#1D1B18]/12 text-[#1D1B18] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#F4EFE6] dark:hover:bg-[#222C30]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 opacity-85" />
                <span className="truncate">{isAr ? choice.labelAr : choice.labelEn}</span>
              </button>
            );
          })}
        </div>

        {selectedPlaceId === 'other' && (
          <input
            type="text"
            value={customDestination}
            onChange={(e) => setCustomDestination(e.target.value)}
            placeholder={ui.otherInputPlaceholder}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6] placeholder:text-[#5C554C]/70 focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
          />
        )}

        {/* Quick Icon Action Row (<= 5 words per button) */}
        <div className="pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveForOffline}
            className={`min-h-[48px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              !isPlusActive
                ? 'bg-[#EFE9DF]/70 border-[#B56E37]/35 text-[#8B4E20] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:border-[#E4B887]/35 dark:text-[#E4B887]'
                : storyPackSaved
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-700/60 dark:text-emerald-200'
                  : 'bg-[#FBF9F5] border-[#1D1B18]/15 text-[#1D1B18] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
            }`}
          >
            {!isPlusActive ? (
              <Lock className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
            ) : storyPackSaved ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
            ) : (
              <Download className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
            )}
            <span>
              {storyPackSaved && isPlusActive ? ui.savedOfflineBtn : ui.saveOfflineBtn}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setQuestsModalOpen(true)}
            className="min-h-[48px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 hover:bg-[#B56E37]/18 text-[#8B4E20] dark:border-[#E4B887]/35 dark:bg-[#B56E37]/20 dark:text-[#E4B887] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>{ui.quickQuestsBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('chat')}
            className="min-h-[48px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6] text-xs font-semibold transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
            <span>{ui.askAboutThisBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenShopLocal('guides-4x4', activeShopRegionId)}
            className="min-h-[48px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Car className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
            <span>{ui.find4x4Btn}</span>
          </button>
        </div>

        {!isPlusActive && (
          <div className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#5C554C] dark:text-[#BDB4A6]">
              <Lock className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
              <span>{safarPlusT.lockHint}</span>
            </span>
            <button
              type="button"
              onClick={onOpenSafarPlus}
              className="min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E4D52] text-white font-semibold cursor-pointer"
            >
              <span>{safarPlusT.modalKicker}</span>
            </button>
          </div>
        )}

        {isPlusActive && (savedOfflineNotice || storyPackSaved) && (
          <p className="text-xs text-[#0E4D52] dark:text-[#5DC2C9] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.savedOfflineNote}</span>
          </p>
        )}
      </div>

      {/* 2. Setup Questions with Icon Controls (shown after place chosen or when toggled) */}
      {selectedPlaceId !== null && setupExpanded && (
        <form
          onSubmit={handleBuildPlan}
          className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4"
        >
          {/* Role + Vehicle Icon Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Total Budget (min 10 OMR) */}
            <div className="space-y-1.5">
              <label
                htmlFor="budget-omr"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                <Wallet className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                <span>{t.budgetLabel}</span>
              </label>
              <div className="relative">
                <input
                  id="budget-omr"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  aria-invalid={isBudgetTooLow}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl border bg-[#FBF9F5] dark:bg-[#1B2326] font-mono tabular-nums text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 ${
                    isBudgetTooLow
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]'
                  }`}
                />
                <span className="absolute inset-y-0 end-3 flex items-center text-xs font-medium text-[#5C554C] dark:text-[#BDB4A6] pointer-events-none">
                  {currency}
                </span>
              </div>
              {isBudgetTooLow && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                  {t.minBudgetError}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {['10', '180', '450'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudgetInput(preset)}
                    className={`min-h-[36px] sm:min-h-[28px] px-2.5 py-1 rounded-lg text-[11px] font-mono tabular-nums cursor-pointer ${
                      budgetInput === preset
                        ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white'
                        : 'bg-[#F6F2EA] text-[#5C554C] dark:bg-[#1B2326] dark:text-[#BDB4A6]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Days/Months */}
            <div className="space-y-1.5">
              <label
                htmlFor="trip-duration"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                <span>{t.durationLabel}</span>
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="trip-duration"
                  type="number"
                  min={1}
                  max={durationUnit === 'months' ? 12 : 365}
                  value={durationInput}
                  onChange={(e) => setDurationInput(e.target.value)}
                  className="w-16 min-h-[44px] sm:min-h-[42px] px-2 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] font-mono tabular-nums text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] text-center"
                />
                <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F6F2EA] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
                  <button
                    type="button"
                    onClick={() => setDurationUnit('days')}
                    className={`min-h-[40px] sm:min-h-[34px] px-2 rounded-lg text-xs font-medium cursor-pointer ${
                      durationUnit === 'days'
                        ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white font-semibold'
                        : 'text-[#5C554C] dark:text-[#BDB4A6]'
                    }`}
                  >
                    {t.unitDays}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationUnit('months')}
                    className={`min-h-[40px] sm:min-h-[34px] px-2 rounded-lg text-xs font-medium cursor-pointer ${
                      durationUnit === 'months'
                        ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white font-semibold'
                        : 'text-[#5C554C] dark:text-[#BDB4A6]'
                    }`}
                  >
                    {t.unitMonths}
                  </button>
                </div>
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#5C554C] dark:text-[#BDB4A6]">
                {totalDays} {t.totalDaysSuffix}
              </div>
            </div>

            {/* Starting City */}
            <div className="space-y-1.5">
              <label
                htmlFor="start-city"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{t.cityLabel}</span>
              </label>
              <select
                id="start-city"
                value={startingCity}
                onChange={(e) =>
                  setStartingCity(e.target.value as 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar')
                }
                className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs sm:text-sm font-medium text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                {(['muscat', 'nizwa', 'sur', 'salalah', 'sohar'] as const).map((city) => (
                  <option key={city} value={city}>
                    {t.cities[city]}
                  </option>
                ))}
              </select>
            </div>

            {/* Vehicle Plan with Icon 4x4 vs 2WD Controls */}
            <div className="space-y-1.5">
              <label
                htmlFor="vehicle-plan"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                <Car className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{t.vehicleLabel}</span>
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F6F2EA] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
                <button
                  type="button"
                  onClick={() => setVehiclePlan(isRental ? 'rental_4x4' : 'personal_4x4')}
                  className={`min-h-[40px] sm:min-h-[34px] inline-flex items-center justify-center gap-1 px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    hasFourByFour
                      ? 'bg-[#0E4D52] text-white'
                      : 'text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  <Mountain className="w-3 h-3 shrink-0" />
                  <span>{ui.car4x4Label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVehiclePlan(isRental ? 'rental_2wd' : 'personal_2wd')}
                  className={`min-h-[40px] sm:min-h-[34px] inline-flex items-center justify-center gap-1 px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    !hasFourByFour
                      ? 'bg-[#0E4D52] text-white'
                      : 'text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  <Car className="w-3 h-3 shrink-0" />
                  <span>{ui.car2wdLabel}</span>
                </button>
              </div>
              <select
                id="vehicle-plan"
                value={vehiclePlan}
                onChange={(e) => setVehiclePlan(e.target.value as VehiclePlan)}
                className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                <option value="personal_4x4">{t.vehicleOptions.personal_4x4}</option>
                <option value="personal_2wd">{t.vehicleOptions.personal_2wd}</option>
                <option value="rental_4x4">{t.vehicleOptions.rental_4x4}</option>
                <option value="rental_2wd">{t.vehicleOptions.rental_2wd}</option>
              </select>
            </div>
          </div>

          {/* 4x4 Mandatory Warning when Jebel Akhdar + 2WD selected */}
          {selectedPlaceId === 'jebel-akhdar' && !hasFourByFour && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/60 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-100">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                <span>{ui.checkpoint4x4Warning}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenShopLocal('guides-4x4', activeShopRegionId)}
                className="min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
              >
                <Car className="w-3.5 h-3.5" />
                <span>{ui.find4x4Btn}</span>
              </button>
            </div>
          )}

          {/* Traveler Role + Rental Estimate + Mood */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10">
            <div className="flex flex-wrap items-center gap-2">
              {(['tourist', 'resident'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setTravelerRole(role)}
                  className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                    travelerRole === role
                      ? 'bg-[#0E4D52] border-[#0E4D52] dark:bg-[#146B72] text-white'
                      : 'bg-[#FBF9F5] border-[#1D1B18]/12 text-[#5C554C] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#BDB4A6]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{t.roles[role]}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setChecklistModalOpen(true)}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#B56E37]/40 bg-[#B56E37]/10 text-[#8B4E20] dark:text-[#E4B887] text-xs font-semibold cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>{isAr ? 'جاهزية 4x4' : '4x4 Check'}</span>
                <span className="font-mono tabular-nums">
                  {checklist4x4Ids.length}/{FOUR_BY_FOUR_CHECKLIST_ITEMS.length}
                </span>
              </button>
            </div>

            {isRental && (
              <div className="flex items-center gap-2">
                <label htmlFor="rental-cost-omr" className="text-xs font-medium text-[#5C554C] dark:text-[#BDB4A6]">
                  {t.rentalCostLabel}:
                </label>
                <input
                  id="rental-cost-omr"
                  type="number"
                  min={0}
                  step="any"
                  value={rentalCostInput}
                  onChange={(e) => setRentalCostInput(e.target.value)}
                  className="w-24 min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] font-mono tabular-nums text-xs font-semibold"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {t.moodPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedMoodId(preset.id)}
                className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  selectedMoodId === preset.id
                    ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white'
                    : 'bg-[#F6F2EA] text-[#1D1B18] dark:bg-[#1B2326] dark:text-[#F4EFE6]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#8B4E20] dark:text-[#E4B887]">
              <SunMedium className="w-4 h-4 shrink-0" />
              <span>{t.shadeBadge}</span>
            </div>

            <button
              type="submit"
              disabled={loading || isBudgetTooLow || (isOffline && selectedPlaceId !== 'jebel-akhdar' && selectedPlaceId !== null)}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{loading ? t.generating : t.generateBtn}</span>
            </button>
          </div>
        </form>
      )}

      {/* Loading / Error */}
      {loading && (
        <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-8 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-9 h-9 rounded-full border-2 border-[#0E4D52]/20 border-t-[#0E4D52] dark:border-t-[#5DC2C9] animate-spin" />
          <p className="text-xs sm:text-sm font-medium text-[#1D1B18] dark:text-[#F4EFE6]">
            {t.generating}
          </p>
        </div>
      )}

      {errorMsg && !loading && !isOffline && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-red-300 dark:border-red-700/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => handleBuildPlan()}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
          >
            {t.generateBtn}
          </button>
        </div>
      )}

      {/* 3. Main Workspace Sub-Tabs (One Idea Per Screen) */}
      {(selectedPlaceId !== null || plan !== null) && !loading && (
        <div className="space-y-4">
          <div
            role="tablist"
            aria-label={guideName}
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[#EBE3D5]/80 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12"
          >
            {(
              [
                { id: 'stops', label: ui.subtabs.stops, icon: MapPin },
                { id: 'chat', label: ui.subtabs.chat, icon: MessageCircle },
                { id: 'hunt', label: ui.subtabs.hunt, icon: Award },
                { id: 'budget', label: ui.subtabs.budget, icon: Wallet },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white shadow-xs'
                      : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {tab.id === 'hunt' && (
                    <span className="font-mono text-[10px] opacity-85">
                      {unlockedHuntCount}/{JEBEL_AKHDAR_AL_AYN_PACK.huntStops.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* SUBTAB 1: Vertical Timeline of STOPS */}
          {activeSubTab === 'stops' && (
            <div className="space-y-4">
              {/* Free Live Wadi Radar Weather Check */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#0E4D52]/20 dark:border-[#5DC2C9]/25 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <CloudRain className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0 mt-0.5" />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                      {ui.freeFloodHeader}
                      {liveWadiZone ? ` · ${isAr ? liveWadiZone.nameAr : liveWadiZone.nameEn}` : ''}
                    </div>
                    <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                      {isOffline || !liveWadiLoaded || !liveWadiZone
                        ? radarT.map.liveWeatherUnavailable
                        : `${liveWadiZone.temperatureC.toFixed(0)}°C · ${radarT.floodRiskLabels[liveWadiZone.floodRisk]}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Saved Shop Local Reminder Banner */}
              {savedWishlistProducts.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#B56E37]/10 border border-[#B56E37]/30 dark:bg-[#B56E37]/20 dark:border-[#E4B887]/35 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                    <Heart className="w-4 h-4 fill-current shrink-0" />
                    <span>
                      {ui.savedItemReminderPrefix}{' '}
                      {isAr ? savedWishlistProducts[0].nameAr : savedWishlistProducts[0].nameEn}:{' '}
                      {ui.savedItemReminderMid}{' '}
                      {isAr
                        ? savedWishlistProducts[0].regionLabelAr
                        : savedWishlistProducts[0].regionLabelEn}{' '}
                      {ui.savedItemReminderEnd}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenShopLocal(
                        savedWishlistProducts[0].shopCategory,
                        savedWishlistProducts[0].shopRegionId
                      )
                    }
                    className="min-h-[40px] px-3 py-1 rounded-xl bg-[#B56E37] text-white font-semibold cursor-pointer"
                  >
                    {ui.shopMatchesBtn}
                  </button>
                </div>
              )}

              {!hasFourByFour && isJebelAkhdarActive && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/60 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-100">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span>{ui.checkpoint4x4Warning}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenShopLocal('guides-4x4', activeShopRegionId)}
                    className="min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>{ui.find4x4Btn}</span>
                  </button>
                </div>
              )}

              {/* Active Route Heading Card */}
              <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display-serif text-lg sm:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {plan
                      ? isAr
                        ? plan.titleAr
                        : plan.titleEn
                      : isAr
                        ? JEBEL_AKHDAR_AL_AYN_PACK.placeAr
                        : JEBEL_AKHDAR_AL_AYN_PACK.placeEn}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E4D52] dark:text-[#5DC2C9]">
                    <SunMedium className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>12:00 – 16:00</span>
                  </span>
                </div>
                <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                  {plan
                    ? isAr
                      ? plan.sadeeqReplyAr
                      : plan.sadeeqReplyEn
                    : isAr
                      ? JEBEL_AKHDAR_AL_AYN_PACK.introLineAr
                      : JEBEL_AKHDAR_AL_AYN_PACK.introLineEn}
                </p>
              </div>

              {/* Vertical Timeline of STOPS */}
              <div className="relative ps-5 sm:ps-6 space-y-3 before:content-[''] before:absolute before:top-4 before:bottom-4 before:start-2.5 sm:before:start-3 before:w-[2px] before:bg-[#0E4D52]/20 dark:before:bg-[#5DC2C9]/25">
                {activeTimelineStops.map((stop) => {
                  const isExpanded = expandedStopId === stop.id;
                  return (
                    <div key={stop.id} className="relative">
                      {/* Timeline Node Dot */}
                      <span
                        aria-hidden="true"
                        className={`absolute -start-[17px] sm:-start-[19px] top-4 w-3.5 h-3.5 rounded-full border-2 ${
                          stop.category === 'shade'
                            ? 'bg-[#B56E37] border-[#F6F2EA] dark:border-[#0D1112]'
                            : 'bg-[#0E4D52] border-[#F6F2EA] dark:bg-[#5DC2C9] dark:border-[#0D1112]'
                        }`}
                      />

                      <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 overflow-hidden">
                        {/* Compact Stop Summary Row (icon + name + time + ONE short line) */}
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => {
                            setExpandedStopId(isExpanded ? null : stop.id);
                            setStopDetailTab('story');
                          }}
                          className="w-full text-start p-3.5 sm:p-4 flex items-start justify-between gap-3 hover:bg-[#FBF9F5] dark:hover:bg-[#1B2326]/70 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-[#F6F2EA] dark:bg-[#1B2326] flex items-center justify-center shrink-0 mt-0.5">
                              <StopCategoryIcon category={stop.category} />
                            </div>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                                  {stop.timeWindow}
                                </span>
                                {stop.isDraft && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 text-[10px] font-semibold">
                                    {ui.draftTag}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                                {isAr ? stop.nameAr : stop.nameEn}
                              </div>
                              <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] line-clamp-1">
                                {isAr ? stop.oneLineAr : stop.oneLineEn}
                              </p>
                            </div>
                          </div>

                          <span className="text-[#5C554C] dark:text-[#BDB4A6] shrink-0 mt-1">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </span>
                        </button>

                        {/* Tap-to-Open Details: Story & Safety */}
                        {isExpanded && (
                          <div className="px-3.5 pb-4 pt-2 sm:px-4 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-3 bg-[#FBF9F5]/60 dark:bg-[#1B2326]/40">
                            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE9DF]/80 dark:bg-[#13191B]">
                              <button
                                type="button"
                                onClick={() => setStopDetailTab('story')}
                                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                  stopDetailTab === 'story'
                                    ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white shadow-xs'
                                    : 'text-[#5C554C] dark:text-[#BDB4A6]'
                                }`}
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>{ui.storyTab}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setStopDetailTab('safety')}
                                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                  stopDetailTab === 'safety'
                                    ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white shadow-xs'
                                    : 'text-[#5C554C] dark:text-[#BDB4A6]'
                                }`}
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                                <span>{ui.safetyTab}</span>
                              </button>
                            </div>

                            {stopDetailTab === 'story' ? (
                              <p className="text-xs sm:text-sm text-[#1D1B18]/90 dark:text-[#F4EFE6]/90 leading-relaxed">
                                {isAr ? stop.storyAr : stop.storyEn}
                              </p>
                            ) : (
                              <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                                {isAr ? stop.safetyTipAr : stop.safetyTipEn}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {ui.bestTimeLabel}: {isAr ? stop.bestTimeOfDayAr : stop.bestTimeOfDayEn}
                                </span>
                              </span>
                              <span>
                                {ui.sourceLabel}: {stop.source}
                              </span>
                            </div>

                            {stop.providerType && (
                              <div className="pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                                  {ui.askProviderHint}
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                  <a
                                    href={buildProviderEnquiryWhatsAppHref(
                                      isAr ? stop.nameAr : stop.nameEn,
                                      isAr
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] text-white text-xs font-semibold whitespace-nowrap"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    <span>{ui.askProviderBtn}</span>
                                    <ExternalLink className="w-3 h-3 opacity-80" />
                                  </a>

                                  {stop.providerType === 'fourByFour' && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenShopLocal('guides-4x4', activeShopRegionId)}
                                      className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-white dark:bg-[#151C1E] dark:border-[#F4EFE6]/15 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
                                    >
                                      <Car className="w-3.5 h-3.5 text-[#B56E37]" />
                                      <span>{ui.find4x4Btn}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Collapsed Multi-day Schedule & Rating Expander */}
              {plan && effectiveBudgetBreakdown && (
                <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={fullScheduleOpen}
                    onClick={() => setFullScheduleOpen((prev) => !prev)}
                    className="w-full min-h-[44px] p-4 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:bg-[#FBF9F5] dark:hover:bg-[#1B2326] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CalendarCheck2 className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                      <span>{ui.fullScheduleBtn}</span>
                    </span>
                    {fullScheduleOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {fullScheduleOpen && (
                    <div className="p-4 pt-2 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildItineraryWhatsAppUrl(
                            plan,
                            effectiveBudgetBreakdown.total,
                            totalDays,
                            travelerRole,
                            lang
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-emerald-700/35 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{t.shareWhatsappBtn}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDownloadAllPlannedSegments(plan.recommendedGems)}
                          className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.downloadAllOfflineBtn}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {plan.days.map((day) => (
                          <div
                            key={day.dayNumber}
                            className="p-4 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2 border-b border-[#1D1B18]/8 pb-2">
                              <div>
                                <div className="text-[11px] font-medium text-[#B56E37] dark:text-[#E4B887]">
                                  {isAr ? `اليوم ${day.dayNumber}` : `Day ${day.dayNumber}`} ·{' '}
                                  {isAr ? day.regionAr : day.regionEn}
                                </div>
                                <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                                  {isAr ? day.themeAr : day.themeEn}
                                </div>
                              </div>
                              <span className="font-mono text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                                {formatOmr(day.estimatedDayCostOmr)} {currency}
                              </span>
                            </div>

                            <div className="space-y-2">
                              {day.activities.map((act, idx) => {
                                const actKey = `d${day.dayNumber}-a${idx}`;
                                const isActConfirmed = Boolean(tripProgress?.confirmedSet.has(actKey));
                                return (
                                  <div
                                    key={idx}
                                    className="p-2.5 rounded-lg bg-white dark:bg-[#151C1E] border border-[#1D1B18]/8 space-y-1"
                                  >
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                      <span className="font-mono font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                                        {act.timeWindow}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleActivityConfirmed(actKey)}
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer ${
                                          isActConfirmed
                                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                                            : 'border border-[#1D1B18]/15 text-[#5C554C] dark:text-[#BDB4A6]'
                                        }`}
                                      >
                                        {isActConfirmed ? t.progress.confirmedLabel : t.progress.markConfirmed}
                                      </button>
                                    </div>
                                    <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                                      {isAr ? act.titleAr : act.titleEn}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Rate My Trip */}
                      <div className="pt-3 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-3">
                        <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {t.rating.title}
                        </div>
                        {existingPlanRating && !ratingEditing ? (
                          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0E4D52]/8 text-xs">
                            <span className="font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                              {existingPlanRating.rating}/5 ★ — {t.rating.savedBadge}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRatingEditing(true)}
                              className="underline font-medium cursor-pointer"
                            >
                              {t.rating.editBtn}
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleSubmitTripRating} className="space-y-2.5">
                            <div className="flex items-center gap-1" onMouseLeave={() => setHoverStars(0)}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onMouseEnter={() => setHoverStars(star)}
                                  onClick={() => {
                                    setRatingStars(star);
                                    setRatingError(null);
                                  }}
                                  aria-label={`${star} / 5`}
                                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg cursor-pointer"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      star <= (hoverStars || ratingStars)
                                        ? 'text-[#B56E37] fill-[#B56E37] dark:text-[#E4B887] dark:fill-[#E4B887]'
                                        : 'text-[#1D1B18]/25 dark:text-[#F4EFE6]/25'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={ratingComment}
                                onChange={(e) => setRatingComment(e.target.value)}
                                placeholder={t.rating.commentPlaceholder}
                                className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs"
                              />
                              <button
                                type="submit"
                                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                              >
                                {t.rating.submitBtn}
                              </button>
                            </div>
                            {ratingError && (
                              <p className="text-xs text-red-600 dark:text-red-400">{ratingError}</p>
                            )}
                          </form>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Say it in Arabic (4 phrases inside Sadeeqti) */}
              <SayItInArabicCard lang={lang} />

              {/* Shop Local Makers & Stays Near This Trip */}
              {regionalShopMatches.length > 0 && (
                <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                      <ShoppingBasket className="w-4 h-4 shrink-0" />
                      <span>{ui.shopMatchesTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenShopLocal('all', activeShopRegionId)}
                      className="text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
                    >
                      {ui.shopMatchesBtn}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {regionalShopMatches.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenShopLocal(item.shopCategory, item.shopRegionId)}
                        className="text-start p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 hover:border-[#B56E37]/40 transition-colors space-y-1 cursor-pointer"
                      >
                        <div className="text-[11px] font-medium text-[#8B4E20] dark:text-[#E4B887]">
                          {isAr ? item.regionLabelAr : item.regionLabelEn}
                        </div>
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                          {isAr ? item.nameAr : item.nameEn}
                        </div>
                        <div className="font-mono text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {item.priceOmr.toFixed(3)} {currency}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved Offline Trips Switcher */}
              {savedHistory.length > 0 && (
                <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <BookmarkCheck className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>{t.savedPlansHeading}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedHistory.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => handleLoadSavedPlan(entry)}
                        className={`px-3 py-1.5 rounded-xl border text-xs text-start cursor-pointer ${
                          plan?.titleEn === entry.plan.titleEn
                            ? 'bg-[#0E4D52] border-[#0E4D52] text-white font-semibold'
                            : 'bg-[#FBF9F5] border-[#1D1B18]/12 text-[#1D1B18] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#F4EFE6]'
                        }`}
                      >
                        <div className="truncate max-w-[200px]">
                          {isAr ? entry.plan.titleAr : entry.plan.titleEn}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUBTAB 2: Ask Sadeeqti Chat (Internet required; 15 free messages/device/day) */}
          {activeSubTab === 'chat' && (
            <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <SadeeqtiAvatar size="sm" lang={lang} />
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {ui.chatTitle}
                    </h3>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F6F2EA] dark:bg-[#1B2326] text-[#0E4D52] dark:text-[#5DC2C9]">
                  {effectiveRemainingChats}/{DAILY_CHAT_LIMIT} {ui.chatRemainingLabel}
                </span>
              </div>

              {isOffline && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 dark:bg-amber-950/50 dark:border-amber-700/60 flex items-center gap-2 text-xs text-amber-950 dark:text-amber-100">
                  <WifiOff className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300" />
                  <span>{ui.chatOfflineNotice}</span>
                </div>
              )}

              {!isOffline && effectiveRemainingChats <= 0 && (
                <div className="p-3.5 rounded-xl bg-[#B56E37]/10 border border-[#B56E37]/30 text-xs text-[#8B4E20] dark:text-[#E4B887]">
                  {ui.chatLimitReached}
                </div>
              )}

              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pe-1">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-xl text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0E4D52] text-white ms-8'
                        : 'bg-[#FBF9F5] border border-[#1D1B18]/10 text-[#1D1B18] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#F4EFE6] me-6'
                    }`}
                  >
                    {isAr ? msg.textAr : msg.textEn}
                  </div>
                ))}
                {chatLoading && (
                  <div className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] text-xs text-[#5C554C] dark:text-[#BDB4A6] me-8">
                    ...
                  </div>
                )}
              </div>

              <form onSubmit={handleSendAskSadeeqti} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isOffline || effectiveRemainingChats <= 0 || chatLoading}
                  placeholder={ui.chatInputPlaceholder}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs sm:text-sm text-[#1D1B18] dark:text-[#F4EFE6] disabled:opacity-55"
                />
                <button
                  type="submit"
                  disabled={isOffline || effectiveRemainingChats <= 0 || chatLoading || !chatInput.trim()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{ui.chatSendBtn}</span>
                </button>
              </form>
            </div>
          )}

          {/* SUBTAB 3: Heritage Hunt (Jebel Akhdar & Al Ayn) */}
          {activeSubTab === 'hunt' && (
            <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <h3 className="font-display-serif text-lg sm:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {isAr ? JEBEL_AKHDAR_AL_AYN_PACK.huntTitleAr : JEBEL_AKHDAR_AL_AYN_PACK.huntTitleEn}
                    </h3>
                  </div>
                  <p className="text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9]">
                    {isAr ? JEBEL_AKHDAR_AL_AYN_PACK.huntMottoAr : JEBEL_AKHDAR_AL_AYN_PACK.huntMottoEn}
                  </p>
                </div>

                <div className="text-end shrink-0">
                  <div className="font-mono text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    {unlockedHuntCount}/{JEBEL_AKHDAR_AL_AYN_PACK.huntStops.length} {ui.huntStampsCounter}
                  </div>
                  <div className="font-mono text-[11px] text-[#8B4E20] dark:text-[#E4B887]">
                    {UI_COPY[lang].home.games.explorerScoreLabel}: {explorerScore} {ui.huntPointsLabel}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {JEBEL_AKHDAR_AL_AYN_PACK.huntStops.map((stop) => {
                  const unlocked = heritageStamps.some((s) => s.stopId === stop.id);
                  const gpsFeedback = gpsStatusByStop[stop.id];
                  const checkingGps = gpsCheckingStopId === stop.id;
                  return (
                    <article
                      key={stop.id}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        unlocked
                          ? 'bg-emerald-50/50 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-700/50'
                          : 'bg-[#FBF9F5] border-[#1D1B18]/10 dark:bg-[#1B2326] dark:border-[#F4EFE6]/12'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-mono font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                              #{stop.order}
                            </span>
                            {stop.isDraft && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 text-[10px] font-semibold">
                                {ui.draftTag}
                              </span>
                            )}
                            <span className="font-mono text-[#8B4E20] dark:text-[#E4B887]">
                              +{stop.points} {ui.huntPointsLabel}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {isAr ? stop.nameAr : stop.nameEn}
                          </h4>
                        </div>

                        {unlocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold shrink-0">
                            <Check className="w-3 h-3" />
                            <span>{ui.huntUnlockedBadge}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                        {isAr ? stop.clueAr : stop.clueEn}
                      </p>

                      {unlocked ? (
                        <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800/40 space-y-2">
                          <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                            {isAr ? stop.stampTitleAr : stop.stampTitleEn}
                          </div>
                          <p className="text-xs text-[#1D1B18]/90 dark:text-[#F4EFE6]/90 leading-relaxed">
                            {isAr ? stop.storyAr : stop.storyEn}
                          </p>
                          <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#151C1E] text-[11px] text-[#8B4E20] dark:text-[#E4B887]">
                            {isAr ? stop.safetyTipAr : stop.safetyTipEn}
                          </div>
                          <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6]">
                            {ui.sourceLabel}: {stop.source}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={checkingGps}
                              onClick={() => handleCheckGpsForHuntStop(stop)}
                              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] dark:bg-[#151C1E] dark:border-[#F4EFE6]/15 text-xs font-semibold cursor-pointer"
                            >
                              <LocateFixed className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                              <span>{checkingGps ? '...' : ui.huntCheckGpsBtn}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleUnlockHuntStop(stop, 'manual')}
                              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{ui.huntImHereBtn}</span>
                            </button>
                          </div>

                          {gpsFeedback && (
                            <p className="text-[11px] text-[#8B4E20] dark:text-[#E4B887]">
                              {gpsFeedback}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUBTAB 4: Budget & Gear (Trip Progress, Weather Forecast, OMR Matrix, Guides, Partner Enquiries, Offline GPX) */}
          {activeSubTab === 'budget' && (
            <div className="space-y-5">
              {!plan || !effectiveBudgetBreakdown ? (
                <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-6 text-center space-y-3">
                  <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
                    {t.emptyDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleBuildPlan()}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0E4D52] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    {t.generateBtn}
                  </button>
                </div>
              ) : (
                <>
                  {/* Trip Progress & Share Trip */}
                  {tripProgress && (
                    <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display-serif text-lg sm:text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                              {t.progress.title}
                            </h3>
                            <span className="text-xs font-mono tabular-nums text-[#5C554C] dark:text-[#BDB4A6]">
                              {tripProgress.confirmedItems}/{tripProgress.totalItems} ({tripProgress.percent}%)
                            </span>
                          </div>
                          <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                            {t.progress.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleShareTripClick}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>{t.shareTrip.btn}</span>
                        </button>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[#EFE9DF] dark:bg-[#0D1112] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0E4D52] dark:bg-[#5DC2C9] transition-all duration-300"
                          style={{ width: `${tripProgress.percent}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateProgressMeta((prev) => ({
                              ...prev,
                              accommodationConfirmed: !prev.accommodationConfirmed,
                            }))
                          }
                          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                            tripProgress.accommodationConfirmed
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'bg-[#FBF9F5] border-[#1D1B18]/10 dark:bg-[#1B2326]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Hotel className="w-3.5 h-3.5 text-[#B56E37]" />
                            <span>{t.progress.accommodationLabel}</span>
                          </span>
                          <span>{tripProgress.accommodationConfirmed ? '1/1' : '0/1'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={tripProgress.isSelfGuided || tripProgress.isGuideBookedInTrip}
                          onClick={() =>
                            updateProgressMeta((prev) => ({
                              ...prev,
                              guideConfirmed: !prev.guideConfirmed,
                            }))
                          }
                          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                            tripProgress.guideConfirmed
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'bg-[#FBF9F5] border-[#1D1B18]/10 dark:bg-[#1B2326] cursor-pointer'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                            <span>{t.progress.guidesLabel}</span>
                          </span>
                          <span>{tripProgress.guideConfirmed ? '1/1' : '0/1'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActivitiesDrawerOpen((prev) => !prev)}
                          className="p-3 rounded-xl border border-[#1D1B18]/10 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                            <span>{t.progress.activitiesLabel}</span>
                          </span>
                          <span>
                            {tripProgress.activitiesConfirmed}/{tripProgress.activitiesTotal}
                          </span>
                        </button>
                      </div>

                      {activitiesDrawerOpen && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#1D1B18]/8">
                          {tripProgress.activityEntries.map((act) => {
                            const confirmed = tripProgress.confirmedSet.has(act.key);
                            return (
                              <button
                                key={act.key}
                                type="button"
                                onClick={() => handleToggleActivityConfirmed(act.key)}
                                className={`p-2.5 rounded-xl border text-start text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                  confirmed
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                                    : 'bg-[#FBF9F5] border-[#1D1B18]/10 dark:bg-[#1B2326]'
                                }`}
                              >
                                <span className="truncate">{isAr ? act.titleAr : act.titleEn}</span>
                                {confirmed && <Check className="w-3.5 h-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {sharePanelOpen && progressMeta.shareUrl && (
                        <div className="pt-2 border-t border-[#1D1B18]/10 space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                            <span className="inline-flex items-center gap-1.5">
                              <Link2 className="w-3.5 h-3.5" />
                              <span>{t.shareTrip.panelTitle}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setSharePanelOpen(false)}
                              className="text-[#5C554C] cursor-pointer"
                            >
                              {t.shareTrip.closeBtn}
                            </button>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              readOnly
                              dir="ltr"
                              value={progressMeta.shareUrl}
                              className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] dark:bg-[#1B2326] font-mono text-xs"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handleCopyShareUrl}
                                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{shareCopied ? t.shareTrip.copiedBtn : t.shareTrip.copyBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleRegenerateShareUrl}
                                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 text-xs font-medium cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>{t.shareTrip.newLinkBtn}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <TripWeatherForecastCard
                    lang={lang}
                    isOffline={isOffline}
                    gems={plan.recommendedGems}
                    excludedGemIds={excludedGemIds}
                    startingCity={startingCity}
                  />

                  {/* OMR Budget + Licensed Guides + Partner Enquiries */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-5 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                      <div className="text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                        {t.breakdownTitle}
                      </div>
                      {(
                        [
                          ['accommodationOmr', effectiveBudgetBreakdown.accommodationOmr],
                          ['fourByFourOmr', effectiveBudgetBreakdown.fourByFourOmr],
                          ['campingGearOmr', effectiveBudgetBreakdown.campingGearOmr],
                          ['tourGuideOmr', effectiveBudgetBreakdown.tourGuideOmr],
                          ['baqalaFoodOmr', effectiveBudgetBreakdown.baqalaFoodOmr],
                          ['activitiesAndEntryOmr', effectiveBudgetBreakdown.activitiesAndEntryOmr],
                        ] as const
                      ).map(([key, amount]) => {
                        const pct =
                          effectiveBudgetBreakdown.total > 0
                            ? Math.min(100, Math.round((amount / effectiveBudgetBreakdown.total) * 100))
                            : 0;
                        return (
                          <div key={key} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#1D1B18] dark:text-[#F4EFE6]">
                                {t.categories[key]}
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                                {formatOmr(amount)} {currency}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#F6F2EA] dark:bg-[#0D1112] overflow-hidden">
                              <div
                                className="h-full bg-[#0E4D52] dark:bg-[#5DC2C9] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}

                      <div className="pt-3 border-t border-[#1D1B18]/10 flex items-center justify-between text-sm font-semibold">
                        <span>{t.allocatedTotal}</span>
                        <span className="font-mono text-[#0E4D52] dark:text-[#5DC2C9]">
                          {formatOmr(effectiveBudgetBreakdown.total)} {currency}
                        </span>
                      </div>

                      {(() => {
                        const nightlyOmr = Number(
                          (effectiveBudgetBreakdown.accommodationOmr / Math.max(1, totalDays)).toFixed(3)
                        );
                        const destEn =
                          plan.recommendedGems[0]?.nameEn || UI_COPY.en.planner.cities[startingCity];
                        const links = buildHotelAffiliateLinks(destEn, nightlyOmr);
                        return (
                          <div className="pt-3 border-t border-[#1D1B18]/10 flex flex-wrap gap-2">
                            <a
                              href={links.bookingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E4D52] text-white text-[11px] font-semibold"
                            >
                              <Hotel className="w-3.5 h-3.5" />
                              <span>{isAr ? 'مقارنة الإقامة' : 'Compare Stays'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={links.flightsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#B56E37]/35 bg-[#B56E37]/10 text-[#8B4E20] dark:text-[#E4B887] text-[11px] font-semibold"
                            >
                              <Plane className="w-3.5 h-3.5" />
                              <span>{isAr ? 'رحلات مسقط/صلالة' : 'Check Flights'}</span>
                            </a>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {isAr ? 'المرشدون العُمانيون (نماذج)' : 'Omani Guides (Sample Listings)'}
                          </h3>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedGuideId(
                                selectedGuideId === 'self-guided' ? recommendedSpecGuideId : 'self-guided'
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                              selectedGuideId === 'self-guided'
                                ? 'bg-[#0E4D52] border-[#0E4D52] text-white'
                                : 'border-[#1D1B18]/12 text-[#5C554C] dark:text-[#BDB4A6]'
                            }`}
                          >
                            {isAr ? 'ذاتي (0.000)' : 'Self-Guided (0.000 OMR)'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {SPECIALIZED_OMANI_GUIDES.map((guide) => {
                            const isSelected = activeSpecGuide?.id === guide.id;
                            return (
                              <button
                                key={guide.id}
                                type="button"
                                onClick={() => setSelectedGuideId(guide.id)}
                                className={`text-start p-3 rounded-xl border space-y-1 cursor-pointer ${
                                  isSelected
                                    ? 'border-[#0E4D52] bg-[#0E4D52]/6 dark:border-[#5DC2C9]'
                                    : 'border-[#1D1B18]/10 bg-[#FBF9F5] dark:bg-[#1B2326]'
                                }`}
                              >
                                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>{isAr ? guide.licenseBadgeAr : guide.licenseBadgeEn}</span>
                                </div>
                                <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                                  {isAr ? guide.titleAr : guide.titleEn}
                                </div>
                                <div className="font-mono text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                                  {formatOmr(guide.dailyRateOmr)} {currency} {t.perDay}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {activeSpecGuide && (() => {
                          const guideBookingId = `partner-guide-${activeSpecGuide.id}`;
                          const isGuideBooked = tripItems.some((item) => item.id === guideBookingId);
                          const finalGuideTotal = Number(
                            (activeSpecGuide.dailyRateOmr * totalDays).toFixed(3)
                          );
                          return (
                            <div className="pt-2 border-t border-[#1D1B18]/8 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                                {isAr ? activeSpecGuide.guideNameAr : activeSpecGuide.guideNameEn} ·{' '}
                                {ui.askProviderHint}
                              </span>
                              <div className="flex flex-wrap gap-2">
                                <a
                                  href={buildProviderEnquiryWhatsAppHref(
                                    isAr ? activeSpecGuide.titleAr : activeSpecGuide.titleEn,
                                    isAr
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{ui.askProviderBtn}</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onAddBookingToPlan({
                                      id: guideBookingId,
                                      type: 'booking',
                                      titleEn: `${activeSpecGuide.titleEn} (${totalDays}d)`,
                                      titleAr: `${activeSpecGuide.titleAr} (${totalDays} يوم)`,
                                      subtitleEn: activeSpecGuide.licenseBadgeEn,
                                      subtitleAr: activeSpecGuide.licenseBadgeAr,
                                      priceOmr: finalGuideTotal,
                                      originalPriceOmr: finalGuideTotal,
                                    })
                                  }
                                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isGuideBooked ? t.addedBookingBtn : t.addBookingBtn}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      <PreArrivalPartnerBookings
                        lang={lang}
                        totalDays={totalDays}
                        hasFourByFourNeeded={
                          hasFourByFour || plan.recommendedGems.some((g) => g.fourByFourRequired)
                        }
                        gems={plan.recommendedGems}
                        accommodationBudgetOmr={effectiveBudgetBreakdown.accommodationOmr}
                        tripItems={tripItems}
                        onAddBookingToPlan={onAddBookingToPlan}
                        onSyncRentalEstimate={(newRentalTotalOmr, requires4x4) => {
                          setVehiclePlan(requires4x4 ? 'rental_4x4' : 'rental_2wd');
                          setRentalCostInput(String(Math.round(newRentalTotalOmr)));
                        }}
                        onOpenShopLocal={(cat) => onOpenShopLocal(cat, activeShopRegionId)}
                      />
                    </div>
                  </div>

                  {/* Offline GPX Segments */}
                  <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                        <Map className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                        <span>{t.offlineMapTitle}</span>
                      </div>
                      {!isPlusActive && (
                        <button
                          type="button"
                          onClick={onOpenSafarPlus}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B4E20] dark:text-[#E4B887] hover:underline cursor-pointer"
                        >
                          <Lock className="w-3 h-3" />
                          <span>{safarPlusT.lockHint}</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                      {approxDistanceNote}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {OFFLINE_MAP_SEGMENTS.map((segment) => {
                        const isSaved = downloadedSegmentIds.includes(segment.id);
                        return (
                          <div
                            key={segment.id}
                            className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                              <span>{isAr ? segment.nameAr : segment.nameEn}</span>
                              <span className="font-mono text-[11px] text-[#0E4D52] dark:text-[#5DC2C9]">
                                ~{segment.distanceKm} km
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleDownloadGpx(segment)}
                                className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                  isPlusActive
                                    ? 'bg-[#0E4D52] text-white'
                                    : 'bg-[#EFE9DF] text-[#5C554C] dark:bg-[#151C1E] dark:text-[#BDB4A6]'
                                }`}
                              >
                                {isPlusActive ? (
                                  <Download className="w-3 h-3" />
                                ) : (
                                  <Lock className="w-3 h-3" />
                                )}
                                <span>{t.downloadGpxBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadCard(segment)}
                                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#1D1B18]/15 text-[11px] font-medium cursor-pointer"
                              >
                                {!isPlusActive ? (
                                  <Lock className="w-3 h-3 text-[#B56E37]" />
                                ) : (
                                  <Map className="w-3 h-3 text-[#B56E37]" />
                                )}
                                <span>{isSaved && isPlusActive ? t.savedOfflineLabel : t.downloadOfflineCardBtn}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Quests Modal (Opens existing 4 offline games, Wadi Smart first) */}
      {questsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ui.quickQuestsBtn}
          className="fixed inset-0 z-50 bg-black/50 dark:bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setQuestsModalOpen(false)}
        >
          <div
            className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-t-3xl sm:rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 sm:px-5 bg-white dark:bg-[#151C1E] border-b border-[#1D1B18]/10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                <Trophy className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{ui.quickQuestsBtn}</span>
              </div>
              <button
                type="button"
                onClick={() => setQuestsModalOpen(false)}
                aria-label="Close"
                className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <OfflineMajlisGames lang={lang} isOffline={isOffline} />
            </div>
          </div>
        </div>
      )}

      <FourByFourChecklistModal
        open={checklistModalOpen}
        lang={lang}
        checkedIds={checklist4x4Ids}
        onToggleItem={handleToggleChecklistItem}
        onCheckAll={handleCheckAllChecklist}
        onResetAll={handleResetChecklist}
        onClose={() => setChecklistModalOpen(false)}
      />
    </section>
  );
}
