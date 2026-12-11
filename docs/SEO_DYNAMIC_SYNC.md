# Dynamic SEO Synchronization & Queue Architecture

## Single Sync Hook Across Web Admin & Mobile API
Both `admin/dashboard.php` (form POST CRUD) and REST endpoints (`api/products.php`, `api/brands.php` used by the Expo mobile app) call `SeoSyncService`:
- `SeoSyncService::onProductSaved($db, $id, $fields)`
- `SeoSyncService::onProductDeleted($db, $id, $staticId, $replacementUrl)`
- `SeoSyncService::onBrandSaved($db, $id, $fields)`
- `SeoSyncService::onBrandDeleted($db, $id, $brandName)`

## Automatic Actions Per Mutation
1. **Slug & Timestamps:** Sets missing URL slug, computes deterministic `content_hash`, populates `published_at` and `updated_at`.
2. **Static Fallback Suppression:** Deleting a product linked to a `static_id` records an entry in `catalog_suppressions` so `CatalogService` and `api/catalog.php` exclude it from public listings, sitemaps, and SSR, returning HTTP `410 Gone`.
3. **Cache Invalidation:** `CacheService::invalidateAll()` clears cached SSR HTML (`storage/cache/html/`), XML sitemaps (`storage/cache/sitemap/`), and `llms.txt` (`storage/cache/llms/`).
4. **IndexNow Queue:** `IndexNowService::enqueue()` adds unique changed canonical HTTPS URLs (`upsert` or `delete`) with payload-hash deduplication into `seo_indexnow_queue`.
5. **Non-Blocking Resilience:** External HTTP timeouts or missing IndexNow keys are logged to `seo_events` and retried via backoff (`seo/worker.php`) without ever failing product/brand saves in Admin or the Mobile App.
