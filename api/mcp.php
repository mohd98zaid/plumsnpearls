<?php
// ============================================================
// Public Read-Only MCP (Model Context Protocol) JSON-RPC 2.0 Endpoint
// Exposes catalog search, category listing, and OEM brand discovery.
// Zero database credentials, zero mutations, strictly public data.
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept, Mcp-Session-Id');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$toolDefs = [
    [
        'name'        => 'search_product_catalog',
        'title'       => 'Search Product Catalog',
        'description' => 'Search the public Plums & Pearls product catalog by keyword, protocol, brand, or category (read-only).',
        'inputSchema' => [
            'type'       => 'object',
            'properties' => [
                'query'    => ['type' => 'string', 'description' => 'Product keyword, model, brand, or protocol (e.g. KNX, PLC, ABB)'],
                'category' => ['type' => 'string', 'description' => 'Optional category filter'],
            ],
            'required'   => ['query'],
        ],
        'annotations' => [
            'readOnlyHint'    => true,
            'destructiveHint' => false,
            'idempotentHint'  => true,
            'openWorldHint'   => false,
        ],
    ],
    [
        'name'        => 'get_product_categories',
        'title'       => 'Get Product Categories',
        'description' => 'List verified automation, switchgear, sensor, power supply, and control categories supplied by Plums & Pearls.',
        'inputSchema' => [
            'type'       => 'object',
            'properties' => new \stdClass(),
        ],
        'annotations' => [
            'readOnlyHint'    => true,
            'destructiveHint' => false,
            'idempotentHint'  => true,
            'openWorldHint'   => false,
        ],
    ],
    [
        'name'        => 'find_brand_partners',
        'title'       => 'Find Brand Partners',
        'description' => 'Search OEM hardware manufacturers supplied by Plums and Pearls FZE LLC in Dubai, UAE.',
        'inputSchema' => [
            'type'       => 'object',
            'properties' => [
                'query' => ['type' => 'string', 'description' => 'Brand name, country origin, or domain keyword'],
            ],
            'required'   => ['query'],
        ],
        'annotations' => [
            'readOnlyHint'    => true,
            'destructiveHint' => false,
            'idempotentHint'  => true,
            'openWorldHint'   => false,
        ],
    ],
];

if ($method === 'GET') {
    echo json_encode([
        'name'            => 'Plums and Pearls Public Catalog MCP',
        'version'         => '1.0.0',
        'protocolVersion' => '2025-03-26',
        'transport'       => 'streamable-http',
        'capabilities'    => ['tools' => ['listChanged' => false]],
        'tools'           => array_map(fn($t) => $t['name'], $toolDefs),
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$raw = (string)file_get_contents('php://input');
$req = json_decode($raw, true);
if (!is_array($req)) {
    http_response_code(400);
    echo json_encode([
        'jsonrpc' => '2.0',
        'id'      => null,
        'error'   => ['code' => -32700, 'message' => 'Parse error: invalid JSON'],
    ]);
    exit;
}

$id        = $req['id'] ?? null;
$rpcMethod = (string)($req['method'] ?? '');
$params    = is_array($req['params'] ?? null) ? $req['params'] : [];

$reply = function ($result) use ($id) {
    echo json_encode([
        'jsonrpc' => '2.0',
        'id'      => $id,
        'result'  => $result,
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
};

$fail = function (int $code, string $message, int $httpCode = 200) use ($id) {
    http_response_code($httpCode);
    echo json_encode([
        'jsonrpc' => '2.0',
        'id'      => $id,
        'error'   => ['code' => $code, 'message' => $message],
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
};

if ($rpcMethod === 'notifications/initialized' || str_starts_with($rpcMethod, 'notifications/')) {
    http_response_code(202);
    exit;
}

if ($rpcMethod === 'ping') {
    $reply(new \stdClass());
}

if ($rpcMethod === 'initialize') {
    $reply([
        'protocolVersion' => '2025-03-26',
        'capabilities'    => ['tools' => ['listChanged' => false]],
        'serverInfo'      => [
            'name'    => 'Plums and Pearls Public Catalog MCP',
            'version' => '1.0.0',
        ],
        'instructions' => 'Read-only public engineering hardware catalog tools for Plums and Pearls FZE LLC (Dubai, UAE).',
    ]);
}

if ($rpcMethod === 'tools/list') {
    $reply(['tools' => $toolDefs]);
}

if ($rpcMethod === 'tools/call') {
    $toolName = trim((string)($params['name'] ?? ''));
    $args     = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];

    $db = null;
    try {
        $db = getDB();
    } catch (\Throwable $e) {
        $db = null;
    }

    $siteUrl = 'https://plumsnpearls.com';

    if ($toolName === 'search_product_catalog') {
        $q   = mb_strtolower(trim(mb_substr((string)($args['query'] ?? ''), 0, 120)));
        $cat = mb_strtolower(trim(mb_substr((string)($args['category'] ?? ''), 0, 60)));
        if ($q === '') {
            $fail(-32602, 'Parameter "query" is required');
        }
        $products = CatalogService::getUnifiedProducts($db, false);
        $matches  = [];
        foreach ($products as $p) {
            if ($cat !== '' && mb_strtolower((string)($p['category'] ?? '')) !== $cat) {
                continue;
            }
            $haystack = mb_strtolower(implode(' ', array_filter([
                $p['name'] ?? '',
                $p['category'] ?? '',
                $p['brandRefs'] ?? '',
                $p['protocols'] ?? '',
                $p['description'] ?? '',
                $p['manufacturer_name'] ?? '',
                $p['manufacturer_part_number'] ?? '',
            ])));
            if (str_contains($haystack, $q)) {
                $pid = (string)($p['static_id'] ?: ($p['id'] ?? ''));
                $matches[] = [
                    'id'          => $pid,
                    'name'        => $p['name'] ?? '',
                    'category'    => $p['category'] ?? '',
                    'productType' => $p['product_type'] ?? '',
                    'brandRefs'   => $p['brandRefs'] ?? '',
                    'protocols'   => $p['protocols'] ?? '',
                    'url'         => "{$siteUrl}/product/" . rawurlencode($pid),
                ];
                if (count($matches) >= 12) break;
            }
        }
        $payload = json_encode(['count' => count($matches), 'results' => $matches], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $reply([
            'content' => [['type' => 'text', 'text' => $payload]],
            'isError' => false,
        ]);
    }

    if ($toolName === 'get_product_categories') {
        $cfg = CatalogService::loadSeoConfig();
        $cats = array_map(fn($c) => [
            'slug'        => $c['slug'] ?? '',
            'name'        => $c['name'] ?? '',
            'description' => $c['description'] ?? '',
            'url'         => "{$siteUrl}/categories/" . ($c['slug'] ?? ''),
        ], $cfg['categories'] ?? []);
        $payload = json_encode(['count' => count($cats), 'categories' => $cats], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $reply([
            'content' => [['type' => 'text', 'text' => $payload]],
            'isError' => false,
        ]);
    }

    if ($toolName === 'find_brand_partners') {
        $q = mb_strtolower(trim(mb_substr((string)($args['query'] ?? ''), 0, 80)));
        $brands = CatalogService::getUnifiedBrands($db, false);
        $matched = [];
        foreach ($brands as $b) {
            $haystack = mb_strtolower(implode(' ', array_filter([
                $b['name'] ?? '',
                $b['domain'] ?? '',
                $b['origin'] ?? '',
                $b['specialty'] ?? '',
            ])));
            if ($q === '' || str_contains($haystack, $q)) {
                $slug = (string)($b['slug'] ?? CatalogService::slugify((string)($b['name'] ?? '')));
                $matched[] = [
                    'name'      => $b['name'] ?? '',
                    'slug'      => $slug,
                    'origin'    => $b['origin'] ?? '',
                    'domain'    => $b['domain'] ?? '',
                    'specialty' => $b['specialty'] ?? '',
                    'url'       => "{$siteUrl}/brands/" . rawurlencode($slug),
                ];
                if (count($matched) >= 15) break;
            }
        }
        $payload = json_encode(['count' => count($matched), 'brands' => $matched], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $reply([
            'content' => [['type' => 'text', 'text' => $payload]],
            'isError' => false,
        ]);
    }

    $fail(-32602, "Unknown tool: {$toolName}");
}

$fail(-32601, "Method not found: {$rpcMethod}");
