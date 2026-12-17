/* =========================================================
   Hero Chicken - share.js
   زر مشاركة المنيو: بيشارك رابط صفحة المنيو نفسها.
   لو الجهاز بيدعم المشاركة الأصلية (موبايل) بيفتح شيت المشاركة،
   ولو مش بيدعمها بينسخ الرابط ويقول للعميل إنه اتنسخ.
   ملف مستقل عشان ما نلمسش منطق المنيو والسلة في main.js.
   ========================================================= */
(function () {
  "use strict";

  var TEXT = {
    ar: {
      label: "شارك المنيو",
      text: "منيو دجاج هيرو · فراخ فريش ومتبلة، والتوصيل في بنها",
      copied: "اتنسخ رابط المنيو · ابعته لأي حد",
      failed: "ماقدرناش ننسخ الرابط تلقائيًا. ده الرابط:"
    },
    en: {
      label: "Share the menu",
      text: "Hero Chicken menu · fresh marinated chicken, delivered in Benha",
      copied: "Menu link copied · send it to anyone",
      failed: "Could not copy the link. Here it is:"
    }
  };

  var btn = document.getElementById("shareBtn");
  if (!btn) return;

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "ar";
  }
  function t() { return TEXT[lang()]; }

  /* رابط الصفحة نفسه من غير أي ?query أو #hash */
  function pageUrl() {
    return location.origin + location.pathname;
  }

  function label() {
    var l = t().label;
    btn.setAttribute("aria-label", l);
    btn.title = l;
  }
  label();

  /* النص بيتغير مع زر اللغة (main.js بيغيّر lang على <html>) */
  if (window.MutationObserver) {
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ---------- رسالة صغيرة أسفل الشاشة ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "share-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3000);
  }

  /* ---------- النسخ (لما المشاركة الأصلية مش متاحة) ---------- */
  function copyFallback(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { toast(t().copied); },
        function () { legacyCopy(url); }
      );
      return;
    }
    legacyCopy(url);
  }
  function legacyCopy(url) {
    var ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    toast(ok ? t().copied : t().failed + "\n" + url);
  }

  /* ---------- الضغط ---------- */
  btn.addEventListener("click", function () {
    var url = pageUrl();

    btn.classList.remove("is-ping");
    void btn.offsetWidth;              /* إعادة تشغيل النبضة لو اتداس مرتين ورا بعض */
    btn.classList.add("is-ping");

    if (navigator.share) {
      navigator.share({ title: document.title, text: t().text, url: url }).catch(function (err) {
        if (err && err.name === "AbortError") return;   /* العميل قفل شيت المشاركة */
        copyFallback(url);
      });
      return;
    }
    copyFallback(url);
  });
})();
