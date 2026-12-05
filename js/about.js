/* =========================================================
   Hero Chicken - about.js (صفحة عن المحل)
   بتقرا الأرقام والمواعيد والسوشيال من data.js، وبتتبع نفس اللغة والوضع الليلي بتوع المنيو.
   ========================================================= */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const TZ = CONFIG.hours.tz;
  const INSTAPAY_LINK = "https://ipn.eg/C/Q/ahmedjalal0086/instapay?ISIGN=23052603MEUCIDBq3s+L+U1qL0oTQasL/eTfIFW0+Y09jivIS2z2mQdGAiEA1eWY5pVJr3ke3CBBNqfEpEesNXaVLLAKdsOECS3zVfw=";
  const INSTAPAY_HANDLE = "ahmedjalal0086@instapay";
  const VODAFONE_NUMBER = "01021771120";
  // اسم صاحب المحفظة زي ما هو مكتوب بالظبط (بيمنع التحويل الغلط)
  const WALLET_NAME = "Islam osama A***** R*****";
  // ===== لينك تيك توك =====
  // حط اللينك هنا (بين العلامتين) لما يبقى فيه حساب تيك توك للمحل، والأيقونة هتتحول للينك لوحدها.
  const TIKTOK_URL = "";
  const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=30.4659929,31.1848307";
  const WEEKLY_OFF = 5; // الجمعة (0 = الأحد)

  const AB = {
    ar: {
      title: "عن المحل | دجاج هيرو Hero Chicken - بنها",
      back: "المنيو ←", zone: "بتوقيت مصر",
      aboutT: "عنّا",
      about: "دجاج هيرو محل فراخ في بنها. عندنا الفراخ الحي الفريش والقطعيات السادة، وفراخ متتبّلة جاهزة بأربع تتبيلات: حاتي تركي، مكسيكي، يوناني أعشاب وسويت اند سور. ومعاها البروست والبيض والصوصات والخبز والأرز، فتخلّص مشوارك في مكان واحد. اختار من المنيو وابعت طلبك على واتساب، وإحنا نوصّله جوه بنها.",
      contactT: "تواصل معانا", wa: "اطلب على واتساب", call: "اتصل بينا", waAria: "واتساب", callAria: "اتصل", ttSoon: "تيك توك (قريبًا)", vfWalletLbl: "الاسم على المحفظة:",
      payT: "الدفع", payIntro: "بنقبل الدفع بـ:", vf: "فودافون كاش", instaBtn: "ادفع للمحل بإنستاباي", payTo: "التحويل إلى:",
      vfSend: "حوّل على الرقم", copy: "انسخ الرقم", copied: "اتنسخ ✓",
      menuSub: "شوف الأصناف والأسعار واطلب أونلاين",
      hoursT: "مواعيد العمل", satThu: "السبت إلى الخميس", fri: "الجمعة", friHours: "إجازة أسبوعية",
      whyT: "ليه هيرو",
      why: [
        { i: "🌿", h: "أربع تتبيلات جاهزة", p: "حاتي تركي، مكسيكي، يوناني أعشاب وسويت اند سور. تشويها أو تحمّرها وخلاص." },
        { i: "🛵", h: "دليفري جوه بنها", p: "من 10 لـ 20 دقيقة، وبلاش رسوم توصيل للطلبات فوق 500 جنيه." },
        { i: "💬", h: "اطلب من موبايلك", p: "ابعت طلبك على واتساب، وبنأكدلك رسوم التوصيل والإجمالي قبل ما نجهّز." }
      ],
      galT: "صور من المحل",
      gal: [
        { c: "واجهة المحل في بنها", a: "واجهة محل دجاج هيرو من الشارع، لافتة HERO CHICKEN ودجاج هيرو بالأخضر" },
        { c: "المدخل، وشخصية هيرو في استقبالك", a: "مدخل المحل وشخصية هيرو الكرتونية واقفة قدام الباب ورافعة إبهامها" },
        { c: "من جوه: الرفوف والتلاجات", a: "داخل المحل، رفوف الصوصات على الشمال وتلاجات العرض في الآخر وشخصية هيرو على السجادة الخضرا" }
      ],
      share: "شارك الصفحة", shareCopied: "اتنسخ رابط الصفحة", shareFail: "ماقدرناش نشارك، انسخ الرابط من شريط العنوان",
      locT: "الموقع", dir: "الاتجاهات", openMap: "افتح الخريطة", mapAlt: "موقع محل دجاج هيرو على الخريطة",
      open: "مفتوح الآن", until: "حتى", closed: "مغلق الآن", opens: "نفتح", tomorrow: "بكرة", closedFri: "مغلق الجمعة",
      days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
      themeDark: "الوضع الليلي", themeLight: "الوضع النهاري", locale: "ar-EG", tag: TEXT.ar.tagline
    },
    en: {
      title: "About the shop | Hero Chicken - Benha",
      back: "← Menu", zone: "Egypt time",
      aboutT: "About us",
      about: "Hero Chicken is a chicken shop in Benha. We have live and fresh chicken and plain cuts, plus ready marinated chicken in four marinades: Turkish, Mexican, Greek herb and sweet and sour. We also carry broasted, eggs, sauces, bread and rice, so one stop covers it. Pick from the menu, send your order on WhatsApp, and we deliver inside Benha.",
      contactT: "Contact us", wa: "Order on WhatsApp", call: "Call us", waAria: "WhatsApp", callAria: "Call", ttSoon: "TikTok (soon)", vfWalletLbl: "Wallet name:",
      payT: "Payment", payIntro: "We accept:", vf: "Vodafone Cash", instaBtn: "Pay the shop with InstaPay", payTo: "Sending to:",
      vfSend: "Send to number", copy: "Copy number", copied: "Copied ✓",
      menuSub: "Browse items and prices, order online",
      hoursT: "Opening hours", satThu: "Saturday to Thursday", fri: "Friday", friHours: "Weekly day off",
      whyT: "Why Hero",
      why: [
        { i: "🌿", h: "Four ready marinades", p: "Turkish, Mexican, Greek herb and sweet and sour. Grill it or fry it, that's it." },
        { i: "🛵", h: "Delivery inside Benha", p: "10 to 20 minutes, and no delivery fee on orders over 500 EGP." },
        { i: "💬", h: "Order from your phone", p: "Send your order on WhatsApp. We confirm the delivery fee and total before we prepare it." }
      ],
      galT: "Photos of the shop",
      gal: [
        { c: "The shop front in Benha", a: "Hero Chicken storefront from the street, with the green HERO CHICKEN sign" },
        { c: "The entrance, with Hero greeting you", a: "The shop entrance with the Hero mascot standing at the door giving a thumbs up" },
        { c: "Inside: shelves and display fridges", a: "Inside the shop, sauce shelves on the left, display counters at the back and the Hero mascot on the green carpet" }
      ],
      share: "Share this page", shareCopied: "Page link copied", shareFail: "Could not share. Copy the link from the address bar.",
      locT: "Location", dir: "Directions", openMap: "Open map", mapAlt: "Hero Chicken location on the map",
      open: "Open now", until: "until", closed: "Closed now", opens: "opens", tomorrow: "tomorrow", closedFri: "Closed Fridays",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      themeDark: "Dark mode", themeLight: "Light mode", locale: "en-GB", tag: TEXT.en.tagline
    }
  };

  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const t = () => AB[lang];

  /* ---------- الأيقونات (مرسومة داخل الصفحة) ---------- */
  const P = {
    wa: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
    fb: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
    ph: "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
  };
  const ico = (d) => `<svg class="ab-ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${d}"/></svg>`;
  const igIco = '<svg class="ab-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>';
  const ttIco = '<svg class="ab-ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.6 5.82A5.6 5.6 0 0 1 15.4 2h-3.1v12.4a2.6 2.6 0 1 1-1.85-2.49V8.72a5.72 5.72 0 1 0 4.95 5.66V8.4a8.7 8.7 0 0 0 4.6 1.32V6.6a5.63 5.63 0 0 1-3.4-1.78Z"/></svg>';
  const THEME_ICONS = {
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
  };

  /* ---------- الوقت بتوقيت مصر ---------- */
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  function cairoNow() {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const g = (x) => p.find((q) => q.type === x).value;
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), min: Number(g("hour")) * 60 + Number(g("minute")) };
  }
  function fmtTime(hhmm) {
    const hr = Math.floor(toMin(hhmm) / 60) % 24, mn = toMin(hhmm) % 60;
    const suf = lang === "ar" ? (hr < 12 ? "ص" : "م") : (hr < 12 ? "AM" : "PM");
    return `${hr % 12 || 12}${mn ? ":" + String(mn).padStart(2, "0") : ""} ${suf}`;
  }
  function statusText() {
    const x = t(), n = cairoNow(), H = CONFIG.hours, o = toMin(H.open), c = toMin(H.close);
    const isOpen = n.day !== WEEKLY_OFF && n.min >= o && n.min < c;
    if (isOpen) return { open: true, text: `${x.open} • ${x.until} ${fmtTime(H.close)}` };
    // أقرب يوم فتح
    let when;
    if (n.day !== WEEKLY_OFF && n.min < o) when = "";
    else {
      let d = (n.day + 1) % 7, steps = 1;
      while (d === WEEKLY_OFF) { d = (d + 1) % 7; steps++; }
      when = steps === 1 ? x.tomorrow : x.days[d];
    }
    const head = n.day === WEEKLY_OFF ? x.closedFri : x.closed;
    return { open: false, text: `${head} • ${x.opens} ${when ? when + " " : ""}${fmtTime(H.open)}` };
  }
  function renderStatus() {
    const s = statusText();
    const el = $("status"); el.className = "status " + (s.open ? "is-open" : "is-closed");
    el.innerHTML = "<i></i>" + s.text;
    const h = $("hoursStatus"); h.className = "ab-status " + (s.open ? "is-open" : "is-closed");
    h.innerHTML = '<span class="ab-dot"></span>' + s.text;
  }
  function renderDate() {
    const now = new Date();
    $("todayDate").textContent = new Intl.DateTimeFormat(t().locale, { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
  }
  function tick() {
    $("clock").textContent = new Intl.DateTimeFormat(t().locale, { timeZone: TZ, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date());
  }
  let lastMinute = -1;
  function loop() {
    tick();
    const m = Math.floor(Date.now() / 60000);
    if (m !== lastMinute) { lastMinute = m; renderStatus(); renderDate(); }
  }

  /* ---------- رسم الصفحة ---------- */
  const waUrl = (p) => `https://wa.me/20${p.replace(/^0/, "")}?text=${encodeURIComponent(TEXT[lang].waHello)}`;
  function render() {
    const x = t(), d = document.documentElement;
    d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = x.title;
    $("langBtn").textContent = TEXT[lang].switchTo;
    const dark = d.dataset.theme === "dark";
    $("themeBtn").innerHTML = dark ? THEME_ICONS.sun : THEME_ICONS.moon;
    $("themeBtn").setAttribute("aria-label", dark ? x.themeLight : x.themeDark);
    $("tagline").textContent = x.tag;
    $("backLink").textContent = x.back; $("backLink").href = "index.html";
    $("clockZone").textContent = x.zone;
    $("tAbout").textContent = x.aboutT; $("aboutText").textContent = x.about;
    $("tContact").textContent = x.contactT; $("lWa").textContent = "💬 " + x.wa; $("lCall").textContent = "📞 " + x.call;
    $("waBtns").innerHTML = CONFIG.phones.map((p) => `<a class="ab-btn ab-btn--wa ab-btn--two" href="${waUrl(p)}" target="_blank" rel="noopener noreferrer" aria-label="${x.waAria} ${p}">${ico(P.wa)}<bdi dir="ltr">${p}</bdi></a>`).join("");
    $("callBtns").innerHTML = CONFIG.phones.map((p) => `<a class="ab-btn ab-btn--call ab-btn--two" href="tel:${p}" aria-label="${x.callAria} ${p}">${ico(P.ph)}<bdi dir="ltr">${p}</bdi></a>`).join("");
    const fb = SOCIAL.find((s) => s.key === "facebook" && s.url), ig = SOCIAL.find((s) => s.key === "instagram" && s.url);
    $("social").innerHTML =
      (ig ? `<a class="ab-btn ab-btn--icon ab-btn--ig" href="${ig.url}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${igIco}</a>` : "") +
      (fb ? `<a class="ab-btn ab-btn--icon ab-btn--fb" href="${fb.url}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">${ico(P.fb)}</a>` : "") +
      (TIKTOK_URL
        ? `<a class="ab-btn ab-btn--icon ab-btn--tt" href="${TIKTOK_URL}" target="_blank" rel="noopener noreferrer" aria-label="TikTok">${ttIco}</a>`
        : `<span class="ab-btn ab-btn--icon ab-btn--tt ab-btn--soon" role="img" aria-label="${x.ttSoon}">${ttIco}</span>`);
    $("tPay").textContent = x.payT; $("payIntro").textContent = x.payIntro; $("vfName").textContent = x.vf;
    $("instaBtn").textContent = x.instaBtn; $("instaBtn").href = INSTAPAY_LINK;
    $("payTo").textContent = x.payTo; $("instaHandle").textContent = INSTAPAY_HANDLE;
    $("vfLabel").textContent = `${x.vf} · ${x.vfSend}`; $("vfNum").textContent = VODAFONE_NUMBER;
    $("vfWalletName").innerHTML = WALLET_NAME ? `<span class="ab-payname__lbl">${x.vfWalletLbl}</span> <bdi dir="ltr">${WALLET_NAME}</bdi>` : "";
    $("vfCopy").textContent = x.copy;
    $("menuSub").textContent = x.menuSub; $("menuArrow").textContent = lang === "ar" ? "←" : "→";
    $("tHours").textContent = x.hoursT;
    $("dSatThu").textContent = x.satThu; $("hSatThu").textContent = `${fmtTime(CONFIG.hours.open)} – ${fmtTime(CONFIG.hours.close)}`;
    $("dFri").textContent = x.fri; $("hFri").textContent = x.friHours;
    $("tWhy").textContent = x.whyT;
    $("why").innerHTML = x.why.map((w) => `<div class="ab-why__item"><span class="ab-why__icon" aria-hidden="true">${w.i}</span><div><strong>${w.h}</strong><p>${w.p}</p></div></div>`).join("");
    $("tGal").textContent = x.galT;
    x.gal.forEach((g, i) => { $("gCap" + i).textContent = g.c; $("gImg" + i).alt = g.a; });
    $("shareBtn").textContent = "🔗 " + x.share;
    $("tLoc").textContent = x.locT; $("mapImg").alt = x.mapAlt;
    $("mapLink").href = CONFIG.address.mapUrl; $("mapLink").setAttribute("aria-label", x.mapAlt);
    $("addr").textContent = CONFIG.address[lang];
    $("dirBtn").textContent = "🧭 " + x.dir; $("dirBtn").href = DIRECTIONS;
    $("mapBtn").textContent = x.openMap; $("mapBtn").href = CONFIG.address.mapUrl;
    $("footTag").textContent = x.tag;
    $("copy").textContent = `© ${new Date().getFullYear()} Hero Chicken · ${TEXT[lang].rights}`;
    const dev = CONFIG.developer;
    $("credit").innerHTML = `${TEXT[lang].credit}: ` + (dev.url ? `<a href="${dev.url}" target="_blank" rel="noopener">${dev[lang]}</a>` : `<strong>${dev[lang]}</strong>`);
    renderStatus(); renderDate(); tick();
  }

  /* ---------- الأزرار ---------- */
  $("langBtn").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("hc-lang", lang); } catch (e) {}
    render();
  });
  $("themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("hc-theme", next); } catch (e) {}
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = next === "dark" ? "#0f1712" : "#1a4d2e";
    render();
  });
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => {
      const a = document.createElement("textarea"); a.value = text; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(a); a.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); } a.remove();
    });
  }
  let copyTimer;
  $("vfCopy").addEventListener("click", () => {
    const b = $("vfCopy");
    copyText(VODAFONE_NUMBER).then(() => { b.textContent = t().copied; b.classList.add("is-done"); }).catch(() => { b.textContent = VODAFONE_NUMBER; });
    clearTimeout(copyTimer); copyTimer = setTimeout(() => { b.textContent = t().copy; b.classList.remove("is-done"); }, 2000);
  });
  $("shareBtn").addEventListener("click", () => {
    const url = location.origin + location.pathname, msg = $("shareMsg");
    const done = (txt) => { msg.textContent = txt; msg.hidden = false; };
    if (navigator.share) navigator.share({ title: document.title, url }).catch(() => {});
    else copyText(url).then(() => done(t().shareCopied)).catch(() => done(t().shareFail));
  });

  /* ---------- ظهور الأقسام وهي بتدخل الشاشة ---------- */
  function setupReveal() {
    const items = document.querySelectorAll(".rv");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { items.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((e) => io.observe(e));
  }

  render();
  setupReveal();
  setInterval(loop, 1000);
})();
