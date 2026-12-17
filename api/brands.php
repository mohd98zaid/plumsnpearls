<?php
// ============================================================
// api/brands.php — Public Read-Only Brands Endpoint
// GET /api/brands.php -> list all active brands
// Safely falls back to catalog.manifest.json when DB is absent.
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method !== 'GET') {
    sendJSON(['error' => 'Forbidden: public read-only brands API'], 403);
}

$db = null;
try {
    $db = getDB();
} catch (\Throwable $e) {
    $db = null;
}

sendJSON(CatalogService::getUnifiedBrands($db, false));
