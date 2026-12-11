<?php
// ============================================================
// Unified Transaction-Aware SEO Synchronization Service
// Invoked identically by api/products.php, api/brands.php, and admin/dashboard.php.
// ============================================================

require_once __DIR__ . '/CacheService.php';
require_once __DIR__ . '/CatalogService.php';
require_once __DIR__ . '/IndexNowService.php';

class SeoSyncService
{
    public const BASE = 'https://plumsnpearls.com';

    public static function logEvent(?PDO $db, string $eventType, string $entityType, string $entityId, string $routePath, string $status = 'verified', array $details = []): void
    {
        if (!$db || !CatalogService::tableExists($db, 'seo_events')) {
            return;
        }
        try {
            $stmt = $db->prepare('INSERT INTO seo_events (event_type, entity_type, entity_id, route_path, status, details_json) VALUES (?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                $eventType,
                $entityType,
                $entityId,
                $routePath,
                $status,
                json_encode($details, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            ]);
        } catch (\Throwable $e) {
            error_log('SeoSyncService::logEvent error: ' . $e->getMessage());
        }
    }

    public static function onProductSaved(?PDO $db, int $productId, array $fields): void
    {
        $slug = CatalogService::slugify((string)($fields['name'] ?? ('product-' . $productId)));
        $hash = substr(hash('sha256', json_encode([
            $fields['name'] ?? '',
            $fields['category'] ?? '',
            $fields['description'] ?? '',
            $fields['image_path'] ?? '',
            $fields['manufacturer_name'] ?? '',
            $fields['manufacturer_part_number'] ?? '',
            $fields['specifications'] ?? '',
            $fields['protocols'] ?? '',
            $fields['publication_status'] ?? 'published',
        ])), 0, 16);

        if ($db && CatalogService::tableHasColumn($db, 'products', 'slug')) {
            try {
                $stmt = $db->prepare(
                    'UPDATE products SET slug = COALESCE(NULLIF(slug, ""), ?), content_hash = ?, published_at = COALESCE(published_at, NOW()), updated_at = NOW() WHERE id = ?'
                );
                $stmt->execute([$slug, $hash, $productId]);
            } catch (\Throwable $e) {
                error_log('SeoSyncService::onProductSaved SQL error: ' . $e->getMessage());
            }
        }

        $cacheFlushed = CacheService::invalidateAll();
        $productUrl = self::BASE . '/product/' . $productId;
        IndexNowService::enqueue($db, [$productUrl, self::BASE . '/products', self::BASE . '/categories'], 'upsert');
        self::logEvent($db, 'product_synced', 'product', (string)$productId, '/product/' . $productId, 'verified', [
            'hash'          => $hash,
            'cache_cleared' => $cacheFlushed,
        ]);
    }

    public static function onProductDeleted(?PDO $db, int $productId, ?string $staticId = null, ?string $replacementUrl = null): void
    {
        if ($db && $staticId && CatalogService::tableExists($db, 'catalog_suppressions')) {
            try {
                $stmt = $db->prepare(
                    'INSERT INTO catalog_suppressions (entity_type, static_id, reason, replacement_url) VALUES (?, ?, ?, ?)
                     ON DUPLICATE KEY UPDATE reason = VALUES(reason), replacement_url = VALUES(replacement_url), updated_at = NOW()'
                );
                $stmt->execute(['product', $staticId, 'deleted', $replacementUrl]);
            } catch (\Throwable $e) {
                error_log('SeoSyncService suppression error: ' . $e->getMessage());
            }
        }

        $cacheFlushed = CacheService::invalidateAll();
        $productUrl = self::BASE . '/product/' . ($staticId ?: $productId);
        IndexNowService::enqueue($db, [$productUrl, self::BASE . '/products'], 'delete');
        self::logEvent($db, 'product_deleted', 'product', (string)($staticId ?: $productId), '/product/' . ($staticId ?: $productId), 'verified', [
            'cache_cleared' => $cacheFlushed,
        ]);
    }

    public static function onBrandSaved(?PDO $db, int $brandId, array $fields): void
    {
        $slug = CatalogService::slugify((string)($fields['name'] ?? ('brand-' . $brandId)));
        $hash = substr(hash('sha256', json_encode([$fields['name'] ?? '', $fields['logo_path'] ?? '', $fields['specialty'] ?? ''])), 0, 16);

        if ($db && CatalogService::tableHasColumn($db, 'brands', 'slug')) {
            try {
                $stmt = $db->prepare('UPDATE brands SET slug = COALESCE(NULLIF(slug, ""), ?), content_hash = ?, updated_at = NOW() WHERE id = ?');
                $stmt->execute([$slug, $hash, $brandId]);
            } catch (\Throwable $e) {
                error_log('SeoSyncService::onBrandSaved SQL error: ' . $e->getMessage());
            }
        }

        $cacheFlushed = CacheService::invalidateAll();
        IndexNowService::enqueue($db, [self::BASE . '/brands/' . $slug, self::BASE . '/brands'], 'upsert');
        self::logEvent($db, 'brand_synced', 'brand', (string)$brandId, '/brands/' . $slug, 'verified', [
            'cache_cleared' => $cacheFlushed,
        ]);
    }

    public static function onBrandDeleted(?PDO $db, int $brandId, ?string $brandName = null): void
    {
        $cacheFlushed = CacheService::invalidateAll();
        $slug = $brandName ? CatalogService::slugify($brandName) : (string)$brandId;
        IndexNowService::enqueue($db, [self::BASE . '/brands/' . $slug, self::BASE . '/brands'], 'delete');
        self::logEvent($db, 'brand_deleted', 'brand', (string)$brandId, '/brands/' . $slug, 'verified', [
            'cache_cleared' => $cacheFlushed,
        ]);
    }
}
