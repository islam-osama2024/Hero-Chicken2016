/* Service worker: بيخلي المنيو يتثبت كتطبيق ويفتح لو النت ضعيف.
   الصفحة والكود (html / js / css) بنسأل السيرفر عنهم في كل مرة (no-cache)،
   فلو اتغيروا بيجيبوا النسخة الجديدة فورًا، ولو ما اتغيروش السيرفر بيرد "ما اتغيرش" (304) وبيوفّر التحميل.
   الصور والفيديو بتتاخد من الكاش العادي عشان السرعة. ولو مفيش نت بنستخدم آخر نسخة محفوظة.
   صفحة البيانات (hero-info) بقت مسجّلة السيرفس وركر بنفسها، وصورها وشعارات الشبكات بقت محفوظة
   في الكاش، فبتفتح برضه لو النت قطع. */
const CACHE = "hc-v8-info-offline";
const CORE = ["./", "index.html", "hero-info.html",
  "css/style.css", "css/about.css", "css/concept.css", "css/dark.css", "css/upgrade.css", "css/share.css",
  "js/data.js", "js/main.js", "js/about.js", "js/share.js", "manifest.webmanifest",
  "images/opt/logo.png", "images/opt/shop-d.jpg", "images/about-map-2.jpg",
  "images/pay-instapay.png", "images/about-qr.png",
  "images/carriers/vodafone.svg", "images/carriers/orange.svg", "images/carriers/whatsapp.svg"];
const CODE = /\.(?:html|js|css|json|webmanifest)$/i;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  const url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;

  const fresh = r.mode === "navigate" || CODE.test(url.pathname) || url.pathname.endsWith("/");
  e.respondWith(
    (fresh ? fetch(r, { cache: "no-cache" }) : fetch(r))
      .then((res) => {
        if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
        return res;
      })
      .catch(() => caches.match(r, { ignoreSearch: true }).then((hit) =>
        hit || (r.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
