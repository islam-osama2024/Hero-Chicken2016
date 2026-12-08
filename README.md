# Hero Chicken — دجاج هيرو

Arabic/English online menu with WhatsApp ordering for a fresh chicken shop in Banha, Egypt.

**Live demo:** https://islam-osama2024.github.io/Hero-Chicken2016/

## What it is

Hero Chicken is a bilingual (Arabic / English, RTL) online menu for a fresh chicken shop in Banha. Customers browse 85+ items with photos and prices in EGP, then order via WhatsApp with delivery in Banha.

- **Hours:** Daily 09:00–23:00
- **Phones:** +20 127 766 6761 — +20 102 966 6494
- **Location:** Banha, Egypt — see the map link on the live site

## Categories

Most ordered, fresh live chicken, plain white cuts, minced, broasted, Turkish marinade, Mexican marinade, Greek herb marinade, sweet & sour marinade, eggs, sauces, bread, home grill, rice, groceries.

Example prices (check before publishing — confirm they are current):
- White chicken — 77 EGP / kg
- Baladi chicken — 140 EGP / kg
- Greek-marinated breasts — 330 EGP / kg
- Smoked chicken luncheon — 299 EGP / kg

## How ordering works

1. Browse the menu on the live site.
2. Choose items and quantities.
3. Send the order via WhatsApp — the order is composed as a WhatsApp message to the shop.

## Tech

- Plain HTML / CSS / JavaScript — no framework, no build step
- PWA: `manifest.webmanifest` + `sw.js` (installable, offline cache)
- SEO ready: `robots.txt`, `sitemap.xml`, Open Graph images (`og-cover.jpg`, `og-about.jpg`)
- Pages: `index.html` (menu), `about.html`, `hero-info.html`
- Assets: `images/`, `videos/`, `icons/`, `css/`, `js/`, `scripts/`

## Run locally

Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server
```

Then open http://localhost:8000

## Prices

Prices are in the site data / HTML. If a price changes, update it in one place in the source and redeploy via GitHub Pages.

## License

Copyright (c) 2026 Islam Osama. All rights reserved. See `LICENSE`.
