import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  ShoppingBasket,
  Wallet,
  Store,
  WifiOff,
  Download,
  MessageCircle,
  Compass,
  Star,
  MapPin,
  Send,
  MessageSquareHeart,
  Check,
  Crown,
  Award,
  Heart,
  Lock,
  Sparkles,
} from 'lucide-react';
import type {
  AppFeedbackEntry,
  DoorMode,
  ExploreTabId,
  HeritageStampEntry,
  Language,
  ShopTabId,
  SpotReviewEntry,
  TripPlanItem,
  TripRating,
} from '../types';
import { OMAN_HIDDEN_GEMS } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';
import {
  appendAppFeedback,
  appendSpotReview,
  getSafarExplorerScore,
  readAllShopProducts,
  readAppFeedback,
  readCachedSadeeqState,
  readDownloadedMapIds,
  readHeritageStamps,
  readMajlisGameScores,
  readSpotReviews,
  readTripRatings,
  SAFAR_STATE_EVENT,
} from '../utils/offlineStorage';
import {
  downloadGpxSegment,
  OFFLINE_MAP_SEGMENTS,
  resolveOfflineSegmentForGem,
  type OfflineMapSegment,
} from '../utils/offlineMaps';
import { ImageWithFallback } from './ImageWithFallback';

export type DashboardSection = 'overview' | 'subscription' | 'feedback';

interface MySafarDashboardModalProps {
  open: boolean;
  initialSection: DashboardSection;
  lang: Language;
  isOffline: boolean;
  doorMode: DoorMode;
  isPlusActive: boolean;
  items: TripPlanItem[];
  wishlistIds: string[];
  onClose: () => void;
  onSwitchDoor: (door: 'explore' | 'shop') => void;
  onNavigateExploreTab: (tab: ExploreTabId) => void;
  onOpenShopLocal: (tab?: ShopTabId) => void;
  onOpenSafarPlus: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

function formatShortDate(iso: string, lang: Language): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(lang === 'ar' ? 'ar-OM' : 'en-GB', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function MySafarDashboardModal({
  open,
  initialSection,
  lang,
  isOffline,
  doorMode,
  isPlusActive,
  items,
  wishlistIds,
  onClose,
  onSwitchDoor,
  onNavigateExploreTab,
  onOpenShopLocal,
  onOpenSafarPlus,
  onUpdateQty,
  onRemoveItem,
  onClearAll,
}: MySafarDashboardModalProps) {
  const t = UI_COPY[lang].dashboard;
  const doorsT = UI_COPY[lang].doors;
  const drawerT = UI_COPY[lang].drawer;
  const appFbT = UI_COPY[lang].appFeedback;
  const safarPlusT = UI_COPY[lang].safarPlus;
  const shopT = UI_COPY[lang].shopLocal;
  const currency = UI_COPY[lang].currency;
  const isAr = lang === 'ar';

  const [section, setSection] = useState<DashboardSection>(initialSection);
  const [feedbackTab, setFeedbackTab] = useState<'spot' | 'app'>('spot');
  const [logFilter, setLogFilter] = useState<'all' | 'spot' | 'app'>('all');
  const [confirmed, setConfirmed] = useState(false);
  const [offlineToast, setOfflineToast] = useState(false);

  // Synced dynamic localStorage snapshots
  const [sadeeqCache, setSadeeqCache] = useState(() => readCachedSadeeqState());
  const [downloadedMaps, setDownloadedMaps] = useState(() => readDownloadedMapIds());
  const [spotReviews, setSpotReviews] = useState<SpotReviewEntry[]>(() => readSpotReviews());
  const [tripRatings, setTripRatings] = useState<TripRating[]>(() => readTripRatings());
  const [appFeedbackList, setAppFeedbackList] = useState<AppFeedbackEntry[]>(() => readAppFeedback());
  const [heritageStamps, setHeritageStamps] = useState<HeritageStampEntry[]>(() =>
    readHeritageStamps()
  );
  const [majlisScores, setMajlisScores] = useState(() => readMajlisGameScores());

  // Trip & Spot Review Form State
  const [selectedSpotId, setSelectedSpotId] = useState<string>(OMAN_HIDDEN_GEMS[0].id);
  const [spotRating, setSpotRating] = useState<number>(0);
  const [spotHover, setSpotHover] = useState<number>(0);
  const [spotSafetyTags, setSpotSafetyTags] = useState<string[]>([]);
  const [spotComment, setSpotComment] = useState('');
  const [spotError, setSpotError] = useState<string | null>(null);
  const [spotSavedFlash, setSpotSavedFlash] = useState(false);

  // General App Feedback Form State (3 concise quick questions)
  const [appRating, setAppRating] = useState<number>(0);
  const [appHover, setAppHover] = useState<number>(0);
  const [confusingNote, setConfusingNote] = useState('');
  const [wouldUseOnTrip, setWouldUseOnTrip] = useState<'yes' | 'maybe' | 'no'>('yes');
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);
  const [appSavedFlash, setAppSavedFlash] = useState(false);

  const syncAllSnapshots = () => {
    setSadeeqCache(readCachedSadeeqState());
    setDownloadedMaps(readDownloadedMapIds());
    setSpotReviews(readSpotReviews());
    setTripRatings(readTripRatings());
    setAppFeedbackList(readAppFeedback());
    setHeritageStamps(readHeritageStamps());
    setMajlisScores(readMajlisGameScores());
  };

  useEffect(() => {
    if (open) {
      setSection(initialSection);
      syncAllSnapshots();
    }
  }, [open, initialSection, isPlusActive]);

  useEffect(() => {
    const handleSync = () => syncAllSnapshots();
    window.addEventListener(SAFAR_STATE_EVENT, handleSync);
    return () => window.removeEventListener(SAFAR_STATE_EVENT, handleSync);
  }, [isPlusActive]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activePlan = sadeeqCache?.plan ?? null;
  const plannedBudgetOmr = useMemo(() => {
    if (activePlan) {
      const a = activePlan.budgetAllocation;
      return (
        a.accommodationOmr +
        a.fourByFourOmr +
        a.campingGearOmr +
        a.tourGuideOmr +
        a.baqalaFoodOmr +
        a.activitiesAndEntryOmr
      );
    }
    const target = Number(sadeeqCache?.budgetInput ?? 0);
    return Number.isFinite(target) && target > 0 ? target : 0;
  }, [activePlan, sadeeqCache]);

  const activeDurationDays = useMemo(() => {
    const val = Math.max(1, Math.round(Number(sadeeqCache?.durationInput) || 4));
    return sadeeqCache?.durationUnit === 'months' ? val * 30 : val;
  }, [sadeeqCache]);

  const smeItems = items.filter((i) => i.type === 'sme');
  const bookingItems = items.filter((i) => i.type === 'booking');
  const totalCartOmr = items.reduce((sum, i) => sum + i.priceOmr * i.quantity, 0);

  const savedShopProducts = useMemo(() => {
    const all = readAllShopProducts();
    return all.filter((p) => wishlistIds.includes(p.id));
  }, [wishlistIds, open]);

  // Offline packs ready = downloaded GPX routes + saved stories/etiquette packs
  const coreCachedPacks = 2 + (activePlan ? 1 : 0);
  const offlinePacksCount = downloadedMaps.length + coreCachedPacks;
  const explorerScore = getSafarExplorerScore(majlisScores);

  const spotChoices = useMemo(() => {
    const base = OMAN_HIDDEN_GEMS.map((gem) => ({
      id: gem.id,
      nameEn: gem.nameEn,
      nameAr: gem.nameAr,
    }));
    if (activePlan) {
      return [
        {
          id: 'active-sadeeq-trip',
          nameEn: `${t.spotReview.activeTripPrefix}: ${activePlan.titleEn}`,
          nameAr: `${t.spotReview.activeTripPrefix}: ${activePlan.titleAr}`,
        },
        ...base,
      ];
    }
    return base;
  }, [activePlan, t.spotReview.activeTripPrefix]);

  const whatsAppExportHref = useMemo(() => {
    if (!activePlan) return '#';
    const title = isAr ? activePlan.titleAr : activePlan.titleEn;
    const gemsList = activePlan.recommendedGems
      .slice(0, 4)
      .map((g) => `• ${isAr ? g.nameAr : g.nameEn}`)
      .join('\n');
    const text = isAr
      ? `ملخص لوحة سفري — سفر عُمان\n${title}\nالمدة: ${activeDurationDays} يوم | الميزانية: ${formatOmr(plannedBudgetOmr)} ${currency}\n\nالوجهات:\n${gemsList}`
      : `My Safar Oman Trip Summary\n${title}\nDuration: ${activeDurationDays} days | Planned Budget: ${formatOmr(plannedBudgetOmr)} ${currency}\n\nDestinations:\n${gemsList}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [activePlan, activeDurationDays, plannedBudgetOmr, currency, isAr]);

  const handleDownloadOfflinePack = () => {
    if (!isPlusActive) {
      onClose();
      onOpenSafarPlus();
      return;
    }
    const segments: OfflineMapSegment[] = activePlan
      ? Array.from(
          new Map(
            activePlan.recommendedGems.map((gem) => {
              const seg = resolveOfflineSegmentForGem(gem);
              return [seg.id, seg] as const;
            })
          ).values()
        )
      : [OFFLINE_MAP_SEGMENTS[0]];

    const nextIds = new Set(downloadedMaps);
    segments.forEach((seg, idx) => {
      nextIds.add(seg.id);
      if (idx === 0) {
        downloadGpxSegment(seg, lang);
      } else {
        window.setTimeout(() => downloadGpxSegment(seg, lang), idx * 180);
      }
    });
    try {
      const arr = Array.from(nextIds);
      window.localStorage.setItem('safar-oman-offline-maps', JSON.stringify(arr));
      setDownloadedMaps(arr);
    } catch {
      // Ignore storage error
    }
    setOfflineToast(true);
    window.setTimeout(() => setOfflineToast(false), 2500);
  };

  const toggleSpotSafetyTag = (tag: string) => {
    setSpotSafetyTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmitSpotReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spotRating < 1) {
      setSpotError(t.spotReview.selectStarError);
      return;
    }
    setSpotError(null);
    const chosenSpot = spotChoices.find((s) => s.id === selectedSpotId) ?? spotChoices[0];
    const entry: SpotReviewEntry = {
      id: `spot-${Date.now()}`,
      spotId: chosenSpot.id,
      spotNameEn: chosenSpot.nameEn,
      spotNameAr: chosenSpot.nameAr,
      rating: spotRating,
      safetyCrowdTags: spotSafetyTags,
      comment: spotComment.trim(),
      authorName: isAr ? 'مسافر سفر عُمان' : 'Safar Traveler',
      isUserSubmitted: true,
      createdAt: new Date().toISOString(),
    };
    const next = appendSpotReview(entry);
    setSpotReviews(next);
    setSpotRating(0);
    setSpotHover(0);
    setSpotSafetyTags([]);
    setSpotComment('');
    setSpotSavedFlash(true);
    window.setTimeout(() => setSpotSavedFlash(false), 2600);
  };

  const handleSubmitAppFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (appRating < 1) {
      setAppError(appFbT.selectRatingError);
      return;
    }
    setAppError(null);
    setAppSubmitting(true);

    const trimmedNote = confusingNote.trim();
    let syncedOnline = false;
    if (!isOffline) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10_000);
      try {
        const resp = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            kind: 'app_feedback',
            rating: appRating,
            category: 'suggestion',
            tags: [],
            confusingNote: trimmedNote,
            wouldUseOnTrip,
            comment: trimmedNote,
          }),
        });
        syncedOnline = resp.ok;
      } catch {
        syncedOnline = false;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    const entry: AppFeedbackEntry = {
      id: `appfb-${Date.now()}`,
      rating: appRating,
      category: 'suggestion',
      tags: [],
      confusingNote: trimmedNote,
      wouldUseOnTrip,
      comment: trimmedNote,
      createdAt: new Date().toISOString(),
      synced: syncedOnline,
    };
    const next = appendAppFeedback(entry);
    setAppFeedbackList(next);
    setAppRating(0);
    setAppHover(0);
    setConfusingNote('');
    setWouldUseOnTrip('yes');
    setAppSubmitting(false);
    setAppSavedFlash(true);
    window.setTimeout(() => setAppSavedFlash(false), 2600);
  };

  const unifiedCommunityLog = useMemo(() => {
    type LogEntry = {
      id: string;
      kind: 'spot' | 'trip' | 'app';
      title: string;
      rating: number;
      tags: string[];
      comment: string;
      confusingNote?: string;
      wouldUseOnTrip?: 'yes' | 'maybe' | 'no';
      author: string;
      isUser: boolean;
      createdAt: string;
    };

    const spots: LogEntry[] = spotReviews.map((s) => ({
      id: s.id,
      kind: 'spot',
      title: isAr ? s.spotNameAr : s.spotNameEn,
      rating: s.rating,
      tags: s.safetyCrowdTags,
      comment: s.comment,
      author: s.authorName,
      isUser: s.isUserSubmitted,
      createdAt: s.createdAt,
    }));

    const trips: LogEntry[] = tripRatings.map((tr, idx) => ({
      id: `tr-${idx}-${tr.submittedAt}`,
      kind: 'trip',
      title: tr.planTitle,
      rating: tr.rating,
      tags: [UI_COPY[lang].planner.roles[tr.travelerRole]],
      comment: tr.comment,
      author: t.communityLog.youBadge,
      isUser: true,
      createdAt: tr.submittedAt,
    }));

    const apps: LogEntry[] = appFeedbackList.map((af) => ({
      id: af.id,
      kind: 'app',
      title: appFbT.modalTitle,
      rating: af.rating,
      tags: af.wouldUseOnTrip
        ? [`${appFbT.wouldUseQuestion} ${appFbT.wouldUseOptions[af.wouldUseOnTrip]}`]
        : af.tags,
      comment: af.confusingNote || af.comment,
      confusingNote: af.confusingNote,
      wouldUseOnTrip: af.wouldUseOnTrip,
      author: t.communityLog.youBadge,
      isUser: true,
      createdAt: af.createdAt,
    }));

    const combined = [...spots, ...trips, ...apps].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (logFilter === 'spot') {
      return combined.filter((item) => item.kind === 'spot' || item.kind === 'trip');
    }
    if (logFilter === 'app') {
      return combined.filter((item) => item.kind === 'app');
    }
    return combined;
  }, [
    spotReviews,
    tripRatings,
    appFeedbackList,
    logFilter,
    isAr,
    lang,
    appFbT.modalTitle,
    appFbT.wouldUseQuestion,
    appFbT.wouldUseOptions,
    t.communityLog.youBadge,
  ]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safar-dashboard-title"
      className="fixed inset-0 z-50 bg-black/50 dark:bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-t-3xl sm:rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white dark:bg-[#151C1E] border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2
                id="safar-dashboard-title"
                className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                {t.title}
              </h2>
              <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] truncate sm:whitespace-normal">
                {t.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="md:hidden min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#F6F2EA] dark:hover:bg-[#1B2326] shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
            <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFE9DF]/80 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
              <button
                type="button"
                onClick={() => setSection('overview')}
                className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap text-center cursor-pointer ${
                  section === 'overview'
                    ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white font-semibold'
                    : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                }`}
              >
                {t.sectionOverview}
              </button>
              <button
                type="button"
                onClick={() => setSection('subscription')}
                className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap text-center cursor-pointer ${
                  section === 'subscription'
                    ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white font-semibold'
                    : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                }`}
              >
                {t.sectionSubscription}
              </button>
              <button
                type="button"
                onClick={() => setSection('feedback')}
                className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap text-center cursor-pointer ${
                  section === 'feedback'
                    ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white font-semibold'
                    : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                }`}
              >
                {t.sectionFeedback}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="hidden md:inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#F6F2EA] dark:hover:bg-[#1B2326] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Door Switcher Card */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[#5C554C] dark:text-[#BDB4A6]">
              {t.doorSwitcherTitle}
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE9DF]/80 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  onSwitchDoor('explore');
                  onClose();
                }}
                className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  doorMode !== 'shop'
                    ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white'
                    : 'text-[#5C554C] dark:text-[#BDB4A6]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{doorsT.exploreFull}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSwitchDoor('shop');
                  onClose();
                }}
                className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  doorMode === 'shop'
                    ? 'bg-[#B56E37] text-white'
                    : 'text-[#5C554C] dark:text-[#BDB4A6]'
                }`}
              >
                <ShoppingBasket className="w-3.5 h-3.5" />
                <span>{doorsT.shopFull}</span>
              </button>
            </div>
          </div>

          {/* 1. Traveler Stats Overview (4 Dynamic Metric Cards) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                <span>{t.stats.budgetTitle}</span>
                <Wallet className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />
              </div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {formatOmr(plannedBudgetOmr)} <span className="text-xs font-medium">{currency}</span>
              </div>
              <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {activePlan
                  ? `${t.stats.budgetPlanSub} · ${activeDurationDays} ${t.daysLabel}`
                  : t.stats.budgetTargetSub}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                <span>{t.stats.explorerTitle}</span>
                <Award className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
              </div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {explorerScore}
              </div>
              <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {t.stats.explorerSub}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                <span>{t.stats.craftsTitle}</span>
                <Store className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />
              </div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {wishlistIds.length} <span className="text-sm text-[#B56E37]">♥</span>
              </div>
              <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {t.stats.craftsSub}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                <span>{t.stats.offlineTitle}</span>
                <WifiOff className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
              </div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {offlinePacksCount}
              </div>
              <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {t.stats.offlineSub}
              </div>
            </div>
          </div>

          {section === 'overview' ? (
            <div className="space-y-5">
              {/* Safar Explorer Score & Heritage Hunt Stamps */}
              <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <Award className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>{t.stampsTitle}</span>
                  </div>
                  <div className="inline-flex items-center gap-2 text-xs">
                    <span className="text-[#5C554C] dark:text-[#BDB4A6]">{t.stats.explorerTitle}:</span>
                    <span className="font-mono font-bold text-sm text-[#0E4D52] dark:text-[#5DC2C9]">
                      {explorerScore}
                    </span>
                  </div>
                </div>

                {heritageStamps.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                    <span>{t.stampsEmpty}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateExploreTab('planner');
                        onClose();
                      }}
                      className="font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
                    >
                      {t.openPlannerBtn}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {heritageStamps.map((stamp) => (
                      <div
                        key={stamp.stopId}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-700/50 dark:text-emerald-200 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                        <span>{isAr ? stamp.stampTitleAr : stamp.stampTitleEn}</span>
                        <span className="font-mono text-[11px] opacity-80">+{stamp.points}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Saved Trip Plan & Shop Local Finds */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Active Sadeeqti Itinerary */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <Compass className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>{t.savedPlanTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateExploreTab('planner');
                      onClose();
                    }}
                    className="text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
                  >
                    {t.openPlannerBtn}
                  </button>
                </div>

                {activePlan ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono tabular-nums text-[#8B4E20] dark:text-[#E4B887]">
                        {activeDurationDays} {t.daysLabel} · {formatOmr(plannedBudgetOmr)} {currency}
                      </div>
                      <h3 className="font-display-serif text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {isAr ? activePlan.titleAr : activePlan.titleEn}
                      </h3>
                      <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                        {isAr ? activePlan.summaryAr : activePlan.summaryEn}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {t.selectedSpotsLabel}
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                        {activePlan.recommendedGems.map((gem) => (
                          <li key={gem.id} className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[#1D1B18] dark:text-[#F4EFE6]">
                              <MapPin className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                              <span>{isAr ? gem.nameAr : gem.nameEn}</span>
                            </span>
                            <span className="text-[11px] shrink-0">
                              {isAr ? gem.governorateAr : gem.governorateEn}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10">
                      <a
                        href={whatsAppExportHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700/35 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:border-emerald-600/45 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 dark:text-emerald-200 text-xs font-semibold whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" />
                        <span>{t.exportWhatsappBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleDownloadOfflinePack}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                      >
                        {!isPlusActive ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : offlineToast ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {offlineToast ? t.offlineSavedToast : t.downloadOfflineBtn}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 px-4 text-center space-y-3">
                    <Compass className="w-8 h-8 mx-auto text-[#0E4D52]/60 dark:text-[#5DC2C9]/60" />
                    <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.savedPlanEmptyTitle}
                    </div>
                    <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed max-w-sm mx-auto">
                      {t.savedPlanEmptyDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateExploreTab('planner');
                          onClose();
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-medium cursor-pointer"
                      >
                        {t.openPlannerBtn}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadOfflinePack}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#F6F2EA] dark:hover:bg-[#1B2326] cursor-pointer"
                      >
                        {!isPlusActive ? (
                          <Lock className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                        ) : (
                          <Download className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                        )}
                        <span>{t.downloadOfflineBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Saved Shop Local Finds & Trip Services */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <ShoppingBag className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>{t.smeCartTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenShopLocal(savedShopProducts.length > 0 ? 'saved' : 'browse');
                      onClose();
                    }}
                    className="text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
                  >
                    {t.exploreSmeBtn}
                  </button>
                </div>

                {savedShopProducts.length > 0 && (
                  <div className="space-y-2">
                    {savedShopProducts.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Heart className="w-4 h-4 text-[#B56E37] fill-[#B56E37] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                              {isAr ? item.nameAr : item.nameEn}
                            </div>
                            <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                              {isAr ? item.regionLabelAr : item.regionLabelEn} · {shopT.samplePriceLabel}: {formatOmr(item.priceOmr)} {currency}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenShopLocal('saved');
                            onClose();
                          }}
                          className="min-h-[38px] px-3 py-1 rounded-lg bg-[#0E4D52] text-white text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          {t.exploreSmeBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {confirmed ? (
                  <div className="p-5 rounded-xl bg-[#0E4D52]/6 dark:bg-[#146B72]/20 border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 text-center space-y-2.5">
                    <CheckCircle2 className="w-9 h-9 mx-auto text-[#0E4D52] dark:text-[#5DC2C9]" />
                    <h3 className="font-display-serif text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {drawerT.confirmedTitle}
                    </h3>
                    <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                      {drawerT.confirmedBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmed(false)}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-medium cursor-pointer"
                    >
                      {t.closeBtn}
                    </button>
                  </div>
                ) : items.length === 0 && savedShopProducts.length === 0 ? (
                  <div className="py-8 px-4 text-center space-y-3">
                    <ShoppingBag
                      className="w-8 h-8 mx-auto text-[#5C554C]/60 dark:text-[#BDB4A6]/60"
                      strokeWidth={1.5}
                    />
                    <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed max-w-sm mx-auto">
                      {t.smeCartEmpty}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenShopLocal('browse');
                        onClose();
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-medium cursor-pointer"
                    >
                      {t.exploreSmeBtn}
                    </button>
                  </div>
                ) : items.length > 0 ? (
                  <div className="space-y-4">
                    <div className="space-y-2.5 max-h-64 overflow-y-auto pe-1">
                      {smeItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-center gap-3"
                        >
                          {item.imageUrl && (
                            <ImageWithFallback
                              src={item.imageUrl}
                              alt={isAr ? item.titleAr : item.titleEn}
                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                              {isAr ? item.titleAr : item.titleEn}
                            </div>
                            <div className="font-mono tabular-nums text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                              {formatOmr(item.priceOmr * item.quantity)} {currency}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, -1)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 rounded-lg border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 flex items-center justify-center text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-white dark:hover:bg-[#222C30] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center font-mono tabular-nums text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, 1)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 rounded-lg border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 flex items-center justify-center text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-white dark:hover:bg-[#222C30] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {bookingItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                              {isAr ? item.titleAr : item.titleEn}
                            </div>
                            <div className="font-mono tabular-nums text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                              {formatOmr(item.priceOmr)} {currency}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={drawerT.remove}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#5C554C] dark:text-[#BDB4A6] hover:text-red-700 hover:bg-red-50 dark:hover:text-red-300 dark:hover:bg-red-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-3">
                      <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                        {drawerT.deliveryNote}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-medium text-[#1D1B18] dark:text-[#F4EFE6]">
                          {drawerT.subtotal}
                        </span>
                        <span className="font-mono tabular-nums text-lg font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {formatOmr(totalCartOmr)} {currency}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmed(true)}
                          className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-medium cursor-pointer"
                        >
                          {drawerT.confirmPlanBtn}
                        </button>
                        <button
                          type="button"
                          onClick={onClearAll}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-xs font-medium text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6] cursor-pointer"
                        >
                          {drawerT.clearAll}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
              </div>
            </div>
          ) : section === 'subscription' ? (
            /* 2B. Safar Plus (Offline Mode Only) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Always Free */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                      <Compass className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                      <span>{safarPlusT.freeHeading}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap shrink-0">
                    {safarPlusT.navBadgeDefault}
                  </span>
                </div>

                <ul className="space-y-2">
                  {safarPlusT.freeList.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]"
                    >
                      <Check className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: Safar Plus (Offline Only) */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#B56E37]/25 dark:border-[#E4B887]/25 p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                      <Crown className="w-4 h-4" />
                      <span>{safarPlusT.plusHeading}</span>
                    </div>
                    <p className="text-xs font-mono font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                      {safarPlusT.priceTag} · {safarPlusT.demoNote}
                    </p>
                  </div>
                  {isPlusActive && (
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap shrink-0">
                      {safarPlusT.navBadgePlus}
                    </span>
                  )}
                </div>

                <ul className="space-y-2">
                  {safarPlusT.plusList.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#1D1B18]/90 dark:text-[#F4EFE6]/90"
                    >
                      <Check className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSafarPlus();
                  }}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  {isPlusActive ? <Sparkles className="w-4 h-4" /> : <Crown className="w-4 h-4" />}
                  <span>
                    {isPlusActive ? safarPlusT.subscribedBadge : safarPlusT.subscribeDemoBtn}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* 3. Organized Feedback & Trip Reviews Section (Two Clean Tabs + Live Community Log) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Two Clean Feedback Tabs */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <MessageSquareHeart className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
                    <span>{t.feedbackTitle}</span>
                  </div>
                  <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                    {t.feedbackSubtitle}
                  </p>
                </div>

                {/* Two Clean Sub-Tabs */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFE9DF]/70 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
                  <button
                    type="button"
                    onClick={() => setFeedbackTab('spot')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      feedbackTab === 'spot'
                        ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white shadow-xs font-semibold'
                        : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                    }`}
                  >
                    {t.tabs.tripSpot}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackTab('app')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      feedbackTab === 'app'
                        ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white shadow-xs font-semibold'
                        : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                    }`}
                  >
                    {t.tabs.appFeedback}
                  </button>
                </div>

                {feedbackTab === 'spot' ? (
                  <form onSubmit={handleSubmitSpotReview} className="space-y-3.5">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {t.spotReview.spotLabel}
                      </span>
                      <select
                        value={selectedSpotId}
                        onChange={(e) => setSelectedSpotId(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] text-xs sm:text-sm font-medium text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6]"
                      >
                        {spotChoices.map((s) => (
                          <option key={s.id} value={s.id}>
                            {isAr ? s.nameAr : s.nameEn}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {t.spotReview.ratingLabel}
                      </div>
                      <div
                        className="flex items-center gap-1"
                        onMouseLeave={() => setSpotHover(0)}
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= (spotHover || spotRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setSpotHover(star)}
                              onClick={() => {
                                setSpotRating(star);
                                setSpotError(null);
                              }}
                              aria-label={`${star} / 5`}
                              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl hover:bg-[#F6F2EA] dark:hover:bg-[#1B2326] cursor-pointer"
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  active
                                    ? 'text-[#B56E37] fill-[#B56E37] dark:text-[#E4B887] dark:fill-[#E4B887]'
                                    : 'text-[#1D1B18]/25 dark:text-[#F4EFE6]/25'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {t.spotReview.safetyCrowdLabel}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {t.spotReview.safetyCrowdTags.map((tag) => {
                          const selected = spotSafetyTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleSpotSafetyTag(tag)}
                              className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#0E4D52] border-[#0E4D52] dark:bg-[#146B72] dark:border-[#146B72] text-white font-semibold'
                                  : 'bg-[#FBF9F5] border-[#1D1B18]/12 text-[#5C554C] hover:text-[#1D1B18] dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-spot-comment"
                        className="block text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
                      >
                        {t.spotReview.commentLabel}
                      </label>
                      <textarea
                        id="dash-spot-comment"
                        rows={2}
                        value={spotComment}
                        onChange={(e) => setSpotComment(e.target.value)}
                        placeholder={t.spotReview.commentPlaceholder}
                        className="w-full px-3 py-2 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] text-xs sm:text-sm text-[#1D1B18] placeholder:text-[#5C554C]/70 focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6] dark:placeholder:text-[#BDB4A6]/60 dark:focus:ring-[#5DC2C9]"
                      />
                    </div>

                    {spotError && (
                      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                        {spotError}
                      </p>
                    )}
                    {spotSavedFlash && (
                      <p className="text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.spotReview.savedSuccess}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-medium cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{t.spotReview.submitBtn}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSubmitAppFeedback} className="space-y-4">
                    {/* 1. Was it useful? (1-5) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {appFbT.usefulQuestion}
                      </div>
                      <div
                        className="flex items-center gap-1"
                        onMouseLeave={() => setAppHover(0)}
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= (appHover || appRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setAppHover(star)}
                              onClick={() => {
                                setAppRating(star);
                                setAppError(null);
                              }}
                              aria-label={`${star} / 5`}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F6F2EA] dark:hover:bg-[#1B2326] cursor-pointer"
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  active
                                    ? 'text-[#B56E37] fill-[#B56E37] dark:text-[#E4B887] dark:fill-[#E4B887]'
                                    : 'text-[#1D1B18]/25 dark:text-[#F4EFE6]/25'
                                }`}
                              />
                            </button>
                          );
                        })}
                        {(appHover || appRating) > 0 && (
                          <span className="text-xs font-semibold text-[#8B4E20] dark:text-[#E4B887] ms-2">
                            {appFbT.ratingLevels[(appHover || appRating) - 1]}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 2. What was confusing? */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="dash-app-confusing"
                        className="block text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
                      >
                        {appFbT.confusingQuestion}
                      </label>
                      <textarea
                        id="dash-app-confusing"
                        rows={2}
                        value={confusingNote}
                        onChange={(e) => setConfusingNote(e.target.value)}
                        placeholder={appFbT.confusingPlaceholder}
                        className="w-full px-3 py-2 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] text-xs sm:text-sm text-[#1D1B18] placeholder:text-[#5C554C]/70 focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6] dark:placeholder:text-[#BDB4A6]/60 dark:focus:ring-[#5DC2C9]"
                      />
                    </div>

                    {/* 3. Would you use it on a trip? (yes/maybe/no) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {appFbT.wouldUseQuestion}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(['yes', 'maybe', 'no'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setWouldUseOnTrip(opt)}
                            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                              wouldUseOnTrip === opt
                                ? 'bg-[#0E4D52] border-[#0E4D52] dark:bg-[#146B72] dark:border-[#146B72] text-white'
                                : 'bg-[#FBF9F5] border-[#1D1B18]/15 text-[#1D1B18] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
                            }`}
                          >
                            {appFbT.wouldUseOptions[opt]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {appError && (
                      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                        {appError}
                      </p>
                    )}
                    {appSavedFlash && (
                      <p className="text-xs font-medium text-[#0E4D52] dark:text-[#5DC2C9] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{appFbT.thankYouTitle}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={appSubmitting}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-medium disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{appSubmitting ? appFbT.submitting : appFbT.submitBtn}</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Right: Live Community & Review Log */}
              <div className="lg:col-span-6 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {t.communityLog.title} ({unifiedCommunityLog.length})
                  </div>

                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F6F2EA] dark:bg-[#1B2326]">
                    {(['all', 'spot', 'app'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setLogFilter(f)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                          logFilter === f
                            ? 'bg-white text-[#0E4D52] dark:bg-[#146B72] dark:text-white font-semibold'
                            : 'text-[#5C554C] dark:text-[#BDB4A6]'
                        }`}
                      >
                        {f === 'all'
                          ? t.communityLog.filterAll
                          : f === 'spot'
                            ? t.communityLog.filterSpots
                            : t.communityLog.filterApp}
                      </button>
                    ))}
                  </div>
                </div>

                {unifiedCommunityLog.length === 0 ? (
                  <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] py-8 text-center">
                    {t.communityLog.empty}
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto pe-1">
                    {unifiedCommunityLog.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                              {entry.title}
                            </div>
                            <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                              <span>
                                {entry.isUser ? t.communityLog.youBadge : entry.author}
                              </span>
                              <span aria-hidden="true"> · </span>
                              <span>
                                {entry.kind === 'spot'
                                  ? t.communityLog.spotBadge
                                  : entry.kind === 'trip'
                                    ? t.communityLog.tripBadge
                                    : t.communityLog.appBadge}
                              </span>
                              {entry.createdAt && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span>{formatShortDate(entry.createdAt, lang)}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div
                            className="font-mono tabular-nums text-xs text-[#B56E37] dark:text-[#E4B887] shrink-0"
                            aria-label={`${entry.rating} / 5`}
                          >
                            {'★'.repeat(entry.rating)}
                            {'☆'.repeat(5 - entry.rating)}
                          </div>
                        </div>

                        {entry.tags.length > 0 && (
                          <div className="text-[11px] font-medium text-[#0E4D52] dark:text-[#5DC2C9]">
                            {entry.tags.join(' · ')}
                          </div>
                        )}

                        {entry.comment && (
                          <p className="text-xs text-[#1D1B18]/85 dark:text-[#F4EFE6]/85 leading-relaxed">
                            {entry.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
