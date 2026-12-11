<?php
// ============================================================
// Conversion Telemetry, Search Intelligence & Optional AI Draft Service
// Core operates 100% deterministically without paid APIs.
// ============================================================

class SeoEventService
{
    public const ALLOWED_EVENTS = [
        'view_product',
        'view_brand',
        'view_category',
        'search_catalog',
        'add_to_boq',
        'remove_from_boq',
        'start_rfq',
        'submit_rfq',
        'click_whatsapp',
        'click_email',
        'click_phone',
        'request_custom_product',
    ];

    public static function recordConversion(?PDO $db, array $payload): bool
    {
        $eventName = trim((string)($payload['event'] ?? ''));
        if (!in_array($eventName, self::ALLOWED_EVENTS, true)) {
            return false;
        }
        $routePath = '/' . ltrim(substr((string)($payload['path'] ?? '/'), 0, 240), '/');
        $lang = preg_replace('/[^a-z]/i', '', (string)($payload['lang'] ?? 'en')) ?: 'en';

        // Strip any unintended PII from metadata
        $cleanMeta = [];
        if (isset($payload['meta']) && is_array($payload['meta'])) {
            foreach ($payload['meta'] as $k => $v) {
                if (preg_match('/email|phone|mobile|name|company|message|notes/i', (string)$k)) continue;
                if (is_scalar($v)) {
                    $cleanMeta[(string)$k] = substr((string)$v, 0, 120);
                }
            }
        }

        if (!$db || !CatalogService::tableExists($db, 'seo_conversion_events')) {
            return true;
        }

        try {
            $stmt = $db->prepare('INSERT INTO seo_conversion_events (event_name, route_path, lang, meta_json) VALUES (?, ?, ?, ?)');
            $stmt->execute([$eventName, $routePath, strtolower($lang), json_encode($cleanMeta, JSON_UNESCAPED_SLASHES)]);
            return true;
        } catch (\Throwable $e) {
            error_log('recordConversion error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Generates factual SEO improvement drafts deterministically from verified catalog fields.
     * Optional external AI providers (Gemini/OpenAI/Claude/Ollama) require explicit admin config & approval.
     */
    public static function generateDeterministicDraft(array $product): array
    {
        $name = trim((string)($product['name'] ?? 'Automation Hardware'));
        $cat = trim((string)($product['category'] ?? 'Automation'));
        $mfr = trim((string)($product['manufacturer_name'] ?? ''));
        $proto = trim((string)($product['protocols'] ?? ''));

        $titleParts = array_filter([$mfr !== '' ? $mfr . ' ' . $name : $name, 'Supplier UAE', 'Plums & Pearls']);
        $suggestedTitle = substr(implode(' | ', $titleParts), 0, 68);

        $descParts = [
            $mfr !== '' ? "{$mfr} {$name} ({$cat})" : "{$name} ({$cat})",
            $proto !== '' ? "supporting {$proto}" : '',
            'supplied from Deira, Dubai for UAE & GCC project BOQs. Request RFQ availability and lead time.',
        ];
        $suggestedDesc = substr(trim(preg_replace('/\s+/', ' ', implode(' ', $descParts))), 0, 158);

        return [
            'provider'        => 'deterministic',
            'suggested_title' => $suggestedTitle,
            'suggested_desc'  => $suggestedDesc,
            'suggested_body'  => "Procurement summary for {$name} ({$cat}). Verify exact order codes and protocol specs before BOQ confirmation.",
        ];
    }

    public static function collectDiagnostics(?PDO $db): array
    {
        $products = CatalogService::getUnifiedProducts($db, false);
        $brands   = CatalogService::getUnifiedBrands($db, false);
        $issues   = [];
        $seenTitles = [];

        foreach ($products as $p) {
            $id = (string)($p['static_id'] ?: $p['id']);
            $title = trim((string)($p['seo_title'] ?? ($p['name'] . ' | Plums and Pearls FZE LLC Dubai')));
            $desc = trim((string)($p['seo_description'] ?? ($p['description'] ?? '')));

            if (strlen($desc) < 40) {
                $issues[] = ['severity' => 'warning', 'route' => '/product/' . $id, 'issue' => 'Short or missing product description (<40 chars)'];
            }
            if (isset($seenTitles[$title])) {
                $issues[] = ['severity' => 'warning', 'route' => '/product/' . $id, 'issue' => 'Duplicate derived title matches ' . $seenTitles[$title]];
            } else {
                $seenTitles[$title] = '/product/' . $id;
            }
            if (str_contains($desc, "\u{2014}") || str_contains($title, "\u{2014}")) {
                $issues[] = ['severity' => 'warning', 'route' => '/product/' . $id, 'issue' => 'Contains long em-dash character'];
            }
        }

        $queueStats = ['pending' => 0, 'submitted' => 0, 'failed' => 0];
        if ($db && CatalogService::tableExists($db, 'seo_indexnow_queue')) {
            try {
                foreach ($db->query('SELECT status, COUNT(*) c FROM seo_indexnow_queue GROUP BY status')->fetchAll() as $r) {
                    $queueStats[$r['status']] = (int)$r['c'];
                }
            } catch (\Throwable $e) {
                // Ignore
            }
        }

        return [
            'active_products' => count($products),
            'active_brands'   => count($brands),
            'issues_count'    => count($issues),
            'issues'          => array_slice($issues, 0, 50),
            'indexnow_queue'  => $queueStats,
            'indexnow_configured' => IndexNowService::getKey($db) !== '',
        ];
    }
}
