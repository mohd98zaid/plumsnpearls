<?php
// ============================================================
// Dynamic Sitemap XML Endpoint (/sitemap.xml and /sitemaps/*.xml)
// ============================================================
require_once __DIR__ . '/../api/services/CacheService.php';
require_once __DIR__ . '/../api/services/CatalogService.php';
require_once __DIR__ . '/../api/services/SitemapService.php';

$part = strtolower(trim((string)($_GET['part'] ?? 'index')));
$allowed = ['index', 'pages', 'products', 'brands', 'taxonomy', 'localized'];
if (!in_array($part, $allowed, true)) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Sitemap part not found';
    exit;
}

$cached = CacheService::get('sitemap', $part, 3600);
if ($cached !== null) {
    header('Content-Type: application/xml; charset=utf-8');
    header('X-PnP-Cache: HIT');
    echo $cached;
    exit;
}

$db = null;
if ($part !== 'pages' && is_file(__DIR__ . '/../api/config.php')) {
    require_once __DIR__ . '/../api/config.php';
    try {
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
        $db = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (\Throwable $e) {
        $db = null;
    }
}

$xml = $part === 'index'
    ? SitemapService::renderIndex($db)
    : SitemapService::renderSubSitemap($db, $part);

if ($xml === null) {
    http_response_code(404);
    exit;
}

CacheService::put('sitemap', $part, $xml);
header('Content-Type: application/xml; charset=utf-8');
header('X-PnP-Cache: MISS');
echo $xml;
