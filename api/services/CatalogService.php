<?php
// ============================================================
// Unified Catalog Service: Combines build-time manifest + MySQL rows + suppressions
// Prevents static fallback resurrection of deleted/unpublished entries.
// ============================================================

class CatalogService
{
    private static ?array $seoConfig = null;
    private static ?array $manifest = null;

    public static function projectRoot(): string
    {
        return dirname(__DIR__, 2);
    }

    public static function loadSeoConfig(): array
    {
        if (self::$seoConfig !== null) {
            return self::$seoConfig;
        }
        $candidates = [
            self::projectRoot() . '/seo.config.json',
            self::projectRoot() . '/public/seo.config.json',
        ];
        foreach ($candidates as $path) {
            if (is_file($path)) {
                $decoded = json_decode((string)@file_get_contents($path), true);
                if (is_array($decoded)) {
                    self::$seoConfig = $decoded;
                    return self::$seoConfig;
                }
            }
        }
        self::$seoConfig = ['site' => [], 'categories' => [], 'industries' => [], 'solutions' => [], 'sourcing' => [], 'knowledge' => []];
        return self::$seoConfig;
    }

    public static function loadManifest(): array
    {
        if (self::$manifest !== null) {
            return self::$manifest;
        }
        $candidates = [
            self::projectRoot() . '/catalog.manifest.json',
            self::projectRoot() . '/public/catalog.manifest.json',
        ];
        foreach ($candidates as $path) {
            if (is_file($path)) {
                $decoded = json_decode((string)@file_get_contents($path), true);
                if (is_array($decoded)) {
                    self::$manifest = $decoded;
                    return self::$manifest;
                }
            }
        }
        self::$manifest = ['products' => [], 'brands' => []];
        return self::$manifest;
    }

    public static function slugify(string $text): string
    {
        $text = strtolower(trim($text));
        $text = str_replace('&', ' and ', $text);
        $text = (string)preg_replace('/[^a-z0-9]+/', '-', $text);
        return trim($text, '-');
    }

    public static function tableExists(?PDO $db, string $table): bool
    {
        static $cache = [];
        if (!$db) return false;
        if (isset($cache[$table])) return $cache[$table];
        try {
            $stmt = $db->prepare('SHOW TABLES LIKE ?');
            $stmt->execute([$table]);
            $cache[$table] = (bool)$stmt->fetchColumn();
        } catch (\Throwable $e) {
            $cache[$table] = false;
        }
        return $cache[$table];
    }

    public static function tableHasColumn(?PDO $db, string $table, string $column): bool
    {
        static $colCache = [];
        static $allowedTables = [
            'products',
            'brands',
            'catalog_suppressions',
            'seo_settings',
            'seo_page_metadata',
            'seo_redirects',
            'seo_indexnow_queue',
            'seo_events',
            'seo_conversion_events',
        ];
        if (!$db || !in_array($table, $allowedTables, true)) {
            return false;
        }
        $k = $table . '.' . $column;
        if (isset($colCache[$k])) return $colCache[$k];
        try {
            $stmt = $db->prepare("SHOW COLUMNS FROM `{$table}` LIKE ?");
            $stmt->execute([$column]);
            $colCache[$k] = (bool)$stmt->fetchColumn();
        } catch (\Throwable $e) {
            $colCache[$k] = false;
        }
        return $colCache[$k];
    }

    /**
     * Fetch active suppressions keyed by static_id.
     */
    public static function getSuppressions(?PDO $db, string $entityType = 'product'): array
    {
        if (!$db || !self::tableExists($db, 'catalog_suppressions')) {
            return [];
        }
        try {
            $stmt = $db->prepare('SELECT static_id, reason, replacement_url FROM catalog_suppressions WHERE entity_type = ?');
            $stmt->execute([$entityType]);
            $out = [];
            foreach ($stmt->fetchAll() as $row) {
                $out[(string)$row['static_id']] = $row;
            }
            return $out;
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * Return unified active public products cleanly merged (DB + non-suppressed static manifest).
     * Never resurrects deleted/archived/draft DB overrides or suppressed static items.
     */
    public static function getUnifiedProducts(?PDO $db, bool $includeHidden = false): array
    {
        $manifest = self::loadManifest();
        $staticList = $manifest['products'] ?? [];
        $suppressed = self::getSuppressions($db, 'product');

        $dbRows = [];
        $hasStatus = self::tableHasColumn($db, 'products', 'publication_status');
        $hasDeleted = self::tableHasColumn($db, 'products', 'deleted_at');

        if ($db) {
            try {
                $sql = 'SELECT * FROM products WHERE 1=1';
                if (!$includeHidden) {
                    if ($hasStatus) {
                        $sql .= " AND publication_status = 'published'";
                    }
                    if ($hasDeleted) {
                        $sql .= ' AND deleted_at IS NULL';
                    }
                }
                $sql .= ' ORDER BY created_at DESC';
                $dbRows = $db->query($sql)->fetchAll() ?: [];
            } catch (\Throwable $e) {
                $dbRows = [];
            }
        }

        // Map hidden/deleted DB static_ids so suppressed static items never fall back through
        $hiddenStaticIds = [];
        if ($db && !$includeHidden && ($hasStatus || $hasDeleted)) {
            try {
                $conds = [];
                if ($hasStatus) $conds[] = "publication_status != 'published'";
                if ($hasDeleted) $conds[] = 'deleted_at IS NOT NULL';
                $sql = 'SELECT static_id, name FROM products WHERE static_id IS NOT NULL AND (' . implode(' OR ', $conds) . ')';
                foreach ($db->query($sql)->fetchAll() as $h) {
                    if (!empty($h['static_id'])) {
                        $hiddenStaticIds[(string)$h['static_id']] = true;
                    }
                }
            } catch (\Throwable $e) {
                // Ignore if schema is un-migrated
            }
        }

        $merged = [];
        $seenStatic = [];
        $seenNames = [];

        foreach ($dbRows as $row) {
            $sid = !empty($row['static_id']) ? (string)$row['static_id'] : '';
            if ($sid !== '' && isset($suppressed[$sid]) && !$includeHidden) {
                continue;
            }
            $enriched = self::normalizeDbProduct($row, $staticList);
            $merged[] = $enriched;
            if ($sid !== '') $seenStatic[$sid] = true;
            $seenNames[strtolower((string)$enriched['name'])] = true;
        }

        foreach ($staticList as $sp) {
            $sid = (string)($sp['static_id'] ?? '');
            $nameLower = strtolower((string)($sp['name'] ?? ''));
            if (!$includeHidden && ($sid !== '' && (isset($suppressed[$sid]) || isset($hiddenStaticIds[$sid])))) {
                continue;
            }
            if (($sid !== '' && isset($seenStatic[$sid])) || isset($seenNames[$nameLower])) {
                continue;
            }
            $merged[] = $sp;
        }

        return $merged;
    }

    public static function normalizeDbProduct(array $row, array $staticList = []): array
    {
        $matched = null;
        if (!empty($row['static_id'])) {
            foreach ($staticList as $sp) {
                if (($sp['static_id'] ?? '') === $row['static_id']) {
                    $matched = $sp;
                    break;
                }
            }
        }
        $name = (string)($row['name'] ?? ($matched['name'] ?? 'Product'));
        $slug = !empty($row['slug']) ? (string)$row['slug'] : self::slugify($name);
        $specs = [];
        if (!empty($row['specifications'])) {
            $specs = array_values(array_filter(array_map('trim', preg_split('/\r?\n/', (string)$row['specifications']) ?: [])));
        } elseif (!empty($matched['specs'])) {
            $specs = $matched['specs'];
        }
        $apps = [];
        if (!empty($row['applications'])) {
            $apps = array_values(array_filter(array_map('trim', explode(',', (string)$row['applications']))));
        } elseif (!empty($matched['applications'])) {
            $apps = $matched['applications'];
        }

        $manufacturer = !empty($row['manufacturer_name'])
            ? (string)$row['manufacturer_name']
            : ($matched['manufacturer_name'] ?? null);

        return array_merge($matched ?? [], $row, [
            'id'                       => $row['id'] ?? null,
            'static_id'                => $row['static_id'] ?? null,
            'slug'                     => $slug,
            'name'                     => $name,
            'code'                     => $row['sku'] ?? ($matched['code'] ?? ('PNP-DB-' . (string)($row['id'] ?? '0'))),
            'manufacturer_name'        => $manufacturer,
            'manufacturer_part_number' => $row['manufacturer_part_number'] ?? null,
            'brandRefs'                => $manufacturer ?: ($matched['brandRefs'] ?? 'Multi-Brand OEM Sourcing'),
            'protocols'                => $row['protocols'] ?? ($matched['protocols'] ?? 'OEM Spec'),
            'specs'                    => $specs,
            'applications'             => $apps,
            'leadTime'                 => $row['lead_time'] ?? ($matched['leadTime'] ?? 'Available on Request · Dubai RFQ'),
            'quote_only'               => isset($row['quote_only']) ? (bool)(int)$row['quote_only'] : true,
            'price'                    => isset($row['price']) && $row['price'] !== null ? (float)$row['price'] : null,
            'currency'                 => $row['currency'] ?? 'AED',
            'availability_status'      => $row['availability_status'] ?? null,
            'indexable'                => isset($row['indexable']) ? (bool)(int)$row['indexable'] : true,
            'publication_status'       => $row['publication_status'] ?? 'published',
        ]);
    }

    public static function findProductByIdOrSlug(?PDO $db, string $idOrSlug): ?array
    {
        $clean = trim($idOrSlug);
        if ($clean === '') return null;
        $needle = strtolower($clean);
        foreach (self::getUnifiedProducts($db, false) as $p) {
            if (
                (isset($p['static_id']) && strtolower((string)$p['static_id']) === $needle) ||
                (isset($p['id']) && (string)$p['id'] === $clean) ||
                (isset($p['slug']) && strtolower((string)$p['slug']) === $needle)
            ) {
                return $p;
            }
        }
        return null;
    }

    public static function isDeletedOrSuppressedProduct(?PDO $db, string $idOrSlug): ?array
    {
        $clean = trim($idOrSlug);
        if ($clean === '' || !$db) return null;
        if (self::tableExists($db, 'catalog_suppressions')) {
            try {
                $stmt = $db->prepare('SELECT reason, replacement_url FROM catalog_suppressions WHERE entity_type = ? AND static_id = ?');
                $stmt->execute(['product', $clean]);
                $sup = $stmt->fetch();
                if ($sup) return $sup;
            } catch (\Throwable $e) {
                // Ignore
            }
        }
        if (ctype_digit($clean) && self::tableHasColumn($db, 'products', 'publication_status')) {
            try {
                $stmt = $db->prepare('SELECT publication_status, deleted_at FROM products WHERE id = ?');
                $stmt->execute([(int)$clean]);
                $row = $stmt->fetch();
                if ($row && (($row['publication_status'] ?? 'published') === 'deleted' || !empty($row['deleted_at']))) {
                    return ['reason' => 'deleted', 'replacement_url' => null];
                }
            } catch (\Throwable $e) {
                // Ignore
            }
        }
        return null;
    }

    public static function getUnifiedBrands(?PDO $db, bool $includeHidden = false): array
    {
        $manifest = self::loadManifest();
        $staticBrands = $manifest['brands'] ?? [];
        $suppressed = self::getSuppressions($db, 'brand');
        $hasStatus = self::tableHasColumn($db, 'brands', 'publication_status');

        $dbRows = [];
        if ($db) {
            try {
                $sql = 'SELECT * FROM brands WHERE 1=1';
                if (!$includeHidden && $hasStatus) {
                    $sql .= " AND publication_status = 'published'";
                }
                $sql .= ' ORDER BY created_at DESC';
                $dbRows = $db->query($sql)->fetchAll() ?: [];
            } catch (\Throwable $e) {
                $dbRows = [];
            }
        }

        $merged = [];
        $seenSlugs = [];
        foreach ($dbRows as $row) {
            $slug = !empty($row['slug']) ? (string)$row['slug'] : self::slugify((string)($row['name'] ?? ''));
            $matched = null;
            foreach ($staticBrands as $sb) {
                if (($sb['slug'] ?? '') === $slug || strtolower((string)$sb['name']) === strtolower((string)$row['name'])) {
                    $matched = $sb;
                    break;
                }
            }
            $merged[] = array_merge($matched ?? [], $row, [
                'slug'              => $slug,
                'relationship_type' => $row['relationship_type'] ?? 'supplier',
            ]);
            $seenSlugs[$slug] = true;
        }

        foreach ($staticBrands as $sb) {
            $slug = (string)($sb['slug'] ?? self::slugify((string)$sb['name']));
            $bid = (string)($sb['id'] ?? '');
            if (!$includeHidden && $bid !== '' && isset($suppressed[$bid])) {
                continue;
            }
            if (isset($seenSlugs[$slug])) {
                continue;
            }
            $merged[] = $sb;
        }

        return $merged;
    }

    public static function findBrandBySlug(?PDO $db, string $slug): ?array
    {
        $needle = strtolower(trim($slug));
        foreach (self::getUnifiedBrands($db, false) as $b) {
            if (strtolower((string)($b['slug'] ?? '')) === $needle || strtolower((string)$b['name']) === $needle) {
                return $b;
            }
        }
        return null;
    }
}
