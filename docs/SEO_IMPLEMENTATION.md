# SEO Implementation Guide

## Key Modules Implemented
1. **Product Schema & Factuality (`src/seo/core/schema.js`, `api/services/SeoService.php`)**
   - Multi-brand sourcing families (`s1`-`s20`) omit single composite `@type: Brand`.
   - Single-manufacturer products (`s21`-`s118` or DB `manufacturer_name`) emit a verified single `@type: Brand`.
   - Internal catalog references (`PNP-...`) are displayed as `sku`, never `mpn`; `mpn` is emitted only when `manufacturer_part_number` is verified.
   - `Offer` and `InStock` are omitted for RFQ/quote-only lines and included only when DB `quote_only = 0`, `price > 0`, and `availability_status` is explicitly verified.
2. **Robots Policy (`seo/robots.php`, `public/robots.txt`)**
   - Every named search/AI crawler block (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`) plus wildcard `*` explicitly disallows `/admin/`, `/api/`, `/private/`, `/tmp/`, `/seo/`, `/storage/`.
   - Training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) follow independent `allow_ai_training` toggle in `seo_settings`.
3. **B2B Hubs Implemented**
   - Dynamic Brand pages: `/brands/:slug` across all 28+ OEM manufacturers.
   - Category hubs: `/categories` & `/categories/:slug` across 15 engineering families.
   - Pillar pages: `/industries/:slug`, `/solutions/:slug`, `/sourcing`, `/sourcing/:slug`.
   - Technical Knowledge Center: `/knowledge` & `/knowledge/:slug` (14 articles with `TechArticle` & `FAQPage` schema).
4. **Bundle Optimization (`vite.config.js`)**
   - Manual chunk splitting (`vendor-react`, `vendor-icons`, `catalog-i18n`) keeps initial JS payload modular and eliminates >500 kB chunk warnings.
