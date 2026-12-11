# Dynamic SEO Architecture - Plums and Pearls FZE LLC

## 1. Hostinger-Compatible Dual-Layer Rendering Model
- **Server-Side Delivery Without Node Daemon:** Apache (`public/.htaccess`) routes non-asset public URLs (`/`, `/products`, `/product/{id}`, `/brands/{slug}`, `/categories/{slug}`, `/industries/{slug}`, `/solutions/{slug}`, `/sourcing/{slug}`, `/knowledge/{slug}`, `/ar/...`, unknown URLs) through `seo/render.php`.
- **Single-Source Configuration:** `scripts/build-catalog.mjs` compiles `public/catalog.manifest.json` (118 products, 28 brands) and `public/seo.config.json` (site config, language rules, 15 categories, 19 pillar hubs, 14 knowledge articles) directly from JS modules during Vite `prebuild`.
- **Shared PHP Consumption:** `CatalogService.php`, `SeoService.php`, `SitemapService.php`, `RedirectService.php`, `CacheService.php`, `SeoSyncService.php`, `IndexNowService.php`, and `SeoEventService.php` read the compiled JSON manifests plus live MySQL tables without duplicating taxonomy or business identity rules.
- **Interactive Client Layer:** React 19 mounts on `#root` via `src/entry.jsx`, keeping BOQ basket, Quick View, Quick Search, language selector, WhatsApp RFQ, and client navigation intact while updating `<SeoHead>` on client transitions.

## 2. Core Directory Map
- `src/seo/` - JS configuration, canonical builder, JSON-LD generators, semantic keyword clusters, content validator, privacy-safe analytics, and Breadcrumbs.
- `api/services/` - Shared PHP services used across public API endpoints, Admin dashboard, SSR renderer, sitemap engine, and cron worker.
- `seo/` - Public SSR/crawl endpoints (`render.php`, `sitemap.php`, `robots.php`, `llms.php`, `worker.php`).
- `admin/seo_panel.php` - Integrated SEO diagnostics, overrides, redirects, drafts, and cache controls inside `admin/dashboard.php`.
- `db/migrations/001_seo_upgrade.sql` - Backward-compatible MySQL schema migration.
