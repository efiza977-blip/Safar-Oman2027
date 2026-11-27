import type { SadeeqGemRecommendation } from '../types';
import { OMAN_CITIES } from './omanLocations';

export interface SpecializedGuidePartner {
  id: string;
  guideNameEn: string;
  guideNameAr: string;
  titleEn: string;
  titleAr: string;
  specialtyEn: string;
  specialtyAr: string;
  regionMatchKeywords: string[];
  dailyRateOmr: number;
  languagesEn: string;
  languagesAr: string;
  licenseBadgeEn: string;
  licenseBadgeAr: string;
  commissionLabelEn: string;
  commissionLabelAr: string;
}

export interface FourByFourFleetPartner {
  id: string;
  providerEn: string;
  providerAr: string;
  vehicleEn: string;
  vehicleAr: string;
  dailyRateOmr: number;
  requires4x4: boolean;
  suitedForEn: string;
  suitedForAr: string;
  highlightsEn: string[];
  highlightsAr: string[];
  commissionLabelEn: string;
  commissionLabelAr: string;
}

export interface CampingOutfitterKit {
  id: string;
  outfitterEn: string;
  outfitterAr: string;
  nameEn: string;
  nameAr: string;
  suitedForEn: string;
  suitedForAr: string;
  baseTripOmr: number;
  dailyAddonOmr: number;
  gearIncludedEn: string[];
  gearIncludedAr: string[];
  commissionLabelEn: string;
  commissionLabelAr: string;
}

export const SPECIALIZED_OMANI_GUIDES: SpecializedGuidePartner[] = [
  {
    id: 'guide-jebel-mountain',
    guideNameEn: 'Tariq Al-Riyami',
    guideNameAr: 'طارق الريامي',
    titleEn: 'Certified Jebel Akhdar Mountain Guide',
    titleAr: 'مرشد جبلي معتمد في الجبل الأخضر',
    specialtyEn: 'Terraced village walks, falaj trails, Wakan climbs & canyon rope safety.',
    specialtyAr: 'مسارات القرى الجبلية والأفلاج، قرية وكان، وسلامة الأودية الجبلية.',
    regionMatchKeywords: ['jebel', 'akhdar', 'shams', 'wakan', 'awf', 'misfat', 'hamra'],
    dailyRateOmr: 28,
    languagesEn: 'Arabic · English · German',
    languagesAr: 'العربية · الإنجليزية · الألمانية',
    licenseBadgeEn: 'MoHT Licensed #OM-418',
    licenseBadgeAr: 'مرخص من وزارة التراث والسياحة',
    commissionLabelEn: '15% Referral Commission',
    commissionLabelAr: 'عمولة إحالة ١٥٪',
  },
  {
    id: 'guide-female-nizwa',
    guideNameEn: 'Salma Al-Kindi',
    guideNameAr: 'سلمى الكندي',
    titleEn: 'Female-Only Nizwa Cultural Guide',
    titleAr: 'مرشدة ثقافية خاصة للسيدات في نزوى',
    specialtyEn: 'Women-only & family souq tours, Bahla pottery studios, mosque etiquette & local kitchens.',
    specialtyAr: 'جولات خاصة للنساء والعائلات في سوق نزوى وورش بهلاء والبيوت العُمانية.',
    regionMatchKeywords: ['nizwa', 'bahla', 'muscat', 'hoota', 'souq', 'mosque'],
    dailyRateOmr: 26,
    languagesEn: 'Arabic · English · French',
    languagesAr: 'العربية · الإنجليزية · الفرنسية',
    licenseBadgeEn: 'MoHT Licensed #OM-602',
    licenseBadgeAr: 'مرخصة من وزارة التراث والسياحة',
    commissionLabelEn: '15% Referral Commission',
    commissionLabelAr: 'عمولة إحالة ١٥٪',
  },
  {
    id: 'guide-khareef-wildlife',
    guideNameEn: 'Mazin Al-Shanfari',
    guideNameAr: 'مازن الشنفري',
    titleEn: 'Salalah Khareef Wildlife Specialist',
    titleAr: 'أخصائي الحياة البرية والخريف في صلالة',
    specialtyEn: 'Dhofar frankincense wadis, Wadi Darbat cascades, birding & Empty Quarter tracks.',
    specialtyAr: 'أودية اللبان بظفار وشلالات وادي دربات ومراقبة الطيور والربع الخالي.',
    regionMatchKeywords: ['salalah', 'darbat', 'dhofar', 'empty', 'quarter', 'mirbat'],
    dailyRateOmr: 30,
    languagesEn: 'Arabic · English',
    languagesAr: 'العربية · الإنجليزية',
    licenseBadgeEn: 'Dhofar Eco-Certified #OM-295',
    licenseBadgeAr: 'مرشد بيئي معتمد بظفار',
    commissionLabelEn: '15% Referral Commission',
    commissionLabelAr: 'عمولة إحالة ١٥٪',
  },
  {
    id: 'guide-wahiba-canyon',
    guideNameEn: 'Hamza Al-Harthy',
    guideNameAr: 'حمزة الحارثي',
    titleEn: 'Wahiba & Wadi Canyon 4x4 Expedition Lead',
    titleAr: 'قائد رحلات الدفع الرباعي لوهيبة والأودية',
    specialtyEn: 'Dune deflation, desert stargazing, Wadi Shab/Tiwi swim leads & Wadi Bani Khalid.',
    specialtyAr: 'عبور كثبان وهيبة وتنسيم الإطارات ومسارات وادي شاب وطيوي وبني خالد.',
    regionMatchKeywords: ['wahiba', 'shab', 'tiwi', 'khalid', 'sur', 'arbeieen', 'jinz'],
    dailyRateOmr: 34,
    languagesEn: 'Arabic · English',
    languagesAr: 'العربية · الإنجليزية',
    licenseBadgeEn: 'Off-Road Rescue Certified',
    licenseBadgeAr: 'معتمد لإنقاذ الصحراء والأودية',
    commissionLabelEn: '15% Referral Commission',
    commissionLabelAr: 'عمولة إحالة ١٥٪',
  },
];

export const FOUR_BY_FOUR_FLEET_PARTNERS: FourByFourFleetPartner[] = [
  {
    id: 'fleet-majan-prado',
    providerEn: 'Majan 4x4 Fleet Muscat',
    providerAr: 'أسطول مجان للدفع الرباعي — مسقط',
    vehicleEn: 'Toyota Land Cruiser Prado 4x4 (Low-Range 4L)',
    vehicleAr: 'تويوتا لاندكروزر برادو ٤×٤ (دبل ثقيل 4L)',
    dailyRateOmr: 36,
    requires4x4: true,
    suitedForEn: 'Birkat Al Mouz checkpoint, Wadi Bani Awf & Jebel Shams',
    suitedForAr: 'معتمد لنقطة بركة الموز ووادي بني عوف وجبل شمس',
    highlightsEn: ['4L Gear Verified', 'Muscat Airport Pickup', '300 km/day + Recovery Kit'],
    highlightsAr: ['مجهز بدبل 4L', 'استلام من مطار مسقط', '٣٠٠ كم/يوم + حقيبة سحب'],
    commissionLabelEn: '12% Affiliate Commission',
    commissionLabelAr: 'عمولة شريك ١٢٪',
  },
  {
    id: 'fleet-seeb-hilux',
    providerEn: 'Al-Seeb Overland Rentals',
    providerAr: 'السيب لتأجير سيارات المغامرات',
    vehicleEn: 'Toyota Hilux Double-Cab 4x4 Overland',
    vehicleAr: 'تويوتا هايلكس غمارتين ٤×٤ مجهز للتخييم',
    dailyRateOmr: 28,
    requires4x4: true,
    suitedForEn: 'Wahiba Sands, Wadi Al Arbeieen & rugged mountain tracks',
    suitedForAr: 'رمال وهيبة ووادي الأربعين والطرق الوعرة',
    highlightsEn: ['Air Compressor Included', 'Roof Rack Ready', 'Unlimited Km Option'],
    highlightsAr: ['منفاخ هواء للإطارات', 'حامل سقف للرحلات', 'تأمين شامل للطرق'],
    commissionLabelEn: '10% Affiliate Commission',
    commissionLabelAr: 'عمولة شريك ١٠٪',
  },
  {
    id: 'fleet-muscat-sedan',
    providerEn: 'Muscat Coastal Fleet',
    providerAr: 'أسطول مسقط الساحلي',
    vehicleEn: 'Fuel-Efficient 2WD Sedan (Paved Routes)',
    vehicleAr: 'سيارة صالون اقتصادية 2WD (للطرق المعبدة)',
    dailyRateOmr: 14.5,
    requires4x4: false,
    suitedForEn: 'Muscat, Nizwa, Al Hoota Cave, Wadi Shab & Sur highway',
    suitedForAr: 'مسقط، نزوى، كهف الهوتة، وادي شاب وطريق صور الساحلي',
    highlightsEn: ['Free Muscat Hotel Drop', 'High AC Efficiency', '2WD Highway Loop'],
    highlightsAr: ['توصيل مجاني لفندق مسقط', 'تكييف قوي للصيف', 'مثالية للطرق المعبدة'],
    commissionLabelEn: '10% Affiliate Commission',
    commissionLabelAr: 'عمولة شريك ١٠٪',
  },
];

export const CAMPING_OUTFITTER_KITS: CampingOutfitterKit[] = [
  {
    id: 'camp-wahiba-expedition',
    outfitterEn: 'Omani Overland Gear (Al Khoudh, Muscat)',
    outfitterAr: 'معدات أوفرلاند عُمان (الخوض، مسقط)',
    nameEn: 'Full Desert & Mountain Camping Kit (Wahiba / Jebel Shams)',
    nameAr: 'طقم التخييم الصحراوي والجبلي المتكامل (وهيبة / جبل شمس)',
    suitedForEn: 'Built for Wahiba Sands dunes & cool 2,000m Jebel Shams nights',
    suitedForAr: 'مصمم لكثبان رمال وهيبة وليالي جبل شمس الباردة',
    baseTripOmr: 24,
    dailyAddonOmr: 4,
    gearIncludedEn: [
      '4-Season Windproof Tent',
      '-5°C Thermal Sleeping Bags (x2)',
      'Portable Gas Stove + Dallah Kettle',
      'Sand Recovery Tracks & 8T Tow Strap',
    ],
    gearIncludedAr: [
      'خيمة مقاومة للرياح والأمطار',
      'أكياس نوم حرارية (-٥ درجة)',
      'موقد غاز محمول + إبريق قهوة',
      'ألواح إنقاذ للرمال + حبل سحب ٨ طن',
    ],
    commissionLabelEn: '12% Affiliate Commission',
    commissionLabelAr: 'عمولة شريك ١٢٪',
  },
  {
    id: 'camp-wadi-duo',
    outfitterEn: 'Batinah Trail Outfitters',
    outfitterAr: 'تجهيزات مسارات الباطنة',
    nameEn: 'Compact 2-Person Wadi & Beach Camping Kit',
    nameAr: 'طقم تخييم ثنائي خفيف للأودية والشواطئ',
    suitedForEn: 'Ideal for Fins White Beach, Bandar Al Khairan & Wadi Tiwi campsites',
    suitedForAr: 'مثالي لشاطئ فنس وبندر الخيران وتخييم وادي طيوي',
    baseTripOmr: 16,
    dailyAddonOmr: 2.5,
    gearIncludedEn: [
      'Quick-Pitch 2P Dome Tent',
      '2 Insulated Sleeping Pads',
      'Solar Lantern & USB Powerbank',
      'Compact Camping Burner & First-Aid Kit',
    ],
    gearIncludedAr: [
      'خيمة سريعة التركيب لشخصين',
      'مرتبتان عازلتان للحرارة',
      'مصباح شمسي مع شاحن متنقل',
      'موقد رحلات مدمج + حقيبة إسعافات',
    ],
    commissionLabelEn: '12% Affiliate Commission',
    commissionLabelAr: 'عمولة شريك ١٢٪',
  },
];

const PLACE_KEYWORD_TO_CITY_ID: { keywords: string[]; cityId: string }[] = [
  { keywords: ['tiwi', 'shab', 'طيوي', 'شاب'], cityId: 'wadi-shab-tiwi' },
  { keywords: ['akhdar', 'saiq', 'al ayn', 'الأخضر', 'سيق', 'العين'], cityId: 'jebel-akhdar' },
  { keywords: ['shams', 'balcony', 'شمس', 'الشرفة'], cityId: 'jebel-shams' },
  { keywords: ['hoota', 'hamra', 'misfat', 'الهوتة', 'الحمراء', 'مسفاة'], cityId: 'al-hamra-hoota' },
  { keywords: ['nizwa', 'نزوى'], cityId: 'nizwa' },
  { keywords: ['bahla', 'بهلاء'], cityId: 'bahla' },
  { keywords: ['wahiba', 'bidiyah', 'sharqiya', 'وهيبة', 'بدية'], cityId: 'wahiba-bidiyah' },
  { keywords: ['khalid', 'mukal', 'خالد', 'مقل'], cityId: 'wadi-bani-khalid' },
  { keywords: ['awf', 'rustaq', 'bilad sayt', 'عوف', 'الرستاق', 'بلد سيت'], cityId: 'rustaq' },
  { keywords: ['nakhal', 'thawwarah', 'نخل', 'الثوارة'], cityId: 'nakhal' },
  { keywords: ['wakan', 'وكان'], cityId: 'wakan' },
  { keywords: ['arbeieen', 'الأربعين'], cityId: 'wadi-al-arbeieen' },
  { keywords: ['bimmah', 'fins', 'quriyat', 'هوية نجم', 'فنس', 'قريات'], cityId: 'quriyat-bimmah' },
  { keywords: ['khairan', 'الخيران'], cityId: 'bandar-al-khairan' },
  { keywords: ['daymaniyat', 'barka', 'الديمانيات', 'بركاء'], cityId: 'barka' },
  { keywords: ['jinz', 'sur', 'الحد', 'صور'], cityId: 'sur-ras-al-jinz' },
  { keywords: ['darbat', 'دربات'], cityId: 'wadi-darbat' },
  { keywords: ['salalah', 'mirbat', 'dhofar', 'صلالة', 'مرباط', 'ظفار'], cityId: 'salalah' },
  { keywords: ['empty quarter', 'khali', 'shisr', 'الربع الخالي', 'شصر'], cityId: 'empty-quarter' },
  { keywords: ['khasab', 'musandam', 'خصب', 'مسندم'], cityId: 'khasab' },
  { keywords: ['sohar', 'صحار'], cityId: 'sohar' },
  { keywords: ['ibri', 'عبري'], cityId: 'ibri' },
  { keywords: ['muscat', 'muttrah', 'qurum', 'مسقط', 'مطرح', 'القرم'], cityId: 'muscat-city' },
];

const START_CITY_TO_OMAN_CITY_ID: Record<
  'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar',
  string
> = {
  muscat: 'muscat-city',
  nizwa: 'nizwa',
  sur: 'sur-ras-al-jinz',
  salalah: 'salalah',
  sohar: 'sohar',
};

export interface ResolvedTripWeatherTarget {
  cityId: string;
  matchedPlaceEn: string;
  matchedPlaceAr: string;
}

export function resolveTripLocationsForForecast(
  gems: SadeeqGemRecommendation[],
  excludedGemIds: string[],
  startingCity: 'muscat' | 'nizwa' | 'sur' | 'salalah' | 'sohar'
): ResolvedTripWeatherTarget[] {
  const activeGems = gems.filter((g) => !excludedGemIds.includes(g.id));
  const candidates = activeGems.length > 0 ? activeGems : gems;

  const targets: ResolvedTripWeatherTarget[] = [];
  const seenCityIds = new Set<string>();

  for (const gem of candidates) {
    const haystack = `${gem.id} ${gem.nameEn} ${gem.nameAr} ${gem.governorateEn} ${gem.governorateAr}`.toLowerCase();
    const matched = PLACE_KEYWORD_TO_CITY_ID.find((entry) =>
      entry.keywords.some((kw) => haystack.includes(kw))
    );
    const fallbackId = START_CITY_TO_OMAN_CITY_ID[startingCity] ?? 'muscat-city';
    const cityId = matched?.cityId ?? fallbackId;

    if (!seenCityIds.has(cityId)) {
      seenCityIds.add(cityId);
      const cityDef = OMAN_CITIES.find((c) => c.id === cityId);
      targets.push({
        cityId,
        matchedPlaceEn: gem.nameEn || cityDef?.nameEn || 'Oman',
        matchedPlaceAr: gem.nameAr || cityDef?.nameAr || 'عُمان',
      });
    }
    if (targets.length >= 4) break;
  }

  if (targets.length === 0) {
    const startId = START_CITY_TO_OMAN_CITY_ID[startingCity] ?? 'muscat-city';
    const cityDef = OMAN_CITIES.find((c) => c.id === startId);
    targets.push({
      cityId: startId,
      matchedPlaceEn: cityDef?.nameEn ?? 'Muscat & Muttrah',
      matchedPlaceAr: cityDef?.nameAr ?? 'مسقط ومطرح',
    });
  }

  return targets;
}

export function buildHotelAffiliateLinks(
  destinationEn: string,
  nightlyBudgetOmr: number
): { bookingUrl: string; agodaUrl: string; flightsUrl: string } {
  const cleanDest = destinationEn.replace(/\s*\(.*?\)\s*/g, '').trim() || 'Muscat, Oman';
  const searchDest = `${cleanDest}, Oman`;
  const maxUsdApprox = Math.max(35, Math.round(nightlyBudgetOmr * 2.6));

  const bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(searchDest)}&selected_currency=OMR`;
  const agodaUrl = `https://www.agoda.com/search?textToSearch=${encodeURIComponent(searchDest)}&currency=OMR&priceTo=${maxUsdApprox}`;
  const isSalalah = cleanDest.toLowerCase().includes('salalah') || cleanDest.toLowerCase().includes('dhofar');
  const airportCode = isSalalah ? 'SLL' : 'MCT';
  const flightsUrl = `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights to ${airportCode} Oman`)}`;

  return { bookingUrl, agodaUrl, flightsUrl };
}
