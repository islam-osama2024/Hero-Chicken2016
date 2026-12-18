/* =========================================================
   Hero Chicken - loyalty.js
   صفحة «نقاطي»: العميل بيفتح كارته من لينكه الخاص (مفيش بحث برقم التليفون، حماية لخصوصية العملاء).
   البيانات كلها من js/loyalty-data.js (محلي أو Firebase).
   ========================================================= */
(function () {
  "use strict";

  var D = window.HCLoyalty;
  if (!D) return;

  var $ = function (id) { return document.getElementById(id); };
  var RULES = D.RULES;
  var H = D.helpers;

  var SITE_URL = "https://islam-osama2024.github.io/Hero-Chicken2016/";

  var ICONS = {
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="#e8c75a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="9" width="17.6" height="11.4" rx="2.2"/><path d="M2.4 9h19.2"/><path d="M12 9v11.4"/><path d="M12 9c-1.2-3.2-3-4.6-4.8-3.9-1.6.6-1.9 2.4-.4 3.3 1 .6 3.2.6 5.2.6z"/><path d="M12 9c1.2-3.2 3-4.6 4.8-3.9 1.6.6 1.9 2.4.4 3.3-1 .6-3.2.6-5.2.6z"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18l1-10-5.5 4L12 5 7.5 12 2 8l1 10z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9 2.9-6z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 12.6l-8 8-9.2-9.2V3.4h8l9.2 9.2z"/><circle cx="7.6" cy="7.6" r="1.4" fill="currentColor" stroke="none"/></svg>',
    bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.2"/><circle cx="18.5" cy="17.5" r="3.2"/><path d="M8.7 17.5h6.1l-2-6.5H9.4"/><path d="M14.8 11l2.6-3.5h2.2"/></svg>',
    cake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16v-6.5c0-1.4-1.1-2.5-2.5-2.5h-11C5.1 11 4 12.1 4 13.5V20z"/><path d="M12 8.5V6"/><path d="M8.5 8.5V6.5"/><path d="M15.5 8.5V6.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.6L19.5 9l-4.4 3.4L16.8 18 12 14.7 7.2 18l1.7-5.6L4.5 9l5.7-1.4L12 2z"/></svg>'
  };

  var OFFERS = [
    { icon: ICONS.tag, text: "خصم 10% على المشويات كل يوم" },
    { icon: ICONS.bike, text: "توصيل مجاني على أي أوردر" },
    { icon: ICONS.cake, text: "هدية في عيد ميلادك" },
    { icon: ICONS.spark, text: "نقاط مضاعفة يوم الثلاثاء" }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function avatarHtml(c) {
    if (c.photo) return '<div class="pc__av"><img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '"></div>';
    return '<div class="pc__av">' + esc(H.initial(c.name)) + "</div>";
  }

  function cardHtml(c) {
    var vip = H.isVip(c);
    var points = Number(c.points) || 0;
    var cash = points * RULES.pointValue;
    var spend = Number(c.spend) || 0;
    var left = Math.max(0, RULES.vipFrom - spend);
    var pct = Math.min(100, Math.round((spend / RULES.vipFrom) * 100));

    var h = '<div class="pc' + (vip ? " pc--vip" : "") + '">';

    h += '<div class="pc__top">';
    h += '<img class="pc__logo" src="images/opt/logo.png" alt="">';
    h += '<div class="pc__brand"><b>كارت عميل هيرو</b><span>HERO CHICKEN</span></div>';
    if (vip) h += '<span class="pc__vip">' + ICONS.crown + "VIP</span>";
    h += "</div>";

    h += '<div class="pc__hero">' + avatarHtml(c);
    h += '<div class="pc__who"><div class="pc__name">' + esc(c.name);
    if (c.star) h += '<span class="pc__star" title="عميل مميز">' + ICONS.star + "</span>";
    h += '</div><div class="pc__id">ID: ' + esc(c.id) + "</div></div></div>";

    h += '<div class="pc__row"><span class="pc__label">رصيد نقاطك</span>';
    h += '<span class="pc__pts"><b>' + H.money(points) + "</b><span>نقطة</span></span></div>";
    h += '<div class="pc__cash">= ' + H.money(cash) + " ج.م كاش باك</div>";

    h += '<div class="pc__bar"><i style="width:' + (vip ? 100 : pct) + '%"></i></div>';
    h += '<div class="pc__note">' + (vip
      ? "انت في نادي VIP — العروض الخاصة مفتوحة لك"
      : "فاضل " + H.money(left) + " ج.م مشتريات وتدخل نادي VIP") + "</div>";

    h += '<div class="pc__foot"><span>إجمالي مشترياتك: ' + H.money(spend) + " ج.م</span>";
    h += "<span>عميل من " + esc(c.since || "") + "</span></div>";

    h += '<button class="pc__share" type="button" id="pcShare" data-name="' + esc(c.name) + '" data-points="' + points + '">' + ICONS.share + "شارك نقاطك</button>";

    h += "</div>";
    return h;
  }

  function offersHtml() {
    var h = '<div class="vipbox"><div class="vipbox__head">' + ICONS.crown + "عروض نادي VIP</div>";
    h += '<div class="vipbox__sub">بتظهر للعميل في كارت النقاط لوحده</div><ul>';
    OFFERS.forEach(function (o) {
      h += "<li><i>" + o.icon + "</i><span>" + esc(o.text) + "</span></li>";
    });
    return h + "</ul></div>";
  }

  function howtoHtml() {
    return '<div class="howto"><b>إزاي بتشتغل؟</b><span>' +
      "كل 100 جنيه مشتريات = نقطة • وكل نقطة = 1 جنيه كاش باك بتخصمه من أوردرك الجاي • فوق " +
      H.money(RULES.vipFrom) + " جنيه تدخل نادي VIP</span></div>";
  }

  /* ---------- فتح وقفل صفحة النقاط ---------- */
  function openPage() {
    document.body.classList.add("is-points");
    var input = $("ptsPhone");
    if (input) {
      try { input.focus({ preventScroll: true }); } catch (e) {}
    }
    window.scrollTo(0, 0);
  }

  function closePage() {
    document.body.classList.remove("is-points");
    window.scrollTo(0, 0);
  }

  /* ---------- البحث ---------- */
  function setHint(msg) {
    var hint = $("ptsHint");
    if (hint) hint.textContent = msg || "";
  }

  function showCustomer(c) {
    var out = $("ptsResult");
    if (!out) return;
    out.innerHTML = cardHtml(c) + (H.isVip(c) ? offersHtml() : howtoHtml());
    var btn = $("pcShare");
    if (btn) btn.addEventListener("click", function () { share(btn.dataset.name, Number(btn.dataset.points)); });
  }

  /* البحث برقم التليفون مقفول بقواعد Firestore: أي حد يعرف رقم كان يقدر
     يشوف كارت صاحبه. الدخول باللينك الخاص بس (?k=مفتاح عشوائي طويل). */
  function search(raw) {
    var out = $("ptsResult");
    if (!out) return;
    setHint("");
    var v = String(raw || "").trim();
    var key = v;
    try {
      var u = new URL(v);
      key = u.searchParams.get("k") || u.searchParams.get("key") || "";
    } catch (e) { /* مش لينك: يمكن المفتاح نفسه */ }
    if (!key || key.length < 16) {
      out.innerHTML = "";
      setHint("لحماية خصوصيتك مفيش بحث برقم التليفون. الصق لينك الكارت الخاص اللي وصلك من المحل، أو كلّمنا على واتساب ونبعتهولك.");
      return;
    }
    searchKey(key);
  }

  /* ---------- البحث بالمفتاح (لينك الكارت الخاص) ---------- */
  function searchKey(key) {
    var out = $("ptsResult");
    if (!out) return;
    setHint("");
    out.innerHTML = '<p class="pts__hint" style="color:#6f6a58">بندوّر على كارتك…</p>';
    D.findByKey(key).then(function (c) {
      if (!c) {
        out.innerHTML = "";
        setHint("اللينك ده مش شغال. اتأكد إنك لصقته كامل، أو كلّمنا على واتساب.");
        return;
      }
      showCustomer(c);
    }).catch(function () {
      out.innerHTML = "";
      setHint("حصلت مشكلة في تحميل بياناتك، جرّب تاني.");
    });
  }

  /* ---------- المشاركة ---------- */
  function share(name, points) {
    var text = "أنا " + name + " — عندي " + H.money(points) + " نقطة في دجاج هيرو " +
      "(يعني " + H.money(points) + " ج.م كاش باك). اعرف نقاطك من هنا: " + SITE_URL;

    if (navigator.share) {
      navigator.share({ title: "نقاطي في دجاج هيرو", text: text, url: SITE_URL }).catch(function () {});
      return;
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  /* ---------- التشغيل ---------- */
  function init() {
    var cta = $("pointsCta");
    if (cta) {
      cta.addEventListener("click", function (e) {
        e.preventDefault();
        openPage();
      });
    }

    var back = $("ptsBack");
    if (back) back.addEventListener("click", closePage);

    var form = $("ptsForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        search($("ptsPhone").value);
      });
    }

    // روابط مباشرة: ?points=1 لفتح الصفحة، و?k=<مفتاح> للينك الكارت الخاص.
    // ?phone= القديم ما بيبحثش خلاص (خصوصية)، بيوري رسالة اللينك الخاص.
    try {
      var q = new URLSearchParams(location.search);
      var phone = q.get("phone");
      var key = q.get("k") || q.get("key");
      if (q.get("points") === "1" || phone || key) openPage();
      if (key) {
        searchKey(key);
      } else if (phone) {
        setHint("لحماية خصوصيتك مفيش بحث برقم التليفون. الصق لينك الكارت الخاص اللي وصلك من المحل، أو كلّمنا على واتساب ونبعتهولك.");
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
