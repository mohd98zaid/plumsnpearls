<?php
// ============================================================
// Hostinger Cron Worker for SEO Queue Reconciliation & Hygiene
// Example Hostinger Cron (every 15 mins):
//   /usr/bin/php /home/USER/public_html/seo/worker.php
// ============================================================
if (php_sapi_name() !== 'cli') {
    http_response_code(403);
    exit('CLI only');
}

if (!is_file(__DIR__ . '/../api/config.php')) {
    echo json_encode(['ok' => false, 'reason' => 'Database config not installed'], JSON_UNESCAPED_SLASHES) . "\n";
    exit(0);
}
require_once __DIR__ . '/../api/config.php';
require_once __DIR__ . '/../api/services/CacheService.php';
require_once __DIR__ . '/../api/services/CatalogService.php';
require_once __DIR__ . '/../api/services/IndexNowService.php';
require_once __DIR__ . '/../api/services/SeoSyncService.php';

try {
    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
    $db = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (\Throwable $e) {
    fwrite(STDERR, "DB connection failed: {$e->getMessage()}\n");
    exit(1);
}

$result = IndexNowService::processQueue($db, 50);
SeoSyncService::logEvent($db, 'cron_worker_run', 'system', 'indexnow', '/', $result['ok'] ? 'verified' : 'warning', $result);

echo json_encode([
    'timestamp' => gmdate('c'),
    'indexnow'  => $result,
], JSON_UNESCAPED_SLASHES) . "\n";
