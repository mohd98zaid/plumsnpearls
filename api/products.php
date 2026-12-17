<?php
// ============================================================
// api/products.php — Public Read-Only Products Endpoint
// GET /api/products.php         -> list all active products (?category=X, ?q=search)
// GET /api/products.php?id=X    -> fetch single active product
// Safely falls back to catalog.manifest.json when DB is absent.
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method !== 'GET') {
    sendJSON(['error' => 'Forbidden: public read-only catalog API'], 403);
}

$db = null;
try {
    $db = getDB();
} catch (\Throwable $e) {
    $db = null;
}

if (isset($_GET['id'])) {
    $rawId = trim((string)$_GET['id']);
    if ($rawId === '') {
        sendJSON(['error' => 'Invalid product id'], 400);
    }
    $suppressed = CatalogService::isDeletedOrSuppressedProduct($db, $rawId);
    if ($suppressed) {
        sendJSON(['error' => 'Product not found'], 404);
    }
    $product = CatalogService::findProductByIdOrSlug($db, $rawId);
    if ($product) {
        sendJSON($product);
    }
    sendJSON(['error' => 'Product not found'], 404);
}

$category = trim((string)($_GET['category'] ?? ''));
$query    = mb_strtolower(trim((string)($_GET['q'] ?? '')));

$products = CatalogService::getUnifiedProducts($db, false);
$filtered = array_values(array_filter($products, function ($p) use ($category, $query) {
    if ($category !== '' && strtolower($category) !== 'all') {
        if (strcasecmp((string)($p['category'] ?? ''), $category) !== 0) {
            return false;
        }
    }
    if ($query !== '') {
        $hay = mb_strtolower((string)($p['name'] ?? '') . ' ' . (string)($p['description'] ?? ''));
        if (!str_contains($hay, $query)) {
            return false;
        }
    }
    return true;
}));

sendJSON($filtered);
