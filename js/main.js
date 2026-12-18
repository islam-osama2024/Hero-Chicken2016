/* =========================================================
   Hero Chicken - main.js
   بيقرا data.js ويرسم المنيو ويشغّل السلة وإرسال الواتساب.
   ========================================================= */

/* ---------- الحالة والدوال المساعدة ---------- */
let lang = (() => { try {
  const q = new URLSearchParams(location.search).get("lang");
  const saved = q || localStorage.getItem("hc-lang");
  return saved === "en" || saved === "ar" ? saved : CONFIG.defaultLang;
} catch (e) { return CONFIG.defaultLang; } })();
const cart = [];                               // أسطر السلة: {id, c, i, qty, opts, note}
const KEY = "hc-cart";                         // حفظ السلة لو الصفحة اتعمل لها ريلود
const saveCart = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
const MAX_QTY = 50;                            // سقف معقول لأي سطر (كيلو أو قطعة)
/* هوية ثابتة للصنف: اسم القسم + اسم الصنف بالإنجليزي، فإعادة ترتيب
   الأصناف أو الأقسام ما تخلّيش سلة قديمة تشاور على صنف تاني. */
const itemId = (c, i) => CATEGORIES[c].en + "|" + CATEGORIES[c].items[i].en;
const findItem = (id) => {
  for (let c = 0; c < CATEGORIES.length; c++)
    for (let i = 0; i < CATEGORIES[c].items.length; i++)
      if (itemId(c, i) === id) return { c, i, it: CATEGORIES[c].items[i] };
  return null;
};
/* بيتحقق من سطر محفوظ وبيرجّعه نضيف أو null:
   - الهوية: لو فيه id بندوّر بيه (وبنحدّث c/i لمكان الصنف الحالي)،
     ولو سلة قديمة من غير id بنرحّلها من c/i وبنحط لها id.
   - الكمية: رقم موجب، على خطوة الوحدة (نص كيلو للكيلو، واحد لغيره)،
     وتحت السقف. السالب والصفر والكسر الغلط والنص بيترفضوا. */
const cleanLine = (l) => {
  if (!l || typeof l !== "object") return null;
  let found = null;
  if (typeof l.id === "string" && l.id) found = findItem(l.id);
  else if (Number.isInteger(l.c) && Number.isInteger(l.i) && CATEGORIES[l.c] && CATEGORIES[l.c].items[l.i])
    found = { c: l.c, i: l.i, it: CATEGORIES[l.c].items[l.i] };
  if (!found || found.it.soldOut) return null;
  const step = found.it.unit === "kg" ? 0.5 : 1;
  const qty = Number(l.qty);
  if (!Number.isFinite(qty) || qty <= 0 || qty > MAX_QTY) return null;
  if (Math.abs(qty / step - Math.round(qty / step)) > 1e-9) return null;
  const opts = Array.isArray(l.opts) ? l.opts : null;
  if (!opts || (found.it.opts || []).length !== opts.length) return null;
  if (!(found.it.opts || []).every((id, g) => Number.isInteger(opts[g]) && OPTS[id].choices[opts[g]])) return null;
  const note = typeof l.note === "string" ? l.note.slice(0, 200) : "";
  return { id: itemId(found.c, found.i), c: found.c, i: found.i, qty, opts: [...opts], note };
};
try { JSON.parse(localStorage.getItem(KEY) || "[]").forEach((l) => { const cl = cleanLine(l); if (cl) cart.push(cl); }); } catch (e) {}
const norm = (x) => x.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const esc = (x) => x.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

const $ = (id) => document.getElementById(id);
const txt = () => TEXT[lang];
const money = (n) => `${n} ${CONFIG.currency[lang]}`;
const stepOf = (unit) => (unit === "kg" ? 0.5 : 1);   // الكيلو بنص كيلو، القطعة بواحد
const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(1));
const keyOf = (c, i) => `${c}-${i}`;

/* ---------- أيقونات الفوتر (SVG بسيطة) ---------- */
const ICONS = {
  whatsapp:  '<path fill="currentColor" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>',
  facebook:  '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  tiktok:    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  youtube:   '<rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 16 12 10 15"/>',
  phone:     '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin:       '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'
};
const svg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- الوضع الليلي ---------- */
const THEME_KEY = "hc-theme";                          // اختيار المستخدم محفوظ على الجهاز
const THEME_ICONS = {
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sun:  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
};
const themeMeta = document.querySelector('meta[name="theme-color"]');
const currentTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
function renderThemeBtn() {
  const btn = $("themeBtn"); if (!btn) return;
  const dark = currentTheme() === "dark";
  btn.innerHTML = dark ? THEME_ICONS.sun : THEME_ICONS.moon;   // في الليلي نظهر شمس (زر الرجوع للنهاري) والعكس
  const label = dark ? txt().themeLight : txt().themeDark;
  btn.setAttribute("aria-label", label);
  btn.title = label;
}
function setTheme(t, save) {
  document.documentElement.dataset.theme = t;
  if (save) { try { localStorage.setItem(THEME_KEY, t); } catch (e) {} }
  if (themeMeta) themeMeta.content = t === "dark" ? "#0f1712" : "#1a4d2e";
  renderThemeBtn();
}
const ABOUT_LABEL = { ar: "بيانات المحل", en: "Shop info" };   // رابط صفحة hero-info.html (تحت الأقسام في الفوتر)
const toIntl = (p) => "+20" + p.replace(/^0/, "");   // 0127... ← +20127...

/* ---------- 1) رسم الصفحة ---------- */
function renderStatic() {
  const t = txt();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("langBtn").textContent = t.switchTo;
  document.title = t.pageTitle;
  $("chips").setAttribute("aria-label", t.sections);
  $("chipsL").setAttribute("aria-label", t.scrollLeft);
  $("chipsL").title = t.scrollLeft;
  $("chipsR").setAttribute("aria-label", t.scrollRight);
  $("chipsR").title = t.scrollRight;
  renderThemeBtn();
  $("tagline").textContent = t.tagline;
  $("deliveryHint").textContent = t.deliveryHint;
  $("fdKicker").textContent = t.fdKicker; $("fdTitle").textContent = t.fdTitle; $("fdSub").textContent = t.fdSub;
  $("fdCur").textContent = CONFIG.currency[lang];
  if ($("fdBadge")) $("fdBadge").textContent = lang === "ar" ? "فوق 1000" : "Over 1000";
  $("fabWrap").setAttribute("aria-label", t.quickActions);
  $("search").setAttribute("aria-label", t.search);
  $("itemSheet").setAttribute("aria-label", t.productOptions);
  $("cartTitle").textContent = t.orderTitle;
  $("totalLabel").textContent = t.total;
  $("sendBtn").textContent = t.send;
  setFloatLabels();
  $("doneTitle").textContent = t.doneTitle;
  $("orderNoLabel").textContent = t.orderNo;
  $("doneText").textContent = t.doneText;
  $("reopenBtn").textContent = t.reopen;
  $("backBtn").textContent = t.back; $("clearCartBtn").textContent = t.clearCart;
  renderFooter();
  renderStatus();
  renderDate();
  renderBanner();
  if ($("waFab").firstChild) updateFab();
  $("search").placeholder = t.search;
  $("installBtn").textContent = t.installShort;
  $("installBtn").setAttribute("aria-label", t.install);
  if (!$("installHint").hidden) renderInstallHint();
}

/* الليبلز العائمة: النص بيتحط في الليبل، والحقل بيفضل فاضي عشان الليبل يطفو */
function setFloatLabel(id, text) {
  const el = $(id);
  if (!el) return;
  el.placeholder = "\u00a0";
  const wrap = el.parentNode;
  const label = wrap && wrap.querySelector ? wrap.querySelector(".field-float") : null;
  if (label) label.textContent = text;
}
function setFloatLabels() {
  const t = txt();
  setFloatLabel("custName", t.name);
  setFloatLabel("custPhone", t.phone);
  setFloatLabel("custAddress", t.address);
  setFloatLabel("custNotes", t.notes);
}

function renderFooter() {
  const t = txt();
  $("footTag").textContent = t.tagline;
  $("followTitle").textContent = t.followUs;
  $("contactTitle").textContent = t.contactUs;
  $("mapTitle").textContent = t.ourLocation;

  // روابط الأقسام في الفوتر: نفس بيانات المنيو
  $("catsTitle").textContent = t.sections;
  $("footCats").innerHTML = CATEGORIES.map((cat, c) =>
    `<a class="footer__cat" href="#cat-${c}">${catIcon(cat, "footer__cat-icon")} ${cat[lang]}</a>`).join("");

  // رابط صفحة بيانات المحل: على سطره لوحده تحت الأقسام
  const fa = $("footAbout");
  if (fa) {
    fa.href = `hero-info.html?lang=${lang}`;
    fa.innerHTML = `<span class="footer__about-ico" aria-hidden="true">ℹ️</span><span class="footer__about-txt">${ABOUT_LABEL[lang]}</span><span class="footer__about-arrow" aria-hidden="true">${lang === "ar" ? "‹" : "›"}</span>`;
  }

  // السوشيال: الواتساب دايماً + اللي ليه رابط
  const links = [{ key: "whatsapp", label: "WhatsApp", url: `https://wa.me/${CONFIG.phone}` }]
    .concat(SOCIAL.filter((s) => s.url));
  $("social").innerHTML = links.map((s) =>
    `<a class="social__link" href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}" title="${s.label}">${svg(s.key)}</a>`
  ).join("");

  // التواصل: الأرقام + العنوان (لو موجود)
  let rows = CONFIG.phones.map((p) =>
    `<li><a href="tel:${toIntl(p)}">${svg("phone")}<span dir="ltr">${p}</span></a></li>`).join("");
  const addr = CONFIG.address[lang];
  if (addr) {
    const inner = `${svg("pin")}<span>${addr}</span>`;
    rows += CONFIG.address.mapUrl
      ? `<li><a href="${CONFIG.address.mapUrl}" target="_blank" rel="noopener">${inner}</a></li>`
      : `<li><span class="contact__row">${inner}</span></li>`;
  }
  $("contact").innerHTML = rows;

  // الحقوق والقائم على المشروع
  $("copy").textContent = `© ${new Date().getFullYear()} Hero Chicken — ${t.rights}`;
  const dev = CONFIG.developer;
  $("credit").innerHTML = `${t.credit}: ` + (dev.url
    ? `<a href="${dev.url}" target="_blank" rel="noopener">${dev[lang]}</a>`
    : `<strong>${dev[lang]}</strong>`);
}

// أيقونة القسم: صورة طبيعية لو متوفرة، والإيموجي احتياطي لو الصورة ما اتحملتش
const catIcon = (cat, cls) => cat.img
  ? `<img class="${cls}" src="${cat.img.replace("images/", "images/opt/")}" alt="${esc(cat[lang])}" loading="lazy" decoding="async" data-fb="${cat.icon}" data-o="${cat.img}" onerror="if(!this.dataset.r){this.dataset.r=1;this.src=this.dataset.o}else{this.outerHTML=this.dataset.fb}">`
  : (cls === "chip__icon" ? `<span class="chip__icon">${cat.icon}</span>` : cat.icon);

/* ---------- الأكثر طلباً ---------- */
const BEST_SELLERS = ["صدور متبلة يوناني", "لانشون فراخ مدخن", "برجر فراخ بحشو الجبنة", "دبابيس سويت اند سور"];
function bestSellersHTML() {
  const picks = [];
  BEST_SELLERS.forEach((name) => {
    CATEGORIES.forEach((cat, c) => {
      cat.items.forEach((it, i) => { if (it.ar === name || it.en === name) picks.push({ cat, it, c, i }); });
    });
  });
  if (!picks.length) return "";
  const cards = picks.map(({ cat, it, c, i }) =>
    cardHTML(cat, it, c, i).replace(`id="ctl-${c}-${i}"`, `id="ctl-bs-${c}-${i}"`)).join("");
  return `<section class="cat best" id="cat-best" data-c="${picks[0].c}">
       <h2 class="cat-title"><span class="flame" aria-hidden="true">🔥</span> ${txt().badge_top}</h2>
       <div class="grid">${cards}</div>
     </section>`;
}

function renderMenu() {
  $("chips").innerHTML = CATEGORIES.map((cat, c) =>
    `<button class="chip" type="button" data-action="chip" data-c="${c}">
       ${catIcon(cat, "chip__icon")}${cat[lang]}
     </button>`).join("");

  $("menu").innerHTML = bestSellersHTML() + CATEGORIES.map((cat, c) =>
    `<section class="cat" id="cat-${c}" data-c="${c}">
       <h2 class="cat-title">${cat[lang]}${cat.note ? ` <small style="font-size:.8em;font-weight:600;opacity:.85">(${cat.note[lang]})</small>` : ""}</h2>
       <div class="grid">${cat.items.map((item, i) => cardHTML(cat, item, c, i)).join("")}</div>
     </section>`).join("");

  observeSections();
  updateChipArrows();
  applySearch();
}

/* ---------- حفظ بيانات العميل على موبايله ---------- */
const CKEY = "hc-cust";
function loadCust() {
  try {
    const c = JSON.parse(localStorage.getItem(CKEY) || "null");
    if (!c) return;
    $("custName").value = c.name || ""; $("custPhone").value = c.phone || ""; $("custAddress").value = c.address || "";
    if (AREAS[c.areaIdx]) areaIdx = c.areaIdx;
    if (c.payIdx < PAYS.length) payIdx = c.payIdx;
    if (c.mode === "pickup" || c.mode === "delivery") mode = c.mode;
  } catch (e) {}
}
function saveCust() {
  try {
    localStorage.setItem(CKEY, JSON.stringify({ name: $("custName").value.trim(), phone: $("custPhone").value.trim(),
      address: $("custAddress").value.trim(), areaIdx, payIdx, mode }));
  } catch (e) {}
}
function forgetCust() {
  try { localStorage.removeItem(CKEY); } catch (e) {}
  ["custName", "custPhone", "custAddress"].forEach((id) => { $(id).value = ""; });
}

/* ---------- البحث ---------- */
function applySearch() {
  const q = norm($("search").value.trim());
  let any = false;
  document.querySelectorAll(".cat").forEach((sec) => {
    let n = 0;
    sec.querySelectorAll(".card").forEach((cd) => { const ok = !q || cd.dataset.s.includes(q); cd.hidden = !ok; if (ok) n++; });
    sec.hidden = n === 0;
    if (n) any = true;
  });
  $("noResults").textContent = txt().noResults;
  $("noResults").hidden = any || !q;
}

/* ---------- أزرار جنب الشاشة (واتساب + لأعلى) ---------- */
function updateFab() {
  const t = txt();
  $("waFab").href = `https://wa.me/${CONFIG.phone}?text=${encodeURIComponent(t.waHello)}`;
  $("waFab").setAttribute("aria-label", t.whatsappContact);
  $("waFab").querySelector(".fab__label").textContent = t.whatsappContact;
  $("toTop").setAttribute("aria-label", t.toTop);
}
function setupFab() {
  $("waFab").innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.whatsapp}</svg><span class="fab__label"></span>`;
  $("toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  const onScroll = () => {
    $("toTop").hidden = window.scrollY < 400;
    chipsWrap.classList.toggle("is-stuck", chipsWrap.getBoundingClientRect().top <= 1);   // خلفية للشريط وهو ثابت فوق
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); updateFab();
}

/* ---------- بنر العروض ---------- */
let bannerIdx = 0, bannerTimer;
function renderBanner() {
  const list = CONFIG.banners || [], el = $("banner"), t = txt();
  el.hidden = !list.length;
  clearInterval(bannerTimer);
  if (!list.length) return;
  el.innerHTML = `<details class="offers"><summary><span>${t.offersTitle}</span><span class="offers__toggle">${t.offerDetails} <span aria-hidden="true">⌄</span></span></summary>
    <div class="offers__body">${list.map((b) => `<p class="offers__entry">${esc(b[lang])}</p>`).join("")}
    <p class="offers__note">${t.offerNote}</p></div></details>`;
}

/* ---------- بيانات المحل لجوجل (Schema.org) ---------- */
function injectSchema() {
  if (!/^https?:$/.test(location.protocol)) return;
  const B = CONFIG.business, H = CONFIG.hours, base = location.origin + location.pathname.replace(/[^/]*$/, "");
  const desc = (document.querySelector('meta[name="description"]') || {}).content || "";
  const data = {
    "@context": "https://schema.org", "@type": "GroceryStore",
    name: "Hero Chicken", alternateName: "دجاج هيرو", description: desc,
    url: base, image: base + "images/logo.png", logo: base + "images/logo.png",
    telephone: toIntl(CONFIG.phones[0]),
    address: { "@type": "PostalAddress", addressLocality: B.locality, addressRegion: B.region, addressCountry: B.country },
    geo: { "@type": "GeoCoordinates", latitude: B.geo.lat, longitude: B.geo.lng },
    hasMap: CONFIG.address.mapUrl,
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"],   // الجمعة إجازة أسبوعية
      opens: H.open, closes: H.close === "24:00" ? "23:59" : H.close }],
    areaServed: B.locality,
    paymentAccepted: (CONFIG.payments || []).map((p) => p.en).join(", "),
    sameAs: SOCIAL.filter((s) => s.url).map((s) => s.url)
  };
  const el = document.createElement("script");
  el.type = "application/ld+json"; el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
}

/* ---------- الإحصائيات (من غير بيانات شخصية) ---------- */
function loadAnalytics() {
  const A = CONFIG.analytics || {};
  if (/^G-[A-Z0-9]+$/.test(A.ga4 || "")) {
    const g = document.createElement("script");
    g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + A.ga4; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date()); window.gtag("config", A.ga4);
  }
  if (/^[a-f0-9]{16,64}$/i.test(A.cloudflareToken || "")) {
    const c = document.createElement("script");
    c.defer = true; c.src = "https://static.cloudflareinsights.com/beacon.min.js";
    c.setAttribute("data-cf-beacon", JSON.stringify({ token: A.cloudflareToken })); document.head.appendChild(c);
  }
}
const track = (name, params) => { if (window.gtag) window.gtag("event", name, params); };

/* ---------- تثبيت المنيو كتطبيق (PWA) ---------- */
let installEvt = null;
function renderInstallHint() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  $("installHint").textContent = ios ? txt().installIos : txt().installOther;
}
function setupPWA() {
  const ok = location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (ok && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const btn = $("installBtn");
  const standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  btn.hidden = !!standalone;                         // الزر ثابت، ويختفي بس لو المنيو مفتوح كتطبيق
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });
  btn.addEventListener("click", async () => {
    if (installEvt) {
      const event = installEvt; installEvt = null;
      try { await event.prompt(); await event.userChoice; return; } catch (e) { /* Show manual steps if native installation is unavailable. */ }
    }
    // لو المتصفح مش بيدعم التثبيت المباشر نوريه الخطوات
    renderInstallHint();
    $("installHint").hidden = false;
  });
  window.addEventListener("appinstalled", () => { btn.hidden = true; $("installHint").hidden = true; track("pwa_installed"); });
}

function cardHTML(cat, item, c, i) {
  const t = txt();
  const price = item.price === null ? `<small>${t.askPrice}</small>` : `${item.oldPrice ? `<s>${item.oldPrice}</s> ` : ""}${money(item.price)} <small>/ ${t[item.unit]}</small>`;
  const badge = item.soldOut ? `<span class="badge badge--out">${t.soldOut}</span>` : item.badge ? `<span class="badge badge--${item.badge}">${t["badge_" + item.badge]}</span>` : "";
  const img = item.img ? `<img src="${item.img.replace("images/","images/opt/")}" alt="${esc(item[lang])}" loading="lazy" decoding="async" data-fb="${cat.icon}" data-o="${item.img}" onerror="if(!this.dataset.r){this.dataset.r=1;this.src=this.dataset.o}else{this.parentNode.textContent=this.dataset.fb}">` : cat.icon;
  return `<article class="card${item.soldOut ? " card--out" : ""}" data-s="${norm(item.ar + " " + item.en)}">${badge}
      <div class="card__img">${img}</div>
      <div class="card__name">${item[lang]}</div>
      <div class="card__price">${price}</div>
      <div class="card__ctl" id="ctl-${c}-${i}">${ctlHTML(c, i)}</div>
    </article>`;
}
function ctlHTML(c, i) {
  if (CATEGORIES[c].items[i].soldOut) return `<button class="add-btn" type="button" disabled>${txt().soldOut}</button>`;
  const q = cart.filter((l) => l.c === c && l.i === i).reduce((s, l) => s + l.qty, 0);
  return (q ? `<div class="in-cart">✓ ${fmt(q)} ${txt()[CATEGORIES[c].items[i].unit]}</div>` : "") +
    `<button class="add-btn" type="button" data-action="open" data-c="${c}" data-i="${i}">${txt().add}</button>`;
}
function refreshCtl(c, i) {
  const html = ctlHTML(c, i);
  [`ctl-${c}-${i}`, `ctl-bs-${c}-${i}`].forEach((id) => { const el = $(id); if (el) el.innerHTML = html; });
}

/* ---------- نافذة اختيار الصنف ---------- */
let cur = null;
const unitPrice = (it, opts) => it.price + (it.opts || []).reduce((s, id, g) => s + (OPTS[id].choices[opts[g]].plus || 0), 0);

function openItem(c, i) {
  if (CATEGORIES[c].items[i].soldOut) return;
  cur = { c, i, qty: 1, opts: (CATEGORIES[c].items[i].opts || []).map(() => 0), note: "" };
  renderItem(); $("itemSheet").classList.add("is-open");
}
function closeItem() { $("itemSheet").classList.remove("is-open"); cur = null; }

function renderItem() {
  const note = $("itemNote"); if (note) cur.note = note.value;
  const it = CATEGORIES[cur.c].items[cur.i], t = txt();
  const groups = (it.opts || []).map((id, g) =>
    `<div class="opt"><h4>${OPTS[id][lang]}</h4><div class="opt__row">` +
    OPTS[id].choices.map((ch, k) => `<button type="button" class="pill${cur.opts[g] === k ? " is-on" : ""}" data-action="opt" data-g="${g}" data-k="${k}">${ch[lang]}${ch.plus ? ` (+${ch.plus})` : ""}</button>`).join("") +
    `</div></div>`).join("");
  const quick = (QUICK[it.unit] || QUICK.pc).map((q) => `<button type="button" class="pill${cur.qty === q ? " is-on" : ""}" data-action="q" data-q="${q}">${fmt(q)}</button>`).join("");
  const total = it.price === null ? t.askPrice : money(unitPrice(it, cur.opts) * cur.qty);
  $("itemPanel").innerHTML = `<button class="panel__close" type="button" data-action="closeItem" aria-label="×">×</button>
    <h2 class="panel__title">${it[lang]}</h2>${groups}
    <div class="opt"><h4>${t.qtyTitle} (${t[it.unit]})</h4><div class="opt__row">${quick}</div>
      <div class="qty qty--big"><button type="button" data-action="qdec" aria-label="-">−</button><span>${fmt(cur.qty)} ${t[it.unit]}</span><button type="button" data-action="qinc" aria-label="+">+</button></div></div>
    <textarea class="field" id="itemNote" rows="2" placeholder="${t.itemNote}">${esc(cur.note)}</textarea>
    <button class="send-btn add-line" type="button" data-action="addLine">${t.addToCart} — ${total}</button>`;
}
function addLine() {
  const note = $("itemNote"); cur.note = note ? note.value.trim() : "";
  const same = cart.find((l) => l.id === itemId(cur.c, cur.i) && l.note === cur.note && l.opts.join() === cur.opts.join());
  if (same) same.qty = Math.min(MAX_QTY, same.qty + cur.qty);
  else cart.push({ id: itemId(cur.c, cur.i), c: cur.c, i: cur.i, qty: Math.min(MAX_QTY, cur.qty), opts: [...cur.opts], note: cur.note });
  track("add_to_cart", { item_name: CATEGORIES[cur.c].items[cur.i].en });
  const { c, i } = cur; closeItem(); refreshCtl(c, i); updateCartBar();
  [`ctl-${c}-${i}`, `ctl-bs-${c}-${i}`].forEach((id) => { const el = $(id); if (el) restartAnim(el.querySelector(".add-btn"), "is-popped"); });
}

/* ---------- 2) السلة ---------- */
function changeLine(idx, dir) {
  const l = cart[idx], it = CATEGORIES[l.c].items[l.i];
  l.qty = Math.min(MAX_QTY, l.qty + dir * stepOf(it.unit));
  if (l.qty <= 0) cart.splice(idx, 1);
  refreshCtl(l.c, l.i); updateCartBar(); renderCart();
}

function cartLines() {
  let total = 0, hasUnpriced = false;
  const lines = cart.map((l, idx) => {
    const it = CATEGORIES[l.c].items[l.i];
    const sub = it.price === null ? null : unitPrice(it, l.opts) * l.qty;
    if (sub === null) hasUnpriced = true; else total += sub;
    return { ...l, idx, name: it[lang], unit: txt()[it.unit], sub,
             unitPrice: it.price === null ? null : unitPrice(it, l.opts),
             extra: (it.opts || []).map((id, g) => OPTS[id].choices[l.opts[g]][lang]) };
  });
  return { lines, total, hasUnpriced };
}

/* حركة صغيرة: بنشيل الكلاس ونرجعه عشان الحركة تتعاد في كل ضغطة */
function restartAnim(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
}
let lastCartSig = null;
let lastQty = null;
function updateCartBar() {
  const { lines, total } = cartLines();
  const sig = lines.length + ":" + total;
  if (lastCartSig !== null && sig !== lastCartSig && lines.length) restartAnim($("cartBar"), "is-bump");
  lastCartSig = sig;
  saveCart();
  document.body.classList.toggle("has-cart", lines.length > 0);
  $("cartBar").classList.toggle("is-visible", lines.length > 0);
  $("cartCount").textContent = `${txt().viewOrder} (${lines.length} ${lines.length === 1 ? txt().itemWord : txt().itemsWord})`;
  $("cartTotal").textContent = total ? money(total) : "";
  const qty = lines.length;   // العداد بيعَدّ الأصناف، زي نص "عرض الطلب (٢ صنف)"
  ["cartBadge", "drawerBadge"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.textContent = fmt(qty);
    el.hidden = !lines.length;
  });
  if (lastQty !== null && qty !== lastQty && lines.length) restartAnim($("cartBadge"), "is-pop");
  lastQty = qty;
}

function renderCart() {
  const { lines, total, hasUnpriced } = cartLines();
  if (!lines.length) return closeCart();
  $("cartList").innerHTML = lines.map((l) =>
    `<div class="cart-row">
       <div class="cart-row__name">${l.name}${(() => { const meta = [...l.extra, l.unitPrice === null ? "" : `${money(l.unitPrice)} / ${l.unit}`].filter(Boolean).join(" • "); return meta ? `<small>${meta}</small>` : ""; })()}${l.note ? `<small>📝 ${esc(l.note)}</small>` : ""}</div>
       <span class="cart-row__price">${l.sub === null ? "—" : money(l.sub)}</span>
       <div class="qty">
         <button type="button" data-action="cdec" data-idx="${l.idx}" aria-label="-">−</button>
         <span class="qty__n">${fmt(l.qty)}</span>
         <button type="button" data-action="cinc" data-idx="${l.idx}" aria-label="+">+</button>
       </div>
     </div>`).join("");
  renderDelivery();
}

/* ---------- مواعيد العمل ---------- */
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
function nowMin() {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: CONFIG.hours.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = (x) => Number(p.find((q) => q.type === x).value);
  return g("hour") * 60 + g("minute");
}
function nowDay() {
  const d = new Intl.DateTimeFormat("en-US", { timeZone: CONFIG.hours.tz, weekday: "short" }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(d);
}
const WEEKLY_OFF = 5; // الجمعة إجازة أسبوعية
const OFF_LABEL = { ar: "مغلق الجمعة", en: "Closed Fridays" };
const TOMORROW_LABEL = { ar: "بكرة", en: "tomorrow" };
const isOpenNow = () => { const n = nowMin(); return nowDay() !== WEEKLY_OFF && n >= toMin(CONFIG.hours.open) && n < toMin(CONFIG.hours.close); };
function renderDate() {
  const locale = lang === "ar" ? "ar-EG" : "en-GB";
  const now = new Date(), zone = CONFIG.hours.tz, el = $("todayDate");
  el.textContent = new Intl.DateTimeFormat(locale, { timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = key => parts.find(p => p.type === key).value;
  el.dateTime = `${part("year")}-${part("month")}-${part("day")}`;
}
function fmtTime(hhmm) {
  const hr = Math.floor(toMin(hhmm) / 60) % 24, mn = toMin(hhmm) % 60;
  const suf = lang === "ar" ? (hr < 12 ? "ص" : "م") : (hr < 12 ? "AM" : "PM");
  return `${hr % 12 || 12}${mn ? ":" + String(mn).padStart(2, "0") : ""} ${suf}`;
}
function renderStatus() {
  const t = txt(), o = isOpenNow(), H = CONFIG.hours, el = $("status");
  el.className = "status " + (o ? "is-open" : "is-closed");
  const offText = nowDay() === WEEKLY_OFF
    ? `${OFF_LABEL[lang]} • ${t.opensAt} ${TOMORROW_LABEL[lang]} ${fmtTime(H.open)}`
    : `${t.closedNow} • ${t.opensAt} ${fmtTime(H.open)}`;
  el.innerHTML = `<i></i>` + (o ? `${t.openNow} • ${t.until} ${fmtTime(H.close)}` : offText);
}

/* ---------- التوصيل والحد الأدنى والموقع ---------- */
const AREAS = CONFIG.delivery.areas;
let mode = "delivery", areaIdx = 0, locState = "none", geo = null;
const PAYS = CONFIG.payments || [];
let payIdx = 0;

/* الدفع بإنستاباي: لينك الدفع + رقم واتساب المحل لاستلام صورة الإيصال */
const INSTAPAY_LINK = "https://ipn.eg/C/Q/ahmedjalal0086/instapay?ISIGN=23052603MEUCIDBq3s+L+U1qL0oTQasL/eTfIFW0+Y09jivIS2z2mQdGAiEA1eWY5pVJr3ke3CBBNqfEpEesNXaVLLAKdsOECS3zVfw=";
const SHOP_WA = "20" + CONFIG.phones[0].replace(/^0+/, "");
const PAY_INSTA_T = {
  ar: { amount: "المبلغ المطلوب", pay: "ادفع بإنستاباي", receipt: "بعد ما تدفع، ابعت صورة الإيصال على واتساب المحل", waMsg: "إيصال تحويل إنستاباي — المبلغ:" },
  en: { amount: "Amount to pay", pay: "Pay with InstaPay", receipt: "After paying, send the receipt screenshot to the shop on WhatsApp", waMsg: "InstaPay receipt — amount:" }
};

function orderCalc() {
  const { total, hasUnpriced } = cartLines(), a = AREAS[areaIdx], del = mode === "delivery";
  const min = del ? (a.min ?? CONFIG.delivery.minOrder) : 0;
  const FREE_OVER = CONFIG.delivery.freeOver ?? 1000;
  // توصيل مجاني لو الطلب فوق الحد — بس لما كل الأصناف ليها سعر (الإجمالي يكون كامل)
  const freeDel = del && !hasUnpriced && total > FREE_OVER;
  const fee = del ? (freeDel ? 0 : a.fee) : 0;                   // null = بيبدأ من رقم وبيتحدد حسب المسافة
  return { total, hasUnpriced, a, del, min, fee, freeDel, grand: total + (fee || 0), left: min - total,
           blocked: del && !hasUnpriced && total < min, pending: hasUnpriced || (del && !freeDel && fee === null) };
}
const feeText = (a, o) => (o && o.freeDel) ? txt().free : a.fee === null ? txt().feeLater : a.fee ? money(a.fee) : txt().free;

const PAY_LOGOS = [
  { match: "فودافون", svg: `<svg viewBox="4.6 18.3 34.8 34.9" aria-hidden="true"><path fill-rule="evenodd" fill="#e60000" d="m4.6 35.7c0-9.6 7.8-17.4 17.4-17.4 9.5 0 17.3 7.8 17.3 17.4 0 9.7-7.8 17.5-17.3 17.5-9.6 0-17.4-7.8-17.4-17.5zm7.7-0.9c0.1 6.6 5 10.7 9.8 10.7 5.9-0.1 9.4-4.9 9.3-9.4 0-4.4-2.4-7.6-7.7-8.9 0 0 0-0.1 0-0.3 0-3.3 2.5-6.3 5.7-6.9-0.3-0.1-0.8-0.2-1.3-0.2-3.6 0.1-7.6 1.6-10.5 4-2.9 2.5-5.3 6.7-5.3 11z"/></svg>` },
  { match: "إنستاباي", img: "data:image/png;base64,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" }
];
const payLogo = (p) => {
  const f = PAY_LOGOS.find((x) => p.ar.includes(x.match));
  if (!f) return "";
  return f.svg ? `<span class="pay-logo">${f.svg}</span>` : `<img class="pay-logo" src="${f.img}" alt="">`;
};
/* لوحة الدفع: بتظهر تحت أزرار الدفع بس لما يكون إنستاباي هو المختار */
function renderPayPanel(o) {
  const box = $("payInsta");
  if (!box) return;
  const insta = PAYS.length && (PAYS[payIdx].ar || "").includes("إنستاباي");
  box.hidden = !insta;
  if (!insta) { box.innerHTML = ""; return; }
  const w = PAY_INSTA_T[lang] || PAY_INSTA_T.ar;
  const waHref = `https://wa.me/${SHOP_WA}?text=${encodeURIComponent(w.waMsg + " " + money(o.grand))}`;
  box.innerHTML =
    `<div class="pay-insta__row"><span>${w.amount}</span><strong class="pay-insta__amt">${money(o.grand)}</strong></div>` +
    `<a class="pay-insta__btn" href="${INSTAPAY_LINK}" target="_blank" rel="noopener noreferrer">${w.pay}</a>` +
    `<a class="pay-insta__wa" href="${waHref}" target="_blank" rel="noopener noreferrer">${w.receipt}</a>`;
}

function renderDelivery() {
  const t = txt(), o = orderCalc();
  $("modeDel").textContent = "🛵 " + t.deliveryMode;
  $("modePick").textContent = "🏪 " + t.pickupMode;
  $("modeDel").classList.toggle("is-on", o.del);
  $("modePick").classList.toggle("is-on", !o.del);
  $("deliveryBox").hidden = !o.del;
  $("area").innerHTML = AREAS.map((a, k) => `<option value="${k}">${a[lang]} — ${feeText(a)}</option>`).join("");
  $("area").value = areaIdx;
  $("locBtn").textContent = t.locate;
  $("locStatus").textContent = { none: "", wait: t.locWait, ok: t.locOk, fail: t.locFail }[locState];
  $("feeRows").innerHTML = `<div class="fee-row"><span>${t.subtotal}</span><span>${money(o.total)}</span></div>` +
    (o.del ? `<div class="fee-row"><span>${t.deliveryFee}</span><span>${feeText(o.a, o)}</span></div>` : "");
  $("totalLabel").textContent = o.hasUnpriced ? t.knownAmount : o.pending ? t.totalBeforeDelivery : t.total;
  $("totalValue").textContent = money(o.grand);
  $("cartNote").textContent = [o.hasUnpriced ? t.unpricedNote : "", o.freeDel ? t.freeHit : "", o.del && !o.freeDel && o.fee === null ? t.deliveryPending : ""].filter(Boolean).join(" ");
  $("formMsg").textContent = o.blocked ? t.minMsg.replace("{min}", money(o.min)).replace("{left}", money(o.left)) : "";
  $("hoursNote").textContent = isOpenNow() ? "" : `${t.closedNote} ${fmtTime(CONFIG.hours.open)}`;
  $("paySec").hidden = !PAYS.length;
  $("payTitle").textContent = t.payTitle;
  $("payRow").innerHTML = PAYS.map((p, k) => `<button type="button" class="pill${k === payIdx ? " is-on" : ""}" data-action="pay" data-k="${k}">${payLogo(p)}${p[lang]}</button>`).join("");
  $("forgetBtn").textContent = t.forget;
  $("sendBtn").disabled = o.blocked;
  renderPayPanel(o);
  setFloatLabel("custPhone", t.phone + (o.del ? " *" : ""));
  setFloatLabel("custAddress", t.address + (o.del ? " *" : ""));
}

function locate() {
  if (!navigator.geolocation) { locState = "fail"; return renderDelivery(); }
  locState = "wait"; renderDelivery();
  navigator.geolocation.getCurrentPosition(
    (p) => { geo = { lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }; locState = "ok"; renderDelivery(); },
    () => { locState = "fail"; renderDelivery(); },
    { enableHighAccuracy: true, timeout: 10000 });
}

function openCart() {
  showForm();
  renderCart();
  if (!cart.length) return;
  const sheet = $("sheet");
  sheet.classList.remove("is-closing");
  sheet.classList.add("is-open", "is-fresh");
  setTimeout(() => sheet.classList.remove("is-fresh"), 600);
}
function closeCart() {
  const sheet = $("sheet");
  if (!sheet.classList.contains("is-open")) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { sheet.classList.remove("is-open"); return; }
  sheet.classList.add("is-closing");
  setTimeout(() => sheet.classList.remove("is-open", "is-closing"), 240);
}

/* التبديل بين نموذج الطلب وشاشة الشكر */
function showForm() { $("orderForm").hidden = false; $("done").hidden = true; }
function showDone(orderNo) {
  $("orderNo").textContent = orderNo;
  $("orderForm").hidden = true;
  $("done").hidden = false;
}

/* رقم الطلب: HC- + 4 أرقام عشوائية */
const newOrderNo = () => "HC-" + (Math.floor(Math.random() * 9000) + 1000);
let lastLink = "";

/* رجوع للمنيو: السلة بتفضل زي ما هي، عشان العميل يقدر يكمّل طلبه أو يعدّله بعد ما يرجع من واتساب */
function finishOrder() {
  closeCart(); showForm(); renderMenu(); updateCartBar();
}

/* ---------- 3) إرسال الطلب على واتساب ---------- */
/* تطبيع رقم الموبايل المصري: أرقام عربية (٠١٢٣) وفارسية (۰۱۲۳) بتتحول،
   و+20 / 0020 / 20 في الأول بتتشال، والمسافات والشرط بتتشال.
   الصح: 01 وبعدها 0/1/2/5 و8 أرقام (11 رقم). بيرجع الرقم النضيف أو "". */
const normalizeEgPhone = (raw) => {
  let v = String(raw || "")
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[^\d+]/g, "");
  if (v.startsWith("+20")) v = "0" + v.slice(3);
  else if (v.startsWith("0020")) v = "0" + v.slice(4);
  else if (v.startsWith("20") && v.length === 12) v = "0" + v.slice(2);
  if (v.length === 10 && v.startsWith("1")) v = "0" + v;
  return /^01[0125]\d{8}$/.test(v) ? v : "";
};
function sendOrder() {
  const t = txt();
  const { lines } = cartLines();
  if (!lines.length) return;
  const o = orderCalc();
  if (o.blocked) return;
  const phoneOk = normalizeEgPhone($("custPhone").value);
  if (o.del && (!phoneOk || !$("custAddress").value.trim())) {
    $("formMsg").textContent = !phoneOk && $("custPhone").value.trim() ? t.badPhone : t.needInfo;
    $("custPhone").classList.toggle("is-bad", !phoneOk);
    $("custAddress").classList.toggle("is-bad", !$("custAddress").value.trim());
    (!phoneOk ? $("custPhone") : $("custAddress")).focus();
    return;
  }
  if (!o.del && $("custPhone").value.trim() && !phoneOk) {
    $("formMsg").textContent = t.badPhone;
    $("custPhone").classList.add("is-bad");
    $("custPhone").focus();
    return;
  }
  if (phoneOk) $("custPhone").value = phoneOk;   // الرقم بيتبعت في الرسالة بصيغته النضيفة
  ["custPhone", "custAddress"].forEach((id) => $(id).classList.remove("is-bad"));
  saveCust();
  const orderNo = newOrderNo();
  let msg = `*${t.msgHeader}* 🛒\n*${t.orderNo}* ${orderNo}\n\n`;
  msg += lines.map((l) =>
    `• ${l.name}${l.extra.length ? ` (${l.extra.join("، ")})` : ""}: ${fmt(l.qty)} ${l.unit}` +
    (l.sub === null ? ` (${t.askPrice})` : ` = ${money(l.sub)}`) + (l.note ? `\n   📝 ${l.note}` : "")
  ).join("\n");
  msg += "\n\n" + (o.del
    ? `🚚 *${t.deliveryMode}* — ${o.a[lang]}` + (o.freeDel ? ` (${t.deliveryFee}: ${t.free})` : o.fee === null ? ` (${t.deliveryFee}: ${t.feeLater})` : o.fee ? ` (${t.deliveryFee}: ${money(o.fee)})` : "")
    : `🏪 *${t.pickupMode}*`);
  msg += `\n*${(o.hasUnpriced ? t.knownAmount : o.pending ? t.subtotal : t.total)}:* ${money(o.grand)}`;
  if (o.hasUnpriced) msg += `\n${t.unpricedNote}`;
  if (o.freeDel) msg += `\n${t.freeHit}`;
  if (o.del && !o.freeDel && o.fee === null) msg += `\n${t.deliveryPending}`;
  if (PAYS.length) msg += `\n💵 ${t.payTitle}: ${PAYS[payIdx][lang]}`;
  if (o.del && geo) msg += `\n📍 https://maps.google.com/?q=${geo.lat},${geo.lng}`;
  if (!isOpenNow()) msg += `\n⏰ ${t.offHours}`;

  const name = $("custName").value.trim();
  const phone = $("custPhone").value.trim();
  const address = $("custAddress").value.trim();
  const notes = $("custNotes").value.trim();
  if (name) msg += `\n${t.name}: ${name}`;
  if (phone) msg += `\n${t.phone}: ${phone}`;
  if (address) msg += `\n${t.address}: ${address}`;
  if (notes) msg += `\n${t.notes}: ${notes}`;

  lastLink = `https://wa.me/${CONFIG.phone}?text=${encodeURIComponent(msg)}`;
  const win = window.open(lastLink, "_blank");
  if (!win) {
    /* واتساب ما فتحش (المتصفح حظر النافذة): ما نعرضش شاشة نجاح،
       نوري زرار إرسال واضح يفتح اللينك بضغطة العميل نفسه. */
    $("formMsg").innerHTML = "";
    const b = document.createElement("button");
    b.type = "button"; b.className = "send-btn"; b.textContent = t.waBlocked;
    b.addEventListener("click", () => { if (window.open(lastLink, "_blank")) showDone(orderNo); });
    $("formMsg").appendChild(b);
    return;
  }
  track("send_order", { value: o.grand, currency: "EGP", delivery: o.del });
  showDone(orderNo);
}

/* ---------- شريط الأقسام: سحب + عجلة الماوس + أسهم ---------- */
const chipsEl = $("chips"), chipsWrap = $("chipsWrap");
let dragged = false;

function updateChipArrows() {
  const max = chipsEl.scrollWidth - chipsEl.clientWidth;
  const pos = document.documentElement.dir === "rtl" ? max + chipsEl.scrollLeft : chipsEl.scrollLeft; // المسافة من الشمال
  chipsWrap.classList.toggle("can-l", pos > 2);
  chipsWrap.classList.toggle("can-r", pos < max - 2);
}
function startChip(ch) {                     // نخلي القسم الحالي في أول الشريط (يمين في العربي)
  const a = ch.getBoundingClientRect(), b = chipsEl.getBoundingClientRect(), pad = 16;
  const delta = document.documentElement.dir === "rtl" ? a.right - b.right + pad : a.left - b.left - pad;
  chipsEl.scrollBy({ left: delta, behavior: "smooth" });
}
function setupChips() {
  chipsEl.addEventListener("scroll", updateChipArrows, { passive: true });
  window.addEventListener("resize", updateChipArrows);
  $("chipsL").addEventListener("click", () => chipsEl.scrollBy({ left: -260, behavior: "smooth" }));
  $("chipsR").addEventListener("click", () => chipsEl.scrollBy({ left: 260, behavior: "smooth" }));
  chipsEl.addEventListener("wheel", (e) => {            // العجلة العادية تحرك الشريط أفقياً
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    chipsEl.scrollBy({ left: e.deltaY * (document.documentElement.dir === "rtl" ? -1 : 1) });
  }, { passive: false });
  let down = false, startX = 0, startLeft = 0;           // السحب بالماوس
  chipsEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; dragged = false; startX = e.clientX; startLeft = chipsEl.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { dragged = true; chipsEl.classList.add("is-dragging"); }
    if (dragged) chipsEl.scrollLeft = startLeft - dx;
  });
  window.addEventListener("pointerup", () => { down = false; chipsEl.classList.remove("is-dragging"); });
  chipsEl.addEventListener("click", (e) => {            // بعد السحب منعدّيش الضغطة
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
  }, true);
}

/* ---------- 4) تمييز القسم الحالي أثناء النزول ---------- */
let observer;
function observeSections() {
  if (observer) observer.disconnect();
  if (!("IntersectionObserver" in window)) return;
  observer = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      document.querySelectorAll(".chip").forEach((ch) => {
        const on = ch.dataset.c === en.target.dataset.c;
        ch.classList.toggle("is-active", on);
        if (on && !dragged ) startChip(ch);
      });
    });
  }, { rootMargin: "-120px 0px -65% 0px" });
  document.querySelectorAll(".cat").forEach((s) => observer.observe(s));
}

/* ---------- 5) الأحداث ---------- */
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const d = el.dataset, a = d.action;
  if (a === "open") openItem(Number(d.c), Number(d.i));
  else if (a === "chip") $(`cat-${d.c}`).scrollIntoView({ behavior: "smooth", block: "start" });
  else if (a === "cdec") changeLine(Number(d.idx), -1);
  else if (a === "cinc") changeLine(Number(d.idx), 1);
  else if (a === "mode") { mode = d.m; renderCart(); }
  else if (a === "pay") { payIdx = Number(d.k); renderDelivery(); }
  else if (a === "closeItem") closeItem();
  else if (a === "addLine") addLine();
  else if (cur) {                                   // أزرار نافذة الصنف
    const unit = CATEGORIES[cur.c].items[cur.i].unit;
    if (a === "opt") cur.opts[Number(d.g)] = Number(d.k);
    else if (a === "q") cur.qty = Number(d.q);
    else if (a === "qinc") cur.qty = Math.min(MAX_QTY, cur.qty + stepOf(unit));
    else if (a === "qdec") cur.qty = Math.max(stepOf(unit), cur.qty - stepOf(unit));
    renderItem();
  }
});
$("itemSheet").addEventListener("click", (e) => { if (e.target === $("itemSheet")) closeItem(); });

$("themeBtn").addEventListener("click", () => {
  setTheme(currentTheme() === "dark" ? "light" : "dark", true);
});
$("langBtn").addEventListener("click", () => {
  lang = lang === "ar" ? "en" : "ar";
  try { localStorage.setItem("hc-lang", lang); } catch (e) {}
  renderStatic(); renderMenu(); updateCartBar();
  if ($("sheet").classList.contains("is-open")) renderCart();
  if (cur) renderItem();
});
$("cartBar").addEventListener("click", openCart);
$("closeBtn").addEventListener("click", closeCart);
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeCart(); });
$("sendBtn").addEventListener("click", sendOrder);
$("search").addEventListener("input", applySearch);
$("locBtn").addEventListener("click", locate);
$("forgetBtn").addEventListener("click", forgetCust);
$("area").addEventListener("change", (e) => { areaIdx = Number(e.target.value); renderCart(); });
$("reopenBtn").addEventListener("click", () => window.open(lastLink, "_blank"));
$("backBtn").addEventListener("click", finishOrder); $("clearCartBtn").addEventListener("click", () => { cart.length = 0; saveCart(); updateCartBar(); });

/* ---------- فيديو الهيدر ---------- */
function setupHeroVideo() {
  const v = document.querySelector(".hero__video");
  if (!v) return;
  v.muted = true;                                          // ضروري عشان التشغيل التلقائي
  v.addEventListener("loadeddata", () => v.classList.add("is-in"), { once: true }); // أول فريم جاهز: الصورة تطلع بحركة خفيفة
  const src = v.querySelector("source");
  if (!src || !src.dataset.src) { v.remove(); return; }
  const conn = navigator.connection || {};
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) { v.remove(); return; } // نت ضعيف جداً: من غير فيديو خالص
  let started = false;
  const start = () => {
    if (started) return; started = true;
    src.src = src.dataset.src;
    src.addEventListener("error", () => v.remove(), { once: true }); // لو الملف مش موجود نشيله
    v.load();
    const p = v.play && v.play();
    if (p && p.catch) p.catch(() => {});
  };
  // الفيديو (1.1 ميجا) بيستنى لما صور أول شاشة تخلص تحميل، بحد أقصى 8 ثواني، عشان ما ياخدش مكانها على النت البطيء
  const firstImgs = [...document.querySelectorAll(".card img")].filter((im) => im.getBoundingClientRect().top < innerHeight);
  if (!firstImgs.length) { start(); return; }
  const timer = setTimeout(start, 8000);
  let left = firstImgs.length;
  const one = () => { if (--left <= 0) { clearTimeout(timer); start(); } };
  firstImgs.forEach((im) => {
    if (im.complete) one();
    else { im.addEventListener("load", one, { once: true }); im.addEventListener("error", one, { once: true }); }
  });
}

/* ---------- تشغيل ---------- */
loadCust();
setupChips();
setupFab();
injectSchema();
loadAnalytics();
setupPWA();
setInterval(() => { renderStatus(); renderDate(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { renderStatus(); renderDate(); } });
setTheme(currentTheme(), false);   // نثبّت الوضع اللي اتحدد في الهيد ونجهّز زر التبديل
renderStatic();
renderMenu();
updateCartBar();
$("menu").classList.add("is-fresh");   // ظهور ناعم للكروت مرة واحدة بعد أول تحميل
setTimeout(() => $("menu").classList.remove("is-fresh"), 1400);
setupHeroVideo();

/* Keep the menu still behind an open sheet and restore keyboard focus. */
let lastFocus = null;
const sheetNodes = [$("itemSheet"), $("sheet")];
const syncSheets = () => {
  const opened = sheetNodes.find(el => el.classList.contains("is-open"));
  document.body.classList.toggle("sheet-open", !!opened);
  if (opened) {
    if (!lastFocus) lastFocus = document.activeElement;
    if (!opened.contains(document.activeElement)) opened.querySelector("button, input, select, textarea, a[href]")?.focus();
  } else if (lastFocus) {
    lastFocus.focus(); lastFocus = null;
  }
};
sheetNodes.forEach(el => new MutationObserver(syncSheets).observe(el, {attributes: true, attributeFilter: ["class"]}));
document.addEventListener("keydown", e => {
  const opened = sheetNodes.find(el => el.classList.contains("is-open"));
  if (!opened) return;
  if (e.key === "Escape") { closeItem(); closeCart(); }
  if (e.key !== "Tab") return;
  const fields = [...opened.querySelectorAll('button:not(:disabled), input, select, textarea, a[href]')].filter(el => el.getClientRects().length);
  const first = fields[0], last = fields[fields.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
});
