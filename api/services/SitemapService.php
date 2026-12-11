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

    public static function renderIndex(): string
    {
        $parts = [
            self::BASE . '/sitemaps/pages.xml',
            self::BASE . '/sitemaps/products.xml',
            self::BASE . '/sitemaps/brands.xml',
            self::BASE . '/sitemaps/taxonomy.xml',
            self::BASE . '/sitemaps/localized.xml',
        ];
        $out = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        $out .= "<sitemapindex xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
        foreach ($parts as $loc) {
            $out .= "  <sitemap>\n    <loc>" . self::xmlEsc($loc) . "</loc>\n  </sitemap>\n";
        }
        $out .= "</sitemapindex>\n";
        return $out;
    }

    public static function renderSubSitemap(?PDO $db, string $part): ?string
    {
        $cfg = CatalogService::loadSeoConfig();
        $out = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        $out .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";

        if ($part === 'pages') {
            foreach (['/', '/about', '/brands', '/products', '/categories', '/industries', '/solutions', '/sourcing', '/knowledge', '/contact'] as $p) {
                $out .= self::urlEntry(self::BASE . $p);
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
            foreach ($cfg['categories'] ?? [] as $c) {
                $out .= self::urlEntry(self::BASE . '/categories/' . rawurlencode((string)$c['slug']));
            }
            foreach ($cfg['industries'] ?? [] as $ind) {
                $out .= self::urlEntry(self::BASE . '/industries/' . rawurlencode((string)$ind['slug']));
            }
            foreach ($cfg['solutions'] ?? [] as $sol) {
                $out .= self::urlEntry(self::BASE . '/solutions/' . rawurlencode((string)$sol['slug']));
            }
            foreach ($cfg['sourcing'] ?? [] as $src) {
                if ($src['slug'] === 'index') continue;
                $out .= self::urlEntry(self::BASE . '/sourcing/' . rawurlencode((string)$src['slug']));
            }
            foreach ($cfg['knowledge'] ?? [] as $art) {
                $out .= self::urlEntry(self::BASE . '/knowledge/' . rawurlencode((string)$art['slug']), self::fmtDate($art['updatedAt'] ?? null));
            }
            $out .= "</urlset>\n";
            return $out;
        }

        if ($part === 'localized') {
            // Index genuine Arabic translations only (priority MENA search markets)
            foreach (['/ar', '/ar/about', '/ar/brands', '/ar/products', '/ar/categories', '/ar/sourcing', '/ar/knowledge', '/ar/contact'] as $p) {
                $out .= self::urlEntry(self::BASE . $p);
            }
            foreach ($cfg['categories'] ?? [] as $c) {
                $out .= self::urlEntry(self::BASE . '/ar/categories/' . rawurlencode((string)$c['slug']));
            }
            foreach ($cfg['industries'] ?? [] as $ind) {
                $out .= self::urlEntry(self::BASE . '/ar/industries/' . rawurlencode((string)$ind['slug']));
            }
            foreach ($cfg['solutions'] ?? [] as $sol) {
                $out .= self::urlEntry(self::BASE . '/ar/solutions/' . rawurlencode((string)$sol['slug']));
            }
            $out .= "</urlset>\n";
            return $out;
        }

        return null;
    }
}
