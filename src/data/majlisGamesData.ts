export interface MajlisQuizQuestion {
  id: string;
  tagEn: string;
  tagAr: string;
  promptEn: string;
  promptAr: string;
  imageUrl?: string;
  imageAltEn?: string;
  imageAltAr?: string;
  optionsEn: string[];
  optionsAr: string[];
  correctIndex: number;
  explanationEn: string;
  explanationAr: string;
}

// Game 1: Upgraded "Speak & Act Like a Local" (Omani Dialect & Etiquette)
export const SPEAK_LIKE_LOCAL_QUESTIONS: MajlisQuizQuestion[] = [
  {
    id: 'dialect-phrases-shlonak',
    tagEn: 'Omani Phrases · Shlonak, Gahwa & Mashkoor',
    tagAr: 'عبارات عُمانية · شلونك، قهوة، ومشكور',
    promptEn:
      'A friendly local in Mutrah greets you with "Shlonak?", offers you "Gahwa", and you reply "Mashkoor". What did you just exchange?',
    promptAr:
      'رحّب بك مضيف في مطرح بقوله "شلونك؟" وقدّم لك "القهوة" فأجبت "مشكور". ما معنى هذا الحوار؟',
    optionsEn: [
      '"How are you?", cardamom coffee, and "Thank you"',
      '"Where is the exit?", fresh bread, and "Goodbye"',
      '"How much is this?", bottled water, and "Too expensive"',
      '"Turn left", mountain trail, and "Wait here"',
    ],
    optionsAr: [
      '"كيف حالك؟"، القهوة العُمانية بالهيل، و"شكراً لك"',
      '"أين المخرج؟"، الخبز الطازج، و"مع السلامة"',
      '"كم السعر؟"، الماء المعبأ، و"غالٍ جداً"',
      '"انعطف يساراً"، ممر جبلي، و"انتظر هنا"',
    ],
    correctIndex: 0,
    explanationEn:
      '"Shlonak?" (how are you?), "Gahwa" (Omani cardamom-saffron coffee served with dates), and "Mashkoor" (thank you) are three phrases that immediately earn warm smiles across Oman.',
    explanationAr:
      '"شلونك؟" تعني كيف حالك، و"القهوة" هي القهوة العُمانية بالهيل والزعفران مع التمر، و"مشكور" تعني شكراً جزيلاً وتُدخل السرور على قلب مضيفك.',
  },
  {
    id: 'dialect-gahwa-finjan',
    tagEn: 'Gahwa Cup (Finjan) Etiquette',
    tagAr: 'آداب فنجان القهوة العُمانية',
    promptEn:
      'When an Omani host keeps refilling your small handleless coffee cup (finjan), how do you politely signal you have had enough gahwa?',
    promptAr:
      'عندما يستمر المضيف العُماني في صب القهوة داخل الفنجان الصغير، كيف تشير بأدب إلى أنك اكتفيت؟',
    optionsEn: [
      'Gently shake/tilt the empty finjan side-to-side before handing it back',
      'Turn the porcelain cup upside down on the serving tray',
      'Wave both hands across your face without speaking',
      'Leave half the coffee inside and set it on the floor',
    ],
    optionsAr: [
      'هز الفنجان الفارغ بلطف يميناً ويساراً قبل إعادته للمضيف',
      'قلب الفنجان رأساً على عقب فوق الصينية',
      'التلويح باليدين أمام الوجه دون كلام',
      'ترك نصف الفنجان ممتلئاً ووضعه على الأرض',
    ],
    correctIndex: 0,
    explanationEn:
      'In Omani majlis etiquette, a subtle side-to-side shake of the finjan tells your host "Bas, mashkoor" (enough, thank you). Otherwise, hospitality requires pouring another cup.',
    explanationAr:
      'في آداب المجلس العُماني، هز الفنجان هزة خفيفة يميناً ويساراً يعني "بس، مشكور" وإلا فالكرم يقتضي أن يواصل المضيف صب القهوة لك.',
  },
  {
    id: 'dialect-dress-code',
    tagEn: 'Mosque & Village Wadi Etiquette',
    tagAr: 'آداب اللباس في الجامع والأودية',
    promptEn:
      'You plan to visit Sultan Qaboos Grand Mosque in the morning and Wadi Bani Khalid in the afternoon. What dress etiquette shows proper respect in Oman?',
    promptAr:
      'تخطط لزيارة جامع السلطان قابوس الأكبر صباحاً ثم وادي بني خالد عصراً. ما قواعد اللباس المحترمة للثقافة العُمانية؟',
    optionsEn: [
      'Cover shoulders, knees, and hair (women) at the Mosque, plus modest knee-length swim layers at public village wadis',
      'Sleeveless tank tops and short beachwear are fine everywhere once you leave Muscat',
      'Only footwear rules apply; clothing coverage does not matter',
      'Traditional Omani khanjar belts are mandatory for all visitors',
    ],
    optionsAr: [
      'تغطية الكتفين والركبتين والشعر (للنساء) في الجامع، وملابس سباحة محتشمة تغطي الركبتين في الأودية القريبة من القرى',
      'الملابس القصيرة والسباحة المعتادة مناسبة في جميع القرى والأودية',
      'تقتصر القواعد على الأحذية فقط دون اهتمام بستر الجسم',
      'يُشترط ارتداء الخنجر العُماني لجميع الزوار',
    ],
    correctIndex: 0,
    explanationEn:
      'At Sultan Qaboos Grand Mosque, visitors wear loose garments covering wrists and ankles (plus a headscarf for women). At village wadis, wearing a swim tee over knee-length shorts respects local families.',
    explanationAr:
      'في جامع السلطان قابوس الأكبر يُشترط اللباس المحتشم الساتر مع غطاء الرأس للنساء، وفي الأودية القريبة من القرى يُستحسن ارتداء قميص وشورت يغطي الركبة احتراماً للأهالي.',
  },
  {
    id: 'dialect-majlis-shoes',
    tagEn: 'Majlis Threshold Custom',
    tagAr: 'آداب دخول المجلس العُماني',
    promptEn:
      'You are invited inside a traditional carpeted Omani majlis in Al Hamra or Nizwa for dates and halwa. What should you do right at the doorway?',
    promptAr:
      'دُعيت لدخول مجلس عُماني تقليدي مفروش بالسجاد في الحمراء أو نزوى لتناول التمر والحلوى. ماذا تفعل عند الباب؟',
    optionsEn: [
      'Remove your shoes neatly outside the doorway before stepping onto the carpets',
      'Walk straight to the center cushions with dusty hiking boots on',
      'Sit right on top of the brass dallah coffee pot table',
      'Wait outside until sunset before saying hello',
    ],
    optionsAr: [
      'خلع الحذاء بترتيب عند عتبة الباب قبل المشي على السجاد',
      'الدخول بأحذية المشي مباشرة إلى وسط المجلس',
      'الجلوس فوق طاولة دلة القهوة النحاسية',
      'الانتظار في الخارج حتى الغروب قبل إلقاء التحية',
    ],
    correctIndex: 0,
    explanationEn:
      'Guests always remove shoes outside the majlis doorway since everyone sits on clean woven carpets and cushions where dates, fruit, and kahwa are shared.',
    explanationAr:
      'يخلع الضيوف أحذيتهم دائماً عند مدخل المجلس حفاظاً على نظافة السجاد والمساند التي يُقدّم عليها التمر والفواكه والقهوة.',
  },
  {
    id: 'dialect-right-hand',
    tagEn: 'Hospitality & Respectful Exchange',
    tagAr: 'الضيافة والتعامل باليد اليمنى',
    promptEn:
      'When accepting a finjan of gahwa, receiving fresh dates, or paying a local Jebel Akhdar artisan in OMR, which hand should you always use?',
    promptAr:
      'عند استلام فنجان القهوة أو التمر أو تسليم الريالات لحرفي في الجبل الأخضر، أي يد تستخدم دائماً؟',
    optionsEn: [
      'Always use your right hand',
      'Always use your left hand',
      'Toss coins onto the counter without touching hands',
      'Use only your index finger to slide items across',
    ],
    optionsAr: [
      'استخدام اليد اليمنى دائماً',
      'استخدام اليد اليسرى دائماً',
      'رمي النقود على الطاولة دون مناولة',
      'دفع الأشياء بإصبع واحد فقط',
    ],
    correctIndex: 0,
    explanationEn:
      'Offering or receiving gahwa, food, gifts, and OMR notes with your right hand is a timeless Omani courtesy that locals immediately notice and appreciate.',
    explanationAr:
      'الأخذ والعطاء باليد اليمنى في القهوة والطعام والمدفوعات أدب أصيل في عُمان يقدّره الأهالي والحرفيون كثيراً.',
  },
];

// Game 2: New "Guess the Omani Landmark" (Visual Photo Quiz)
export const GUESS_LANDMARK_QUESTIONS: MajlisQuizQuestion[] = [
  {
    id: 'landmark-grand-mosque',
    tagEn: 'Muscat · Sacred Architecture',
    tagAr: 'مسقط · العمارة الإسلامية',
    promptEn: 'Identify this iconic Omani landmark photographed at morning golden hour:',
    promptAr: 'تعرّف على هذا المعلم العُماني الشهير الظاهر في الصورة:',
    imageUrl: '/src/assets/images/landmark_grand_mosque_1795792049827.jpg',
    imageAltEn: 'Grand sandstone mosque in Muscat with patterned golden dome and tall minaret',
    imageAltAr: 'جامع كبير من الحجر الرملي في مسقط بقبة ذهبية مزخرفة ومئذنة شامخة',
    optionsEn: [
      'Sultan Qaboos Grand Mosque',
      'Bahla Fort Courtyard',
      'Salalah Sultan Palace',
      'Mutrah Fish Souq Hall',
    ],
    optionsAr: [
      'جامع السلطان قابوس الأكبر',
      'فناء قلعة بهلاء',
      'قصر الحصن في صلالة',
      'سوق مطرح للأسماك',
    ],
    correctIndex: 0,
    explanationEn:
      'Insider Tip: Sultan Qaboos Grand Mosque welcomes non-Muslim visitors Sun–Thu from 08:00–11:00 AM. Arrive before 08:30 AM for quiet reflection beneath its famous hand-woven prayer carpet and crystal chandelier.',
    explanationAr:
      'نصيحة محلية: يفتح جامع السلطان قابوس الأكبر أبوابه للزوار من الأحد إلى الخميس (٨:٠٠–١١:٠٠ صباحاً)؛ الوصول مبكراً يمنحك أجواء هادئة وإضاءة مثالية.',
  },
  {
    id: 'landmark-nizwa-fort',
    tagEn: 'Al Dakhiliyah · 17th-Century Citadel',
    tagAr: 'الداخلية · حصن تاريخي',
    promptEn: 'Which historic fortress tower overlooking an oasis of date palms is pictured here?',
    promptAr: 'ما اسم هذه القلعة التاريخية المطلة على واحة النخيل في الصورة؟',
    imageUrl: '/src/assets/images/landmark_nizwa_fort_1795792049157.jpg',
    imageAltEn: 'Massive circular sandstone fort tower overlooking lush date palms and Hajar mountains',
    imageAltAr: 'برج دائري ضخم لقلعة أثرية يطل على واحة نخيل وجبال الحجر',
    optionsEn: [
      'Nizwa Fort',
      'Al Mirani Fort',
      'Khasab Harbour Castle',
      'Taqah Coastal Fort',
    ],
    optionsAr: [
      'قلعة نزوى',
      'قلعة الميراني',
      'قلعة خصب الساحلية',
      'حصن طاقة',
    ],
    correctIndex: 0,
    explanationEn:
      'Insider Tip: Nizwa Fort’s 40-meter round tower offers sweeping views across the date oasis. Pair your visit with the traditional Friday morning cattle souq just outside its walls at 07:00 AM.',
    explanationAr:
      'نصيحة محلية: يمنحك برج قلعة نزوى الدائري إطلالة بانورامية على واحة النخيل، ويُفضل زيارتها صباح الجمعة لمزامنتها مع سوق نزوى التقليدي القريب.',
  },
  {
    id: 'landmark-wadi-shab',
    tagEn: 'Al Sharqiyah South · Emerald Canyon',
    tagAr: 'جنوب الشرقية · وادٍ سياحي',
    promptEn: 'Which emerald canyon hike leading to a hidden waterfall cave is shown in this photo?',
    promptAr: 'أي وادٍ عُماني شهير بمياهه الفيروزية وكهف الشلال يظهر في الصورة؟',
    imageUrl: '/src/assets/images/landmark_wadi_shab_1795792049206.jpg',
    imageAltEn: 'Turquoise freshwater pools winding between steep canyon cliffs and date palms',
    imageAltAr: 'برك مياه عذبة فيروزية تمتد بين منحدرات جبلية وأشجار النخيل',
    optionsEn: [
      'Wadi Shab',
      'Wahiba Sand Dunes',
      'Mughsail Blowholes',
      'Jebel Shams Balcony',
    ],
    optionsAr: [
      'وادي شاب',
      'كثبان رمال وهيبة',
      'نوافير المغسيل',
      'شرفة جبل شمس',
    ],
    correctIndex: 0,
    explanationEn:
      'Insider Tip: Catch the 1.000 OMR cross-river boat at Wadi Shab by 07:30 AM before midday crowds arrive, and wear water shoes for the 45-minute limestone trail to the swimming pools.',
    explanationAr:
      'نصيحة محلية: ابدأ عبور القارب في وادي شاب (ريال واحد ذهاباً وإياباً) الساعة ٧:٣٠ صباحاً قبل الازدحام، ولا تنسَ أحذية المياه لمسار الصخور.',
  },
  {
    id: 'landmark-bimmah-sinkhole',
    tagEn: 'Quriyat Coast · Limestone Crater',
    tagAr: 'ساحل قريات · حفرة جيولوجية',
    promptEn: 'Name this famous turquoise limestone sinkhole along the Muscat-to-Sur coastal road:',
    promptAr: 'ما اسم هذه الحفرة المائية الفيروزية الشهيرة على طريق مسقط – صور الساحلي؟',
    imageUrl: '/src/assets/images/landmark_bimmah_sinkhole_1795792049105.jpg',
    imageAltEn: 'Natural limestone sinkhole filled with bright aquamarine water and coastal cliffs',
    imageAltAr: 'حفرة صخرية طبيعية مملوءة بمياه فيروزية صافية قرب الساحل',
    optionsEn: [
      'Bimmah Sinkhole (Hawiyat Najm)',
      'Al Hoota Limestone Cave',
      'Ras Al Jinz Turtle Beach',
      'Daymaniyat Reef Lagoon',
    ],
    optionsAr: [
      'هوية نجم (بيمه)',
      'كهف الهوتة الجيري',
      'محمية رأس الجنز للسلاحف',
      'بحيرة جزر الديمانيات',
    ],
    correctIndex: 0,
    explanationEn:
      'Insider Tip: Entry to Hawiyat Najm Park is free! The salty-fresh mix sustains tiny Garra rufa fish that gently nibble your feet, and Wadi Shab lies only 20 minutes further south.',
    explanationAr:
      'نصيحة محلية: الدخول إلى متنزه هوية نجم مجاني، وتقع على بُعد ٢٠ دقيقة فقط شمال وادي شاب مما يجعل الجمع بينهما في الصباح مثالياً.',
  },
  {
    id: 'landmark-al-alam-palace',
    tagEn: 'Old Muscat · Ceremonial Heritage',
    tagAr: 'مسقط القديمة · معلم رسمي',
    promptEn: 'Which distinctive blue-and-gold ceremonial landmark in Old Muscat is pictured here?',
    promptAr: 'أي معلم معماري شهير بأعمدته الزرقاء والذهبية في مسقط القديمة يظهر بالصورة؟',
    imageUrl: '/src/assets/images/landmark_al_alam_palace_1795792050076.jpg',
    imageAltEn: 'Ceremonial palace in Old Muscat featuring blue and gold flared columns and marble courtyard',
    imageAltAr: 'قصر احتفالات رسمي في مسقط القديمة بأعمدة زرقاء وذهبية وساحة رخامية',
    optionsEn: [
      'Al Alam Palace',
      'Royal Opera House Muscat',
      'Rustaq Fort',
      'Sohar Corniche Gate',
    ],
    optionsAr: [
      'قصر العلم العامر',
      'دار الأوبرا السلطانية مسقط',
      'قلعة الرستاق',
      'بوابة كورنيش صحار',
    ],
    correctIndex: 0,
    explanationEn:
      'Insider Tip: Surrounded by 16th-century Al Jalali and Al Mirani forts, Al Alam Palace’s marble promenade is open for evening strolls and sits just a 5-minute walk from the National Museum of Oman.',
    explanationAr:
      'نصيحة محلية: تحيط بقصر العلم قلعتا الجلالي والميراني الأثريتان، وتُعد ساحته الرخامية مثالية للتنزه عند الغروب قرب المتحف الوطني العُماني.',
  },
];

// Game 3: New "Baqala Price Check" (Guess the Fair Price in OMR)
export const BAQALA_PRICE_CHECK_QUESTIONS: MajlisQuizQuestion[] = [
  {
    id: 'baqala-water-500ml',
    tagEn: 'Everyday Hydration · Local Baqala',
    tagAr: 'الماء البارد · البقالة المحلية',
    promptEn:
      'You pick up a chilled 500 ml bottle of Omani spring water from a neighborhood baqala. What is the fair local price in OMR?',
    promptAr:
      'أخذت عبوة ماء عُماني بارد (٥٠٠ مل) من بقالة في الحي. ما السعر المحلي العادل بالريال العُماني؟',
    optionsEn: [
      '0.100 OMR (100 Baisa)',
      '0.850 OMR (850 Baisa)',
      '1.500 OMR',
      '2.400 OMR',
    ],
    optionsAr: [
      '٠.١٠٠ ر.ع (١٠٠ بيسة)',
      '٠.٨٥٠ ر.ع (٨٥٠ بيسة)',
      '١.٥٠٠ ر.ع',
      '٢.٤٠٠ ر.ع',
    ],
    correctIndex: 0,
    explanationEn:
      'Remember 1.000 OMR = 1,000 Baisa. Standard chilled 500 ml bottled water is consistently 0.100 OMR (100 Baisa) across neighborhood baqalas in Oman.',
    explanationAr:
      'تذكّر أن ١.٠٠٠ ر.ع = ١٠٠٠ بيسة. سعر عبوة الماء البارد (٥٠٠ مل) في البقالات العُمانية هو ١٠٠ بيسة (٠.١٠٠ ر.ع) بشكل موحّد.',
  },
  {
    id: 'baqala-karak-chai',
    tagEn: 'Roadside Café Staple · Karak Chai',
    tagAr: 'مقهى الكرك السريع · شاي كرك',
    promptEn:
      'At a local roadside karak stall or neighborhood café (maqha), what is the fair price for a hot spiced karak chai cup?',
    promptAr:
      'في أكشاك ومقاهي الكرك العُمانية على الطريق، ما السعر المحلي العادل لكوب شاي الكرك الساخن؟',
    optionsEn: [
      '0.100–0.200 OMR',
      '1.250 OMR',
      '2.500 OMR',
      '3.800 OMR',
    ],
    optionsAr: [
      '٠.١٠٠ – ٠.٢٠٠ ر.ع',
      '١.٢٥٠ ر.ع',
      '٢.٥٠٠ ر.ع',
      '٣.٨٠٠ ر.ع',
    ],
    correctIndex: 0,
    explanationEn:
      'Authentic roadside karak chai costs 0.100 to 0.200 OMR (100–200 Baisa) per cup—sweet cardamom black tea simmered with evaporated milk.',
    explanationAr:
      'يتراوح سعر كوب شاي الكرك الأصيل في المقاهي المحلية بين ١٠٠ و٢٠٠ بيسة فقط (٠.١٠٠–٠.٢٠٠ ر.ع).',
  },
  {
    id: 'baqala-chips-oman',
    tagEn: 'Iconic Omani Snack · Chips Oman',
    tagAr: 'وجبة عُمانية شهيرة · شيبس عُمان',
    promptEn:
      'You grab a classic red-and-white bag of spicy "Chips Oman" at a village shop. How much should it fairly cost?',
    promptAr:
      'اشتريت كيس "شيبس عُمان" الشهير من دكان القرية. كم يبلغ سعره المحلي العادل؟',
    optionsEn: [
      '0.050–0.100 OMR',
      '0.750 OMR',
      '1.400 OMR',
      '2.200 OMR',
    ],
    optionsAr: [
      '٠.٠٥٠ – ٠.١٠٠ ر.ع',
      '٠.٧٥٠ ر.ع',
      '١.٤٠٠ ر.ع',
      '٢.٢٠٠ ر.ع',
    ],
    correctIndex: 0,
    explanationEn:
      'Standard snack-size Chips Oman bags cost just 0.050 to 0.100 OMR (50–100 Baisa). Locals even crush them inside warm paratha cheese rolls at karak stalls!',
    explanationAr:
      'يتراوح سعر كيس شيبس عُمان الفردي بين ٥٠ و١٠٠ بيسة (٠.٠٥٠–٠.١٠٠ ر.ع)، ويشتهر وضعه داخل خبز البراتا بالجبن مع الكرك.',
  },
  {
    id: 'baqala-jebel-rosewater',
    tagEn: 'Verified Village Craft · Al Ayn',
    tagAr: 'منتج حرفي أصيل · الجبل الأخضر',
    promptEn:
      'In Jebel Akhdar (Al Ayn village), what is the fair direct workshop price for a 250 ml flask of clay-pot distilled Damask rosewater?',
    promptAr:
      'في قرية العين بالجبل الأخضر، ما السعر العادل المباشر لزجاجة ماء الورد الدمشقي المقطر في الفخار (٢٥٠ مل)؟',
    imageUrl: '/src/assets/images/sme_jebel_rosewater_1795737743642.jpg',
    imageAltEn: 'Traditional glass bottle of amber clay-pot distilled Jebel Akhdar Damask rosewater',
    imageAltAr: 'زجاجة تقليدية لماء الورد العُماني المقطّر في فخار الجبل الأخضر',
    optionsEn: [
      '4.500 OMR',
      '0.350 OMR',
      '18.000 OMR',
      '32.000 OMR',
    ],
    optionsAr: [
      '٤.٥٠٠ ر.ع',
      '٠.٣٥٠ ر.ع',
      '١٨.٠٠٠ ر.ع',
      '٣٢.٠٠٠ ر.ع',
    ],
    correctIndex: 0,
    explanationEn:
      'Authentic al-deejan clay-pot Damask rosewater directly from Al-Riyami Traditional Distillery is 4.500 OMR (or 3.825 OMR with Safar Plus 15% member discount in Jebel SMEs).',
    explanationAr:
      'السعر العادل المباشر من مقطرة الريامي في قرية العين هو ٤.٥٠٠ ر.ع (ويصل إلى ٣.٨٢٥ ر.ع بخصم ١٥٪ لعضوية سفر بلس في قسم حرفيو الجبل).',
  },
  {
    id: 'baqala-laban-dates',
    tagEn: 'Baqala Cooler · Cold Laban',
    tagAr: 'ثلاجة البقالة · لبن بارد طازج',
    promptEn:
      'What is the fair OMR price for a 250 ml chilled Omani laban (cultured yogurt drink) bottle from a highway or village baqala fridge?',
    promptAr:
      'ما السعر المحلي العادل لعبوة لبن عُماني بارد (٢٥٠ مل) من ثلاجة البقالة على الطريق؟',
    optionsEn: [
      '0.200–0.300 OMR',
      '1.600 OMR',
      '2.900 OMR',
      '4.500 OMR',
    ],
    optionsAr: [
      '٠.٢٠٠ – ٠.٣٠٠ ر.ع',
      '١.٦٠٠ ر.ع',
      '٢.٩٠٠ ر.ع',
      '٤.٥٠٠ ر.ع',
    ],
    correctIndex: 0,
    explanationEn:
      'A refreshing chilled 250 ml laban bottle costs only 0.200–0.300 OMR across Oman—great for desert drives and settling afternoon heat.',
    explanationAr:
      'يبلغ سعر عبوة اللبن البارد (٢٥٠ مل) بين ٢٠٠ و٣٠٠ بيسة فقط (٠.٢٠٠–٠.٣٠٠ ر.ع) وهو مشروب مثالي لتخفيف حرارة الطريق.',
  },
];

// Game 4: Existing "Wadi Smart" (Omani Terrain & Safety Challenge)
export const WADI_SMART_SCENARIOS: MajlisQuizQuestion[] = [
  {
    id: 'wadi-crossing',
    tagEn: 'Flash-Flood Safety',
    tagAr: 'سلامة عبور الأودية',
    promptEn:
      'You reach Wadi Bani Awf after light rain and see muddy water flowing ankle-deep across the concrete dip. You are driving a 4x4 Prado. What is the Wadi Smart decision?',
    promptAr:
      'وصلت إلى وادي بني عوف بعد أمطار خفيفة ورأيت مياهاً طينية تجري بارتفاع الكاحل فوق المعبر وأنت تقود سيارة دفع رباعي. ما القرار الآمن؟',
    optionsEn: [
      'Stop on high ground and wait—never drive or wade into a flowing wadi',
      'Switch to 4L and cross quickly before the water rises further',
      'Follow right behind a heavy truck to use its wake',
      'Walk barefoot into the middle to measure the current',
    ],
    optionsAr: [
      'التوقف في مكان مرتفع والانتظار — لا تعبر أي وادٍ جارٍ أبداً',
      'تشغيل الدبل الثقيل 4L والعبور بسرعة قبل ارتفاع المنسوب',
      'اللحاق بشاحنة كبيرة لعبور المجرى خلفها',
      'النزول مشياً لقياس سرعة التيار في المنتصف',
    ],
    correctIndex: 0,
    explanationEn:
      'Even shallow flowing water hides washed-out gravel, carries sudden mountain surge waves, and risks severe Royal Oman Police (9999) penalties.',
    explanationAr:
      'حتى المياه الجارية الضحلة قد تخفي جرفاً تحتياً أو تتبعها موجة جريان مفاجئة من أعالي الجبال، كما يُعرّض العبور المتعمد للمساءلة القانونية.',
  },
  {
    id: 'wadi-upstream-clouds',
    tagEn: 'Canyon Weather Awareness',
    tagAr: 'مراقبة سحب الجبال',
    promptEn:
      'Inside Wadi Al Arbeieen the sky directly above you is bright blue, yet you spot dark thunderstorm clouds building over the upper Hajar peaks. What should you do?',
    promptAr:
      'السماء فوقك في وادي الأربعين صافية تماماً، لكنك تلاحظ سحباً رعدية داكنة تتكوّن فوق قمم جبال الحجر البعيدة. ما التصرف الصحيح؟',
    optionsEn: [
      'Pack up immediately and climb out of the gorge to higher ground',
      'Stay for two more hours since there is zero rain overhead',
      'Pitch your tent on the dry sandy riverbed inside the canyon',
      'Swim deeper into the narrowest slot pool for shade',
    ],
    optionsAr: [
      'جمع الأغراض فوراً والخروج من بطن الوادي إلى أرض مرتفعة',
      'البقاء لساعتين إضافيتين ما دام لا يوجد مطر فوق رأسك',
      'نصب الخيمة على رمال مجرى الوادي الجاف',
      'السباحة داخل أضيق ممر صخري للاستظلال',
    ],
    correctIndex: 0,
    explanationEn:
      'Omani wadis channel rainwater from mountain peaks 20–40 km away. Flash floods regularly arrive under clear local skies within 15–30 minutes.',
    explanationAr:
      'تتجمع مياه الأمطار من القمم الجبلية البعيدة وتندفع عبر الأودية خلال دقائق، وقد يصل السيل إلى موقعك بينما السماء فوقك صافية.',
  },
  {
    id: 'wadi-jebel-akhdar-gear',
    tagEn: 'Mountain Descent Rule',
    tagAr: 'قوانين صعود الجبل الأخضر',
    promptEn:
      'At the Birkat Al Mouz Royal Oman Police checkpoint for Jebel Akhdar, why do officers require a true 4x4 vehicle with Low-Range (4L) gear?',
    promptAr:
      'في نقطة تفتيش شرطة عُمان السلطانية ببركة الموز المتجهة للجبل الأخضر، لماذا يُشترط وجود دفع رباعي بدبل ثقيل (4L)؟',
    optionsEn: [
      'To use engine braking on steep 2,000 m descents so brakes do not overheat and fail',
      'Because the road to Saiq Plateau is unpaved mud all the way',
      'Only to carry oversized luggage on roof racks',
      'To drive faster than 100 km/h uphill',
    ],
    optionsAr: [
      'لاستخدام فرملة المحرك في المنحدرات الشديدة لمنع احتراق المكابح وفشلها',
      'لأن الطريق إلى سيق غير معبد وطيني بالكامل',
      'فقط لحمل الأمتعة الكبيرة فوق السقف',
      'للسماح بالقيادة بسرعة تتجاوز ١٠٠ كم/ساعة صعوداً',
    ],
    correctIndex: 0,
    explanationEn:
      'The ascent is paved, yet extreme gradients cause 2WD brakes to overheat on the way down. Engaging 4L/low gear keeps descent speeds safe.',
    explanationAr:
      'الطريق معبّد لكن انحداره شديد جداً؛ استخدام الغيار الثقيل يحمي المكابح من السخونة المفرطة وفقدان الكبح أثناء النزول.',
  },
  {
    id: 'wadi-wahiba-psi',
    tagEn: 'Wahiba Sands Dunes',
    tagAr: 'رمال وهيبة والقيادة الصحراوية',
    promptEn:
      'Before entering soft golden dunes in Wahiba Sands (Sharqiya Sands), what tire adjustment keeps your 4x4 from getting bogged down?',
    promptAr:
      'قبل دخول الكثبان الرملية الناعمة في رمال وهيبة، ما التعديل الصحيح لضغط الإطارات لتجنب الغراز؟',
    optionsEn: [
      'Deflate tires to roughly 16–18 PSI and carry a portable compressor for tarmac',
      'Inflate tires to maximum 45 PSI so they stay rigid',
      'Apply water to the tires before driving on sand',
      'Keep highway pressure (35 PSI) and lock only the front brakes',
    ],
    optionsAr: [
      'تنسيم الإطارات إلى حوالي ١٦–١٨ PSI مع حمل منفاخ هواء لإعادة النفخ على الشارع',
      'رفع ضغط الإطارات إلى ٤٥ PSI لتبقى صلبة',
      'رش الإطارات بالماء قبل دخول الرمال',
      'إبقاء ضغط الطريق السريع (٣٥ PSI) دون تغيير',
    ],
    correctIndex: 0,
    explanationEn:
      'Lowering tire pressure to 16–18 PSI widens the tire footprint across soft sand. Always reinflate before returning to paved highways.',
    explanationAr:
      'خفض الضغط إلى ١٦–١٨ PSI يزيد مساحة تلامس الإطار مع الرمل ويمنع الغوص، ولا تنسَ إعادة نفخها فور العودة للطريق المعبد.',
  },
  {
    id: 'wadi-midday-heat',
    tagEn: '12:00–16:00 Heat Shield',
    tagAr: 'درع حرارة الظهيرة',
    promptEn:
      'It is 12:45 PM in Al Dakhiliyah and temperatures are climbing past 39°C. Which itinerary choice follows Safar Oman’s Heat Shield rule?',
    promptAr:
      'الساعة الآن ١٢:٤٥ ظهراً في الداخلية والحرارة تتجاوز ٣٩ درجة مئوية. أي خيار يتبع بروتوكول الظل في سفر عُمان؟',
    optionsEn: [
      'Tour cool 20°C Al Hoota Cave, shaded Nizwa Fort galleries, or Jebel Akhdar terraces until 16:00',
      'Start the exposed Jebel Shams Balcony Walk hike at 13:00 with minimal water',
      'Cross open gravel plains on foot between Bahla and Al Hamra at noon',
      'Skip drinking water until sunset to save supplies',
    ],
    optionsAr: [
      'زيارة كهف الهوتة البارد (٢٠°م) أو قاعات حصن نزوى المظللة أو مرتفعات الجبل الأخضر حتى ٤ عصراً',
      'بدء مسار شرفة جبل شمس المكشوف الساعة ١ ظهراً',
      'المشي لمسافات طويلة في السهول المفتوحة وقت الذروة',
      'تأجيل شرب الماء حتى الغروب',
    ],
    correctIndex: 0,
    explanationEn:
      'Between 12:00 and 16:00, shift outdoors to cool 20°C limestone caves (Al Hoota), shaded fort/souq arcades, or high-altitude mountain villages.',
    explanationAr:
      'بين ١٢:٠٠ و ٤:٠٠ عصراً، انتقل للأماكن الباردة والمظللة مثل كهف الهوتة أو القلاع والأسواق المسقوفة أو الجبل الأخضر.',
  },
];
