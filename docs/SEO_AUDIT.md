# Plums and Pearls FZE LLC - Comprehensive SEO Audit Baseline

**Audit Date:** 2026-12-11
**Target Production Domain:** `https://plumsnpearls.com/`
**Workspace Stack Audited:** React 19, Vite 7, React Router 7, Tailwind CSS 4, PHP 8 REST API, MySQL, Apache `.htaccess`, Expo React Native Admin App
**Baseline Scope:** Full repository inspection + live HTTP checks (no JS) against `https://plumsnpearls.com/` and local `dist/` (`http://127.0.0.1:4173`).

> **Scoring Methodology Note:** Arbitrary 0–100 vanity scores are intentionally omitted. Every finding below is backed by direct file/command evidence measured in this session and will be re-measured after implementation.

---

## 1. Live Site vs. Local Repository Observations

### 1.1 Live Production (`https://plumsnpearls.com/`, measured 2026-12-11)
| Route | HTTP Status | Observed Title / Body | Finding |
|---|---:|---|---|
| `/` | `200` | `Plums and Pearls - Industrial Automation Solutions \| Premium Components UAE` (22,712 bytes) | Live site still serves legacy `.html` build with `maximum-scale=5.0`, older keywords block, and older metadata. |
| `/about.html` | `200` | `About Plums and Pearls - Our Vision, Mission & Values` (16,501 bytes) | Extension-based `.html` URLs remain live; new SPA `.htaccess` redirects are not yet deployed. |
| `/products` | `404` | Not Found | Extensionless SPA product catalog does not exist on live server yet. |
| `/product/s1` | `404` | Not Found | Product detail routes do not exist on live server yet. |
| `/brands` | `404` | Not Found | Brand directory route does not exist on live server yet. |
| `/robots.txt` | `200` | Legacy robots (457 bytes): blocks `/*.php$`, includes deprecated `Request-rate: 1 second` and `Crawl-delay: 10` for Ahrefs/Semrush; lacks explicit AI search crawler documentation clarity. | Legacy `robots.txt` active on server. |
| `/sitemap.xml` | `200` | Legacy 1,135-byte XML listing `.html` URLs with `<changefreq>` and `<priority>`. | Outdated static sitemap on live server. |
| `/llms.txt` | `404` | Not Found | Live site lacks AI discovery directory. |

### 1.2 Pre-Fix Local Repository Build (`dist/` on Vite Preview, HTTP without JS)
| Route | HTTP Status | Raw HTML `<title>` | Raw HTML Canonical | Finding |
|---|---:|---|---|---|
| `/` | `200` | `Plums & Pearls Dubai \| KNX Automation, Switchgear & IT` | `https://plumsnpearls.com/` | Homepage HTML fallback present in `index.html`, static only. |
| `/products` | `200` | `Plums & Pearls Dubai \| KNX Automation, Switchgear & IT` | `https://plumsnpearls.com/` | Browser-only metadata (`useEffect`); raw HTML tells crawlers `/products` is canonicalized to `/`. |
| `/product/s1` | `200` | `Plums & Pearls Dubai \| KNX Automation, Switchgear & IT` | `https://plumsnpearls.com/` | No product-specific HTML, H1, canonical, or Product JSON-LD in initial HTTP response. |
| `/brands` | `200` | `Plums & Pearls Dubai \| KNX Automation, Switchgear & IT` | `https://plumsnpearls.com/` | Same homepage HTML and canonical served for `/brands`. |
| `/nonexistent-404` | `200` | `Plums & Pearls Dubai \| KNX Automation, Switchgear & IT` | `https://plumsnpearls.com/` | **Soft 404** at HTTP/Apache layer (`public/.htaccess` rewrites `* -> /index.html` with HTTP 200). |

---

## 2. Confirmed Architectural & SEO Issues

### Finding 01 — Browser-Only Metadata & Homepage Shell Returned for All Routes (P0 Critical)
- **Severity:** Critical
- **Affected Files:** `src/components/SeoHead.jsx`, `index.html`, `public/.htaccess`
- **Evidence:** `SeoHead.jsx` mutates `<title>`, `<meta name="description">`, `<link rel="canonical">`, and JSON-LD only inside `useEffect()` after React mounts. Meanwhile `public/.htaccess` line 39 unconditionally rewrites all unmatched routes (`^ /index.html [L]`), serving static homepage HTML and homepage `<link rel="canonical" href="https://plumsnpearls.com/">` for every product, brand, category, and info route.
- **Impact:** Non-JS crawlers, AI retrieval bots (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `ChatGPT-User`), social preview scrapers, and initial Googlebot fetch waves receive wrong canonicals (`/`), generic homepage metadata, and homepage body copy instead of product/brand content.
- **Proposed Solution:** Introduce a Hostinger-compatible PHP front controller (`seo/render.php`) integrated with Vite's built HTML template (`dist/index.html`) and unified catalogue manifest (`catalog.manifest.json` + MySQL), rendering route-specific `<head>` tags, JSON-LD, semantic `#root` HTML content, and file-cached HTML with automatic cache invalidation.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 02 — Apache Soft 404s for Unknown & Deleted Routes (P0 Critical)
- **Severity:** Critical
- **Affected Files:** `public/.htaccess`, server routing (`index.html`), `api/products.php`
- **Evidence:** Client-side `src/App.jsx` was updated to render `<NotFoundPage />` with `<SeoHead noindex />`, but `public/.htaccess` rewrites every non-file path (`RewriteRule ^ /index.html [L]`) so Apache serves HTTP `200 OK` on `/nonexistent-url` and `/product/999999`. No `404` or `410` HTTP status is returned at the server layer.
- **Impact:** Crawl budget waste, soft-404 warnings in Google Search Console, and deleted/typo URLs returning `200 OK` with homepage HTML.
- **Proposed Solution:** Route public document requests through `seo/render.php` (preserving asset pass-through rules in `.htaccess`), returning true HTTP `404 Not Found` (or `410 Gone` for tombstoned/deleted products without replacements) alongside localized `NotFoundPage` content and `noindex, follow`.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 03 — Inaccurate Product JSON-LD Schema & Unverified Stock Claims (P0 Critical)
- **Severity:** Critical
- **Affected Files:** `src/pages/ProductDetailPage.jsx` (lines 91–123), `src/data/products100.js` (lines 17, 31, 45, 59, 428)
- **Evidence:**
  1. `ProductDetailPage.jsx` sets `brand: { "@type": "Brand", name: product.brandRefs || ... }`, turning `"JUNG · Gira · Legrand · MK"` into a single fabricated Brand name on family pages (`s1`–`s20`).
  2. `ProductDetailPage.jsx` emits `"offers": { "@type": "Offer", "priceCurrency": "AED", "availability": "https://schema.org/InStock" }` without a verified `price` or verified stock table column.
  3. `src/data/products100.js` labels static placeholder lines `"In Stock · Dubai Dispatch"` without an inventory source.
- **Impact:** Violates Google Product Structured Data requirements (invalid `Offer` missing price), risks structured data manual action or distrust for fabricating `"InStock"` on RFQ-only wholesale lines, and creates inaccurate brand entities.
- **Proposed Solution:** Separate genuine single-OEM products from multi-brand sourcing families; omit `Offer` whenever `quote_only = true` or `price` is absent/non-positive; omit `InStock` unless explicitly verified in MySQL; distinguish internal `code` (`PNP-...`) from verified `manufacturer_part_number` (`mpn`).
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 04 — Static Sitemap Without MySQL Product/Brand Coverage & Legacy Fields (P0 Critical)
- **Severity:** Critical
- **Affected Files:** `public/sitemap.xml` (741 lines, 123 URLs)
- **Evidence:** `public/sitemap.xml` is statically committed in `public/`, hardcodes `2026-12-11` `<lastmod>`, includes deprecated `<changefreq>` and `<priority>`, omits MySQL-added products/brands, omits category/brand/solution/knowledge landing pages, and requires a frontend rebuild to update.
- **Impact:** Products added via Hostinger `admin/dashboard.php` or the Expo mobile app (`api/products.php`) are invisible to XML sitemaps unless manually regenerated.
- **Proposed Solution:** Replace static sitemap reliance with dynamic `seo/sitemap.php` (+ modular sub-sitemaps or unified index `/sitemap.xml` & `/sitemaps/*.xml`) fed by `CatalogService` + `updated_at`, XML-escaped, excluding deleted/unpublished/non-indexable/redirected routes, and automatically refreshed/cache-busted on DB changes.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 05 — Unified Catalogue Identity & Static Fallback Resurrection Risk (P0 Critical)
- **Severity:** Critical
- **Affected Files:** `src/catalog.js` (lines 363–450), `api/products.php`, `admin/dashboard.php`, `db/schema.sql`
- **Evidence:** `catalog.js` merges DB products with `STATIC_PRODUCTS` solely by lowercase name equality and appends any missing static products unconditionally. `fetchProductById("s1")` never checks DB overrides or suppressions. `db/schema.sql` lacks `slug`, `static_id`, `updated_at`, `publication_status`, `deleted_at`, and suppression tracking.
- **Impact:** Deleting a product in Admin (`delete from products`) does not suppress a matching static item; renaming splits identity; no unified slug/ID resolution exists between React, PHP SSR, and the Expo mobile app.
- **Proposed Solution:** Extend MySQL schema safely (nullable columns + `catalog_suppressions`, `seo_redirects`, `seo_events`, `seo_indexnow_queue`, `seo_ai_drafts`), emit canonical `public/catalog.manifest.json` from JS sources during build, unify resolution in `CatalogService.php`, and refactor both `admin/dashboard.php` and `api/products.php` / `api/brands.php` to share `SeoSyncService.php` without breaking Expo mobile API contracts.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 06 — Robots.txt Crawler Group Override & Static Deployment Mismatch (P1 High)
- **Severity:** High
- **Affected Files:** `public/robots.txt`
- **Evidence:** Named groups (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `PerplexityBot`, `Applebot`) each specify `Allow: /` ONLY, without repeating `Disallow: /admin/`, `Disallow: /api/`, `Disallow: /private/`, `Disallow: /tmp/`, `Disallow: /seo/`. Under robots.txt group matching rules, a crawler matching its specific token ignores the `User-agent: *` group completely! Furthermore `/seo/` scripts and training-bot policies (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Perplexity-User`, `Claude-User`) are missing.
- **Impact:** Specific bots (`Googlebot`, `Bingbot`, etc.) are implicitly allowed to crawl `/admin/` and `/api/` URLs (though access-controlled, they should not be crawled).
- **Proposed Solution:** Dynamically serve `/robots.txt` via `seo/robots.php` (plus synced fallback `public/robots.txt`) repeating all `Disallow` protections in EVERY named crawler block and adding independent configurability for AI training vs retrieval crawlers.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 07 — Multilingual SEO Architecture Limited to Query/LocalStorage (P1 High)
- **Severity:** High
- **Affected Files:** `src/context/LanguageContext.jsx`, `src/components/SeoHead.jsx`, `src/App.jsx`, `index.html`
- **Evidence:** Switching languages sets `localStorage` (`pnp_lang_v1`) and updates `document.documentElement.lang` on the client without URL changes (`SeoHead.jsx` emits only `hreflang="en"` and `x-default` pointing to the English URL).
- **Impact:** Arabic searchers in UAE/GCC have no crawlable `/ar/...` URLs with Arabic `<title>`, Arabic meta description, self-referencing canonical, and reciprocal `hreflang="ar"` tags.
- **Proposed Solution:** Support clean `/ar/...` bilingual URLs across React Router and PHP SSR (`SeoService`) with true Arabic metadata, self-referencing canonicals, reciprocal `hreflang` (`en`, `ar`, `x-default`), `dir="ltr"` layout stability preserved (per UI rule & CSS `unicode-bidi: plaintext`), while keeping `fr/de/es/hi` interactive without indexing thin duplicates.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 08 — Missing Brand, Category, Industry, Solution, Sourcing & Knowledge Landing Pages (P1 High)
- **Severity:** High
- **Affected Files:** `src/App.jsx`, `src/pages/`
- **Evidence:** Currently there are no dedicated indexable routes for individual brands (`/brands/abb`, `/brands/siemens`, etc.), product categories (`/categories/knx-automation`, etc.), industry verticals (`/industries/...`), solutions (`/solutions/...`), IT sourcing pages (`/sourcing/...`), or technical B2B knowledge articles (`/knowledge/...`). Discovery relies on `/products?category=...` filter query params.
- **Impact:** Misses high-intent commercial B2B searches (`ABB automation supplier UAE`, `KNX actuators Dubai`, `industrial PLC procurement`, `What is DALI-2 lighting control`, etc.) and limits internal linking graph depth.
- **Proposed Solution:** Implement data-driven modular route hubs (`/brands/{slug}`, `/categories/{slug}`, `/industries/{slug}`, `/solutions/{slug}`, `/sourcing/{slug}`, `/knowledge/{slug}`) fed from verified taxonomy & catalogue data with quality-gate checks, breadcrumbs, FAQs, internal cross-links, and matching JSON-LD.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 09 — Missing Modification Tracking, Automatic Sync, Cache Invalidation & IndexNow (P1 High)
- **Severity:** High
- **Affected Files:** `db/schema.sql`, `admin/dashboard.php`, `api/products.php`, `api/brands.php`
- **Evidence:** Tables lack `updated_at`, `content_hash`, event logging, IndexNow queueing, and HTML cache invalidation. Admin writes happen in `admin/dashboard.php`, while mobile writes happen in `api/products.php` and `api/brands.php`.
- **Proposed Solution:** Add safe DB migration columns & tables (`seo_events`, `seo_indexnow_queue`, `catalog_suppressions`, `seo_redirects`, `seo_settings`, `seo_analytics_snapshots`, `seo_ai_drafts`) and wire `SeoSyncService` into all CRUD mutations + Hostinger cron `seo/worker.php`.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

### Finding 10 — Hardcoded Marketing Counts Across Metadata & Copy (P2 Medium)
- **Severity:** Medium
- **Affected Files:** `index.html`, `src/pages/ProductsPage.jsx`, `src/pages/BrandsPage.jsx`, `src/pages/AboutPage.jsx`, `src/pages/HomePage.jsx`, `src/data/translations.js`
- **Evidence:** Numbers like `118+` and `28+` appear hardcoded in `<title>`, descriptions, `<aside>` / `<footer >`, and `hero` sections (`HomePage.jsx` line 165 `28+`, `AboutPage.jsx` lines 177–178 `28+` / `118+`, `ProductsPage.jsx` line 71 `118+ SKUs`, `BrandsPage.jsx` line 52 `28+`, `translations.js` `allOemBrands`). When admins add/delete products or brands, these counts go stale.
- **Proposed Solution:** Compute live counts dynamically from active catalogue state (`products.length`, `brands.length`) in JS & PHP templates.
- **Status:** RESOLVED IN REPO (Implemented across `seo/`, `api/services/`, `src/seo/`, `admin/seo_panel.php`, and verified in Node/Playwright; awaits Hostinger production upload + DB migration execution).

---

## 3. Security, Privacy & Performance Notes
- Existing PHP CSRF protection (`admin/dashboard.php` + `api/db.php`), login throttling, `session_regenerate_id(true)`, and safe HTML escaping (`htmlspecialchars`) must be strictly preserved and extended to all new Admin SEO tabs and JSON-LD serializers (`json_encode(..., JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT)`).
- Bundle audit shows main index chunk `dist/assets/index-*.js` is ~504.66 kB (`153.85 kB` gzip); route-level `lazy()` code splitting should be extended to all new hubs and catalog data loading/manual chunks tuned cleanly in `vite.config.js` so LCP and TBT remain fast.
