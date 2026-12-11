<?php
// ============================================================
// api/brands.php — Public Read-Only Brands Endpoint
// GET /api/brands.php -> list all published brands
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method !== 'GET') {
    sendJSON(['error' => 'Forbidden: public read-only brands API'], 403);
}

$db = getDB();
$hasStatus = CatalogService::tableHasColumn($db, 'brands', 'publication_status');
$sql = $hasStatus
    ? "SELECT * FROM brands WHERE publication_status = 'published' ORDER BY created_at DESC"
    : 'SELECT * FROM brands ORDER BY created_at DESC';
$stmt = $db->query($sql);
sendJSON($stmt->fetchAll());
