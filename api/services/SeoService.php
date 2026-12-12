<?php
// ============================================================
// Centralized PHP SEO Engine: Metadata, Schema.org JSON-LD,
// Breadcrumbs, and Meaningful Server-Side HTML Body Rendering
// Reads shared manifest/config (public/seo.config.json).
// ============================================================

class SeoService
{
    public const SITE_URL = 'https://plumsnpearls.com';
    public const DEFAULT_IMG = 'https://plumsnpearls.com/img/hero_automation.jpg';
    public const INDEX_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
    public const NOINDEX_ROBOTS = 'noindex, follow';

    public static function esc(string $s): string
    {
        return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    public static function safeJsonLd(array $graph): string
    {
        $json = json_encode(
            ['@context' => 'https://schema.org', '@graph' => array_values(array_filter($graph))],
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
        );
        return is_string($json) ? $json : '{}';
    }

    public static function renderJsonLdScripts(array $graph): string
    {
        $scripts = [];
        foreach (array_values(array_filter($graph)) as $node) {
            if (!is_array($node)) continue;
            $doc = array_merge(['@context' => 'https://schema.org'], $node);
            $json = json_encode(
                $doc,
                JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
            );
            if (is_string($json)) {
                $scripts[] = '<script type="application/ld+json" data-seo-route="1">' . $json . '</script>';
            }
        }
        return implode("\n    ", $scripts);
    }

    public static function localBusinessNode(array $site): array
    {
        $addr = $site['address'] ?? [];
        return [
            '@type'              => 'LocalBusiness',
            '@id'                => self::SITE_URL . '/#localbusiness',
            'name'               => $site['legalName'] ?? 'Plums and Pearls FZE LLC',
            'url'                => self::SITE_URL . '/',
            'image'              => self::DEFAULT_IMG,
            'telephone'          => $site['phonePrimaryHref'] ?? '+971558652898',
            'email'              => $site['email'] ?? 'sales@plumsnpearls.com',
            'priceRange'         => '$$',
            'parentOrganization' => ['@id' => self::SITE_URL . '/#organization'],
            'address'            => [
                '@type'           => 'PostalAddress',
                'streetAddress'   => $addr['streetAddress'] ?? 'Eternity Hub, Business Centre, Deira',
                'addressLocality' => $addr['addressLocality'] ?? 'Dubai',
                'addressRegion'   => $addr['addressRegion'] ?? 'Dubai',
                'addressCountry'  => $addr['addressCountry'] ?? 'AE',
            ],
            'geo' => [
                '@type'     => 'GeoCoordinates',
                'latitude'  => $addr['geo']['latitude'] ?? 25.2733,
                'longitude' => $addr['geo']['longitude'] ?? 55.3078,
            ],
            'openingHoursSpecification' => [
                [
                    '@type'     => 'OpeningHoursSpecification',
                    'dayOfWeek' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                    'opens'     => '09:00',
                    'closes'    => '18:00',
                ],
                [
                    '@type'     => 'OpeningHoursSpecification',
                    'dayOfWeek' => ['Saturday'],
                    'opens'     => '09:30',
                    'closes'    => '14:00',
                ],
            ],
            'areaServed' => [
                ['@type' => 'Country', 'name' => 'United Arab Emirates'],
                ['@type' => 'Country', 'name' => 'Saudi Arabia'],
                ['@type' => 'Country', 'name' => 'Qatar'],
                ['@type' => 'Country', 'name' => 'Oman'],
                ['@type' => 'Country', 'name' => 'Bahrain'],
                ['@type' => 'Country', 'name' => 'Kuwait'],
                ['@type' => 'Country', 'name' => 'Jordan'],
            ],
        ];
    }

    public static function orgNode(array $site): array
    {
        $legal = $site['legalName'] ?? 'Plums and Pearls FZE LLC';
        $addr = $site['address'] ?? [];
        $sameAs = array_values(array_filter(
            is_array($site['sameAs'] ?? null) ? $site['sameAs'] : [],
            fn($u) => is_string($u) && preg_match('#^https?://#i', $u)
        ));
        $node = [
            '@type'     => 'Organization',
            '@id'       => self::SITE_URL . '/#organization',
            'name'      => $legal,
            'legalName' => $legal,
            'url'       => self::SITE_URL . '/',
            'logo'      => ['@type' => 'ImageObject', 'url' => self::SITE_URL . '/img/logo.png'],
            'image'     => self::DEFAULT_IMG,
            'email'     => $site['email'] ?? 'sales@plumsnpearls.com',
            'telephone' => $site['phonePrimaryHref'] ?? '+971558652898',
            'address'   => [
                '@type'           => 'PostalAddress',
                'streetAddress'   => $addr['streetAddress'] ?? 'Eternity Hub, Business Centre, Deira',
                'addressLocality' => $addr['addressLocality'] ?? 'Dubai',
                'addressRegion'   => $addr['addressRegion'] ?? 'Dubai',
                'addressCountry'  => $addr['addressCountry'] ?? 'AE',
            ],
        ];
        if (!empty($sameAs)) {
            $node['sameAs'] = $sameAs;
        }
        return $node;
    }

    public static function websiteNode(array $site): array
    {
        return [
            '@type'      => 'WebSite',
            '@id'        => self::SITE_URL . '/#website',
            'url'        => self::SITE_URL . '/',
            'name'       => $site['legalName'] ?? 'Plums and Pearls FZE LLC',
            'inLanguage' => ['en', 'ar'],
            'publisher'  => ['@id' => self::SITE_URL . '/#organization'],
            'potentialAction' => [
                '@type'       => 'SearchAction',
                'target'      => self::SITE_URL . '/products?q={search_term_string}',
                'query-input' => 'required name=search_term_string',
            ],
        ];
    }

    public static function resolveSingleBrand(?array $product): ?string
    {
        if (!$product) return null;
        if (!empty($product['manufacturer_name'])) {
            return trim((string)$product['manufacturer_name']);
        }
        $refs = trim((string)($product['brandRefs'] ?? ''));
        if ($refs === '' || str_contains($refs, '·') || str_contains($refs, ',') || preg_match('/global|tier-1|multi-brand/i', $refs)) {
            return null;
        }
        return $refs;
    }

    public static function productSchemaNode(array $product, string $absUrl, string $imgUrl): array
    {
        $node = [
            '@type'       => 'Product',
            '@id'         => $absUrl . '#product',
            'name'        => $product['name'],
            'category'    => $product['category'] ?? 'Automation',
            'image'       => $imgUrl,
            'description' => $product['description'] ?? ($product['name'] . ' supplied from Dubai.'),
            'url'         => $absUrl,
        ];
        if (!empty($product['code']) || !empty($product['sku'])) {
            $node['sku'] = (string)($product['sku'] ?? $product['code']);
        }
        if (!empty($product['manufacturer_part_number'])) {
            $node['mpn'] = (string)$product['manufacturer_part_number'];
        }
        if (!empty($product['gtin'])) {
            $node['gtin'] = (string)$product['gtin'];
        }
        $brand = self::resolveSingleBrand($product);
        if ($brand !== null) {
            $node['brand'] = ['@type' => 'Brand', 'name' => $brand];
        }

        // Strict truthfulness: Include Offer ONLY when explicit verified non-quote price > 0 exists
        $quoteOnly = isset($product['quote_only']) ? (bool)(int)$product['quote_only'] : true;
        $price = isset($product['price']) ? (float)$product['price'] : 0.0;
        if (!$quoteOnly && $price > 0) {
            $availMap = [
                'in_stock'     => 'https://schema.org/InStock',
                'limited'      => 'https://schema.org/LimitedAvailability',
                'preorder'     => 'https://schema.org/PreOrder',
                'on_request'   => 'https://schema.org/BackOrder',
                'out_of_stock' => 'https://schema.org/OutOfStock',
            ];
            $offer = [
                '@type'         => 'Offer',
                'url'           => $absUrl,
                'price'         => number_format($price, 2, '.', ''),
                'priceCurrency' => strtoupper((string)($product['currency'] ?? 'AED')),
                'seller'        => ['@id' => self::SITE_URL . '/#organization'],
            ];
            $avail = (string)($product['availability_status'] ?? '');
            if (isset($availMap[$avail])) {
                $offer['availability'] = $availMap[$avail];
            }
            $node['offers'] = $offer;
        }
        return $node;
    }

    public static function applyPageOverride(?PDO $db, string $routePath, array $resolved): array
    {
        if (!$db || !CatalogService::tableExists($db, 'seo_page_metadata')) {
            return $resolved;
        }
        try {
            $stmt = $db->prepare('SELECT * FROM seo_page_metadata WHERE route_path = ? AND is_auto = 0 LIMIT 1');
            $stmt->execute([$routePath]);
            $ov = $stmt->fetch();
            if ($ov) {
                if (!empty($ov['seo_title'])) $resolved['title'] = (string)$ov['seo_title'];
                if (!empty($ov['seo_description'])) $resolved['description'] = (string)$ov['seo_description'];
                if (!empty($ov['canonical_url'])) $resolved['canonical'] = (string)$ov['canonical_url'];
                if (!empty($ov['robots'])) $resolved['robots'] = (string)$ov['robots'];
                if (!empty($ov['og_image'])) $resolved['image'] = (string)$ov['og_image'];
            }
        } catch (\Throwable $e) {
            // Keep auto metadata cleanly
        }
        return $resolved;
    }

    public static function resolveRoute(?PDO $db, string $rawPath, array $query = []): array
    {
        $cfg = CatalogService::loadSeoConfig();
        $site = $cfg['site'] ?? [];
        $categories = $cfg['categories'] ?? [];
        $industries = $cfg['industries'] ?? [];
        $solutions = $cfg['solutions'] ?? [];
        $sourcing = $cfg['sourcing'] ?? [];
        $knowledge = $cfg['knowledge'] ?? [];

        $path = '/' . trim($rawPath, '/');
        if ($path === '') $path = '/';

        // Language prefix parsing (en default, /ar bilingual indexable)
        $lang = 'en';
        $basePath = $path;
        if ($path === '/ar' || str_starts_with($path, '/ar/')) {
            $lang = 'ar';
            $basePath = $path === '/ar' ? '/' : (substr($path, 3) ?: '/');
        }

        $products = CatalogService::getUnifiedProducts($db, false);
        $brands   = CatalogService::getUnifiedBrands($db, false);
        $pCount   = count($products);
        $bCount   = count($brands);
        $prefix   = $lang === 'ar' ? '/ar' : '';

        $breadcrumbs = [
            ['name' => $lang === 'ar' ? 'الرئيسية' : 'Home', 'path' => $prefix ?: '/'],
        ];

        $meta = [
            'status'      => 200,
            'lang'        => $lang,
            'basePath'    => $basePath,
            'routePath'   => $lang === 'ar' ? ($basePath === '/' ? '/ar' : '/ar' . $basePath) : $basePath,
            'title'       => "Plums & Pearls Dubai UAE | KNX Automation & Control",
            'description' => "Dubai UAE supplier of KNX automation, industrial PLC control, switchgear & sensors across global OEM brands + IT hardware on request.",
            'robots'      => self::INDEX_ROBOTS,
            'ogType'      => 'website',
            'image'       => self::DEFAULT_IMG,
            'bilingual'   => true,
            'h1'          => 'Precision Hardware for Intelligent Buildings & Industry - Dubai, UAE',
            'lead'        => '',
            'bodyHtml'    => '',
            'graph'       => [self::orgNode($site), self::websiteNode($site)],
        ];

        // 1. Homepage
        if ($basePath === '/') {
            if ($lang === 'ar') {
                $meta['title'] = 'بلومز آند بيرلز دبي الإمارات | أتمتة المباني KNX والتحكم';
                $meta['description'] = "مورد معتمد في دبي والإمارات لأنظمة أتمتة المباني KNX، وحدات PLC الصناعية، القواطع وتقنية المعلومات حسب الطلب ({$pCount}+ منتج، {$bCount}+ علامة).";
                $meta['h1'] = 'معدات دقيقة للمباني الذكية والأتمتة الصناعية في دبي والإمارات';
            } else {
                $meta['title'] = 'Plums & Pearls Dubai UAE | KNX Automation & Control';
                $meta['description'] = "Dubai UAE supplier of {$pCount}+ KNX automation, industrial PLC control, switchgear & sensors across {$bCount}+ OEM brands + IT hardware on request.";
                $meta['h1'] = 'Precision Hardware for Intelligent Buildings & Industry - Dubai, UAE';
            }
            $meta['graph'][] = self::localBusinessNode($site);
            $meta['bodyHtml'] = self::renderHomeSection($products, $brands, $categories, $lang);
        }
        // 2. About
        elseif ($basePath === '/about') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'من نحن' : 'About', 'path' => $prefix . '/about'];
            $meta['title'] = $lang === 'ar'
                ? 'من نحن | بلومز آند بيرلز دبي لأتمتة المباني والمعدات الكهربائية'
                : 'About Plums & Pearls FZE LLC | Dubai Automation Hardware Supplier';
            $meta['h1'] = $lang === 'ar' ? 'شركة بلومز آند بيرلز ش.م.ح - دبي' : 'Plums and Pearls FZE LLC - Dubai Engineering Supply Hub';
            $meta['description'] = "Based in Deira, Dubai, Plums and Pearls FZE LLC supplies {$pCount}+ KNX building automation, PLC, switchgear, and IT hardware lines across UAE and GCC.";
            $meta['graph'][] = [
                '@type'     => 'AboutPage',
                '@id'       => self::SITE_URL . $meta['routePath'] . '#webpage',
                'url'       => self::SITE_URL . $meta['routePath'],
                'name'      => $meta['title'],
                'isPartOf'  => ['@id' => self::SITE_URL . '/#website'],
                'about'     => ['@id' => self::SITE_URL . '/#organization'],
            ];
            $meta['bodyHtml'] = '<p>Eternity Hub, Business Centre, Deira, Dubai, UAE. Wholesale hardware procurement across UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p>';
        }
        // 3. Brands directory
        elseif ($basePath === '/brands') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'العلامات التجارية' : 'Brands', 'path' => $prefix . '/brands'];
            $meta['title'] = $lang === 'ar'
                ? "{$bCount}+ علامة تجارية عالمية للأتمتة والكهرباء | بلومز آند بيرلز دبي"
                : "{$bCount}+ Global OEM Automation & Switchgear Brands | Plums & Pearls Dubai";
            $meta['description'] = "Browse {$bCount}+ OEM manufacturers supplied from Dubai: ABB, Siemens, Schneider Electric, JUNG, Zennio, Hager, STEINEL, WAGO, Beckhoff & Mean Well.";
            $meta['h1'] = $lang === 'ar' ? "دليل العلامات التجارية العالمية ({$bCount}+)" : "OEM Partner Brands ({$bCount}+ Global Manufacturers)";
            if (!empty($query['q'])) {
                $meta['robots'] = self::NOINDEX_ROBOTS;
            }
            $meta['bodyHtml'] = self::renderBrandDirectorySection($brands, $lang);
        }
        // 4. Individual Brand page /brands/{slug}
        elseif (preg_match('#^/brands/([a-z0-9-]+)$#i', $basePath, $m)) {
            $brand = CatalogService::findBrandBySlug($db, $m[1]);
            if (!$brand) {
                return self::notFound($meta, $basePath, $lang);
            }
            $bSlug = $brand['slug'];
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'العلامات التجارية' : 'Brands', 'path' => $prefix . '/brands'];
            $breadcrumbs[] = ['name' => $brand['name'], 'path' => $prefix . '/brands/' . $bSlug];
            $meta['title'] = !empty($brand['seo_title'])
                ? (string)$brand['seo_title']
                : ($lang === 'ar'
                    ? "توريد منتجات {$brand['name']} للأتمتة والكهرباء في الإمارات | بلومز آند بيرلز"
                    : "{$brand['name']} Automation & Switchgear Supplier in UAE | Plums & Pearls");
            $meta['description'] = !empty($brand['seo_description'])
                ? (string)$brand['seo_description']
                : "{$brand['name']} ({$brand['origin']} · {$brand['domain']}): {$brand['specialty']} Procurement & BOQ supply from Dubai across UAE & GCC.";
            $meta['h1'] = $lang === 'ar' ? "{$brand['name']} - مكونات أصلية عبر مكتب دبي" : "{$brand['name']} - Automation & Electrical Component Supply in UAE";

            $matchedProducts = array_values(array_filter($products, function ($p) use ($brand) {
                return stripos((string)($p['brandRefs'] ?? ''), (string)$brand['name']) !== false
                    || stripos((string)($p['name'] ?? ''), (string)$brand['name']) !== false;
            }));
            $meta['bodyHtml'] = self::renderBrandDetailSection($brand, $matchedProducts, $prefix);
            $meta['graph'][] = [
                '@type'    => 'CollectionPage',
                '@id'      => self::SITE_URL . $meta['routePath'] . '#webpage',
                'url'      => self::SITE_URL . $meta['routePath'],
                'name'     => $meta['title'],
                'about'    => ['@type' => 'Brand', 'name' => $brand['name']],
                'isPartOf' => ['@id' => self::SITE_URL . '/#website'],
            ];
        }
        // 5. Categories index & individual /categories/{slug}
        elseif ($basePath === '/categories') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'الفئات' : 'Categories', 'path' => $prefix . '/categories'];
            $meta['title'] = $lang === 'ar' ? 'فئات معدات الأتمتة والكهرباء | بلومز آند بيرلز دبي' : 'Automation, Switchgear & PLC Component Categories | Plums & Pearls Dubai';
            $meta['description'] = 'Explore organized product categories including KNX automation, industrial PLCs, modular switchgear, DALI-2 lighting, presence sensors, and DIN-rail power supplies.';
            $meta['h1'] = $lang === 'ar' ? 'فئات المعدات والأنظمة الهندسية' : 'Component Categories & Engineering Families';
            $meta['bodyHtml'] = self::renderCategoryIndexSection($categories, $prefix);
        }
        elseif (preg_match('#^/categories/([a-z0-9-]+)$#i', $basePath, $m)) {
            $cat = null;
            foreach ($categories as $c) {
                if (($c['slug'] ?? '') === strtolower($m[1])) { $cat = $c; break; }
            }
            if (!$cat) {
                return self::notFound($meta, $basePath, $lang);
            }
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'الفئات' : 'Categories', 'path' => $prefix . '/categories'];
            $breadcrumbs[] = ['name' => $lang === 'ar' ? ($cat['arName'] ?? $cat['name']) : $cat['name'], 'path' => $prefix . '/categories/' . $cat['slug']];
            $meta['title'] = $lang === 'ar' ? ($cat['arTitle'] ?? $cat['title']) : $cat['title'];
            $meta['description'] = $lang === 'ar' ? ($cat['arDescription'] ?? $cat['description']) : $cat['description'];
            $meta['image'] = self::SITE_URL . ($cat['image'] ?? '/img/hero_automation.jpg');
            $meta['h1'] = $lang === 'ar' ? ($cat['arName'] ?? $cat['name']) : $cat['name'];

            $matchedIds = array_flip($cat['matchedProductIds'] ?? []);
            $catProducts = array_values(array_filter($products, function ($p) use ($matchedIds, $cat) {
                $sid = (string)($p['static_id'] ?? '');
                if ($sid !== '' && isset($matchedIds[$sid])) return true;
                return in_array((string)($p['category'] ?? ''), $cat['dbCategories'] ?? [], true)
                    && empty($cat['strictKeywordMatch']);
            }));
            $meta['bodyHtml'] = self::renderCategoryDetailSection($cat, $catProducts, $prefix, $lang);
        }
        // 6. Products catalog /products
        elseif ($basePath === '/products') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'الكتالوج' : 'Products', 'path' => $prefix . '/products'];
            $isFiltered = !empty($query['q']) || !empty($query['brand']) || !empty($query['category']);
            if ($isFiltered) {
                // Keep search/faceted query parameter combinations out of search index to preserve crawl budget
                $meta['robots'] = self::NOINDEX_ROBOTS;
            }
            $meta['title'] = $lang === 'ar'
                ? "كتالوج معدات الأتمتة والكهرباء ({$pCount}+ منتج) | بلومز آند بيرلز دبي"
                : "Automation, PLC & Switchgear Catalog ({$pCount}+ Items) | Plums & Pearls Dubai";
            $meta['description'] = "Search {$pCount}+ KNX automation modules, industrial PLCs, sensors, modular switchgear, DIN power supplies, and IT hardware on request in Dubai.";
            $meta['h1'] = $lang === 'ar' ? "كتالوج الأجهزة والمعدات ({$pCount}+ منتج)" : "Industrial & Building Automation Hardware Catalog ({$pCount}+ Items)";
            $meta['bodyHtml'] = self::renderProductsCatalogSection($products, $prefix, $lang);
        }
        // 7. Individual Product /product/{idOrSlug}
        elseif (preg_match('#^/product/([a-zA-Z0-9_-]+)$#', $basePath, $m)) {
            $idOrSlug = $m[1];
            $sup = CatalogService::isDeletedOrSuppressedProduct($db, $idOrSlug);
            if ($sup) {
                $meta['status'] = 410;
                $meta['robots'] = self::NOINDEX_ROBOTS;
                $meta['bilingual'] = false;
                $meta['title'] = '410 Product Removed | Plums & Pearls Dubai';
                $meta['h1'] = 'This Component Has Been Discontinued or Removed';
                $meta['bodyHtml'] = '<p>This catalog entry is no longer published. Browse active lines in the <a href="/products">product catalog</a> or request custom sourcing via <a href="/sourcing">Products on Request</a>.</p>';
                return $meta;
            }
            $product = CatalogService::findProductByIdOrSlug($db, $idOrSlug);
            if (!$product) {
                return self::notFound($meta, $basePath, $lang);
            }
            $idToken = (string)($product['static_id'] ?: $product['id']);
            $meta['routePath'] = ($prefix ?: '') . '/product/' . rawurlencode($idToken);
            $meta['basePath'] = '/product/' . rawurlencode($idToken);
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'الكتالوج' : 'Products', 'path' => $prefix . '/products'];
            $breadcrumbs[] = ['name' => $product['name'], 'path' => $meta['routePath']];

            $imgPath = (string)($product['image_path'] ?? '/prd/controllers.jpg');
            if (!str_starts_with($imgPath, 'http') && !str_starts_with($imgPath, '/')) {
                $imgPath = '/prd/' . $imgPath;
            }
            $imgAbs = str_starts_with($imgPath, 'http') ? $imgPath : (self::SITE_URL . $imgPath);

            $meta['ogType'] = 'product';
            $meta['image'] = !empty($product['seo_image']) ? (string)$product['seo_image'] : $imgAbs;
            $meta['robots'] = !empty($product['indexable']) ? self::INDEX_ROBOTS : self::NOINDEX_ROBOTS;
            $meta['title'] = !empty($product['seo_title'])
                ? (string)$product['seo_title']
                : ($product['name'] . ' | Plums and Pearls FZE LLC Dubai');
            $meta['description'] = !empty($product['seo_description'])
                ? (string)$product['seo_description']
                : (string)($product['description'] ?: ($product['name'] . ' (' . ($product['category'] ?? '') . ') supplied in Dubai, UAE & GCC.'));
            $meta['h1'] = $product['name'];
            $meta['graph'][] = self::productSchemaNode($product, self::SITE_URL . $meta['routePath'], $meta['image']);
            $meta['bodyHtml'] = self::renderProductDetailSection($product, $products, $prefix);
        }
        // 8. Industries, Solutions, Sourcing pillars
        elseif (preg_match('#^/(industries|solutions|sourcing)(?:/([a-z0-9-]+))?$#i', $basePath, $m)) {
            $pillarGroup = strtolower($m[1]);
            $pillarType = $pillarGroup === 'industries' ? 'industry' : ($pillarGroup === 'solutions' ? 'solution' : 'sourcing');
            $slug = strtolower($m[2] ?? ($pillarType === 'sourcing' ? 'index' : ''));
            $pool = $pillarType === 'industry' ? $industries : ($pillarType === 'solution' ? $solutions : $sourcing);
            $item = null;
            if ($slug === '' && $pillarType !== 'sourcing') {
                // Index overview for /industries or /solutions
                $breadcrumbs[] = ['name' => ucfirst($pillarGroup), 'path' => $prefix . '/' . $pillarGroup];
                $meta['title'] = ucfirst($pillarGroup) . ' Component Supply Dubai & UAE | Plums & Pearls';
                $meta['description'] = 'Explore verified hardware categories supplied by Plums and Pearls FZE LLC across UAE & GCC.';
                $meta['h1'] = ucfirst($pillarGroup) . ' Hardware & Component Supply';
                $links = implode('', array_map(fn($x) => '<li><a href="' . self::esc($prefix . '/' . $pillarGroup . '/' . $x['slug']) . '">' . self::esc($x['name']) . '</a></li>', $pool));
                $meta['bodyHtml'] = '<ul>' . $links . '</ul>';
            } else {
                foreach ($pool as $candidate) {
                    if (($candidate['slug'] ?? '') === $slug) { $item = $candidate; break; }
                }
                if (!$item) {
                    return self::notFound($meta, $basePath, $lang);
                }
                $breadcrumbs[] = ['name' => ucfirst($pillarGroup), 'path' => $prefix . '/' . $pillarGroup];
                $breadcrumbs[] = ['name' => $lang === 'ar' ? ($item['arName'] ?? $item['name']) : $item['name'], 'path' => $meta['routePath']];
                $meta['title'] = $lang === 'ar' ? ($item['arTitle'] ?? $item['title']) : $item['title'];
                $meta['description'] = $lang === 'ar' ? ($item['arDescription'] ?? $item['description']) : $item['description'];
                $meta['h1'] = $lang === 'ar' ? ($item['arName'] ?? $item['name']) : $item['name'];
                $meta['bodyHtml'] = self::renderPillarSection($item, $prefix, $lang);
                if ($pillarType === 'sourcing') {
                    $meta['graph'][] = [
                        '@type'       => 'Service',
                        '@id'         => self::SITE_URL . $meta['routePath'] . '#service',
                        'serviceType' => $item['name'],
                        'provider'    => ['@id' => self::SITE_URL . '/#organization'],
                        'areaServed'  => $site['markets']['countryCodes'] ?? ['AE', 'SA', 'QA', 'OM', 'BH', 'KW', 'JO'],
                        'description' => $item['summary'],
                    ];
                }
            }
        }
        // 9. Knowledge Center /knowledge & /knowledge/{slug}
        elseif ($basePath === '/knowledge') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'مركز المعرفة' : 'Knowledge Center', 'path' => $prefix . '/knowledge'];
            $meta['title'] = $lang === 'ar' ? 'مركز المعرفة التقنية لأتمتة المباني والصناعة | بلومز آند بيرلز' : 'Technical Automation & Procurement Knowledge Center | Plums & Pearls Dubai';
            $meta['description'] = 'Technical engineering articles on KNX architecture, BACnet vs Modbus, DALI-2 lighting, GRMS hospitality control, PLC selection, and clean BOQ preparation.';
            $meta['h1'] = $lang === 'ar' ? 'مركز المعرفة التقنية الهندسية' : 'Engineering & Procurement Knowledge Center';
            $list = implode('', array_map(fn($a) => '<li><a href="' . self::esc($prefix . '/knowledge/' . $a['slug']) . '">' . self::esc($lang === 'ar' ? ($a['arTitle'] ?? $a['title']) : $a['title']) . '</a></li>', $knowledge));
            $meta['bodyHtml'] = '<ul>' . $list . '</ul>';
        }
        elseif (preg_match('#^/knowledge/([a-z0-9-]+)$#i', $basePath, $m)) {
            $art = null;
            foreach ($knowledge as $a) {
                if (($a['slug'] ?? '') === strtolower($m[1])) { $art = $a; break; }
            }
            if (!$art) {
                return self::notFound($meta, $basePath, $lang);
            }
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'مركز المعرفة' : 'Knowledge Center', 'path' => $prefix . '/knowledge'];
            $breadcrumbs[] = ['name' => $lang === 'ar' ? ($art['arTitle'] ?? $art['title']) : $art['title'], 'path' => $meta['routePath']];
            $meta['ogType'] = 'article';
            $meta['title'] = ($lang === 'ar' ? ($art['arTitle'] ?? $art['title']) : $art['title']) . ' | Plums & Pearls';
            $meta['description'] = $lang === 'ar' ? ($art['arDescription'] ?? $art['description']) : $art['description'];
            $meta['h1'] = $lang === 'ar' ? ($art['arTitle'] ?? $art['title']) : $art['title'];
            $meta['graph'][] = [
                '@type'            => 'TechArticle',
                '@id'              => self::SITE_URL . $meta['routePath'] . '#article',
                'mainEntityOfPage' => self::SITE_URL . $meta['routePath'],
                'headline'         => $meta['h1'],
                'description'      => $meta['description'],
                'inLanguage'       => $lang,
                'datePublished'    => $art['publishedAt'] ?? '2026-12-11',
                'dateModified'     => $art['updatedAt'] ?? '2026-12-11',
                'author'           => ['@id' => self::SITE_URL . '/#organization'],
                'publisher'        => ['@id' => self::SITE_URL . '/#organization'],
            ];
            $meta['bodyHtml'] = self::renderKnowledgeArticleSection($art, $prefix, $lang);
        }
        // 10. Contact / RFQ
        elseif ($basePath === '/contact') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'تواصل وطلب تسعير' : 'Contact & RFQ', 'path' => $prefix . '/contact'];
            $meta['title'] = $lang === 'ar' ? 'التواصل وطلب عروض الأسعار | بلومز آند بيرلز دبي' : 'Contact & RFQ | Plums & Pearls FZE LLC - Deira, Dubai';
            $meta['description'] = 'Contact Plums and Pearls FZE LLC in Deira, Dubai (+971 55 865 2898) for KNX automation, switchgear, PLC and IT hardware BOQ quotes across UAE and GCC.';
            $meta['h1'] = $lang === 'ar' ? 'التواصل ومكتب طلبات التسعير في دبي' : 'Contact & Commercial RFQ Desk - Dubai, UAE';
            $meta['graph'][] = [
                '@type'      => 'ContactPage',
                '@id'        => self::SITE_URL . $meta['routePath'] . '#webpage',
                'url'        => self::SITE_URL . $meta['routePath'],
                'name'       => $meta['title'],
                'isPartOf'   => ['@id' => self::SITE_URL . '/#website'],
                'mainEntity' => ['@id' => self::SITE_URL . '/#organization'],
            ];
            $meta['bodyHtml'] = '<p>Eternity Hub, Business Centre, Deira, Dubai, UAE. Phone / WhatsApp: +971 55 865 2898 · Email: sales@plumsnpearls.com</p>';
        }
        // 10b. Terms of Service
        elseif ($basePath === '/terms') {
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'شروط الخدمة' : 'Terms of Service', 'path' => $prefix . '/terms'];
            $meta['title'] = $lang === 'ar'
                ? 'شروط الخدمة والأحكام التجارية | بلومز آند بيرلز دبي'
                : 'Terms of Service & Commercial RFQ Conditions | Plums & Pearls Dubai';
            $meta['description'] = 'Commercial RFQ terms, manufacturer specification policy, BOQ inquiry confidentiality, and UAE/GCC wholesale hardware supply conditions for Plums and Pearls FZE LLC.';
            $meta['h1'] = $lang === 'ar'
                ? 'شروط الخدمة وأحكام طلبات عروض الأسعار التجارية'
                : 'Terms of Service & Commercial RFQ Conditions';
            $meta['graph'][] = [
                '@type'      => 'WebPage',
                '@id'        => self::SITE_URL . $meta['routePath'] . '#webpage',
                'url'        => self::SITE_URL . $meta['routePath'],
                'name'       => $meta['title'],
                'isPartOf'   => ['@id' => self::SITE_URL . '/#website'],
                'about'      => ['@id' => self::SITE_URL . '/#organization'],
            ];
            $meta['bodyHtml'] = '<p>Plums and Pearls FZE LLC supplies engineering hardware on formal written commercial quotations (RFQ / BOQ) from Deira, Dubai across UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p>'
                . '<p>Customer BOQ files and inquiry details submitted via email, WhatsApp, or website forms are kept confidential and used strictly for quotation and technical verification.</p>';
        }
        // 11. Unknown Route -> Genuine HTTP 404
        else {
            return self::notFound($meta, $basePath, $lang);
        }

        // Attach BreadcrumbList JSON-LD
        $meta['graph'][] = [
            '@type'           => 'BreadcrumbList',
            'itemListElement' => array_map(fn($c, $i) => [
                '@type'    => 'ListItem',
                'position' => $i + 1,
                'name'     => $c['name'],
                'item'     => self::SITE_URL . ($c['path'] ?: '/'),
            ], $breadcrumbs, array_keys($breadcrumbs)),
        ];

        $meta['canonical'] = self::SITE_URL . $meta['routePath'];
        $meta = self::applyPageOverride($db, $meta['routePath'], $meta);
        return $meta;
    }

    private static function notFound(array $meta, string $basePath, string $lang): array
    {
        $meta['status'] = 404;
        $meta['robots'] = self::NOINDEX_ROBOTS;
        $meta['bilingual'] = false;
        $meta['title'] = '404 Page Not Found | Plums & Pearls Dubai';
        $meta['description'] = 'The requested page could not be located on Plums and Pearls FZE LLC.';
        $meta['canonical'] = self::SITE_URL . ($lang === 'ar' ? '/ar' : '') . $basePath;
        $meta['h1'] = 'This Page Could Not Be Located';
        $meta['bodyHtml'] = '<p>No page matches <code>' . self::esc($basePath) . '</code>. Explore <a href="/products">Products</a>, <a href="/brands">Brands</a>, or <a href="/contact">Contact Desk</a>.</p>';
        return $meta;
    }

    private static function renderHomeSection(array $products, array $brands, array $categories, string $lang): string
    {
        $prefix = $lang === 'ar' ? '/ar' : '';
        $pCount = count($products);
        $bCount = count($brands);

        $topCats = implode('', array_map(
            fn($c) => '<li><a href="' . self::esc($prefix . '/categories/' . $c['slug']) . '">'
                . self::esc($lang === 'ar' ? ($c['arName'] ?? $c['name']) : $c['name']) . '</a>: '
                . self::esc((string)($c['description'] ?? '')) . '</li>',
            $categories
        ));

        $topProds = implode('', array_map(
            fn($p) => '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">'
                . self::esc((string)$p['name']) . '</a> (' . self::esc((string)($p['category'] ?? '')) . ' · '
                . self::esc((string)($p['brandRefs'] ?? '')) . '): '
                . self::esc((string)($p['description'] ?? '')) . '</li>',
            array_slice($products, 0, 20)
        ));

        $brandLinks = implode(', ', array_map(
            fn($b) => '<a href="' . self::esc($prefix . '/brands/' . ($b['slug'] ?? '')) . '">' . self::esc((string)$b['name']) . '</a>',
            $brands
        ));

        return '<section><p>Plums and Pearls FZE LLC is an engineering hardware distributor and B2B procurement desk in Deira, Dubai, United Arab Emirates. We supply '
            . $pCount . '+ KNX smart building automation, industrial PLC control, modular switchgear, DALI-2 lighting control, presence detectors, DIN-rail power supplies, and IT infrastructure hardware across '
            . $bCount . '+ OEM brands to contractors, panel builders, system integrators, hotels, and facility teams throughout the UAE (Dubai, Abu Dhabi, Sharjah), Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p></section>'
            . '<section><h2>Engineering Sectors: Residential, Commercial &amp; Industrial Control</h2>'
            . '<h3>Residential &amp; Luxury Villas</h3><p>Architectural glass and brass KNX switches, capacitive room panels, DALI-2 dimming control, blind and curtain actuators, multi-room climate control, corridor presence lighting, and weather stations across JUNG, Gira, Zennio, MDT Technologies, and Somfy.</p>'
            . '<h3>Commercial Buildings, Hotels &amp; BMS Control</h3><p>Hospitality GRMS keypads and keycard holders with DND/MUR indicators, KNX IP Secure routers, BACnet/Modbus gateways, True-Presence hallway detectors, and HVAC valve/damper actuators engineered for hotels, offices, and commercial towers.</p>'
            . '<h3>Industrial PLC Automation &amp; Switchgear Panels</h3><p>DIN-rail PLCs and remote I/O (Siemens, ABB, WAGO, Beckhoff, Omron), industrial managed Ethernet switches, SSR relays, thermal panel management, MCB/RCBO protection, surge arresters, energy analyzers, and UL/CE DIN-rail power supplies.</p></section>'
            . '<section><h2>Component Categories (' . count($categories) . ' Hardware Families)</h2><ul>' . $topCats . '</ul></section>'
            . '<section><h2>Featured Automation, Control &amp; Switchgear Lines (' . $pCount . '+ SKUs)</h2><ul>' . $topProds . '</ul><p><a href="' . self::esc($prefix . '/products') . '">Explore All ' . $pCount . '+ Catalog Products</a></p></section>'
            . '<section><h2>Products Available on Request &amp; Enterprise IT Hardware Sourcing</h2>'
            . '<p>Beyond our stocked automation range, our Dubai trade desk sources enterprise IT networking switches (Cisco, HPE Aruba, Ubiquiti, MikroTik), Wi-Fi 6E/7 access points, next-gen firewalls, enterprise servers and SAN/NAS storage, Cat6A/fiber structured cabling, online UPS systems (APC, Vertiv), IP CCTV cameras, access control hardware, and unlisted or legacy industrial OEM part numbers on request.</p>'
            . '<ul><li><a href="' . self::esc($prefix . '/sourcing') . '">Products on Request &amp; IT Sourcing Desk</a></li><li><a href="' . self::esc($prefix . '/knowledge') . '">Technical Automation Knowledge Center</a></li><li><a href="' . self::esc($prefix . '/contact') . '">Direct RFQ &amp; BOQ Trade Desk</a></li></ul></section>'
            . '<section><h2>' . $bCount . '+ Global OEM Brands Supplied From Dubai, UAE</h2><p>' . $brandLinks . '.</p></section>'
            . '<section><h2>Procurement Frequently Asked Questions</h2>'
            . '<h3>Do you supply complete KNX &amp; DALI-2 building automation ecosystems?</h3><p>Yes. We supply bus power supplies, IP Secure routers, switching and dimming actuators, touch panels, push buttons, presence detectors, weather stations, and certified LSZH bus cables.</p>'
            . '<h3>Can you source IT hardware or unlisted OEM part numbers on request?</h3><p>Yes. Share part numbers or your BOQ schedule via WhatsApp (+971 55 865 2898) or email (sales@plumsnpearls.com) for commercial quotations from Dubai.</p>'
            . '<h3>Which UAE and GCC regions do you supply?</h3><p>We serve Dubai, Abu Dhabi, Sharjah, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p></section>';
    }

    private static function renderProductsCatalogSection(array $products, string $prefix, string $lang): string
    {
        $items = implode('', array_map(function ($p) use ($prefix) {
            $id = $p['static_id'] ?: $p['id'];
            return '<li><a href="' . self::esc($prefix . '/product/' . $id) . '">' . self::esc((string)$p['name']) . '</a> - ' . self::esc((string)($p['category'] ?? '')) . ': ' . self::esc((string)($p['description'] ?? '')) . '</li>';
        }, $products));
        return '<section><ul>' . $items . '</ul></section>';
    }

    private static function renderProductDetailSection(array $p, array $allProducts, string $prefix): string
    {
        $specsHtml = implode('', array_map(fn($s) => '<li>' . self::esc((string)$s) . '</li>', $p['specs'] ?? []));
        $rel = array_slice(array_filter($allProducts, fn($x) => ($x['name'] ?? '') !== ($p['name'] ?? '') && ($x['category'] ?? '') === ($p['category'] ?? '')), 0, 4);
        $relHtml = implode('', array_map(fn($r) => '<li><a href="' . self::esc($prefix . '/product/' . ($r['static_id'] ?: $r['id'])) . '">' . self::esc((string)$r['name']) . '</a></li>', $rel));
        return '<p>' . self::esc((string)($p['description'] ?? '')) . '</p>'
            . '<p><strong>Category:</strong> ' . self::esc((string)($p['category'] ?? '')) . ' | <strong>Protocols:</strong> ' . self::esc((string)($p['protocols'] ?? '')) . '</p>'
            . ($specsHtml ? '<h2>Technical Highlights</h2><ul>' . $specsHtml . '</ul>' : '')
            . ($relHtml ? '<h2>Related Components</h2><ul>' . $relHtml . '</ul>' : '');
    }

    private static function renderBrandDirectorySection(array $brands, string $lang): string
    {
        $prefix = $lang === 'ar' ? '/ar' : '';
        $items = implode('', array_map(fn($b) => '<li><a href="' . self::esc($prefix . '/brands/' . ($b['slug'] ?? '')) . '">' . self::esc((string)$b['name']) . '</a> - ' . self::esc((string)($b['specialty'] ?? '')) . '</li>', $brands));
        return '<ul>' . $items . '</ul>';
    }

    private static function renderBrandDetailSection(array $brand, array $matchedProducts, string $prefix): string
    {
        $items = implode('', array_map(fn($p) => '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">' . self::esc((string)$p['name']) . '</a></li>', $matchedProducts));
        return '<p>' . self::esc((string)($brand['specialty'] ?? '')) . '</p>'
            . '<p>Origin: ' . self::esc((string)($brand['origin'] ?? 'Global')) . ' | Domain: ' . self::esc((string)($brand['domain'] ?? 'Automation')) . '</p>'
            . ($items ? '<h2>Related Catalogue Lines</h2><ul>' . $items . '</ul>' : '');
    }

    private static function renderCategoryIndexSection(array $categories, string $prefix): string
    {
        $items = implode('', array_map(fn($c) => '<li><a href="' . self::esc($prefix . '/categories/' . $c['slug']) . '">' . self::esc($c['name']) . '</a> - ' . self::esc($c['description']) . '</li>', $categories));
        return '<ul>' . $items . '</ul>';
    }

    private static function renderCategoryDetailSection(array $cat, array $catProducts, string $prefix, string $lang): string
    {
        $ov = $lang === 'ar' ? ($cat['arOverview'] ?? $cat['overview']) : $cat['overview'];
        $items = implode('', array_map(fn($p) => '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">' . self::esc((string)$p['name']) . '</a></li>', $catProducts));
        return '<p>' . self::esc((string)$ov) . '</p>'
            . ($items ? '<h2>Relevant Components</h2><ul>' . $items . '</ul>' : '');
    }

    private static function renderPillarSection(array $item, string $prefix, string $lang): string
    {
        $sum = $lang === 'ar' ? ($item['arSummary'] ?? $item['summary']) : $item['summary'];
        $bullets = implode('', array_map(fn($h) => '<li>' . self::esc((string)$h) . '</li>', $item['highlights'] ?? []));
        $catLinks = implode('', array_map(fn($slug) => '<li><a href="' . self::esc($prefix . '/categories/' . $slug) . '">' . self::esc($slug) . '</a></li>', $item['categorySlugs'] ?? []));
        return '<p>' . self::esc((string)$sum) . '</p>'
            . '<p><em>' . self::esc((string)($item['scopeNote'] ?? '')) . '</em></p>'
            . ($bullets ? '<h2>Supply Scope</h2><ul>' . $bullets . '</ul>' : '')
            . ($catLinks ? '<h2>Related Categories</h2><ul>' . $catLinks . '</ul>' : '');
    }

    private static function renderKnowledgeArticleSection(array $art, string $prefix, string $lang): string
    {
        $ans = $lang === 'ar' ? ($art['arDirectAnswer'] ?? $art['directAnswer']) : $art['directAnswer'];
        $secs = implode('', array_map(fn($s) => '<h2>' . self::esc((string)$s['heading']) . '</h2><p>' . self::esc((string)$s['body']) . '</p>', $art['sections'] ?? []));
        return '<p><strong>' . self::esc((string)$ans) . '</strong></p>' . $secs
            . (!empty($art['categorySlug']) ? '<p><a href="' . self::esc($prefix . '/categories/' . $art['categorySlug']) . '">Browse Related Hardware</a></p>' : '');
    }

    public static function wantsMarkdown(string $accept): bool
    {
        if ($accept === '') return false;
        $lower = strtolower($accept);
        if (!str_contains($lower, 'text/markdown')) return false;
        if (!str_contains($lower, 'text/html')) return true;

        $mdQ = 1.0;
        $htmlQ = 1.0;
        foreach (explode(',', $lower) as $part) {
            $segs = array_map('trim', explode(';', $part));
            $mime = $segs[0] ?? '';
            $q = 1.0;
            foreach (array_slice($segs, 1) as $param) {
                if (preg_match('/^q\s*=\s*([0-9.]+)$/', $param, $m)) {
                    $q = (float)$m[1];
                }
            }
            if ($mime === 'text/markdown') $mdQ = $q;
            if ($mime === 'text/html') $htmlQ = $q;
        }
        return $mdQ >= $htmlQ;
    }

    public static function buildLinkHeader(string $routePath, bool $includeMarkdown = true): string
    {
        $links = ['</llms.txt>; rel="alternate"; type="text/plain"'];
        if ($includeMarkdown) {
            $mdHref = ($routePath === '' || $routePath === '/') ? '/index.md' : (rtrim($routePath, '/') . '.md');
            $links[] = '<' . $mdHref . '>; rel="alternate"; type="text/markdown"';
        }
        return implode(', ', $links);
    }

    public static function renderMarkdown(?PDO $db, array $resolved): string
    {
        $cfg = CatalogService::loadSeoConfig();
        $site = $cfg['site'] ?? [];
        $categories = $cfg['categories'] ?? [];
        $products = CatalogService::getUnifiedProducts($db, false);
        $brands = CatalogService::getUnifiedBrands($db, false);
        $pCount = count($products);
        $bCount = count($brands);
        $basePath = (string)($resolved['basePath'] ?? '/');
        $prefix = ($resolved['lang'] ?? 'en') === 'ar' ? '/ar' : '';

        if (($resolved['status'] ?? 200) === 404) {
            return "# 404 Page Not Found\n\nNo resource exists at `{$basePath}`.\n\n- [Home](https://plumsnpearls.com/)\n- [Product Catalog](https://plumsnpearls.com/products)\n- [Terms of Service](https://plumsnpearls.com/terms)\n";
        }

        if ($basePath === '/') {
            $catLines = array_map(
                fn($c) => "- [{$c['name']}](https://plumsnpearls.com{$prefix}/categories/{$c['slug']}): {$c['description']}",
                array_slice($categories, 0, 15)
            );
            return implode("\n", [
                '# ' . ($site['legalName'] ?? 'Plums and Pearls FZE LLC'),
                '',
                'Plums and Pearls FZE LLC is a Dubai-based B2B wholesale engineering hardware supplier and procurement desk specializing in genuine KNX building automation, industrial PLCs, modular switchgear, DALI-2 lighting control, DIN-rail power supplies, and enterprise IT hardware on request.',
                '',
                "Active public catalogue: {$pCount} component families across {$bCount} OEM manufacturers.",
                '',
                '## Services & Hardware Scope',
                '- KNX building automation, switches, room panels, and actuators',
                '- Industrial PLC, SCADA, I/O, and BMS protocol gateways',
                '- Low-voltage modular switchgear, relays, metering, and surge protection',
                '- Presence detectors, thermostats, and hospitality GRMS controls',
                '- DIN-rail and industrial power supplies',
                '- Enterprise IT hardware, networking, UPS, CCTV, and legacy OEM sourcing on request',
                '- Commercial BOQ and RFQ procurement support',
                '',
                '## Component Categories',
                ...$catLines,
                '',
                '## Service Regions',
                'United Arab Emirates (Dubai, Abu Dhabi, Sharjah), Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.',
                '',
                '## Contact',
                '- Headquarters: Eternity Hub, Business Centre, Deira, Dubai, United Arab Emirates',
                '- Email: ' . ($site['email'] ?? 'sales@plumsnpearls.com'),
                '- Phone / WhatsApp: ' . ($site['phonePrimary'] ?? '+971 55 865 2898') . ' / ' . ($site['phoneSecondary'] ?? '+971 55 566 0189'),
                '',
                '## Main Pages',
                '- [Home & Capabilities](https://plumsnpearls.com/)',
                '- [About Us](https://plumsnpearls.com/about)',
                '- [OEM Brand Partners](https://plumsnpearls.com/brands)',
                '- [Product Catalog](https://plumsnpearls.com/products)',
                '- [Component Categories](https://plumsnpearls.com/categories)',
                '- [Products on Request & IT Sourcing](https://plumsnpearls.com/sourcing)',
                '- [Technical Knowledge Center](https://plumsnpearls.com/knowledge)',
                '- [Contact & RFQ](https://plumsnpearls.com/contact)',
                '- [Terms of Service](https://plumsnpearls.com/terms)',
                '- [Arabic Portal](https://plumsnpearls.com/ar)',
            ]) . "\n";
        }

        $bodyText = (string)($resolved['bodyHtml'] ?? '');
        $bodyText = preg_replace('/<\/h[1-6]>/i', "\n\n", $bodyText);
        $bodyText = preg_replace('/<li[^>]*>/i', "\n- ", $bodyText);
        $bodyText = preg_replace('/<a\s+href="([^"]+)"[^>]*>(.*?)<\/a>/is', '[$2]($1)', $bodyText);
        $bodyText = preg_replace('/<\/p>/i', "\n\n", $bodyText);
        $bodyText = trim(html_entity_decode(strip_tags($bodyText), ENT_QUOTES | ENT_HTML5, 'UTF-8'));

        return implode("\n", [
            '# ' . ($resolved['h1'] ?? $resolved['title']),
            '',
            $resolved['description'] ?? '',
            '',
            'Canonical: ' . ($resolved['canonical'] ?? (self::SITE_URL . $basePath)),
            '',
            $bodyText,
            '',
            '---',
            'Contact: sales@plumsnpearls.com | +971 55 865 2898 | https://plumsnpearls.com/contact | https://plumsnpearls.com/terms',
        ]) . "\n";
    }
}
