<?php
// ============================================================
// api/catalog.php — Unified Public Catalog Endpoint
// Combines active MySQL products/brands with build-time static manifest
// while strictly honoring catalog_suppressions & publication_status.
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    sendJSON(['error' => 'Method not allowed'], 405);
}

$type = trim((string)($_GET['type'] ?? 'products'));
$db = null;
try {
    $db = getDB();
} catch (\Throwable $e) {
    // Graceful manifest fallback only when DB is temporarily unavailable
    $db = null;
}

if ($type === 'product') {
    $idOrSlug = trim((string)($_GET['id'] ?? ''));
    if ($idOrSlug === '') {
        sendJSON(['error' => 'Missing product id'], 400);
    }
    $suppressed = CatalogService::isDeletedOrSuppressedProduct($db, $idOrSlug);
    if ($suppressed) {
        sendJSON(['error' => 'Product removed', 'gone' => true, 'replacement_url' => $suppressed['replacement_url']], 410);
    }
    $item = CatalogService::findProductByIdOrSlug($db, $idOrSlug);
    if (!$item) {
        sendJSON(['error' => 'Product not found'], 404);
    }
    sendJSON(['product' => $item]);
}

if ($type === 'brands') {
    sendJSON(['brands' => CatalogService::getUnifiedBrands($db, false)]);
}

sendJSON(['products' => CatalogService::getUnifiedProducts($db, false)]);
