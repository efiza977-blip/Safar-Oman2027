import type { SadeeqPlannerResponse } from '../types';

export type StoryPackStopCategory =
  | 'checkpoint'
  | 'terrace'
  | 'rose_craft'
  | 'viewpoint'
  | 'shade';

export interface StoryPackStop {
  id: string;
  order: number;
  category: StoryPackStopCategory;
  nameEn: string;
  nameAr: string;
  timeWindow: string;
  oneLineEn: string;
  oneLineAr: string;
  /** 40-60 word general-knowledge story */
  storyEn: string;
  storyAr: string;
  safetyTipEn: string;
  safetyTipAr: string;
  bestTimeOfDayEn: string;
  bestTimeOfDayAr: string;
  lat: number;
  lng: number;
  source: string;
  isDraft: boolean;
  providerType?: 'guide' | 'fourByFour' | 'stay' | 'camping';
}

export interface HeritageHuntStop extends StoryPackStop {
  clueEn: string;
  clueAr: string;
  points: number;
  stampTitleEn: string;
  stampTitleAr: string;
}

export interface StoryPack {
  id: string;
  placeEn: string;
  placeAr: string;
  regionEn: string;
  regionAr: string;
  requires4x4: boolean;
  introLineEn: string;
  introLineAr: string;
  /** Widely known verified facts summary */
  knownFactsEn: string[];
  knownFactsAr: string[];
  stops: StoryPackStop[];
  huntTitleEn: string;
  huntTitleAr: string;
  huntMottoEn: string;
  huntMottoAr: string;
  huntStops: HeritageHuntStop[];
}

export const JEBEL_AKHDAR_AL_AYN_PACK: StoryPack = {
  id: 'jebel-akhdar-al-ayn',
  placeEn: 'Jebel Akhdar and Al Ayn',
  placeAr: 'الجبل الأخضر والعين',
  regionEn: 'Al Hajar Mountains',
  regionAr: 'جبال الحجر',
  requires4x4: true,
  introLineEn: 'Cool mountain terraces, April damask roses, and crisp highland trails.',
  introLineAr: 'مدرجات جبلية معتدلة وورود جبلية في أبريل ومسارات هادئة.',
  knownFactsEn: [
    'Jebel Akhdar means "Green Mountain" in Arabic.',
    'It sits in the Al Hajar mountain range.',
    'Famous for stone terraced farms and damask roses harvested around April.',
    'The steep road past the police checkpoint is 4x4 only.',
  ],
  knownFactsAr: [
    'يعني اسم الجبل الأخضر الجبل المكسو بالمدرجات الخضراء.',
    'يقع ضمن سلسلة جبال الحجر في سلطنة عُمان.',
    'يشتهر بالمدرجات الزراعية وموسم قطف الورد الجبلي حول شهر أبريل.',
    'الطريق الصاعد بعد نقطة التفتيش مخصص لمركبات الدفع الرباعي فقط.',
  ],
  stops: [
    {
      id: 'stop-checkpoint',
      order: 1,
      category: 'checkpoint',
      nameEn: 'Birkat Al Mouz 4x4 Checkpoint',
      nameAr: 'نقطة فحص الدفع الرباعي ببركة الموز',
      timeWindow: '08:00 – 08:30',
      oneLineEn: 'Gateway where 4x4 access is checked before the climb.',
      oneLineAr: 'بوابة التحقق من الدفع الرباعي قبل صعود الجبل.',
      storyEn:
        'Jebel Akhdar means "Green Mountain" and sits high in the Al Hajar mountains. Because the mountain highway climbs steeply up long mountain grades, only 4x4 vehicles are allowed past the checkpoint. Stop here briefly to confirm your low-range gear and tire readiness before heading up toward the highland plateau.',
      storyAr:
        'يقع الجبل الأخضر في سلسلة جبال الحجر، ويبدأ الصعود إليه عبر طريق جبلي شديد الانحدار، لذا يُسمح بمرور سيارات الدفع الرباعي فقط بعد نقطة التفتيش. توقفي هنا سريعاً للتأكد من جاهزية الدبل الثقيل والمكابح قبل بدء الصعود نحو الهضبة.',
      safetyTipEn: 'Only 4x4 vehicles are permitted past the checkpoint. Check brakes before descending.',
      safetyTipAr: 'يُسمح بمرور سيارات الدفع الرباعي فقط بعد النقطة. تأكد من سلامة المكابح قبل الصعود والنزول.',
      bestTimeOfDayEn: 'Early morning (07:30 – 09:00)',
      bestTimeOfDayAr: 'الصباح الباكر (٧:٣٠ – ٩:٠٠)',
      lat: 22.9278,
      lng: 57.6744,
      source: 'Draft - to verify (coordinates & timing)',
      isDraft: true,
      providerType: 'fourByFour',
    },
    {
      id: 'stop-al-ayn-terraces',
      order: 2,
      category: 'terrace',
      nameEn: 'Al Ayn Terraced Farms Overlook',
      nameAr: 'إطلالة مدرجات قرية العين',
      timeWindow: '09:30 – 11:30',
      oneLineEn: 'Step-cut stone terraces overlooking a quiet mountain valley.',
      oneLineAr: 'مدرجات زراعية حجرية تطل على الوادي الجبلي.',
      storyEn:
        'In the Al Hajar mountains, village farmers shaped steep slopes into terraced farms to grow seasonal fruit and damask roses. Around April, the terraces bloom with fragrant pink rose petals ready for traditional rosewater harvest. Admire the stepped gardens from the public path while respecting family plots.',
      storyAr:
        'في قلب جبال الحجر، شقّ المزارعون مدرجات حجرية على السفوح لزراعة الفواكه والورد الجبلي. وحول شهر أبريل تتفتح هذه المدرجات بزهور الورد الوردية لموسم التقطير التقليدي. استمتعي بالمشهد من الممرات العامة مع احترام خصوصية المزارع الأهلية.',
      safetyTipEn: 'Stay on marked walkways, do not step on terrace walls, and ask before photographing people.',
      safetyTipAr: 'التزم بالممرات المحددة، وتجنب المشي على حواف المدرجات أو التصوير قرب المنازل دون إذن.',
      bestTimeOfDayEn: 'Morning (09:00 – 11:30)',
      bestTimeOfDayAr: 'الصباح (٩:٠٠ – ١١:٣٠)',
      lat: 23.0685,
      lng: 57.6562,
      source: 'Draft - to verify (coordinates & trail notes)',
      isDraft: true,
      providerType: 'guide',
    },
    {
      id: 'stop-midday-shade',
      order: 3,
      category: 'shade',
      nameEn: 'Al Ayn & Plateau Shade Break',
      nameAr: 'استراحة الظل والغداء الجبلي',
      timeWindow: '12:00 – 16:00',
      oneLineEn: 'Indoor lunch, shaded veranda rest, and rose craft chat.',
      oneLineAr: 'استراحة غداء في الظل بعيداً عن شمس الظهيرة.',
      storyEn:
        'Between 12:00 and 16:00, strong sun makes exposed stone paths tiring even at highland elevations. Pause indoors at a local guesthouse terrace or shaded café for warm Omani gahwa, dates, and simple lunch. Local families also prepare dried rosebuds and fragrant mountain rosewater from the spring harvest.',
      storyAr:
        'بين الساعة ١٢:٠٠ و٤:٠٠ عصراً، يكون الجلوس في الظل أو داخل استراحة محلية مريحاً جداً رغم اعتدال الجبل. استمتعي بفنجان قهوة عُمانية وتمر وغداء هادئ، وتعرّفي على صناعة ماء الورد التقليدي الذي يُقطّر من حصاد الربيع.',
      safetyTipEn: 'Midday rule (12:00–16:00): rest indoors or in shade and drink plenty of water.',
      safetyTipAr: 'قاعدة الظهيرة (١٢:٠٠–٤:٠٠): استرح في الظل أو الداخل وأكثر من شرب الماء.',
      bestTimeOfDayEn: 'Midday indoors / shade (12:00 – 16:00)',
      bestTimeOfDayAr: 'الظهيرة في الظل (١٢:٠٠ – ٤:٠٠)',
      lat: 23.0715,
      lng: 57.6651,
      source: 'Draft - to verify (coordinates & venue notes)',
      isDraft: true,
      providerType: 'stay',
    },
    {
      id: 'stop-canyon-viewpoint',
      order: 4,
      category: 'viewpoint',
      nameEn: 'Saiq Plateau Rim Viewpoint',
      nameAr: 'مطل حافة هضبة سيق الجبلية',
      timeWindow: '16:30 – 18:15',
      oneLineEn: 'Late afternoon canyon views as the Al Hajar light cools.',
      oneLineAr: 'إطلالة مسائية على الأخاديد الجبلية مع انكسار الشمس.',
      storyEn:
        'Late afternoon brings soft golden light across the Al Hajar canyon walls and terraced villages below. Cooler mountain air settles quickly once the sun dips behind the ridge, making this a calm time for family photos along fenced viewing areas before driving back down carefully in low gear.',
      storyAr:
        'في آخر العصر تنكسر أشعة الشمس على أخاديد جبال الحجر والقرى المعلقة أسفل الهضبة. وتنخفض الحرارة سريعاً مع اقتراب الغروب، مما يجعله وقتاً جميلاً للتأمل من نقاط المشاهدة الآمنة قبل النزول بهدوء على الغيار الثقيل.',
      safetyTipEn: 'Keep clear of unfenced cliff edges, bring a light jacket, and use low gear driving down.',
      safetyTipAr: 'ابتعد عن الحواف غير المسوّرة، واحمل سترة خفيفة، واستخدم الغيار الثقيل أثناء النزول.',
      bestTimeOfDayEn: 'Late afternoon (16:30 – 18:00)',
      bestTimeOfDayAr: 'آخر العصر (٤:٣٠ – ٦:٠٠)',
      lat: 23.0731,
      lng: 57.6694,
      source: 'Draft - to verify (coordinates & viewpoint)',
      isDraft: true,
      providerType: 'camping',
    },
  ],
  huntTitleEn: 'Jebel Akhdar & Al Ayn Heritage Hunt',
  huntTitleAr: 'رحلة الاستكشاف التراثية — الجبل الأخضر والعين',
  huntMottoEn: 'Look, learn, leave it as you found it.',
  huntMottoAr: 'انظر، تعلّم، واترك المكان كما وجدته.',
  huntStops: [
    {
      id: 'hunt-gate-4x4',
      order: 1,
      category: 'checkpoint',
      nameEn: 'Mountain Gateway Sign',
      nameAr: 'بوابة صعود الجبل الأخضر',
      timeWindow: 'Stop 1',
      oneLineEn: 'Spot the 4x4 checkpoint sign at the mountain base.',
      oneLineAr: 'تعرّف على لوحة اشتراط الدفع الرباعي عند البوابة.',
      storyEn:
        'Before climbing the Al Hajar slopes to Jebel Akhdar ("Green Mountain"), every traveler pauses at the 4x4 checkpoint. This rule protects drivers on steep bends where standard 2WD cars can overheat when climbing or lose brake grip on the long descent.',
      storyAr:
        'قبل صعود منحدرات جبال الحجر نحو الجبل الأخضر، يتوقف جميع المسافرين عند نقطة التحقق من الدفع الرباعي. يساعد هذا النظام على حماية السائقين في المنعطفات الشديدة أثناء الصعود والنزول الطويل.',
      safetyTipEn: 'Park safely in designated bays only; stay inside your vehicle lane near traffic.',
      safetyTipAr: 'أوقف السيارة في المواقف المخصصة فقط وانتبه لحركة المرور.',
      bestTimeOfDayEn: 'Morning (07:30 – 09:30)',
      bestTimeOfDayAr: 'الصباح (٧:٣٠ – ٩:٣٠)',
      lat: 22.9278,
      lng: 57.6744,
      source: 'Draft - to verify (exact bay coordinates)',
      isDraft: true,
      clueEn: 'Find the 4x4-only signboard before the mountain road climbs.',
      clueAr: 'ابحث عن اللوحة الإرشادية التي توضح اشتراط الدفع الرباعي قبل الصعود.',
      points: 5,
      stampTitleEn: 'Green Mountain Gate Stamp',
      stampTitleAr: 'ختم بوابة الجبل الأخضر',
    },
    {
      id: 'hunt-al-ayn-roses',
      order: 2,
      category: 'terrace',
      nameEn: 'Al Ayn Rose & Farm Terraces',
      nameAr: 'مدرجات قرية العين',
      timeWindow: 'Stop 2',
      oneLineEn: 'Spot the layered stone terraces carved into the hillside.',
      oneLineAr: 'تأمّل المدرجات الحجرية المنحوتة على سفح الجبل.',
      storyEn:
        'These terraced farms capture precious mountain rainwater and shade soil for pomegranates, walnuts, and damask roses. Around April, petals are picked early in the morning before midday warmth fades their scent. Simply observing from the footpath helps preserve fragile stone terrace walls.',
      storyAr:
        'تحفظ هذه المدرجات الجبلية مياه الأمطار وتزرع عليها أشجار الرمان والجوز والورد الجبلي. وحول شهر أبريل تُقطف بتلات الورد في الصباح الباكر قبل اشتداد الشمس. المشاهدة من الممرات العامة تحافظ على الجدران الحجرية.',
      safetyTipEn: 'Do not pick roses, touch crops, or climb private terrace walls.',
      safetyTipAr: 'يُمنع قطف الورد أو لمس المحاصيل أو التسلق على جدران المدرجات الخاصة.',
      bestTimeOfDayEn: 'Morning (09:00 – 11:30)',
      bestTimeOfDayAr: 'الصباح (٩:٠٠ – ١١:٣٠)',
      lat: 23.0685,
      lng: 57.6562,
      source: 'Draft - to verify (public lookout coordinates)',
      isDraft: true,
      clueEn: 'Count three stone terrace levels from the main Al Ayn village lookout.',
      clueAr: 'عدّ ثلاث مستويات من المدرجات الحجرية من نقطة المشاهدة العامة في قرية العين.',
      points: 5,
      stampTitleEn: 'Al Ayn Terraces Stamp',
      stampTitleAr: 'ختم مدرجات العين',
    },
    {
      id: 'hunt-rose-distillery',
      order: 3,
      category: 'rose_craft',
      nameEn: 'Mountain Rosewater Tradition Spot',
      nameAr: 'تراث تقطير ماء الورد الجبلي',
      timeWindow: 'Stop 3',
      oneLineEn: 'Learn how spring rose harvests become fragrant rosewater.',
      oneLineAr: 'تعرّف على طريقة استخلاص ماء الورد من حصاد الربيع.',
      storyEn:
        'Damask roses harvested around April are gently steamed in traditional village workshops to make aromatic Omani rosewater used in sweets, coffee, and hospitality. Look at the clay pots or copper stills displayed by local hosts, and listen to how seasonal weather shapes each harvest.',
      storyAr:
        'تُقطّر أزهار الورد الجبلي التي تُحصد حول أبريل في ورش تقليدية لإنتاج ماء الورد العُماني المستخدم في الحلوى والقهوة والضيافة. شاهد الأواني التقليدية من مسافة آمنة واستمع لقصة الموسم دون لمس المعدات الساخنة.',
      safetyTipEn: 'Never touch hot distillation pots or enter private workshops without invitation.',
      safetyTipAr: 'لا تلمس أواني التقطير الساخنة ولا تدخل الورش الخاصة دون إذن.',
      bestTimeOfDayEn: 'Shaded midday (12:00 – 15:30)',
      bestTimeOfDayAr: 'وقت الظهيرة المظلل (١٢:٠٠ – ٣:٣٠)',
      lat: 23.0715,
      lng: 57.6651,
      source: 'Draft - to verify (village marker coordinates)',
      isDraft: true,
      clueEn: 'Spot a traditional clay vessel or rosewater display in the village shade.',
      clueAr: 'ابحث عن إناء تقليدي أو عرض لماء الورد في المنطقة المظللة بالقرية.',
      points: 5,
      stampTitleEn: 'April Rose Heritage Stamp',
      stampTitleAr: 'ختم تراث الورد الجبلي',
    },
    {
      id: 'hunt-plateau-outlook',
      order: 4,
      category: 'viewpoint',
      nameEn: 'Al Hajar Rim Panorama',
      nameAr: 'بانوراما حافة جبال الحجر',
      timeWindow: 'Stop 4',
      oneLineEn: 'Take in the wide canyon horizon from the fenced terrace.',
      oneLineAr: 'شاهد امتداد جبال الحجر من نقطة المشاهدة المسوّرة.',
      storyEn:
        'Standing along the high Al Hajar rim lets you see how villages tuck onto narrow ledges between sheer limestone cliffs. Taking only memories and photos while keeping trails spotless ensures future visitors experience the same quiet mountain air.',
      storyAr:
        'تُظهر الإطلالة من حافة جبال الحجر كيف تتوزع القرى الجبلية على الحواف الصخرية بين الأخاديد العميقة. الاكتفاء بالمشاهدة والتصوير وترك المسارات نظيفة يحفظ جمال الجبل للجميع.',
      safetyTipEn: 'Stay strictly behind safety rails and carry all litter back with you.',
      safetyTipAr: 'ابقَ خلف الحواجز الآمنة واحتفظ بأي مخلفات معك حتى مغادرة الجبل.',
      bestTimeOfDayEn: 'Late afternoon (16:30 – 18:00)',
      bestTimeOfDayAr: 'آخر العصر (٤:٣٠ – ٦:٠٠)',
      lat: 23.0731,
      lng: 57.6694,
      source: 'Draft - to verify (rim coordinates)',
      isDraft: true,
      clueEn: 'Locate the fenced canyon viewing terrace overlooking the mountain valley.',
      clueAr: 'ابحث عن شرفة المشاهدة المسوّرة المطلة على الوادي الجبلي.',
      points: 5,
      stampTitleEn: 'Al Hajar Horizon Stamp',
      stampTitleAr: 'ختم أفق جبال الحجر',
    },
  ],
};

export const STORY_PACKS: StoryPack[] = [JEBEL_AKHDAR_AL_AYN_PACK];

/**
 * Builds a complete, honest local demo Sadeeqti plan for Jebel Akhdar and Al Ayn
 * using the user's selected budget, days, and vehicle plan (works 100% offline).
 */
export function buildJebelAkhdarDemoPlan(params: {
  budgetOmr: number;
  days: number;
  hasFourByFour: boolean;
  isRental: boolean;
  rentalCostOmr: number;
}): SadeeqPlannerResponse {
  const safeDays = Math.max(1, Math.min(14, Math.round(params.days || 2)));
  const ceiling = Math.max(10, Math.round(params.budgetOmr || 180));

  const fourByFourOmr = params.isRental
    ? Math.min(Math.round(ceiling * 0.3), Math.max(0, Math.round(params.rentalCostOmr || 40)))
    : 0;
  const remaining = Math.max(10, ceiling - fourByFourOmr);
  const accommodationOmr = Math.round(remaining * 0.45);
  const baqalaFoodOmr = Math.round(remaining * 0.25);
  const tourGuideOmr = Math.round(remaining * 0.15);
  const activitiesAndEntryOmr = Math.max(0, remaining - accommodationOmr - baqalaFoodOmr - tourGuideOmr);

  const dayList = Array.from({ length: Math.min(safeDays, 3) }, (_, idx) => {
    const dayNumber = idx + 1;
    const dayCost = Number((ceiling / Math.min(safeDays, 3)).toFixed(3));
    return {
      dayNumber,
      regionEn: 'Jebel Akhdar & Al Ayn (Draft - to verify)',
      regionAr: 'الجبل الأخضر والعين (مسودة - للتحقق)',
      themeEn:
        dayNumber === 1
          ? 'Mountain Ascent, Al Ayn Terraces & Shade Rest'
          : 'Village Paths, Rose Heritage & Rim Viewpoint',
      themeAr:
        dayNumber === 1
          ? 'صعود الجبل ومدرجات العين واستراحة الظل'
          : 'ممرات القرية وتراث الورد وإطلالة الحافة',
      peacefulDaysEn: 'Typical quiet window: Sun–Tue mornings (Draft - to verify)',
      peacefulDaysAr: 'الأوقات الأهدأ عادةً: صباح الأحد–الثلاثاء (مسودة - للتحقق)',
      crowdedDaysEn: 'Busier on Fri–Sat weekends & April rose season (Draft - to verify)',
      crowdedDaysAr: 'أكثر ازدحاماً في عطلة نهاية الأسبوع وموسم أبريل (مسودة - للتحقق)',
      estimatedDayCostOmr: dayCost,
      activities: JEBEL_AKHDAR_AL_AYN_PACK.stops.map((stop) => ({
        timeWindow: stop.timeWindow,
        titleEn: stop.nameEn,
        titleAr: stop.nameAr,
        descriptionEn: stop.oneLineEn,
        descriptionAr: stop.oneLineAr,
        heatSafetyNoteEn: stop.safetyTipEn,
        heatSafetyNoteAr: stop.safetyTipAr,
        estimatedCostOmr: 0,
        isMiddayShaded: stop.category === 'shade',
      })),
    };
  });

  return {
    sadeeqReplyEn: params.hasFourByFour
      ? 'Marhaba! I put together a calm Jebel Akhdar and Al Ayn route for your 4x4, with a midday shade rest from 12:00 to 16:00. Tap any stop to read its story and safety tip.'
      : 'Marhaba! Important note: the steep road past the Birkat Al Mouz checkpoint is 4x4 only. Here is the Jebel Akhdar and Al Ayn plan—please arrange a 4x4 or driver before ascending.',
    sadeeqReplyAr: params.hasFourByFour
      ? 'مرحباً! جهزت لك خطة هادئة للجبل الأخضر والعين تناسب سيارتك الدفع الرباعي، مع استراحة ظل من ١٢:٠٠ إلى ٤:٠٠ عصراً. اضغطي على أي محطة لقراءة القصة ونصيحة السلامة.'
      : 'مرحباً! تنبيه مهم: الطريق بعد نقطة بركة الموز مخصص للدفع الرباعي فقط. إليك خطة الجبل الأخضر والعين، ويُرجى توفير سيارة دفع رباعي أو سائق قبل الصعود.',
    titleEn: 'Jebel Akhdar & Al Ayn · Mountain Terraces (Draft)',
    titleAr: 'الجبل الأخضر والعين · المدرجات الجبلية (مسودة)',
    summaryEn:
      'Cool Al Hajar mountain terraces, April damask rose craft traditions, and safe 12:00–16:00 midday shade pacing. Exact distances and times marked Draft - to verify.',
    summaryAr:
      'مدرجات جبال الحجر وتراث الورد الجبلي مع حماية ظل الظهيرة ١٢:٠٠–٤:٠٠ عصراً. الأوقات والمسافات التقريبية مسودة للتحقق.',
    recommendedGems: [
      {
        id: 'jebel-akhdar-al-ayn',
        nameEn: 'Jebel Akhdar & Al Ayn',
        nameAr: 'الجبل الأخضر والعين',
        governorateEn: 'Al Hajar Mountains',
        governorateAr: 'جبال الحجر',
        fourByFourRequired: true,
        accessNoteEn: 'Road past Birkat Al Mouz checkpoint is 4x4 only.',
        accessNoteAr: 'الطريق بعد نقطة بركة الموز للدفع الرباعي فقط.',
        whyItFitsMoodEn: 'Terraced farms, cool highland air, and damask roses around April.',
        whyItFitsMoodAr: 'مدرجات زراعية وهواء جبلي لطيف وورد جبلي حول أبريل.',
        insiderTipEn: 'Rest in shade 12:00–16:00 and keep clear of cliff edges.',
        insiderTipAr: 'استرح في الظل من ١٢:٠٠–٤:٠٠ وابتعد عن حواف الجبل.',
        crowdForecast: {
          bestPeacefulDaysEn: 'Sun–Tue mornings (Draft - to verify)',
          bestPeacefulDaysAr: 'صباح الأحد–الثلاثاء (مسودة - للتحقق)',
          peakCrowdedDaysEn: 'Fri–Sat & April rose weekends (Draft - to verify)',
          peakCrowdedDaysAr: 'الجمعة والسبت وموسم أبريل (مسودة - للتحقق)',
          bestTimeWindow: '08:00 – 18:00',
          vibeLabelEn: 'Draft - to verify',
          vibeLabelAr: 'مسودة - للتحقق',
        },
        estimatedCostsOmr: {
          fuelAndFourByFourOmr: fourByFourOmr,
          guideCostOmr: tourGuideOmr,
          entryOrLocalFeeOmr: activitiesAndEntryOmr,
        },
      },
    ],
    budgetAllocation: {
      accommodationOmr,
      fourByFourOmr,
      campingGearOmr: 0,
      tourGuideOmr,
      baqalaFoodOmr,
      activitiesAndEntryOmr,
    },
    guideComparisons: [
      {
        id: 'tier-self',
        tierNameEn: 'Self-Guided Offline Story Pack',
        tierNameAr: 'دليل ذاتي مع باقة القصص',
        dailyRateOmr: 0,
        includesEn: 'Offline stops, safety notes, and Heritage Hunt.',
        includesAr: 'محطات محفوظة وإرشادات سلامة ورحلة استكشاف.',
        recommended: true,
      },
      {
        id: 'tier-local',
        tierNameEn: 'Local Mountain Guide (Draft - to verify)',
        tierNameAr: 'مرشد جبلي محلي (مسودة - للتحقق)',
        dailyRateOmr: 28,
        includesEn: 'Approximate rate; ask the provider directly.',
        includesAr: 'سعر تقريبي؛ تواصل مع المزود مباشرة.',
        recommended: false,
      },
    ],
    days: dayList,
  };
}
