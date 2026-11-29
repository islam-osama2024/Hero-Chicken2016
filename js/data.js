/* =========================================================
   Hero Chicken - data.js
   كل اللي بتغيره بإيدك (رقم الواتساب، الأسعار، الأصناف، النصوص)
   موجود هنا. ملف main.js مش محتاج تلمسه.
   ========================================================= */

/* ---------- 1) الإعدادات ---------- */
const CONFIG = {
  // رقم استقبال الطلبات: صيغة دولية بدون + وبدون صفر (01277666761 ← 201277666761)
  phone: "201277666761",
  currency: { ar: "ج.م", en: "EGP" },
  defaultLang: "ar",

  // مواعيد العمل (24:00 = 12 بالليل). المنطقة الزمنية مصر.
  hours: { open: "09:00", close: "23:00", tz: "Africa/Cairo" },

  // التوصيل: لكل منطقة fee (رسوم التوصيل، null = بتتحدد عند التأكيد) و min (الحد الأدنى للطلب)
  delivery: {
    minOrder: 30,                                   // الحد الأدنى الافتراضي
    areas: [
      { ar: "بنها", en: "Benha", fee: null, min: 30 },
      { ar: "خارج بنها", en: "Outside Benha", fee: null, min: 30 }
      // ضيف مناطقك هنا: { ar: "اسم المنطقة", en: "Area", fee: 15, min: 30 },
    ]
  },

  // بنر العروض (فاضي = مش بيظهر). bg: "green" أو "gold". ضيف عرض جديد بنفس الشكل.
  banners: [
    { ar: "🔥 عرض الويك إند بـ 500 ج بس! طبق زنجر أو برجر (4 قطع) أو بروست أو أجنحة بأي تتبيلة من اختيارك 🍗", en: "🔥 Weekend offer for only 500 EGP! Choose a plate of Zinger, Burger (4 pcs), Broasted, or Wings in any marinade 🍗", bg: "green" },
    { ar: "🔥 عرض الويك إند بـ 500 ج! 3 سيخ شيش طاووق أو طبق شاورما تركي أو دبابيس يوناني أو أجنحة بأي تتبيلة 😋", en: "🔥 Weekend offer for 500 EGP! 3 Tawook shish skewers, Turkish shawarma plate, Greek drumsticks, or Wings in any marinade 😋", bg: "gold" },
    { ar: "اطلب دلوقتي وإحنا نوصلهالك 🛵", en: "Order now and we will deliver it 🛵", bg: "green" }
  ],
  // الإحصائيات (اختياري): كود GA4 زي "G-XXXXXXXXXX" و/أو توكن Cloudflare Web Analytics
  analytics: { ga4: "", cloudflareToken: "" },

  // طرق الدفع اللي بتظهر للعميل (امسح اللي مش بتقبله، و[] معناها مفيش اختيار دفع)
  payments: [
    { ar: "كاش عند الاستلام", en: "Cash on delivery" },
    { ar: "فودافون كاش", en: "Vodafone Cash" },
    { ar: "إنستاباي", en: "InstaPay" }
  ],

  // بيانات المحل لجوجل (بتتحول تلقائي لـ Schema.org). geo = إحداثيات المحل.
  business: { locality: "Benha", region: "Qalyubia", country: "EG", geo: { lat: 30.462833, lng: 31.185417 } },

  // أرقام الاتصال اللي بتظهر في الفوتر (الطلبات نفسها بتروح على phone فوق)
  phones: ["01277666761", "01029666494"],

  // العنوان (اختياري): سيبه فاضي لو مش عايزه يظهر. mapUrl رابط الموقع على خرائط جوجل
  address: { ar: "موقع المحل على الخريطة", en: "Shop location on the map", mapUrl: "https://maps.app.goo.gl/hv79pMepUFrHLtyY8" },

  // القائم على المشروع (url اختياري: رابط صفحتك أو واتسابك)
  developer: { ar: "أبو إلياس | Abu Elias", en: "أبو إلياس | Abu Elias", url: "" }
};

/* ---------- السوشيال ميديا ----------
   حط الرابط الكامل في url (مثال: "https://facebook.com/herochicken").
   اللي رابطه فاضي مش بيظهر في الفوتر. الواتساب بيظهر لوحده دايماً. */
const SOCIAL = [
  { key: "facebook",  label: "Facebook",  url: "https://www.facebook.com/profile.php?id=61594980556785" },
  { key: "instagram", label: "Instagram", url: "https://www.instagram.com/hero_chicken_banha/" },
  { key: "tiktok",    label: "TikTok",    url: "" },
  { key: "youtube",   label: "YouTube",   url: "" }
];

/* ---------- اختيارات الأصناف (غيّرها زي ما تحب) ----------
   كل مجموعة ليها اختيارات. الاختيار ممكن يبقى له plus = زيادة في سعر الوحدة. */
const OPTS = {
  cut:   { ar: "التقطيع", en: "Cutting", choices: [
           { ar: "كاملة", en: "Whole" }, { ar: "نص فراخة", en: "Half" },
           { ar: "ربع", en: "Quarter" }, { ar: "8 قطع", en: "8 pieces" }] },
  skin:  { ar: "الجلد", en: "Skin", choices: [
           { ar: "بالجلد", en: "With skin" }, { ar: "من غير جلد", en: "Skinless" }] },
  slice: { ar: "الشكل", en: "Style", choices: [
           { ar: "قطعة كاملة", en: "Whole piece" }, { ar: "شرائح", en: "Slices" },
           { ar: "مكعبات", en: "Cubes" }, { ar: "مفروم", en: "Minced" }] },
  mix:   { ar: "الخلطة", en: "Marinade", choices: [
           { ar: "هندي", en: "Indian" }, { ar: "مكسيكي", en: "Mexican" },
           { ar: "مشوي", en: "Grill" }, { ar: "ثوم وليمون", en: "Garlic & lemon" }] }
};

/* أزرار الكميات السريعة */
const QUICK = { kg: [0.5, 1, 2, 3, 5], pc: [1, 2, 3, 4] };

/* ---------- 2) الأقسام والأصناف ----------
   كل صنف:
     ar    الاسم بالعربي
     en    الاسم بالإنجليزي
     price السعر (اكتب null لو هتسأل عن السعر)
     soldOut (اختياري) true = الصنف نفد (بيظهر "نفد اليوم" ومش بيتطلب)
     badge (اختياري) "top" الأكثر طلباً، "new" جديد، "offer" عرض
     oldPrice (اختياري) السعر قبل الخصم، بيظهر مشطوب
     opts  (اختياري) مجموعات الاختيارات من OPTS، مثال: opts: ["cut", "skin"]
     unit  الوحدة: kg كيلو، pc قطعة، tray طبق، box علبة، bag كيس، unit واحدة، pack عبوة
     img   مسار الصورة (اختياري)، مثال: "images/breasts.jpg"
           لو سيبته فاضي بيظهر إيموجي القسم
*/
const CATEGORIES = [
  {
    ar: "حي فريش", en: "Live & fresh", img: "images/whole.jpg", icon: "🐔",
    items: [
      { ar: "فراخ أبيض", en: "White chicken", price: 77, unit: "kg", img: "images/whole.jpg", opts: ["cut"] },
      { ar: "فراخ ساسو", en: "Sasso chicken", price: 130, unit: "kg", img: "images/sasso-chicken.jpg", opts: ["cut"] },
      { ar: "فراخ بلدي", en: "Baladi chicken", price: 140, unit: "kg", img: "images/grilled.jpg", opts: ["cut"] },
      { ar: "فراخ عتاقي", en: "Ataqi chicken", price: 100, unit: "kg", img: "images/ataqi-chicken.jpg", opts: ["cut"] },
      { ar: "فراخ هامر", en: "Hamer chicken", price: 120, unit: "kg", img: "images/hamer-chicken.jpg", opts: ["cut"] },
      { ar: "فراخ أبيض أورجانك", en: "Organic white chicken", price: 140, unit: "kg", img: "images/organic-white-chicken.jpg", opts: ["cut"] },
      { ar: "فراخ بلدي أورجانك", en: "Organic baladi chicken", price: 200, unit: "kg", img: "images/organic-baladi-chicken.jpg", opts: ["cut"] },
      { ar: "بط فرنساوي", en: "French duck", price: 120, unit: "kg", img: "images/french-duck.jpg" },
      { ar: "بط بلدي", en: "Baladi duck", price: 150, unit: "kg", img: "images/baladi-duck.jpg" }
    ]
  },
  {
    ar: "قطعيات أبيض سادة", en: "Plain white cuts", img: "images/breasts.jpg", icon: "🍗",
    items: [
      { ar: "صدور بالعظم سادة", en: "Bone-in breasts", price: 150, unit: "kg", img: "images/breasts.jpg" },
      { ar: "صدور فص من غير عظم", en: "Boneless breast fillet", price: 190, unit: "kg", img: "images/boneless-breast.jpg" },
      { ar: "بانية سادة", en: "Plain breast cutlets", price: 200, unit: "kg", img: "images/plain-breast-cutlets.jpg" },
      { ar: "استريبس سادة", en: "Plain strips", price: 210, unit: "kg", img: "images/plain-strips.jpg" },
      { ar: "شاورما سادة صدور", en: "Plain breast shawarma", price: 210, unit: "kg", img: "images/plain-shawarma.jpg" },
      { ar: "شاورما سادة أوراك", en: "Plain thigh shawarma", price: 180, unit: "kg", img: "images/plain-shawarma.jpg" },
      { ar: "أجنحة سادة", en: "Plain wings", price: 70, unit: "kg", img: "images/plain-wings.jpg" },
      { ar: "أوراك بالعضم سادة", en: "Bone-in thighs", price: 80, unit: "kg", img: "images/pieces.jpg" },
      { ar: "أوراك مخلية سادة", en: "Boneless thighs", price: 185, unit: "kg", img: "images/boneless-thighs.jpg" },
      { ar: "دبابيس سادة", en: "Plain drumsticks", price: 125, unit: "kg", img: "images/plain-drumsticks.jpg" },
      { ar: "شيش سادة", en: "Plain shish", price: 180, unit: "kg", img: "images/plain-shish.jpg" },
      { ar: "كبد", en: "Liver", price: 100, unit: "kg", img: "images/liver.jpg" },
      { ar: "كبد وقوانص", en: "Liver & gizzards", price: 90, unit: "kg", img: "images/liver-gizzards.jpg" },
      { ar: "رقبة", en: "Necks", price: 25, unit: "kg", img: "images/necks.jpg" },
      { ar: "هياكل", en: "Carcasses", price: 35, unit: "kg", img: "images/carcasses.jpg" },
      { ar: "أرجل دجاج", en: "Chicken feet", price: 25, unit: "kg", img: "images/chicken-feet.webp" }
    ]
  },
  {
    ar: "مفروم", en: "Minced & processed", img: "images/natural-chicken-sausage.jpg", icon: "🌭",
    note: { ar: "لحم دجاج صافي بدون جلد", en: "Pure skinless chicken meat" },
    items: [
      { ar: "برجر فراخ سادة", en: "Plain chicken burger", price: 299, unit: "kg", img: "images/natural-chicken-burger.jpg" },
      { ar: "لانشون فراخ مدخن", en: "Smoked chicken luncheon", price: 300, unit: "kg", img: "images/natural-chicken-luncheon.jpg" },
      { ar: "سوسيس فراخ سادة", en: "Plain chicken sausage", price: 300, unit: "kg", img: "images/natural-chicken-sausage.jpg" },
      { ar: "كفتة فراخ سادة", en: "Plain chicken kofta", price: 299, unit: "kg", img: "images/natural-chicken-kofta.jpg" },
      { ar: "مسحب فراخ سادة", en: "Plain pulled chicken", price: 330, unit: "kg", img: "images/natural-pulled-chicken.jpg" },
      { ar: "برجر فراخ بحشو الجبنة", en: "Cheese-stuffed chicken burger", price: 310, unit: "kg", img: "images/cheese-stuffed-chicken-burger.jpg" },
      { ar: "صدور مدخنة", en: "Smoked chicken breasts", price: 310, unit: "kg", img: "images/smoked-chicken-breasts.webp" },
      { ar: "تشيكن بولز", en: "Chicken balls", price: 300, unit: "kg", img: "images/1-chicken-balls.jpg" }
    ]
  },
  {
    ar: "بروست", en: "Broasted", img: "images/broasted-mix.jpg", icon: "🍟",
    items: [
      { ar: "دبابيس بروست", en: "Broasted drumsticks", price: 220, unit: "kg", img: "images/broasted-drumsticks.jpg" },
      { ar: "صدور بالعظم بروست", en: "Broasted bone-in breasts", price: 299, unit: "kg", img: "images/broasted-bone-in-breasts.jpg" },
      { ar: "بانية بروست", en: "Broasted cutlets", price: 299, unit: "kg", img: "images/broasted-cutlets.jpg" },
      { ar: "صوابع جبنة موزاريلا", en: "Mozzarella cheese sticks", price: 270, unit: "kg", img: "images/mozzarella-sticks.jpg" },
      { ar: "كوردن بلو فرنسي شوي", en: "French cordon bleu cordon (grilled)", price: 360, unit: "kg", img: "images/chicken-roll.jpg" },
      { ar: "كوردن بلو فرنسي قلي", en: "French cordon bleu (fried)", price: 360, unit: "kg", img: "images/cordon-bleu.jpg" },
      { ar: "زنجر سبايسي", en: "Zinger (fried)", price:300, unit: "kg", img: "images/spicy-zinger.jpg" },
      { ar: "بروست قطع متنوعة", en: "brost (fried)", price:250, unit: "kg", img: "images/broasted-mix.jpg" }
    ]
  },
  {
    ar: "تتبيلة حاتي تركي", en: "Turkish marinade", img: "images/turkish-marinated-shish.jpg", icon: "🥙",
    items: [
      { ar: "فرخة كاملة متبلة تركي", en: "Turkish marinated whole chicken", price: 220, unit: "kg", img: "images/turkish-marinated-whole-chicken.jpg", opts: ["cut"] },
      { ar: "أوراك بالعظم متبلة تركي", en: "Turkish marinated bone-in thighs", price: 195, unit: "kg", img: "images/turkish-marinated-bone-in-thighs.jpg" },
      { ar: "شيش طاوق تركي", en: "Turkish tawook shish", price: 295, unit: "kg", img: "images/turkish-marinated-shish.jpg" },
      { ar: "سيخ شاورما تركي", en: "Turkish shawarma skewer", price: 330, unit: "kg", img: "images/turkish-shawarma-skewer.jpg" },
      { ar: "شاورما شرائح تركي", en: "Turkish shawarma slices", price: 299, unit: "kg", img: "images/turkish-shawarma-slices.jpg" },
      { ar: "شيش طاوق الباربكيو", en: "BBQ tawook shish", price: 330, unit: "kg", img: "images/bbq-shish.jpg" },
      { ar: "شيش طاوق المسطردة", en: "Mustard tawook shish", price: 330, unit: "kg", img: "images/mustard-shish.jpg" }
    ]
  },
  {
    ar: "تتبيلة مكسيكي", en: "Mexican marinade", img: "images/mexican-marinated-wings.jpg", icon: "🌶️",
    items: [
           { ar: "فرخة كاملة متبلة مكسيكي", en: "Mexican marinated whole chicken", price: 220, unit: "kg", img: "images/mexican-marinated-whole-chicken.webp", opts: ["cut"] },
      { ar: "أجنحة متبلة مكسيكي", en: "Mexican marinated wings", price: 170, unit: "kg", img: "images/mexican-marinated-wings.jpg" },
      { ar: "دبابيس متبلة مكسيكي", en: "Mexican marinated drumsticks", price: 250, unit: "kg", img: "images/mexican-marinated-drumsticks.jpg" },
      { ar: "صدور متبلة مكسيكي", en: "Mexican marinated breasts", price: 330, unit: "kg", img: "images/mexican-marinated-breasts.jpg" }
    ]
  },
  {
    ar: "تتبيلة يوناني أعشاب", en: "Greek herb marinade", img: "images/greek-marinated-shish.jpg", icon: "🌿",
    items: [
            { ar: "فرخة كاملة متبلة يوناني", en: "Greek marinated whole chicken", price: 230, unit: "kg", img: "images/greek-marinated-whole-chicken.webp", opts: ["cut"] },
      { ar: "دبابيس متبلة يوناني", en: "Greek marinated drumsticks", price: 250, unit: "kg", img: "images/greek-marinated-drumsticks.jpg" },
      { ar: "صدور متبلة يوناني", en: "Greek marinated breasts", price: 330, unit: "kg", img: "images/greek-marinated-breasts.jpg" },
      { ar: "شيش متبلة يوناني", en: "Greek marinated shish", price: 295, unit: "kg", img: "images/greek-marinated-shish.jpg" }
    ]
  },
  {
    ar: "تتبيلة سويت اند سور", en: "Sweet & sour marinade", img: "images/sweet-sour-wings.jpg", icon: "🍯",
    items: [
      { ar: "أجنحة سويت اند سور", en: "Sweet & sour wings", price: 170, unit: "kg", img: "images/sweet-sour-wings.jpg" },
      { ar: "دبابيس سويت اند سور", en: "Sweet & sour drumsticks", price: 250, unit: "kg", img: "images/sweet-sour-drumsticks.jpg" },
      { ar: "بانية سويت اند سور", en: "Sweet & sour cutlets", price: 330, unit: "kg", img: "images/sweet-sour-cutlets.jpg" }
    ]
  },
  {
    ar: "بيض", en: "Eggs", img: "images/baladi-eggs.jpg", icon: "🥚",
    items: [
      { ar: "بيض بلدي", en: "Baladi eggs", price: 165, unit: "tray", img: "images/baladi-eggs.jpg" },
      { ar: "بيض أبيض", en: "White eggs", price: 140, unit: "tray", img: "images/white-eggs.jpg" },
      { ar: "بيض أحمر", en: "Brown eggs", price: 155, unit: "tray", img: "images/brown-eggs.jpg" },
      { ar: "بيض مميز", en: "Premium eggs", price: 130, unit: "tray", img: "images/premium-eggs.jpg" },
      { ar: "بيض نباتي", en: "Vegetarian eggs", price: 170, unit: "tray", img: "images/vegetarian-eggs.jpg" },  // ⚠ سعر تقديري
      { ar: "بيض سمان", en: "Quail eggs", price: 95, unit: "tray", img: "images/quail-eggs.jpg" }  // ⚠ سعر تقديري
    ]
  },
  {
    ar: "صوصات", en: "Sauces", img: "images/natural-garlic-sauce.jpg", icon: "🥫",
    items: [
      { ar: "كاتشب طبيعي", en: "Natural ketchup", price: 45, unit: "box", img: "images/natural-ketchup.jpg" },
      { ar: "ثومية طبيعي", en: "Natural garlic sauce", price: 55, unit: "box", img: "images/natural-garlic-sauce.jpg" },  // ⚠ سعر تقديري
      { ar: "مايونيز طبيعي", en: "Natural mayonnaise", price: 55, unit: "box", img: "images/natural-mayonnaise.jpg" },
      { ar: "صوص باربكيو طبيعي", en: "Natural BBQ sauce", price: 75, unit: "box", img: "images/natural-bbq-sauce.jpg" },
      { ar: "صوص جبنة طبيعي", en: "Natural cheese sauce", price: 75, unit: "box", img: "images/natural-cheese-sauce.jpg" },
      { ar: "صوص رانش طبيعي", en: "Natural ranch sauce", price: 75, unit: "box", img: "images/natural-ranch-sauce.jpg" }
    ]
  },
  {
    ar: "خبز", en: "Bread", img: "images/syrian-bread.jpg", icon: "🥖",
    items: [
      { ar: "عيش سوري", en: "Syrian bread", price: 40, unit: "bag", img: "images/syrian-bread.jpg" },  // ⚠ سعر تقديري
      { ar: "عيش كيذر", en: "Kaiser bread", price: 60, unit: "bag", img: "images/kaiser-bread.jpg" },  // ⚠ سعر تقديري
      { ar: "عيش فرنساوي", en: "French bread", price: 30, unit: "bag", img: "images/french-bread.jpg" }  // ⚠ سعر تقديري
    ]
  },
  {
    ar: "شواية بيتي", en: "Home grills", img: "images/home-grill-small.jpg", icon: "🔥",
    items: [
      { ar: "شواية بيتي صغيرة", en: "Home grill (small)", price: 300, unit: "unit", img: "images/home-grill-small.jpg" },
      { ar: "شواية بيتي كبيرة", en: "Home grill (large)", price: 450, unit: "unit", img: "images/home-grill-large.jpg" }
    ]
  },
  {
    ar: "أرز", en: "Rice", img: "images/basmati-rice.jpg", icon: "🍚",
    items: [
      { ar: "أرز بسمتي", en: "Basmati rice", price: 95, unit: "kg", img: "images/basmati-rice.jpg" },
      { ar: "أرز مصري", en: "Egyptian rice", price: 28, unit: "kg", img: "images/egyptian-rice.jpg" }
    ]
  },
  {
    ar: "بقالة", en: "Grocery", img: "images/frozen-potatoes.jpg", icon: "🛒",
    items: [
      { ar: "بطاطس مجمدة", en: "Frozen potatoes", price: 120, unit: "kg", img: "images/frozen-potatoes.jpg" },
      { ar: "ماشروم طازج", en: "Fresh mushrooms", price: 60, unit: "tray", img: "images/fresh-mushrooms.jpg" },  // ⚠ سعر تقديري
      { ar: "ماشروم علب", en: "Canned mushrooms", price: 55, unit: "pack", img: "images/canned-mushrooms.jpg" },  // ⚠ سعر تقديري
      { ar: "كريمة لباني", en: "Labani cream", price: 75, unit: "pack", img: "images/labani-cream.jpg" },
      { ar: "مخلل", en: "Pickles", price: 35, unit: "pack", img: "images/pickles.jpg" },  // ⚠ سعر تقديري
      { ar: "طبق خضار سلطة", en: "Salad vegetables tray", price: 40, unit: "tray", img: "images/salad-vegetables-tray.jpg" },  // ⚠ سعر تقديري
      { ar: "طبق خضار شوربة", en: "Soup vegetables tray", price: 40, unit: "tray", img: "images/soup-vegetables-tray.jpg" }  // ⚠ سعر تقديري
    ]
  }
];

/* ---------- 3) النصوص (عربي / إنجليزي) ---------- */
const TEXT = {
  ar: {
    installShort: "📲 ثبّت المنيو",
    whatsappContact: "تواصل على واتساب",
    knownAmount: "المبلغ المحسوب",
    fdKicker: "🔥 عرض خاص", fdTitle: "توصيل مجاني فوق 500 جنيه", fdSub: "اطلب بأكتر من 500 ج والدليفري علينا",
    deliveryHint: "🛵 بنها وخارج بنها • رسوم التوصيل عند التأكيد",
    deliveryPending: "المبلغ لا يشمل التوصيل. هنأكد الرسوم والإجمالي النهائي معاك على واتساب قبل تأكيد الطلب.",
    offersTitle: "🔥 عروض الويك إند",
    offerDetails: "شوف التفاصيل",
    offerNote: "لتأكيد محتويات العرض والكميات والتوافر، تواصل مع المحل قبل الطلب.",
    quickActions: "إجراءات سريعة",
    productOptions: "اختيارات الصنف",
    tagline: "طبيعي - طازج - جاهز للطبخ 💪",
    kg: "كيلو", pc: "قطعة", tray: "طبق", box: "علبة", bag: "كيس", unit: "واحدة", pack: "عبوة",
    add: "أضف",
    askPrice: "اسأل عن السعر",
    viewOrder: "عرض الطلب",
    itemsWord: "صنف", itemWord: "صنف",
    orderTitle: "طلبك",
    total: "الإجمالي",
    totalBeforeDelivery: "الإجمالي قبل التوصيل",
    unpricedNote: "الأصناف اللي بدون سعر هيتم تأكيد سعرها معاك على واتساب.",
    name: "الاسم",
    phone: "رقم اتصال الدليفري",
    address: "العنوان",
    notes: "ملاحظات (اختياري)",
    send: "إرسال الطلب على واتساب",
    msgHeader: "طلب جديد من المنيو الإلكتروني",
    doneTitle: "طلبك جاهز للإرسال",
    orderNo: "رقم الطلب:",
    doneText: "اضغط «إرسال» داخل واتساب لتأكيد الطلب. أول ما يوصلنا هنرد عليك ونبدأ نجهزه، وهنأكد معاك السعر والتوصيل.",
    reopen: "فتح واتساب مرة تانية",
    back: "رجوع للمنيو",
    deliveryMode: "توصيل", pickupMode: "استلام من المحل",
    area: "المنطقة", locate: "📍 حدد موقعي على الخريطة",
    locWait: "جاري تحديد موقعك...", locOk: "✓ تم تحديد موقعك وهيتبعت مع الطلب",
    locFail: "ماقدرناش نحدد الموقع، اكتب العنوان بالتفصيل",
    subtotal: "مجموع الأصناف", deliveryFee: "رسوم التوصيل", feeLater: "بتتحدد عند التأكيد", free: "مجاني",
    minMsg: "الحد الأدنى للطلب {min}، فاضل {left}",
    needInfo: "من فضلك اكتب رقم الموبايل والعنوان",
    openNow: "مفتوح الآن", closedNow: "مغلق الآن", until: "حتى", opensAt: "نفتح",
    closedNote: "المحل مغلق حالياً، هنجهز طلبك أول ما نفتح الساعة",
    offHours: "طلب خارج مواعيد العمل",
    search: "ابحث عن صنف...", noResults: "مفيش أصناف بالاسم ده",
    install: "📲 ثبّت المنيو على موبايلك",
    badge_top: "الأكثر طلباً", badge_new: "جديد", badge_offer: "عرض",
    installIos: "من الآيفون: اضغط زر المشاركة (Share) في سفاري، ثم «إضافة إلى الشاشة الرئيسية».",
    installOther: "افتح قايمة المتصفح (⋮) واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
    soldOut: "نفد اليوم", payTitle: "طريقة الدفع", forget: "مسح بياناتي المحفوظة",
    waHello: "السلام عليكم، عندي استفسار", toTop: "للأعلى",
    qtyTitle: "الكمية",
    itemNote: "ملاحظات على الصنف (اختياري)",
    addToCart: "أضف للسلة",
    followUs: "تابعنا",
    contactUs: "تواصل معنا",
    ourLocation: "موقعنا على الخريطة",
    sections: "الأقسام",
    rights: "جميع الحقوق محفوظة",
    credit: "تصميم وتطوير",
    switchTo: "EN",
    themeDark: "الوضع الليلي",
    themeLight: "الوضع النهاري"
  },
  en: {
    installShort: "📲 Install menu",
    whatsappContact: "Chat on WhatsApp",
    knownAmount: "Known amount",
    fdKicker: "🔥 Special offer", fdTitle: "Free delivery over 500 EGP", fdSub: "Order above 500 EGP and delivery is on us",
    deliveryHint: "🛵 Benha & outside Benha • Delivery fee confirmed later",
    deliveryPending: "Delivery is not included. The fee and final total will be confirmed with you on WhatsApp before the order is confirmed.",
    offersTitle: "🔥 Weekend offers",
    offerDetails: "View details",
    offerNote: "Contact the shop to confirm offer contents, quantities and availability before ordering.",
    quickActions: "Quick actions",
    productOptions: "Product options",
    tagline: "Natural - Fresh - Ready to cook 💪",
    kg: "kg", pc: "pc", tray: "tray", box: "box", bag: "bag", unit: "unit", pack: "pack",
    add: "Add",
    askPrice: "Ask for price",
    viewOrder: "View order",
    itemsWord: "items", itemWord: "item",
    orderTitle: "Your order",
    total: "Total",
    totalBeforeDelivery: "Total before delivery",
    unpricedNote: "Items without a price will be confirmed with you on WhatsApp.",
    name: "Name",
    phone: "Delivery contact number",
    address: "Address",
    notes: "Notes (optional)",
    send: "Send order on WhatsApp",
    msgHeader: "New order from the online menu",
    doneTitle: "Your order is ready to send",
    orderNo: "Order no:",
    doneText: "Press Send inside WhatsApp to confirm. Once we receive it we will reply and start preparing it, and confirm the price and delivery with you.",
    reopen: "Open WhatsApp again",
    back: "Back to menu",
    deliveryMode: "Delivery", pickupMode: "Store pickup",
    area: "Area", locate: "📍 Share my location",
    locWait: "Getting your location...", locOk: "✓ Location saved, it will be sent with the order",
    locFail: "Couldn't get your location, please write the full address",
    subtotal: "Items total", deliveryFee: "Delivery fee", feeLater: "confirmed later", free: "Free",
    minMsg: "Minimum order is {min}, {left} to go",
    needInfo: "Please enter your phone number and address",
    openNow: "Open now", closedNow: "Closed now", until: "until", opensAt: "opens",
    closedNote: "We're closed now, we'll prepare your order when we open at",
    offHours: "Order outside working hours",
    search: "Search for an item...", noResults: "No items found",
    install: "📲 Install the menu on your phone",
    badge_top: "Best seller", badge_new: "New", badge_offer: "Offer",
    installIos: "On iPhone: tap the Share button in Safari, then \"Add to Home Screen\".",
    installOther: "Open the browser menu (⋮) and choose \"Install app\" or \"Add to Home screen\".",
    soldOut: "Sold out", payTitle: "Payment method", forget: "Clear my saved details",
    waHello: "Hello, I have a question", toTop: "Back to top",
    qtyTitle: "Quantity",
    itemNote: "Item notes (optional)",
    addToCart: "Add to cart",
    followUs: "Follow us",
    contactUs: "Contact us",
    ourLocation: "Our location on the map",
    sections: "Categories",
    rights: "All rights reserved",
    credit: "Designed & developed by",
    switchTo: "ع",
    themeDark: "Dark mode",
    themeLight: "Light mode"
  }
};

