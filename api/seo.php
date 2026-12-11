<?php
// ============================================================
// api/seo.php — Public Telemetry Beacon & Authenticated SEO API
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';
require_once __DIR__ . '/services/CacheService.php';
require_once __DIR__ . '/services/IndexNowService.php';
require_once __DIR__ . '/services/SeoSyncService.php';
require_once __DIR__ . '/services/SeoEventService.php';

$action = trim((string)($_GET['action'] ?? $_POST['action'] ?? ''));
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Public, PII-free conversion telemetry ping
if ($action === 'event' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $json = json_decode((string)$raw, true);
    $db = null;
    try {
        $db = getDB();
    } catch (\Throwable $e) {
        $db = null;
    }
    $ok = is_array($json) && SeoEventService::recordConversion($db, $json);
    sendJSON(['ok' => $ok], $ok ? 202 : 400);
}

// All remaining endpoints require admin authentication
authRequired();
$db = getDB();

if ($action === 'diagnostics') {
    sendJSON(SeoEventService::collectDiagnostics($db));
}

if ($action === 'clear_cache' && $method === 'POST') {
    $res = CacheService::invalidateAll();
    SeoSyncService::logEvent($db, 'cache_cleared', 'system', 'all', '/', 'verified', $res);
    sendJSON(['ok' => true, 'cleared' => $res]);
}

if ($action === 'process_indexnow' && $method === 'POST') {
    $res = IndexNowService::processQueue($db, 50);
    sendJSON($res);
}

sendJSON(['error' => 'Invalid SEO action'], 400);
