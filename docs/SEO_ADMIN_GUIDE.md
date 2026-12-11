# SEO Admin Dashboard User Guide (`admin/dashboard.php`)

## Overview
Log in via `https://plumsnpearls.com/admin/login.php` (CSRF + rate-limited auth preserved).

## 1. Products & Brands Tabs (Automatic Sync)
Adding, editing, or deleting a product or brand automatically triggers `SeoSyncService`:
- Updates URL slug and `updated_at`
- Computes `content_hash` and logs to `seo_events`
- Flushes HTML, XML sitemap, and `llms.txt` caches
- Queues changed canonical URLs in `seo_indexnow_queue`
- Suppresses deleted `static_id` items via `catalog_suppressions` so they do not reappear from static fallback.

### Optional Per-Product SEO Fields (Edit Modal)
- **Verified Manufacturer Part Number (MPN):** Only enter genuine OEM order numbers.
- **SEO Title Override / Meta Description Override:** Optional; leave blank for automatic deterministic generation, or tick **Reset SEO overrides back to automatic generation**.

## 2. SEO Engine Tab (`admin/seo_panel.php`)
- **Flush HTML & Sitemap Cache:** Immediately clears cached rendered pages under `storage/cache/`.
- **Run IndexNow Queue:** Sends pending URLs to `api.indexnow.org` (requires verified key file).
- **Crawler Policy & IndexNow Configuration:** Toggle AI training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) independently while keeping AI search & traditional search bots enabled.
- **Page Metadata Override:** Override or reset metadata per route path (`/products`, `/brands/abb`, etc.).
- **Redirect Manager:** Manage safe 301/302 redirects inside `plumsnpearls.com`.
- **SEO Content Drafts & Telemetry:** Generate factual deterministic drafts per product for administrator review.
