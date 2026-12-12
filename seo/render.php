<?php
// ============================================================
// Hostinger PHP SSR & Route Metadata Front Controller
// Delivers full initial HTML, JSON-LD, canonicals, hreflang,
// and true HTTP 200 / 404 / 410 status codes without Node.js.
// ============================================================
require_once __DIR__ . '/../api/services/CacheService.php';
require_once __DIR__ . '/../api/services/CatalogService.php';
require_once __DIR__ . '/../api/services/RedirectService.php';
require_once __DIR__ . '/../api/services/SeoService.php';

$db = null;
if (is_file(__DIR__ . '/../api/config.php')) {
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

$requestUri = (string)($_SERVER['REQUEST_URI'] ?? '/');
$parsedUrl  = parse_url($requestUri);
$rawPath    = $parsedUrl['path'] ?? '/';

$acceptHeader  = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
$wantsMarkdown = SeoService::wantsMarkdown($acceptHeader);
if (preg_match('#^(.+)\.md$#i', $rawPath, $mdMatch)) {
    $rawPath       = strtolower($mdMatch[1]) === '/index' ? '/' : $mdMatch[1];
    $wantsMarkdown = true;
} elseif (($_GET['format'] ?? '') === 'markdown') {
    $wantsMarkdown = true;
}

// 1. Evaluate redirects before rendering
$redirect = RedirectService::match($db, $rawPath, $_GET);
if ($redirect !== null) {
    $target = $redirect['target'];
    if (str_starts_with($target, '/')) {
        $target = SeoService::SITE_URL . $target;
    }
    header('Location: ' . $target, true, (int)$redirect['code']);
    exit;
}

if ($wantsMarkdown) {
    $resolved = SeoService::resolveRoute($db, $rawPath, $_GET);
    $status   = (int)($resolved['status'] ?? 200);
    http_response_code($status);
    header('Content-Type: text/markdown; charset=utf-8');
    header('Vary: Accept');
    header('Link: ' . SeoService::buildLinkHeader((string)($resolved['routePath'] ?? $rawPath), $status === 200));
    header('X-PnP-Cache: BYPASS');
    echo SeoService::renderMarkdown($db, $resolved);
    exit;
}

// 2. Serve warm HTML cache when eligible (no query params, cacheable GET)
$cacheKey = $rawPath . '|' . http_build_query($_GET);
if (empty($_GET)) {
    $cachedHtml = CacheService::get('html', $cacheKey, 900);
    if ($cachedHtml !== null) {
        header('Content-Type: text/html; charset=utf-8');
        header('Vary: Accept');
        header('Link: ' . SeoService::buildLinkHeader($rawPath, true));
        header('X-PnP-Cache: HIT');
        echo $cachedHtml;
        exit;
    }
}

// 3. Resolve route metadata, schema & semantic body
$resolved = SeoService::resolveRoute($db, $rawPath, $_GET);
$status   = (int)($resolved['status'] ?? 200);
http_response_code($status);
header('Content-Type: text/html; charset=utf-8');
header('Vary: Accept');
header('Link: ' . SeoService::buildLinkHeader((string)($resolved['routePath'] ?? $rawPath), $status === 200));
header('X-PnP-Cache: MISS');

// 4. Load built Vite HTML template from webroot index.html (or repo fallback)
$rootDir = dirname(__DIR__);
$templatePath = is_file($rootDir . '/dist/index.html') ? ($rootDir . '/dist/index.html') : ($rootDir . '/index.html');
$template = is_file($templatePath) ? (string)file_get_contents($templatePath) : '<!doctype html><html lang="en"><head><title></title></head><body><div id="root"></div></body></html>';

$lang      = $resolved['lang'] ?? 'en';
$titleEsc  = SeoService::esc($resolved['title']);
$descEsc   = SeoService::esc($resolved['description']);
$robotsEsc = SeoService::esc($resolved['robots']);
$canonEsc  = SeoService::esc($resolved['canonical']);
$imgEsc    = SeoService::esc($resolved['image']);
$ogTypeEsc = SeoService::esc($resolved['ogType'] ?? 'website');
$ogLocale  = $lang === 'ar' ? 'ar_AE' : 'en_AE';
$jsonLdRaw = SeoService::safeJsonLd($resolved['graph'] ?? []);

$altTags = '';
if (!empty($resolved['bilingual']) && !str_contains($resolved['robots'], 'noindex')) {
    $base = $resolved['basePath'] ?? '/';
    $enHref = SeoService::SITE_URL . ($base === '/' ? '/' : $base);
    $arHref = SeoService::SITE_URL . ($base === '/' ? '/ar' : '/ar' . $base);
    $altTags .= '<link rel="alternate" hreflang="en" href="' . SeoService::esc($enHref) . '" />' . "\n    ";
    $altTags .= '<link rel="alternate" hreflang="ar" href="' . SeoService::esc($arHref) . '" />' . "\n    ";
    $altTags .= '<link rel="alternate" hreflang="x-default" href="' . SeoService::esc($enHref) . '" />';
}

// Update <html lang="...">
$html = preg_replace('/<html\s+lang="[^"]*"/i', '<html lang="' . SeoService::esc($lang) . '" dir="ltr"', $template, 1) ?? $template;

// Replace key head metadata cleanly
$html = preg_replace('/<title>.*?<\/title>/is', '<title>' . $titleEsc . '</title>', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+name="description"[^>]*>/is', '<meta name="description" content="' . $descEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+name="robots"[^>]*>/is', '<meta name="robots" content="' . $robotsEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:locale"[^>]*>/is', '<meta property="og:locale" content="' . $ogLocale . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:type"[^>]*>/is', '<meta property="og:type" content="' . $ogTypeEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:title"[^>]*>/is', '<meta property="og:title" content="' . $titleEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:description"[^>]*>/is', '<meta property="og:description" content="' . $descEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:url"[^>]*>/is', '<meta property="og:url" content="' . $canonEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+property="og:image"[^>]*>/is', '<meta property="og:image" content="' . $imgEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+name="twitter:title"[^>]*>/is', '<meta name="twitter:title" content="' . $titleEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+name="twitter:description"[^>]*>/is', '<meta name="twitter:description" content="' . $descEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<meta\s+name="twitter:image"[^>]*>/is', '<meta name="twitter:image" content="' . $imgEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/<link\s+rel="canonical"[^>]*>/is', '<link rel="canonical" href="' . $canonEsc . '" />', $html, 1) ?? $html;
$html = preg_replace('/(<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*)+/is', $altTags ? ($altTags . "\n    ") : '', $html, 1) ?? $html;
$html = preg_replace(
    '/<script\s+type="application\/ld\+json"[^>]*>.*?<\/script>/is',
    '<script type="application/ld+json" data-seo-route="1">' . $jsonLdRaw . '</script>',
    $html,
    1
) ?? $html;

// Build semantic initial #root HTML so non-JS bots receive accurate page heading & links
// while JS-enabled browsers hide `.pnp-ssr-fallback` until React mounts cleanly.
$prefix = $lang === 'ar' ? '/ar' : '';
$semanticRoot = '<!-- PNP_ROOT_START --><div id="root">'
    . '<div class="pnp-boot-shell" aria-hidden="true"><div class="pnp-boot-brand"><span class="pnp-boot-brand-name">Plums &amp; Pearls</span><span class="pnp-boot-brand-sub">FZE LLC · Dubai, UAE</span></div></div>'
    . '<div class="pnp-ssr-fallback">'
    . '<header style="max-width:1200px;margin:0 auto;padding:24px 20px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5dfd5;font-family:sans-serif;color:#16121d;">'
    . '<a href="' . SeoService::esc($prefix ?: '/') . '" style="font-weight:700;font-size:18px;text-decoration:none;color:#381235;">Plums &amp; Pearls FZE LLC · Dubai</a>'
    . '<nav aria-label="Main navigation" style="display:flex;gap:18px;font-size:14px;">'
    . '<a href="' . SeoService::esc($prefix ?: '/') . '">Home</a>'
    . '<a href="' . SeoService::esc($prefix . '/about') . '">About</a>'
    . '<a href="' . SeoService::esc($prefix . '/brands') . '">Brands</a>'
    . '<a href="' . SeoService::esc($prefix . '/products') . '">Products</a>'
    . '<a href="' . SeoService::esc($prefix . '/categories') . '">Categories</a>'
    . '<a href="' . SeoService::esc($prefix . '/sourcing') . '">Sourcing</a>'
    . '<a href="' . SeoService::esc($prefix . '/knowledge') . '">Knowledge</a>'
    . '<a href="' . SeoService::esc($prefix . '/contact') . '">Contact</a>'
    . '</nav></header>'
    . '<main style="max-width:1200px;margin:0 auto;padding:36px 20px;font-family:sans-serif;line-height:1.65;color:#16121d;">'
    . '<h1>' . SeoService::esc($resolved['h1'] ?? '') . '</h1>'
    . ($resolved['bodyHtml'] ?? '')
    . '</main>'
    . '<footer style="max-width:1200px;margin:0 auto;padding:24px 20px;border-top:1px solid #e5dfd5;font-size:14px;color:#4a4354;">'
    . '<p><strong>Plums and Pearls FZE LLC</strong> · Eternity Hub, Business Centre, Deira, Dubai, UAE · Tel / WhatsApp: <a href="tel:+971558652898">+971 55 865 2898</a> · <a href="mailto:sales@plumsnpearls.com">sales@plumsnpearls.com</a> · <a href="' . SeoService::esc($prefix . '/terms') . '">Terms of Service</a></p>'
    . '</footer></div></div><!-- PNP_ROOT_END -->';

if (preg_match('/<!--\s*PNP_ROOT_START\s*-->.*?<!--\s*PNP_ROOT_END\s*-->/is', $html)) {
    $html = preg_replace('/<!--\s*PNP_ROOT_START\s*-->.*?<!--\s*PNP_ROOT_END\s*-->/is', $semanticRoot, $html, 1) ?? $html;
} else {
    $html = preg_replace('/<div\s+id="root">.*<\/div>\s*(?=<script|<\/body>)/is', $semanticRoot . "\n    ", $html, 1) ?? $html;
}

if ($status === 200 && empty($_GET) && !str_contains($resolved['robots'], 'noindex')) {
    CacheService::put('html', $cacheKey, $html);
}

echo $html;
