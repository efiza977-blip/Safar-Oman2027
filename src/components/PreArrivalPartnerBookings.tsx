import { useState } from 'react';
import {
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Hotel,
  MessageCircle,
  Plane,
  ShoppingBag,
  Tent,
} from 'lucide-react';
import type {
  Language,
  MembershipTier,
  SadeeqGemRecommendation,
  TabId,
  TripPlanItem,
} from '../types';
import {
  CAMPING_OUTFITTER_KITS,
  FOUR_BY_FOUR_FLEET_PARTNERS,
  buildHotelAffiliateLinks,
} from '../data/partnerCatalog';
import { SME_PRODUCTS } from '../data/omanData';

interface PreArrivalPartnerBookingsProps {
  lang: Language;
  membershipTier: MembershipTier;
  totalDays: number;
  hasFourByFourNeeded: boolean;
  gems: SadeeqGemRecommendation[];
  accommodationBudgetOmr: number;
  tripItems: TripPlanItem[];
  onAddBookingToPlan: (item: Omit<TripPlanItem, 'quantity'>) => void;
  onSyncRentalEstimate?: (newRentalTotalOmr: number, requires4x4: boolean) => void;
  onNavigateTab?: (tab: TabId) => void;
}

function buildProviderWhatsAppHref(label: string, isAr: boolean): string {
  const msg = isAr
    ? `مرحباً، أستفسر عن: ${label} عبر تطبيق سفر عُمان.`
    : `Marhaba! I would like to enquire about: ${label} via Safar Oman.`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

type PartnerStreamCardId = 'fleet' | 'camping' | 'sme' | 'stays';

export function PreArrivalPartnerBookings({
  lang,
  membershipTier: _membershipTier,
  totalDays,
  hasFourByFourNeeded,
  gems,
  accommodationBudgetOmr,
  tripItems,
  onAddBookingToPlan,
  onSyncRentalEstimate,
  onNavigateTab,
}: PreArrivalPartnerBookingsProps) {
  const isAr = lang === 'ar';
  const currency = isAr ? 'ر.ع' : 'OMR';

  // Keep UI clean & uncluttered: expandable cards collapsed by default
  const [expandedCards, setExpandedCards] = useState<Record<PartnerStreamCardId, boolean>>({
    fleet: false,
    camping: false,
    sme: false,
    stays: false,
  });

  const [selectedFleetId, setSelectedFleetId] = useState<string>(
    hasFourByFourNeeded ? FOUR_BY_FOUR_FLEET_PARTNERS[0].id : FOUR_BY_FOUR_FLEET_PARTNERS[1].id
  );
  const [selectedCampKitId, setSelectedCampKitId] = useState<string>(CAMPING_OUTFITTER_KITS[0].id);

  const toggleCard = (id: PartnerStreamCardId) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isReserved = (id: string) => tripItems.some((item) => item.id === id);

  const activeFleet =
    FOUR_BY_FOUR_FLEET_PARTNERS.find((f) => f.id === selectedFleetId) ??
    FOUR_BY_FOUR_FLEET_PARTNERS[0];
  const fleetFinalTotal = Number((activeFleet.dailyRateOmr * totalDays).toFixed(3));
  const fleetBookingId = `partner-fleet-${activeFleet.id}`;

  const activeCampKit =
    CAMPING_OUTFITTER_KITS.find((c) => c.id === selectedCampKitId) ?? CAMPING_OUTFITTER_KITS[0];
  const campFinalTotal = Number(
    (activeCampKit.baseTripOmr + Math.max(0, totalDays - 1) * activeCampKit.dailyAddonOmr).toFixed(3)
  );
  const campBookingId = `partner-camp-${activeCampKit.id}`;

  const nightlyStayTargetOmr = Number((accommodationBudgetOmr / Math.max(1, totalDays)).toFixed(3));
  const primaryDestinationEn = gems[0]?.nameEn || gems[0]?.governorateEn || 'Muscat';
  const primaryDestinationAr = gems[0]?.nameAr || gems[0]?.governorateAr || 'مسقط';
  const stayLinks = buildHotelAffiliateLinks(primaryDestinationEn, nightlyStayTargetOmr);

  const featuredRuralSmes = SME_PRODUCTS.filter((p) => p.featuredPartner).slice(0, 3);

  return (
    <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
            {isAr ? 'خيارات استئجار ومعدات وحرف مقترحة' : 'Suggested 4x4, Camping & Craft Enquiries'}
          </h3>
          <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
            {isAr
              ? 'اضغط لتوسيع أي خيار وحفظه في رحلتك أو مقارنة الإقامة والرحلات (أسعار تقريبية).'
              : 'Expand any option to save it to your trip or compare stays & flights (approximate sample rates).'}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {/* STREAM 2: 4x4 Car Rentals & Off-Road Fleet (10%–12% Affiliate Commission) */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('fleet')}
            aria-expanded={expandedCards.fleet}
            className="w-full px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#B56E37]/15 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'دفع رباعي لهذا المسار (تقريبي)' : '4x4 Option for This Route (Sample)'}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeFleet.providerAr : activeFleet.providerEn} ·{' '}
                  {isAr ? activeFleet.vehicleAr : activeFleet.vehicleEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                ~{formatOmr(fleetFinalTotal)} {currency}
              </span>
              {expandedCards.fleet ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              )}
            </div>
          </button>

          {expandedCards.fleet && (
            <div className="px-4 pb-4 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-2.5 bg-white dark:bg-[#151C1E]">
              <div className="space-y-2">
                {FOUR_BY_FOUR_FLEET_PARTNERS.map((fleet) => {
                  const selected = fleet.id === activeFleet.id;
                  const totalRaw = Number((fleet.dailyRateOmr * totalDays).toFixed(3));

                  return (
                    <button
                      key={fleet.id}
                      type="button"
                      onClick={() => {
                        setSelectedFleetId(fleet.id);
                        onSyncRentalEstimate?.(totalRaw, fleet.requires4x4);
                      }}
                      className={`w-full text-start p-3 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'border-[#0E4D52] bg-[#0E4D52]/6 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/10 bg-[#FBF9F5] hover:bg-[#EFE9DF]/70 dark:border-[#F4EFE6]/12 dark:bg-[#1B2326] dark:hover:bg-[#222C30]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? fleet.vehicleAr : fleet.vehicleEn}
                        </div>
                        <div className="text-[11px] text-[#8B4E20] dark:text-[#E4B887]">
                          {isAr ? fleet.providerAr : fleet.providerEn} ·{' '}
                          {isAr ? fleet.suitedForAr : fleet.suitedForEn}
                        </div>
                      </div>

                      <div className="text-end shrink-0">
                        <div className="font-mono tabular-nums text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                          ~{formatOmr(fleet.dailyRateOmr)} {currency}
                          {isAr ? '/يوم' : '/day'}
                        </div>
                        <div className="font-mono tabular-nums text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          ~{formatOmr(totalRaw)} {currency}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                <span className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'اسأل المزود مباشرة.' : 'Ask the provider directly.'}
                </span>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('marketplace')}
                      className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 hover:bg-[#B56E37]/18 text-[#8B4E20] dark:border-[#E4B887]/35 dark:bg-[#B56E37]/20 dark:text-[#E4B887] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Car className="w-3.5 h-3.5" />
                      <span>{isAr ? 'ابحث عن 4x4 أو سائق' : 'Find a 4x4 or driver'}</span>
                    </button>
                  )}

                  <a
                    href={buildProviderWhatsAppHref(
                      `${isAr ? activeFleet.vehicleAr : activeFleet.vehicleEn} (${totalDays}d)`,
                      isAr
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-700/35 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:border-emerald-600/45 dark:bg-emerald-950/40 dark:text-emerald-200 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{isAr ? 'اسأل المزود' : 'Ask the provider'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      onAddBookingToPlan({
                        id: fleetBookingId,
                        type: 'booking',
                        titleEn: `${activeFleet.vehicleEn} (${totalDays}d)`,
                        titleAr: `${activeFleet.vehicleAr} (${totalDays} يوم)`,
                        subtitleEn: `${activeFleet.providerEn} · ${activeFleet.commissionLabelEn}`,
                        subtitleAr: `${activeFleet.providerAr} · ${activeFleet.commissionLabelAr}`,
                        priceOmr: fleetFinalTotal,
                        originalPriceOmr: fleetFinalTotal,
                      })
                    }
                    className={`w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors text-center sm:whitespace-nowrap cursor-pointer ${
                      isReserved(fleetBookingId)
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/50'
                        : 'bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white'
                    }`}
                  >
                    {isReserved(fleetBookingId) ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Car className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isReserved(fleetBookingId)
                        ? isAr
                          ? 'محفوظ في رحلتي'
                          : 'Saved in my trip'
                        : isAr
                          ? 'حفظ في رحلتي'
                          : 'Save to my trip'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STREAM 3: Local Camping Gear Outfitters (12% Affiliate Commission) */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('camping')}
            aria-expanded={expandedCards.camping}
            className="w-full px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center shrink-0">
                <Tent className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'معدات التخييم العُماني (عينة)' : 'Omani Camping Kit (Sample)'}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeCampKit.nameAr : activeCampKit.nameEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                ~{formatOmr(campFinalTotal)} {currency}
              </span>
              {expandedCards.camping ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              )}
            </div>
          </button>

          {expandedCards.camping && (
            <div className="px-4 pb-4 pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-2.5 bg-white dark:bg-[#151C1E]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CAMPING_OUTFITTER_KITS.map((kit) => {
                  const selected = kit.id === activeCampKit.id;
                  const kitFinal = Number(
                    (kit.baseTripOmr + Math.max(0, totalDays - 1) * kit.dailyAddonOmr).toFixed(3)
                  );
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      onClick={() => setSelectedCampKitId(kit.id)}
                      className={`text-start p-3 rounded-xl border transition-colors space-y-1.5 cursor-pointer ${
                        selected
                          ? 'border-[#0E4D52] bg-[#0E4D52]/6 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/10 bg-[#FBF9F5] hover:bg-[#EFE9DF]/70 dark:border-[#F4EFE6]/12 dark:bg-[#1B2326] dark:hover:bg-[#222C30]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? kit.nameAr : kit.nameEn}
                        </div>
                        <div className="font-mono tabular-nums text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9] shrink-0">
                          ~{formatOmr(kitFinal)} {currency}
                        </div>
                      </div>
                      <ul className="space-y-0.5 text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                        {(isAr ? kit.gearIncludedAr : kit.gearIncludedEn).map((g) => (
                          <li key={g} className="flex items-center gap-1.5">
                            <Check className="w-3 h-3 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                            <span>{g}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'اسأل المزود مباشرة.' : 'Ask the provider directly.'}
                </span>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <a
                    href={buildProviderWhatsAppHref(
                      `${isAr ? activeCampKit.nameAr : activeCampKit.nameEn} (${totalDays}d)`,
                      isAr
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-700/35 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:border-emerald-600/45 dark:bg-emerald-950/40 dark:text-emerald-200 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{isAr ? 'اسأل المزود' : 'Ask the provider'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      onAddBookingToPlan({
                        id: campBookingId,
                        type: 'booking',
                        titleEn: `${activeCampKit.nameEn} (${totalDays}d)`,
                        titleAr: `${activeCampKit.nameAr} (${totalDays} يوم)`,
                        subtitleEn: `${activeCampKit.outfitterEn} · ${activeCampKit.commissionLabelEn}`,
                        subtitleAr: `${activeCampKit.outfitterAr} · ${activeCampKit.commissionLabelAr}`,
                        priceOmr: campFinalTotal,
                        originalPriceOmr: campFinalTotal,
                      })
                    }
                    className={`w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors text-center sm:whitespace-nowrap cursor-pointer ${
                      isReserved(campBookingId)
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/50'
                        : 'bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white'
                    }`}
                  >
                    {isReserved(campBookingId) ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Tent className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isReserved(campBookingId)
                        ? isAr
                          ? 'محفوظ في رحلتي'
                          : 'Saved in my trip'
                        : isAr
                          ? 'حفظ في رحلتي'
                          : 'Save to my trip'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STREAM 4: Jebel Akhdar & Rural SMEs (10% Direct Order Commission + 15.000 OMR/mo Featured Partner) */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('sme')}
            aria-expanded={expandedCards.sme}
            className="w-full px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'مشاريع الجبل الأخضر والقرى (عينة)' : 'Jebel Akhdar & Rural Crafts (Sample)'}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr
                    ? 'استلام مباشر من القرية أو ترتيب التوصيل مباشرة مع الحرفي'
                    : 'Village pickup or delivery arranged directly with the artisan'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {isAr ? '٣ عينات' : '3 Samples'}
              </span>
              {expandedCards.sme ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              )}
            </div>
          </button>

          {expandedCards.sme && (
            <div className="px-4 pb-4 pt-2.5 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-2 bg-white dark:bg-[#151C1E]">
              {featuredRuralSmes.map((sme) => {
                const reserved = isReserved(sme.id);
                return (
                  <div
                    key={sme.id}
                    className="p-3 rounded-xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? sme.nameAr : sme.nameEn}
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#B56E37]/15 text-[#8B4E20] dark:bg-[#B56E37]/25 dark:text-[#E4B887] text-[10px] font-semibold">
                          <span>{isAr ? 'عرض تجريبي' : 'Sample listing'}</span>
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                        {isAr ? sme.artisanAr : sme.artisanEn} · {isAr ? sme.villageAr : sme.villageEn}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-end font-mono tabular-nums">
                        <div className="text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {formatOmr(sme.priceOmr)} {currency}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onAddBookingToPlan({
                            id: sme.id,
                            type: 'sme',
                            titleEn: sme.nameEn,
                            titleAr: sme.nameAr,
                            subtitleEn: `${sme.artisanEn} · ${sme.pickupDeliveryOptionsEn[0]}`,
                            subtitleAr: `${sme.artisanAr} · ${sme.pickupDeliveryOptionsAr[0]}`,
                            priceOmr: sme.priceOmr,
                            originalPriceOmr: sme.priceOmr,
                            imageUrl: sme.imageUrl,
                          })
                        }
                        className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          reserved
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/50'
                            : 'bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white'
                        }`}
                      >
                        {reserved ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <ShoppingBag className="w-3 h-3" />
                        )}
                        <span>
                          {reserved
                            ? isAr
                              ? 'محفوظ في رحلتي'
                              : 'Saved in my trip'
                            : isAr
                              ? 'حفظ في رحلتي'
                              : 'Save to my trip'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stays & Oman Flights (External Compare Links) */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('stays')}
            aria-expanded={expandedCards.stays}
            className="w-full px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#B56E37]/15 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center shrink-0">
                <Hotel className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'مقارنة الفنادق ورحلات الطيران' : 'Compare Stays & Oman Flights'}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr
                    ? `${primaryDestinationAr} · ~${formatOmr(nightlyStayTargetOmr)} ر.ع/ليلة`
                    : `${primaryDestinationEn} · Target ~${formatOmr(nightlyStayTargetOmr)} OMR/night`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {formatOmr(accommodationBudgetOmr)} {currency}
              </span>
              {expandedCards.stays ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6]" />
              )}
            </div>
          </button>

          {expandedCards.stays && (
            <div className="px-4 pb-4 pt-3 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-2.5 bg-white dark:bg-[#151C1E]">
              <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                {isAr
                  ? `بناءً على ميزانية الإقامة (~${formatOmr(nightlyStayTargetOmr)} ر.ع/ليلة) لوجهة ${primaryDestinationAr}:`
                  : `Tailored to your ~${formatOmr(nightlyStayTargetOmr)} OMR/night stay budget for ${primaryDestinationEn}:`}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={stayLinks.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-semibold transition-colors text-center sm:whitespace-nowrap"
                >
                  <Hotel className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? 'Booking.com' : 'Compare on Booking.com'}</span>
                  <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                </a>

                <a
                  href={stayLinks.agodaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#0E4D52]/30 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/35 dark:bg-[#146B72]/20 dark:hover:bg-[#146B72]/35 dark:text-[#9BE2E6] text-xs font-semibold transition-colors text-center sm:whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? 'أسعار Agoda' : 'Compare on Agoda'}</span>
                </a>

                <a
                  href={stayLinks.flightsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 hover:bg-[#B56E37]/18 text-[#8B4E20] dark:border-[#E4B887]/35 dark:bg-[#B56E37]/20 dark:hover:bg-[#B56E37]/30 dark:text-[#E4B887] text-xs font-semibold transition-colors text-center sm:whitespace-nowrap"
                >
                  <Plane className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? 'رحلات مسقط / صلالة' : 'Check Muscat/Salalah Flights'}</span>
                </a>
              </div>
              <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {isAr ? 'اسأل المزود مباشرة.' : 'Ask the provider directly.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
