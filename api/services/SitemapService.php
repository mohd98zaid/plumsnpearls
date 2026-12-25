<?php
// ============================================================
// Dynamic XML Sitemap Service
// Modular sitemaps fed by unified DB + manifest minus suppressions.
// Strictly uses authentic updated_at dates when known; omits fake lastmod.
// ============================================================

class SitemapService
{
    public const BASE = 'https://plumsnpearls.com';

    private static function xmlEsc(string $s): string
    {
        return htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }

    private static function fmtDate(?string $ts): ?string
    {
        if (!$ts) return null;
        $parsed = strtotime($ts);
        if (!$parsed) return null;
        return gmdate('Y-m-d', $parsed);
    }

    private static function urlEntry(string $loc, ?string $lastmod = null): string
    {
        $xml = "  <url>\n    <loc>" . self::xmlEsc($loc) . "</loc>\n";
        if ($lastmod !== null && $lastmod !== '') {
            $xml .= "    <lastmod>" . self::xmlEsc($lastmod) . "</lastmod>\n";
        }
        $xml .= "  </url>\n";
        return $xml;
    }

    private static function maxDate(array $dates): ?string
    {
        $valid = array_values(array_filter(array_map([self::class, 'fmtDate'], $dates)));
        if (empty($valid)) return null;
        rsort($valid);
        return $valid[0];
    }

    public static function renderIndex(?PDO $db = null): string
    {
        $cfg = CatalogService::loadSeoConfig();
        $taxDates = $cfg['taxonomyLastMod'] ?? [];
        $artDates = array_map(fn($a) => $a['updatedAt'] ?? null, $cfg['knowledge'] ?? []);

        $products = CatalogService::getUnifiedProducts($db, false);
        $brands   = array_values(array_filter(CatalogService::getUnifiedBrands($db, false), fn($b) => !isset($b['indexable']) || (bool)$b['indexable']));

        $partLastMods = [
            self::BASE . '/sitemaps/pages.xml'     => self::maxDate(array_values($cfg['pageLastMod'] ?? [])),
            self::BASE . '/sitemaps/products.xml'  => self::maxDate(array_map(fn($p) => $p['updated_at'] ?? ($p['created_at'] ?? null), $products)),
            self::BASE . '/sitemaps/brands.xml'    => self::maxDate(array_map(fn($b) => $b['updated_at'] ?? ($b['created_at'] ?? null), $brands)),
            self::BASE . '/sitemaps/taxonomy.xml'  => self::maxDate(array_merge(array_values($taxDates), $artDates)),
            self::BASE . '/sitemaps/localized.xml' => self::maxDate(array_merge(array_values($cfg['arPageLastMod'] ?? []), array_values($taxDates))),
        ];

        $out = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        $out .= "<sitemapindex xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
        foreach ($partLastMods as $loc => $lastmod) {
            $out .= "  <sitemap>\n    <loc>" . self::xmlEsc($loc) . "</loc>\n";
            if ($lastmod !== null) {
                $out .= "    <lastmod>" . self::xmlEsc($lastmod) . "</lastmod>\n";
            }
            $out .= "  </sitemap>\n";
        }
        $out .= "</sitemapindex>\n";
        return $out;
    }

    public static function renderSubSitemap(?PDO $db, string $part): ?string
    {
        $cfg = CatalogService::loadSeoConfig();
        $pageLastMod = $cfg['pageLastMod'] ?? [];
        $arPageLastMod = $cfg['arPageLastMod'] ?? [];
        $taxLastMod = $cfg['taxonomyLastMod'] ?? [];
        $out = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        $out .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";

        if ($part === 'pages') {
            foreach (['/', '/about', '/brands', '/products', '/categories', '/industries', '/solutions', '/sourcing', '/knowledge', '/contact', '/terms'] as $p) {
                $out .= self::urlEntry(self::BASE . $p, self::fmtDate($pageLastMod[$p] ?? null));
            }
            $out .= "</urlset>\n";
            return $out;
        }

        if ($part === 'products') {
            $products = CatalogService::getUnifiedProducts($db, false);
            $seen = [];
            foreach ($products as $p) {
                if (isset($p['indexable']) && !$p['indexable']) continue;
                $id = $p['static_id'] ?: $p['id'];
                if (!$id) continue;
                $loc = self::BASE . '/product/' . rawurlencode((string)$id);
                if (isset($seen[$loc])) continue;
                $seen[$loc] = true;
                $lastmod = self::fmtDate($p['updated_at'] ?? ($p['created_at'] ?? null));
                $out .= self::urlEntry($loc, $lastmod);
            }
            $out .= "</urlset>\n";
            return $out;
        }

        if ($part === 'brands') {
            $brands = CatalogService::getUnifiedBrands($db, false);
            $seen = [];
            foreach ($brands as $b) {
                if (isset($b['indexable']) && !$b['indexable']) continue;
                $slug = (string)($b['slug'] ?? CatalogService::slugify((string)($b['name'] ?? '')));
                if ($slug === '') continue;
                $loc = self::BASE . '/brands/' . rawurlencode($slug);
                if (isset($seen[$loc])) continue;
                $seen[$loc] = true;
                $lastmod = self::fmtDate($b['updated_at'] ?? ($b['created_at'] ?? null));
                $out .= self::urlEntry($loc, $lastmod);
            }
            $out .= "</urlset>\n";
            return $out;
        }

        if ($part === 'taxonomy') {
            $catDate = self::fmtDate($taxLastMod['categories'] ?? null);
            $indDate = self::fmtDate($taxLastMod['industries'] ?? null);
            $solDate = self::fmtDate($taxLastMod['solutions'] ?? null);
            $srcDate = self::fmtDate($taxLastMod['sourcing'] ?? null);
            $knwDate = self::fmtDate($taxLastMod['knowledge'] ?? null);
            foreach ($cfg['categories'] ?? [] as $c) {
                $out .= self::urlEntry(self::BASE . '/categories/' . rawurlencode((string)$c['slug']), $catDate);
            }
            foreach ($cfg['industries'] ?? [] as $ind) {
                $out .= self::urlEntry(self::BASE . '/industries/' . rawurlencode((string)$ind['slug']), $indDate);
            }
            foreach ($cfg['solutions'] ?? [] as $sol) {
                $out .= self::urlEntry(self::BASE . '/solutions/' . rawurlencode((string)$sol['slug']), $solDate);
            }
            foreach ($cfg['sourcing'] ?? [] as $src) {
                if ($src['slug'] === 'index') continue;
                $out .= self::urlEntry(self::BASE . '/sourcing/' . rawurlencode((string)$src['slug']), $srcDate);
            }
            foreach ($cfg['knowledge'] ?? [] as $art) {
                $out .= self::urlEntry(self::BASE . '/knowledge/' . rawurlencode((string)$art['slug']), self::fmtDate($art['updatedAt'] ?? $knwDate));
            }
            $bcDate = self::fmtDate($taxLastMod['brandCategories'] ?? $catDate);
            foreach ($cfg['brandCategories'] ?? [] as $bc) {
                if (!empty($bc['path'])) {
                    $out .= self::urlEntry(self::BASE . $bc['path'], $bcDate);
                }
            }
            $out .= "</urlset>\n";
            return $out;
        }

        if ($part === 'localized') {
            $catDate = self::fmtDate($taxLastMod['categories'] ?? null);
            $indDate = self::fmtDate($taxLastMod['industries'] ?? null);
            $solDate = self::fmtDate($taxLastMod['solutions'] ?? null);
            // Index genuine Arabic translations only (priority MENA search markets)
            foreach (['/ar', '/ar/about', '/ar/brands', '/ar/products', '/ar/categories', '/ar/industries', '/ar/solutions', '/ar/sourcing', '/ar/knowledge', '/ar/contact', '/ar/terms'] as $p) {
                $out .= self::urlEntry(self::BASE . $p, self::fmtDate($arPageLastMod[$p] ?? null));
            }
            foreach ($cfg['categories'] ?? [] as $c) {
                $out .= self::urlEntry(self::BASE . '/ar/categories/' . rawurlencode((string)$c['slug']), $catDate);
            }
            foreach ($cfg['industries'] ?? [] as $ind) {
                $out .= self::urlEntry(self::BASE . '/ar/industries/' . rawurlencode((string)$ind['slug']), $indDate);
            }
            foreach ($cfg['solutions'] ?? [] as $sol) {
                $out .= self::urlEntry(self::BASE . '/ar/solutions/' . rawurlencode((string)$sol['slug']), $solDate);
            }
            $bcDate = self::fmtDate($taxLastMod['brandCategories'] ?? $catDate);
            foreach ($cfg['brandCategories'] ?? [] as $bc) {
                if (!empty($bc['path'])) {
                    $out .= self::urlEntry(self::BASE . '/ar' . $bc['path'], $bcDate);
                }
            }
            $out .= "</urlset>\n";
            return $out;
        }

        return null;
    }
}
