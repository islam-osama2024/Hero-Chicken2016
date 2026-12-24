# دجاج هيرو · Hero Chicken

منيو أونلاين ثنائي اللغة (عربي/إنجليزي) لمحل فراخ طازة في بنها — والطلب بيوصل للمحل على واتساب مباشرة.
Bilingual (Arabic RTL / English) online menu for a fresh chicken shop in Banha, Egypt. Orders are sent to the shop over WhatsApp.

**الموقع:** https://islam-osama2024.github.io/Hero-Chicken2016/

![Hero Chicken](og-cover.jpg)

## نظرة سريعة

- ٨١ صنف في ١٤ قسم، بالأسعار بالجنيه المصري والصور.
- سلة كاملة: كمية، إجمالي، حد أدنى للطلب ٣٠ ج.م، ورسوم التوصيل بتتحدد عند التأكيد.
- توصيل مجاني فوق ١٠٠٠ ج.م (بنر العرض جوه `js/data.js`).
- طرق الدفع: كاش عند الاستلام، إنستاباي.
- مواعيد العمل: يوميًا ٩:٠٠ ص – ١٢:٠٠ منتصف الليل (توقيت مصر).
- أرقام التواصل: 01277666761 (طلبات واتساب) — 01029666494.
- تطبيق ويب مثبّت (PWA): يفتح أوفلاين ويشتغل من الشاشة الرئيسية.
- تبديل لغة عربي/إنجليزي، ووضع ليلي.

## الملف اللي بتعدّل فيه

كل بيانات المحل في **`js/data.js`** — ومعظم التعديلات مش محتاجة تلمس `js/main.js`، إلا لو بتغيّر شكل رسالة الواتساب نفسها:

| عايز تغيّر | المكان في `js/data.js` |
| --- | --- |
| رقم استقبال الطلبات | `CONFIG.phone` — صيغة دولية بدون `+` وبدون الصفر: `201277666761` |
| الأصناف والأسعار | مصفوفة `CATEGORIES` (كل صنف له `price` و`unit`) |
| مواعيد العمل | `CONFIG.hours` |
| مناطق التوصيل والحد الأدنى | `CONFIG.delivery` |
| طرق الدفع | `CONFIG.payments` |
| بنر العروض | `CONFIG.banners` |
| السوشيال ميديا | مصفوفة `SOCIAL` |

> ملاحظة: الأسعار مكتوبة في `data.js` بس — مفيش أسعار في HTML. متكتبهاش في مكان تاني عشان ما تتعارضش.

## تشغيل محلي

```bash
python3 -m http.server 8000
```

بعدها افتح http://localhost:8000

لازم يتفتح من سيرفر مش بالدبل كليك على `index.html`: السيرفس وركر وقراءة ملفات الداتا مش بيشتغلوا على `file://`.

## بنية المشروع

```
index.html            المنيو
about.html            عن المحل
hero-info.html        بيانات المحل (خريطة، مواعيد، تواصل)
css/                  style, dark, concept, upgrade, motion, about
js/                   data.js (البيانات) · main.js (المنطق) · about.js
images/               صور الأصناف (+ images/opt نسخة محسّنة)
videos/ , icons/      فيديو المحل وأيقونات التطبيق
sw.js                 السيرفس وركر (الكاش والأوفلاين)
manifest.webmanifest  بيانات تثبيت التطبيق
robots.txt , sitemap.xml , og-*.jpg
```

## النشر

الموقع منشور على **GitHub Pages من فرع `main`** — أي push على `main` بيتنشر.

- `.github/workflows/deploy.yml`: بيفحص `js/data.js` عند كل push (يتأكد إن الداتا سليمة). **مش بينشر** — النشر من Pages نفسه.
- `.github/workflows/img-opt.yml`: بيحسّن الصور ويحطها في `images/opt`.

## قائمة فحص قبل أي تعديل

- [ ] السعر والوحدة صح في `data.js`.
- [ ] `CONFIG.phone` بصيغة دولية بدون `+` وبدون صفر.
- [ ] الصور الجديدة موجودة في `images/` (والأفضل تضيف نسختها في `images/opt`).
- [ ] جرّب السلة والطلب على واتساب بعد التعديل.

## الترخيص

Copyright (c) 2026 Islam Osama — All rights reserved. راجع ملف `LICENSE`.

---

### English

A bilingual (Arabic/English) online menu for a fresh chicken shop in Banha, Egypt: 81 items across 14 categories, a cart with a 30 EGP minimum order, delivery details confirmed on WhatsApp, cash or InstaPay, free delivery over 1000 EGP, and a PWA that works offline.

Plain HTML/CSS/JS, no framework and no build step. All shop data lives in `js/data.js` (phone, items, prices, hours, delivery areas, payment methods, banners, social links); `js/main.js` holds the logic. Serve the folder over HTTP (`python3 -m http.server`) rather than opening the file directly, then deploy by pushing to `main` (GitHub Pages). `deploy.yml` validates `js/data.js` on every push; `img-opt.yml` optimises images.
