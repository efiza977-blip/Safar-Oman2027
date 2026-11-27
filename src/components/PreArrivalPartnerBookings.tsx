import { useState } from 'react';
import {
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  ExternalLink,
  Hotel,
  Plane,
  ShoppingBag,
  Tent,
} from 'lucide-react';
import type {
  Language,
  MembershipTier,
  SadeeqGemRecommendation,
  TripPlanItem,
} from '../types';
import {
  CAMPING_OUTFITTER_KITS,
  FOUR_BY_FOUR_FLEET_PARTNERS,
  buildHotelAffiliateLinks,
} from '../data/partnerCatalog';
import { SME_PRODUCTS } from '../data/omanData';
import { getSmeDiscountRate } from '../utils/offlineStorage';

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
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

type PartnerStreamCardId = 'fleet' | 'camping' | 'sme' | 'stays';

export function PreArrivalPartnerBookings({
  lang,
  membershipTier,
  totalDays,
  hasFourByFourNeeded,
  gems,
  accommodationBudgetOmr,
  tripItems,
  onAddBookingToPlan,
  onSyncRentalEstimate,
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

  const fleetDiscountRate = membershipTier === 'family' ? 0.2 : 0;
  const campDiscountRate =
    membershipTier === 'family' ? 0.2 : membershipTier === 'plus' ? 0.15 : 0;

  const activeFleet =
    FOUR_BY_FOUR_FLEET_PARTNERS.find((f) => f.id === selectedFleetId) ??
    FOUR_BY_FOUR_FLEET_PARTNERS[0];
  const fleetRawTotal = Number((activeFleet.dailyRateOmr * totalDays).toFixed(3));
  const fleetFinalTotal = Number((fleetRawTotal * (1 - fleetDiscountRate)).toFixed(3));
  const fleetBookingId = `partner-fleet-${activeFleet.id}`;

  const activeCampKit =
    CAMPING_OUTFITTER_KITS.find((c) => c.id === selectedCampKitId) ?? CAMPING_OUTFITTER_KITS[0];
  const campRawTotal = Number(
    (activeCampKit.baseTripOmr + Math.max(0, totalDays - 1) * activeCampKit.dailyAddonOmr).toFixed(3)
  );
  const campFinalTotal = Number((campRawTotal * (1 - campDiscountRate)).toFixed(3));
  const campBookingId = `partner-camp-${activeCampKit.id}`;

  const nightlyStayTargetOmr = Number((accommodationBudgetOmr / Math.max(1, totalDays)).toFixed(3));
  const primaryDestinationEn = gems[0]?.nameEn || gems[0]?.governorateEn || 'Muscat';
  const primaryDestinationAr = gems[0]?.nameAr || gems[0]?.governorateAr || 'مسقط';
  const stayLinks = buildHotelAffiliateLinks(primaryDestinationEn, nightlyStayTargetOmr);

  const smeDiscountRate = getSmeDiscountRate(membershipTier);
  const featuredRuralSmes = SME_PRODUCTS.filter((p) => p.featuredPartner).slice(0, 3);

  return (
    <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
            {isAr ? 'حجوزات الشركاء قبل الوصول' : 'Pre-Arrival Partner Bookings'}
          </h3>
          <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
            {isAr
              ? 'اضغط لتوسيع أي خدمة وحجز الدفع الرباعي أو التخييم أو مقارنة الفنادق والرحلات.'
              : 'Expand any partner card to reserve 4x4 fleets, camping kits, or compare stays & flights.'}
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
                    {isAr ? 'استئجار دفع رباعي لهذا المسار' : 'Rent 4x4 for This Route'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#B56E37]/12 text-[#8B4E20] dark:bg-[#B56E37]/25 dark:text-[#E4B887] text-[10px] font-semibold whitespace-nowrap">
                    {isAr ? 'عمولة ١٠٪–١٢٪' : '10%–12% Affiliate'}
                  </span>
                  {fleetDiscountRate > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono text-[10px] font-bold">
                      -20% Family
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeFleet.providerAr : activeFleet.providerEn} ·{' '}
                  {isAr ? activeFleet.vehicleAr : activeFleet.vehicleEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {formatOmr(fleetFinalTotal)} {currency}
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
                  const totalWithMember = Number((totalRaw * (1 - fleetDiscountRate)).toFixed(3));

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
                          {formatOmr(fleet.dailyRateOmr)} {currency}
                          {isAr ? '/يوم' : '/day'}
                        </div>
                        <div className="font-mono tabular-nums text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {formatOmr(totalWithMember)} {currency}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                <span className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                  {membershipTier === 'family'
                    ? isAr
                      ? 'خصم باقة العائلة ٢٠٪ مطبق تلقائياً.'
                      : 'Safar Family 20% discount applied.'
                    : isAr
                      ? 'اختر مركبة لمزامنة ميزانية الإيجار.'
                      : 'Select provider to sync rental OMR budget.'}
                </span>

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
                      originalPriceOmr: fleetRawTotal,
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
                        ? 'تم الحجز في الخطة'
                        : '4x4 Reserved in Plan'
                      : isAr
                        ? 'احجز الدفع الرباعي لهذا المسار'
                        : 'Rent 4x4 for This Route'}
                  </span>
                </button>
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
                    {isAr ? 'حجز طقم التخييم العُماني' : 'Reserve Omani Camping Kit'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0E4D52]/10 text-[#0E4D52] dark:bg-[#146B72]/35 dark:text-[#5DC2C9] text-[10px] font-semibold whitespace-nowrap">
                    {isAr ? 'عمولة ١٢٪' : '12% Affiliate'}
                  </span>
                  {campDiscountRate > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono text-[10px] font-bold">
                      -{Math.round(campDiscountRate * 100)}%
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeCampKit.nameAr : activeCampKit.nameEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {formatOmr(campFinalTotal)} {currency}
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
                  const kitRaw = Number(
                    (kit.baseTripOmr + Math.max(0, totalDays - 1) * kit.dailyAddonOmr).toFixed(3)
                  );
                  const kitFinal = Number((kitRaw * (1 - campDiscountRate)).toFixed(3));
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
                          {formatOmr(kitFinal)} {currency}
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

              <div className="flex justify-end pt-1">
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
                      originalPriceOmr: campRawTotal,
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
                        ? 'تم حجز طقم التخييم'
                        : 'Camping Kit Reserved'
                      : isAr
                        ? 'حجز طقم التخييم العُماني'
                        : 'Reserve Omani Camping Kit'}
                  </span>
                </button>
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
                    {isAr ? 'مشاريع الجبل الأخضر والقرى' : 'Jebel Akhdar & Rural SMEs'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0E4D52]/10 text-[#0E4D52] dark:bg-[#146B72]/35 dark:text-[#5DC2C9] text-[10px] font-semibold whitespace-nowrap">
                    {isAr ? 'عمولة ١٠٪ · شريك ١٥ ر.ع/ش' : '10% Order + 15.000 OMR/mo Featured'}
                  </span>
                  {smeDiscountRate > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono text-[10px] font-bold">
                      -{Math.round(smeDiscountRate * 100)}%
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr
                    ? 'استلام مباشر من القرى أو توصيل لفندق مسقط'
                    : 'Al Ayn Rosewater, Wadi Bani Habib Honey & Bahla Pottery'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {isAr ? '٣ مختارات' : '3 Crafts'}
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
                const discounted = Number((sme.priceOmr * (1 - smeDiscountRate)).toFixed(3));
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
                          <Crown className="w-2.5 h-2.5 shrink-0" />
                          <span>{isAr ? 'شريك مميز' : 'Featured Partner'}</span>
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                        {isAr ? sme.artisanAr : sme.artisanEn} · {isAr ? sme.villageAr : sme.villageEn}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-end font-mono tabular-nums">
                        {smeDiscountRate > 0 && (
                          <div className="text-[10px] line-through text-[#8E8477]">
                            {formatOmr(sme.priceOmr)} {currency}
                          </div>
                        )}
                        <div className="text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {formatOmr(discounted)} {currency}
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
                            priceOmr: discounted,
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
                              ? 'محجوز بالخطة'
                              : 'Reserved'
                            : isAr
                              ? 'أضف للخطة'
                              : 'Reserve'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* STREAM 5: Global Hotel & Flight Affiliates (4%–8% Commission) */}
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
                    {isAr ? 'مقارنة الفنادق ورحلات الطيران' : 'Stays & Oman Flights (Partner Compare)'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#B56E37]/12 text-[#8B4E20] dark:bg-[#B56E37]/25 dark:text-[#E4B887] text-[10px] font-semibold whitespace-nowrap">
                    {isAr ? 'عمولة ٤٪–٨٪' : '4%–8% Commission'}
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
