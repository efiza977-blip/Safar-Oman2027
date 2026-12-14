import { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  Check,
  Crown,
  Users,
  Compass,
  ArrowRight,
  Store,
  ChevronDown,
  ChevronUp,
  Send,
} from 'lucide-react';
import type { Language, MembershipTier, PilotWaitlistEntry, TabId } from '../types';
import { UI_COPY } from '../i18n/translations';
import {
  SAFAR_STATE_EVENT,
  readPilotWaitlistEntry,
} from '../utils/offlineStorage';
import {
  MembershipPaymentModal,
  type PaidMembershipTier,
} from './MembershipPaymentModal';

interface SafarPlusModalProps {
  open: boolean;
  lang: Language;
  activeTier: MembershipTier;
  onSelectTier: (tier: MembershipTier) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenManageSubscription?: () => void;
  onClose: () => void;
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

export function SafarPlusModal({
  open,
  lang,
  activeTier,
  onSelectTier,
  onNavigateTab,
  onOpenManageSubscription,
  onClose,
}: SafarPlusModalProps) {
  const [pendingWaitlistTier, setPendingWaitlistTier] = useState<PaidMembershipTier | null>(null);
  const [waitlistEntry, setWaitlistEntry] = useState<PilotWaitlistEntry | null>(() =>
    readPilotWaitlistEntry()
  );

  const [expandedTierDetails, setExpandedTierDetails] = useState<Record<MembershipTier, boolean>>({
    explorer: false,
    plus: false,
    family: false,
  });

  useEffect(() => {
    const syncWaitlist = () => setWaitlistEntry(readPilotWaitlistEntry());
    window.addEventListener(SAFAR_STATE_EVENT, syncWaitlist);
    return () => window.removeEventListener(SAFAR_STATE_EVENT, syncWaitlist);
  }, []);

  if (!open) return null;

  const t = UI_COPY[lang].safarPlus;

  const handleCloseAll = () => {
    setPendingWaitlistTier(null);
    onClose();
  };

  const toggleTierDetail = (tierId: MembershipTier) => {
    setExpandedTierDetails((prev) => ({ ...prev, [tierId]: !prev[tierId] }));
  };

  const handleTierActionClick = (tierId: MembershipTier) => {
    if (tierId === 'explorer') {
      onSelectTier('explorer');
      return;
    }
    if (tierId === 'family') {
      return;
    }
    setPendingWaitlistTier('plus');
  };

  if (pendingWaitlistTier) {
    return (
      <MembershipPaymentModal
        open={true}
        lang={lang}
        tier={pendingWaitlistTier}
        onBackToPlans={() => setPendingWaitlistTier(null)}
        onWaitlistJoined={(entry) => {
          setWaitlistEntry(entry);
        }}
        onNavigateTab={(tab) => {
          setPendingWaitlistTier(null);
          onNavigateTab(tab);
          onClose();
        }}
        onClose={handleCloseAll}
      />
    );
  }

  const tiers: {
    id: MembershipTier;
    icon: typeof Compass;
    popular?: boolean;
    comingSoon?: boolean;
    copy: {
      name: string;
      priceMain: string;
      priceSub: string;
      perks: readonly string[];
      detailedBenefits: readonly { readonly label: string; readonly detail: string }[];
    };
  }[] = [
    {
      id: 'explorer',
      icon: Compass,
      copy: t.tiers.explorer,
    },
    {
      id: 'plus',
      icon: Sparkles,
      popular: true,
      copy: t.tiers.plus,
    },
    {
      id: 'family',
      icon: Users,
      comingSoon: true,
      copy: t.tiers.family,
    },
  ];

  const activeTierName = t.tiers[activeTier].name;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safar-plus-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 dark:bg-black/75 backdrop-blur-xs"
      onClick={handleCloseAll}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-5xl w-full shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-4 sm:px-7 sm:py-5 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-start justify-between gap-4 bg-gradient-to-r from-[#0E4D52]/6 via-transparent to-[#B56E37]/8 dark:from-[#146B72]/20 dark:to-[#B56E37]/15">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B56E37] dark:text-[#E4B887]">
              <Crown className="w-3.5 h-3.5" />
              <span>{t.modalKicker}</span>
            </div>
            <h2
              id="safar-plus-modal-title"
              className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
            >
              {t.modalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
              {t.modalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCloseAll}
            aria-label={t.closeBtn}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6] hover:bg-[#EFE9DF] dark:hover:bg-[#222C30] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Tiers Selector */}
        <div className="p-4 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              const isActive = activeTier === tier.id;
              const isPopular = Boolean(tier.popular);
              const isDetailOpen = expandedTierDetails[tier.id];
              const isFreeTier = tier.id === 'explorer';

              return (
                <div
                  key={tier.id}
                  className={`relative rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all border ${
                    isPopular
                      ? 'bg-white dark:bg-[#172225] border-[#0E4D52] dark:border-[#5DC2C9] ring-1 ring-[#0E4D52]/20 dark:ring-[#5DC2C9]/25 shadow-md'
                      : 'bg-white dark:bg-[#151C1E] border-[#1D1B18]/12 dark:border-[#F4EFE6]/12'
                  } ${
                    isActive
                      ? 'outline-2 outline-offset-2 outline-[#B56E37] dark:outline-[#E4B887]'
                      : ''
                  }`}
                >
                  <div className="space-y-4">
                    {/* Top Tags Row */}
                    <div className="flex items-center justify-between gap-2 min-h-[24px]">
                      <div className="inline-flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isPopular
                              ? 'bg-[#0E4D52] text-white dark:bg-[#146B72]'
                              : 'bg-[#F6F2EA] text-[#0E4D52] dark:bg-[#1B2326] dark:text-[#5DC2C9]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isPopular && (
                          <span className="px-2.5 py-0.5 rounded-md bg-[#B56E37] text-white text-[11px] font-semibold whitespace-nowrap">
                            {t.mostPopularBadge}
                          </span>
                        )}
                        {tier.comingSoon && (
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EFE9DF] text-[#5C554C] dark:bg-[#1B2326] dark:text-[#BDB4A6] text-[11px] font-semibold whitespace-nowrap">
                            {t.comingSoonBtn}
                          </span>
                        )}
                        {isActive && (
                          <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap">
                            {t.activeTierBadge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tier Name & Pricing */}
                    <div className="space-y-1">
                      <h3 className="font-display-serif text-xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {tier.copy.name}
                      </h3>
                      <div className="font-mono tabular-nums text-lg font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                        {tier.copy.priceMain}
                      </div>
                      <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                        {tier.copy.priceSub}
                      </div>
                    </div>

                    {/* Perks Checklist */}
                    <ul className="space-y-2.5 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10">
                      {tier.copy.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2 text-xs text-[#1D1B18]/90 dark:text-[#F4EFE6]/90 leading-relaxed"
                        >
                          <Check className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Collapsible View Perks Detail Link + Breakdown */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => toggleTierDetail(tier.id)}
                        aria-expanded={isDetailOpen}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D52] hover:text-[#093539] dark:text-[#5DC2C9] dark:hover:text-[#8EE1E6] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {isDetailOpen ? t.hidePerksDetailBtn : t.viewPerksDetailBtn}
                        </span>
                        {isDetailOpen ? (
                          <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>

                      {isDetailOpen && (
                        <div className="mt-2.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-3 space-y-2.5">
                          {tier.copy.detailedBenefits.map((item) => (
                            <div key={item.label} className="space-y-0.5">
                              <div className="text-[11px] font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                                {item.label}
                              </div>
                              <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                                {item.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tier Action CTA */}
                  <button
                    type="button"
                    onClick={() => handleTierActionClick(tier.id)}
                    disabled={isActive || Boolean(tier.comingSoon)}
                    aria-pressed={isActive}
                    className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-center sm:whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-700 text-white cursor-default'
                        : tier.comingSoon
                          ? 'bg-[#EFE9DF] text-[#5C554C] dark:bg-[#1B2326] dark:text-[#BDB4A6] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 cursor-not-allowed opacity-75'
                          : isPopular
                            ? 'bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white cursor-pointer'
                            : 'bg-[#F6F2EA] hover:bg-[#EBE3D5] text-[#1D1B18] border border-[#1D1B18]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] dark:border-[#F4EFE6]/15 cursor-pointer'
                    }`}
                  >
                    {isActive ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : !isFreeTier && !tier.comingSoon ? (
                      <Send className="w-4 h-4 shrink-0" />
                    ) : null}
                    <span>
                      {isActive
                        ? t.activeBtnLabel
                        : tier.comingSoon
                          ? t.comingSoonBtn
                          : isFreeTier
                            ? t.activateFreeBtn
                            : waitlistEntry
                              ? t.waitlistJoinedBtn
                              : t.upgradePayBtn}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Active Membership Status & Quick Links Bar */}
          <div className="rounded-xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <Sparkles className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">{t.demoStatusPrefix}</span>
                <span className="font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                  {activeTierName}
                </span>
              </div>
              {waitlistEntry && (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                  <Check className="w-3 h-3" />
                  <span>
                    {t.waitlistJoinedBadge} · #{waitlistEntry.id}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenManageSubscription && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenManageSubscription();
                    handleCloseAll();
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0E4D52]/30 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/30 dark:bg-[#146B72]/25 dark:text-[#9BE2E6] text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{UI_COPY[lang].dashboard.sectionSubscription}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onNavigateTab('marketplace');
                  handleCloseAll();
                }}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{t.jumpMarketplaceBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigateTab('planner');
                  handleCloseAll();
                }}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <span>{t.jumpPlannerBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
