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
  SadeeqGemRecommendation,
  ShopCategoryId,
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
  totalDays: number;
  hasFourByFourNeeded: boolean;
  gems: SadeeqGemRecommendation[];
  accommodationBudgetOmr: number;
  tripItems: TripPlanItem[];
  onAddBookingToPlan: (item: Omit<TripPlanItem, 'quantity'>) => void;
  onSyncRentalEstimate?: (newRentalTotalOmr: number, requires4x4: boolean) => void;
  onOpenShopLocal?: (category?: ShopCategoryId) => void;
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
  totalDays,
  hasFourByFourNeeded,
  gems,
  accommodationBudgetOmr,
  tripItems,
  onAddBookingToPlan,
  onSyncRentalEstimate,
  onOpenShopLocal,
}: PreArrivalPartnerBookingsProps) {
  const isAr = lang === 'ar';
  const currency = isAr ? 'ر.ع' : 'OMR';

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
      <div>
        <h3 className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
          {isAr ? 'خيارات استئجار ومعدات وحرف مقترحة' : 'Suggested 4x4, Camping & Craft Enquiries'}
        </h3>
        <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
          {isAr
            ? 'اضغط لتوسيع أي خيار أو الانتقال إلى تسوّق محلياً.'
            : 'Expand any option or open Shop Local (approximate sample rates).'}
        </p>
      </div>

      <div className="space-y-2.5">
        {/* 4x4 Fleet */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('fleet')}
            aria-expanded={expandedCards.fleet}
            className="w-full min-h-[48px] px-3 py-2.5 sm:px-4 flex items-center justify-between gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#B56E37]/15 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {isAr ? 'دفع رباعي لهذا المسار (تقريبي)' : '4x4 Option for This Route (Sample)'}
                </div>
                <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeFleet.providerAr : activeFleet.providerEn} ·{' '}
                  {isAr ? activeFleet.vehicleAr : activeFleet.vehicleEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                ~{formatOmr(fleetFinalTotal)} {currency}
              </span>
              {expandedCards.fleet ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C]" />
              )}
            </div>
          </button>

          {expandedCards.fleet && (
            <div className="px-4 pb-4 pt-2 border-t border-[#1D1B18]/8 space-y-2.5 bg-white dark:bg-[#151C1E]">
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
                      className={`w-full text-start p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'border-[#0E4D52] bg-[#0E4D52]/6 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/10 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? fleet.vehicleAr : fleet.vehicleEn}
                        </div>
                        <div className="text-[11px] text-[#8B4E20] dark:text-[#E4B887]">
                          {isAr ? fleet.providerAr : fleet.providerEn}
                        </div>
                      </div>
                      <div className="font-mono text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9] shrink-0">
                        ~{formatOmr(totalRaw)} {currency}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                {onOpenShopLocal && (
                  <button
                    type="button"
                    onClick={() => onOpenShopLocal('guides-4x4')}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 text-[#8B4E20] dark:text-[#E4B887] text-xs font-semibold cursor-pointer"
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
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700/35 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 text-xs font-semibold"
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
                      subtitleEn: `${activeFleet.providerEn}`,
                      subtitleAr: `${activeFleet.providerAr}`,
                      priceOmr: fleetFinalTotal,
                      originalPriceOmr: fleetFinalTotal,
                    })
                  }
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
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
          )}
        </div>

        {/* Camping Gear */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('camping')}
            aria-expanded={expandedCards.camping}
            className="w-full min-h-[48px] px-3 py-2.5 sm:px-4 flex items-center justify-between gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center shrink-0">
                <Tent className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {isAr ? 'معدات التخييم العُماني (عينة)' : 'Omani Camping Kit (Sample)'}
                </div>
                <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? activeCampKit.nameAr : activeCampKit.nameEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                ~{formatOmr(campFinalTotal)} {currency}
              </span>
              {expandedCards.camping ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C]" />
              )}
            </div>
          </button>

          {expandedCards.camping && (
            <div className="px-4 pb-4 pt-2 border-t border-[#1D1B18]/8 space-y-2.5 bg-white dark:bg-[#151C1E]">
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
                      className={`text-start p-3 rounded-xl border space-y-1 cursor-pointer ${
                        selected
                          ? 'border-[#0E4D52] bg-[#0E4D52]/6 dark:border-[#5DC2C9]'
                          : 'border-[#1D1B18]/10 bg-[#FBF9F5] dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {isAr ? kit.nameAr : kit.nameEn}
                      </div>
                      <div className="font-mono text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                        ~{formatOmr(kitFinal)} {currency}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                {onOpenShopLocal && (
                  <button
                    type="button"
                    onClick={() => onOpenShopLocal('stays-camps')}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 text-[#8B4E20] dark:text-[#E4B887] text-xs font-semibold cursor-pointer"
                  >
                    <Tent className="w-3.5 h-3.5" />
                    <span>{isAr ? 'مخيمات في تسوّق محلياً' : 'Browse Camps on Shop Local'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onAddBookingToPlan({
                      id: campBookingId,
                      type: 'booking',
                      titleEn: `${activeCampKit.nameEn} (${totalDays}d)`,
                      titleAr: `${activeCampKit.nameAr} (${totalDays} يوم)`,
                      subtitleEn: activeCampKit.outfitterEn,
                      subtitleAr: activeCampKit.outfitterAr,
                      priceOmr: campFinalTotal,
                      originalPriceOmr: campFinalTotal,
                    })
                  }
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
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
          )}
        </div>

        {/* Shop Local Featured Rural Crafts */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('sme')}
            aria-expanded={expandedCards.sme}
            className="w-full min-h-[48px] px-3 py-2.5 sm:px-4 flex items-center justify-between gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0E4D52]/10 dark:bg-[#146B72]/30 text-[#0E4D52] dark:text-[#5DC2C9] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {isAr ? 'مشاريع الجبل الأخضر والقرى (عينة)' : 'Jebel Akhdar & Rural Crafts (Sample)'}
                </div>
                <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr
                    ? 'تصفح المنتجات واحجزها عبر واتساب'
                    : 'Browse items and ask makers directly on WhatsApp'}
                </div>
              </div>
            </div>
            {expandedCards.sme ? (
              <ChevronUp className="w-4 h-4 text-[#5C554C] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#5C554C] shrink-0" />
            )}
          </button>

          {expandedCards.sme && (
            <div className="px-4 pb-4 pt-2.5 border-t border-[#1D1B18]/8 space-y-2 bg-white dark:bg-[#151C1E]">
              {featuredRuralSmes.map((sme) => (
                <div
                  key={sme.id}
                  className="p-3 rounded-xl border border-[#1D1B18]/10 bg-[#FBF9F5] dark:bg-[#1B2326] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                      {isAr ? sme.nameAr : sme.nameEn}
                    </div>
                    <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] truncate">
                      {isAr ? sme.artisanAr : sme.artisanEn} · {formatOmr(sme.priceOmr)} {currency}
                    </div>
                  </div>
                  {onOpenShopLocal && (
                    <button
                      type="button"
                      onClick={() => onOpenShopLocal(sme.shopCategory)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0E4D52] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'فتح' : 'Open'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stays & Oman Flights */}
        <div className="rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 bg-[#FBF9F5] dark:bg-[#1B2326] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleCard('stays')}
            aria-expanded={expandedCards.stays}
            className="w-full min-h-[48px] px-3 py-2.5 sm:px-4 flex items-center justify-between gap-3 text-start hover:bg-[#EFE9DF]/60 dark:hover:bg-[#222C30] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#B56E37]/15 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center shrink-0">
                <Hotel className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {isAr ? 'مقارنة الفنادق ورحلات الطيران' : 'Compare Stays & Oman Flights'}
                </div>
                <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] truncate">
                  {isAr ? primaryDestinationAr : primaryDestinationEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {formatOmr(accommodationBudgetOmr)} {currency}
              </span>
              {expandedCards.stays ? (
                <ChevronUp className="w-4 h-4 text-[#5C554C]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5C554C]" />
              )}
            </div>
          </button>

          {expandedCards.stays && (
            <div className="px-4 pb-4 pt-3 border-t border-[#1D1B18]/8 space-y-2.5 bg-white dark:bg-[#151C1E]">
              <div className="flex flex-wrap gap-2">
                <a
                  href={stayLinks.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold"
                >
                  <Hotel className="w-3.5 h-3.5" />
                  <span>{isAr ? 'Booking.com' : 'Compare on Booking.com'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={stayLinks.flightsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#B56E37]/35 bg-[#B56E37]/10 text-[#8B4E20] dark:text-[#E4B887] text-xs font-semibold"
                >
                  <Plane className="w-3.5 h-3.5" />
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
