<?php
// ============================================================
// Dynamic llms.txt Endpoint fed from active public catalogue
// Excludes deleted/unpublished records and private routes.
// ============================================================
require_once __DIR__ . '/../api/services/CacheService.php';
require_once __DIR__ . '/../api/services/CatalogService.php';

$cached = CacheService::get('llms', 'llms_txt', 1800);
if ($cached !== null) {
    header('Content-Type: text/plain; charset=utf-8');
    echo $cached;
    exit;
}

$db = null;
if (is_file(__DIR__ . '/../api/config.php')) {
    require_once __DIR__ . '/../api/config.php';
    try {
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
        $db = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    } catch (\Throwable $e) {
        $db = null;
    }
}

$cfg = CatalogService::loadSeoConfig();
$products = CatalogService::getUnifiedProducts($db, false);
$brands   = CatalogService::getUnifiedBrands($db, false);
$pCount   = count($products);
$bCount   = count($brands);

$lines = [
    '# Plums and Pearls FZE LLC',
    '',
    '> Dubai-based wholesale hardware supplier of genuine KNX building automation, industrial PLCs, modular switchgear, presence detectors, DIN-rail power supplies, and enterprise IT hardware on request across UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.',
    '',
    'Plums and Pearls FZE LLC operates as a B2B Engineering Hardware Distributor and Procurement Desk (BOQ / RFQ supply) from Eternity Hub, Business Centre, Deira, Dubai, United Arab Emirates (Tel / WhatsApp: +971 55 865 2898 / +971 55 566 0189; Email: sales@plumsnpearls.com).',
    '',
    '## Core Directory Links',
    '- [Canonical Website](https://plumsnpearls.com/)',
    '- [MCP Server Card](https://plumsnpearls.com/.well-known/mcp/server-card.json)',
    '- [Home & Capabilities](https://plumsnpearls.com/)',
    '- [About Us](https://plumsnpearls.com/about)',
    "- [Product Catalog ({$pCount}+ Active Lines)](https://plumsnpearls.com/products)",
    "- [OEM Brand Directory ({$bCount}+ Manufacturers)](https://plumsnpearls.com/brands)",
    '- [Component Categories](https://plumsnpearls.com/categories)',
    '- [Products on Request & IT Sourcing](https://plumsnpearls.com/sourcing)',
    '- [Technical Knowledge Center](https://plumsnpearls.com/knowledge)',
    '- [Contact & RFQ Desk](https://plumsnpearls.com/contact)',
    '- [Terms of Service](https://plumsnpearls.com/terms)',
    '- [Arabic Homepage (العربية)](https://plumsnpearls.com/ar)',
    '',
    '## Product Categories',
];

foreach ($cfg['categories'] ?? [] as $cat) {
    $lines[] = "- [{$cat['name']}](https://plumsnpearls.com/categories/{$cat['slug']})";
}

$lines[] = '';
$lines[] = '## Sourcing & Solutions';
foreach ($cfg['solutions'] ?? [] as $sol) {
    $lines[] = "- [{$sol['name']}](https://plumsnpearls.com/solutions/{$sol['slug']})";
}

$lines[] = '';
$lines[] = "## OEM Brands Supplied ({$bCount} Active)";
foreach ($brands as $b) {
    $slug = $b['slug'] ?? CatalogService::slugify((string)$b['name']);
    $lines[] = "- [{$b['name']}](https://plumsnpearls.com/brands/{$slug}): " . ($b['specialty'] ?? '');
}

$lines[] = '';
$lines[] = '## Technical Guides';
foreach ($cfg['knowledge'] ?? [] as $art) {
    $lines[] = "- [{$art['title']}](https://plumsnpearls.com/knowledge/{$art['slug']})";
}

$output = implode("\n", $lines) . "\n";
CacheService::put('llms', 'llms_txt', $output);
header('Content-Type: text/plain; charset=utf-8');
echo $output;
