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

    public static function fitTitle(string $title, int $max = 60): string
    {
        $clean = trim((string)preg_replace('/\s+/', ' ', $title));
        if (mb_strlen($clean) <= $max) {
            return $clean;
        }
        $short = preg_replace('/\s*\|\s*Plums\s*(?:&|and)\s*Pearls.*$/i', '', $clean);
        if ($short && mb_strlen($short) >= 20 && mb_strlen($short) + 16 <= $max) {
            return rtrim($short, ' -|') . ' | Plums & Pearls';
        }
        $cut = mb_substr($clean, 0, $max);
        $lastSpace = mb_strrpos($cut, ' ');
        if ($lastSpace !== false && $lastSpace >= (int)($max * 0.55)) {
            $cut = mb_substr($cut, 0, $lastSpace);
        }
        return rtrim($cut, " -|:,·");
    }

    public static function fitDescription(string $desc, int $max = 158): string
    {
        $clean = trim((string)preg_replace('/\s+/', ' ', $desc));
        if (mb_strlen($clean) <= $max) {
            return $clean;
        }
        $cut = mb_substr($clean, 0, $max - 1);
        $lastSpace = mb_strrpos($cut, ' ');
        if ($lastSpace !== false && $lastSpace >= (int)($max * 0.6)) {
            $cut = mb_substr($cut, 0, $lastSpace);
        }
        return rtrim($cut, " -|:,·.") . '.';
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
            'hasMap' => $addr['mapsUrl'] ?? 'https://www.google.com/maps/place/Plums+and+Pearls+FZE+LLC/@25.2785812,55.3121585,19z/data=!4m6!3m5!1s0x3e5f430070ef539b:0xbd63675a9b867209!8m2!3d25.2785812!4d55.3121585!16s%2Fg%2F11_14y_qvh',
            'geo' => [
                '@type'     => 'GeoCoordinates',
                'latitude'  => $addr['geo']['latitude'] ?? 25.2785812,
                'longitude' => $addr['geo']['longitude'] ?? 55.3121585,
            ],
            'openingHoursSpecification' => array_map(
                fn($h) => [
                    '@type'     => 'OpeningHoursSpecification',
                    'dayOfWeek' => $h['dayOfWeek'],
                    'opens'     => $h['opens'],
                    'closes'    => $h['closes'],
                ],
                !empty($site['openingHours']) && is_array($site['openingHours'])
                    ? $site['openingHours']
                    : [
                        [
                            'dayOfWeek' => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                            'opens'     => '10:00',
                            'closes'    => '18:00',
                        ],
                    ]
            ),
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
            'title'       => "Plums & Pearls Dubai | Home Automation & Control Equipment",
            'description' => "Dubai UAE supplier of home automation equipment, KNX/PLC control, switchgear & sensors + any IT hardware, printers & custom parts on request.",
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
                $meta['title'] = 'Plums & Pearls Dubai | Home Automation & Control Equipment';
                $meta['description'] = "Dubai UAE supplier of home automation equipment, KNX/PLC control, switchgear & sensors ({$pCount}+ items, {$bCount}+ brands) + any IT hardware on request.";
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
            $meta['bodyHtml'] = $lang === 'ar'
                ? '<section><p>تعمل شركة <strong>بلومز آند بيرلز ش.م.ح</strong> انطلاقاً من ديرة، دبي في دولة الإمارات العربية المتحدة كموزع ومكتب مشتريات هندسي لقطاع الأعمال، حيث نوفر أكثر من '
                    . $pCount . ' صنفاً من معدات أتمتة المباني KNX، وحدات التحكم الصناعية PLC، القواطع الكهربائية المعيارية، أجهزة الاستشعار، ومصادر الطاقة عبر أكثر من '
                    . $bCount . ' علامة تجارية عالمية، بالإضافة إلى خدمة توريد أجهزة تقنية المعلومات والمعدات حسب الطلب.</p></section>'
                    . '<section><h2>نطاق التوريد والقطاعات المخدومة</h2>'
                    . '<p>نخدم المقاولين ومجمعي اللوحات الكهربائية ومتكاملي الأنظمة والفنادق والمشاريع التجارية والصناعية في دبي وأبوظبي والشارقة والمملكة العربية السعودية وقطر وعُمان والبحرين والكويت والأردن.</p>'
                    . '<ul>'
                    . '<li><strong>المباني الذكية والفنادق:</strong> مفاتيح KNX الزجاجية والمعدنية، أنظمة GRMS للغرف الفندقية، وبوابات DALI-2 و BACnet و Modbus.</li>'
                    . '<li><strong>الأتمتة الصناعية والقواطع:</strong> وحدات Siemens و ABB و WAGO و Beckhoff و Omron، وقواطع MCB/RCBO وحماية الجهد ومغذيات DIN.</li>'
                    . '<li><strong>تقنية المعلومات حسب الطلب:</strong> محولات الشبكات PoE+، نقاط Wi-Fi، الخوادم، الكابلات الضوئية، أنظمة UPS، وكاميرات المراقبة IP.</li>'
                    . '</ul></section>'
                    . '<section><h2>روابط سريعة لطلبات التسعير</h2><ul>'
                    . '<li><a href="/ar/products">استعراض كتالوج المنتجات</a></li>'
                    . '<li><a href="/ar/brands">دليل العلامات التجارية العالمية</a></li>'
                    . '<li><a href="/ar/sourcing">توريد تقنية المعلومات والمعدات حسب الطلب</a></li>'
                    . '<li><a href="/ar/contact">التواصل وإرسال جدول الكميات BOQ / RFQ</a></li>'
                    . '</ul></section>'
                : '<section><p><strong>Plums and Pearls FZE LLC</strong> operates from Eternity Hub, Business Centre, Deira, Dubai, UAE as a B2B engineering hardware distributor and commercial procurement desk. We supply '
                    . $pCount . '+ KNX building automation, industrial PLC, modular switchgear, presence detection, and DIN-rail power supply lines across '
                    . $bCount . '+ global OEM brands, backed by dedicated on-request sourcing for enterprise IT infrastructure and legacy OEM part numbers.</p></section>'
                    . '<section><h2>Core Procurement Capabilities</h2><ul>'
                    . '<li><strong>Residential &amp; Luxury Villas:</strong> KNX glass and metal switches, capacitive room controllers, blind actuators, weather stations, and DALI-2 dimming control.</li>'
                    . '<li><strong>Commercial Towers &amp; Hospitality:</strong> GRMS keypads and keycard holders, corridor occupancy sensors, IP Secure routers, BACnet/Modbus gateways, and HVAC actuators.</li>'
                    . '<li><strong>Industrial Control &amp; Protection:</strong> DIN-rail PLCs, remote I/O, managed industrial Ethernet, MCB/RCBO switchgear, surge arresters, relays, and energy meters.</li>'
                    . '<li><strong>Enterprise IT on Request:</strong> PoE+ switching, Wi-Fi 6E/7 access points, firewalls, rack servers, UPS backup systems, IP CCTV, and access control hardware.</li>'
                    . '</ul></section>'
                    . '<section><h2>UAE &amp; Regional Distribution</h2>'
                    . '<p>Direct procurement and export coordination from Dubai covering Dubai, Abu Dhabi, Sharjah, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p>'
                    . '<ul><li><a href="/products">Explore Product Catalog (' . $pCount . '+ Lines)</a></li><li><a href="/brands">View ' . $bCount . '+ OEM Manufacturers</a></li><li><a href="/sourcing">Products on Request &amp; IT Sourcing</a></li><li><a href="/contact">Submit BOQ / Request Commercial Quote</a></li></ul></section>';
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
        // 3b. Auto-generated Brand x Category supplier page /brands/{slug}/{catSlug}
        elseif (preg_match('#^/brands/([a-z0-9-]+)/([a-z0-9-]+)$#i', $basePath, $m)) {
            $bSlugReq = strtolower($m[1]);
            $cSlugReq = strtolower($m[2]);
            $combo = null;
            foreach ($cfg['brandCategories'] ?? [] as $bc) {
                if (($bc['brandSlug'] ?? '') === $bSlugReq && ($bc['categorySlug'] ?? '') === $cSlugReq) {
                    $combo = $bc;
                    break;
                }
            }
            if (!$combo) {
                return self::notFound($meta, $basePath, $lang);
            }
            $bName = (string)$combo['brandName'];
            $cName = $lang === 'ar' ? (string)($combo['categoryArName'] ?? $combo['categoryName']) : (string)$combo['categoryName'];
            $breadcrumbs[] = ['name' => $lang === 'ar' ? 'العلامات التجارية' : 'Brands', 'path' => $prefix . '/brands'];
            $breadcrumbs[] = ['name' => $bName, 'path' => $prefix . '/brands/' . $combo['brandSlug']];
            $breadcrumbs[] = ['name' => $cName, 'path' => $prefix . $combo['path']];
            $meta['title'] = $lang === 'ar' ? (string)$combo['arTitle'] : (string)$combo['title'];
            $meta['description'] = $lang === 'ar' ? (string)$combo['arDescription'] : (string)$combo['description'];
            $meta['h1'] = $lang === 'ar' ? "{$bName} · {$cName}" : "{$bName} {$cName}";
            $idMap = array_flip($combo['productIds'] ?? []);
            $matchedProducts = array_values(array_filter($products, fn($p) => isset($idMap[(string)($p['static_id'] ?: $p['id'])])));
            $itemsHtml = implode('', array_map(function ($p) use ($prefix, $lang) {
                $pid = (string)($p['static_id'] ?: $p['id']);
                $nm = $lang === 'ar' ? ($p['ar_name'] ?? $p['name']) : $p['name'];
                $ds = $lang === 'ar' ? ($p['ar_description'] ?? $p['description'] ?? '') : ($p['description'] ?? '');
                return '<li><a href="' . self::esc($prefix . '/product/' . $pid) . '"><strong>' . self::esc((string)$nm) . '</strong></a>: ' . self::esc((string)$ds) . '</li>';
            }, $matchedProducts));
            $intro = $lang === 'ar'
                ? "<p>توريد مكونات {$bName} الأصلية ضمن فئة {$cName} من مكتب دبي إلى الإمارات والخليج. مكتب توريد مستقل متعدد العلامات.</p>"
                : "<p>Independent B2B sourcing and wholesale BOQ supply for {$bName} " . self::esc((string)$combo['categoryName']) . " components from Deira, Dubai across UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p>";
            $meta['bodyHtml'] = '<section>' . $intro . '<h2>Supplied ' . self::esc($bName) . ' ' . self::esc($cName) . ' Items (' . count($matchedProducts) . ')</h2><ul>' . $itemsHtml . '</ul>'
                . '<p><a href="' . self::esc($prefix . '/brands/' . $combo['brandSlug']) . '">All ' . self::esc($bName) . ' Products</a> · '
                . '<a href="' . self::esc($prefix . '/categories/' . $combo['categorySlug']) . '">All ' . self::esc($cName) . '</a> · '
                . '<a href="' . self::esc($prefix . '/sourcing') . '">Request Unlisted ' . self::esc($bName) . ' Part</a></p></section>';
            $meta['graph'][] = [
                '@type'    => 'CollectionPage',
                '@id'      => self::SITE_URL . $meta['routePath'] . '#webpage',
                'url'      => self::SITE_URL . $meta['routePath'],
                'name'     => $meta['title'],
                'about'    => ['@type' => 'Brand', 'name' => $bName],
                'isPartOf' => ['@id' => self::SITE_URL . '/#website'],
            ];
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
            $hasProducts = !empty($matchedProducts);
            $meta['robots'] = $hasProducts ? self::INDEX_ROBOTS : self::NOINDEX_ROBOTS;
            $meta['bilingual'] = $hasProducts;
            $meta['bodyHtml'] = self::renderBrandDetailSection($brand, $matchedProducts, $categories, $prefix, $lang);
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
            $meta['bodyHtml'] = self::renderCategoryIndexSection($categories, $prefix, $lang);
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
            $meta['bodyHtml'] = self::renderProductDetailSection($product, $products, $categories, $brands, $prefix, $lang);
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
                $breadcrumbs[] = ['name' => $lang === 'ar' ? ($pillarGroup === 'industries' ? 'القطاعات' : 'الحلول') : ucfirst($pillarGroup), 'path' => $prefix . '/' . $pillarGroup];
                $meta['title'] = $lang === 'ar'
                    ? (($pillarGroup === 'industries' ? 'القطاعات الهندسية' : 'الحلول التقنية') . ' | بلومز آند بيرلز دبي')
                    : (ucfirst($pillarGroup) . ' Component Supply Dubai & UAE | Plums & Pearls');
                $meta['description'] = 'Explore verified hardware categories supplied by Plums and Pearls FZE LLC across UAE & GCC.';
                $meta['h1'] = $lang === 'ar'
                    ? ($pillarGroup === 'industries' ? 'قطاعات توريد الأتمتة والمعدات الكهربائية' : 'حلول الأتمتة الصناعية والمباني الذكية')
                    : (ucfirst($pillarGroup) . ' Hardware & Component Supply');
                $links = implode('', array_map(function ($x) use ($prefix, $pillarGroup, $lang) {
                    $nm = $lang === 'ar' ? ($x['arName'] ?? $x['name']) : $x['name'];
                    $sm = $lang === 'ar' ? ($x['arSummary'] ?? $x['summary']) : $x['summary'];
                    return '<li><a href="' . self::esc($prefix . '/' . $pillarGroup . '/' . $x['slug']) . '"><strong>' . self::esc($nm) . '</strong></a>: ' . self::esc((string)$sm) . '</li>';
                }, $pool));
                $intro = $lang === 'ar'
                    ? '<p>توريد مباشر للمكونات الأصلية من دبي لدعم المشاريع السكنية والفندقية والتجارية والصناعية في الإمارات والخليج.</p>'
                    : '<p>Plums and Pearls FZE LLC coordinates component-level BOQ and RFQ procurement from Deira, Dubai across residential villas, hospitality GRMS, commercial BMS towers, industrial plants, and enterprise IT infrastructure.</p>';
                $meta['bodyHtml'] = $intro . '<ul>' . $links . '</ul>';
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
            $meta['bodyHtml'] = $lang === 'ar'
                ? '<section><h2>مكتب المبيعات وطلبات التسعير في دبي</h2>'
                    . '<p>تواصلوا مباشرة مع فريق المشتريات والمبيعات الهندسية في مركز أعمال Eternity Hub، ديرة، دبي لتسعير جداول الكميات (BOQ) وأرقام القطع الأصلية وتوريد معدات تقنية المعلومات.</p>'
                    . '<ul>'
                    . '<li><strong>العنوان:</strong> مركز أعمال Eternity Hub، ديرة، دبي، الإمارات العربية المتحدة</li>'
                    . '<li><strong>الهاتف والواتساب المباشر:</strong> <a href="tel:+971558652898">+971 55 865 2898</a> / <a href="tel:+971555660189">+971 55 566 0189</a></li>'
                    . '<li><strong>البريد الإلكتروني:</strong> <a href="mailto:sales@plumsnpearls.com">sales@plumsnpearls.com</a></li>'
                    . '<li><strong>ساعات العمل:</strong> يومياً (الأحد إلى السبت) 10:00 - 18:00 (توقيت الإمارات)</li>'
                    . '</ul></section>'
                    . '<section><h2>خطوات إرسال طلب تسعير سريع</h2>'
                    . '<p>للحصول على عرض سعر أسرع، يُرجى إرسال أرقام القطع أو وصف المعدات والكميات المطلوبة وموقع التسليم في الإمارات أو السعودية أو قطر أو عُمان أو البحرين أو الكويت أو الأردن.</p>'
                    . '<ul><li><a href="/ar/products">استعراض الكتالوج وإضافة الأصناف لقائمة BOQ</a></li><li><a href="/ar/sourcing">طلب معدات تقنية معلومات أو قطع نادرة</a></li></ul></section>'
                : '<section><h2>Dubai Procurement &amp; Trade Desk Details</h2>'
                    . '<p>Reach our Deira, Dubai engineering sales team directly for commercial BOQ quotations, OEM component sourcing, KNX/PLC technical scoping, and IT equipment procurement.</p>'
                    . '<ul>'
                    . '<li><strong>Headquarters:</strong> Eternity Hub, Business Centre, Deira, Dubai, United Arab Emirates</li>'
                    . '<li><strong>Phone / Direct Line:</strong> <a href="tel:+971558652898">+971 55 865 2898</a> / <a href="tel:+971555660189">+971 55 566 0189</a></li>'
                    . '<li><strong>WhatsApp Trade Desk:</strong> <a href="https://wa.me/971558652898">+971 55 865 2898</a></li>'
                    . '<li><strong>Email / BOQ Submissions:</strong> <a href="mailto:sales@plumsnpearls.com">sales@plumsnpearls.com</a></li>'
                    . '<li><strong>Operating Hours (GST):</strong> Sunday to Saturday, 10:00 - 18:00</li>'
                    . '</ul></section>'
                    . '<section><h2>How to Submit a Fast Commercial RFQ</h2>'
                    . '<p>Share OEM part numbers, system quantities, preferred brands, and project delivery country across the UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, or Jordan. You can build an interactive shortlist via our BOQ Drawer or request unlisted IT hardware through <a href="/sourcing">Products on Request</a>.</p></section>';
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
            $meta['bodyHtml'] = $lang === 'ar'
                ? '<section><p>تنظم هذه الشروط استفسارات الأسعار ومراجعة جداول الكميات (BOQ) وتوريد معدات الأتمتة والكهرباء وتقنية المعلومات بالجملة عبر شركة بلومز آند بيرلز ش.م.ح في دبي.</p>'
                    . '<h2>1. أساس التوريد وعروض الأسعار</h2><p>تعمل الشركة كموزع ومكتب مشتريات لقطاع الأعمال، وتصدر الأسعار ومهل التسليم حصراً عبر عروض أسعار تجارية مكتوبة.</p>'
                    . '<h2>2. مواصفات المصنّعين</h2><p>تخضع المواصفات الكهربائية وبيانات التشغيل الرسمية لوثائق المصنّع الأصلي وتأكيد الطلب المعتمد.</p>'
                    . '<h2>3. الطلبات والتوريد الإقليمي</h2><p>تعتمد مواعيد التسليم على التوفر ومهل المصنّعين وأوامر الشراء المؤكدة في الإمارات والسعودية وقطر وعُمان والبحرين والكويت والأردن.</p>'
                    . '<h2>4. سرية بيانات العملاء وجداول الكميات</h2><p>تُستخدم بيانات التواصل وجداول الكميات المرسلة حصراً لإعداد العروض التجارية والتحقق الفني دون مشاركتها مع أطراف غير معنية.</p></section>'
                : '<section><p>These terms govern commercial enquiries, Bill of Quantities (BOQ) reviews, and wholesale engineering hardware supply by Plums and Pearls FZE LLC from Dubai, UAE.</p>'
                    . '<h2>1. B2B Quotation &amp; Wholesale Supply Basis</h2><p>Plums and Pearls FZE LLC operates as a B2B distributor and procurement desk. Formal pricing, lead times, and delivery terms are issued solely in written commercial quotations (RFQ / BOQ responses).</p>'
                    . '<h2>2. Manufacturer Specifications &amp; Part Verification</h2><p>Published technical ratings and standards (KNX, DALI-2, IEC switchgear, PLC modules) remain subject to official manufacturer technical documentation and order confirmation.</p>'
                    . '<h2>3. Orders, Lead Times &amp; Regional Supply</h2><p>Timelines depend on allocation, manufacturer lead times, and confirmed LPO / settlement terms across the UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p>'
                    . '<h2>4. Inquiry Privacy &amp; BOQ Confidentiality</h2><p>Contact details and BOQ files submitted via WhatsApp, email, or website forms are used strictly to prepare quotations and verify technical compatibility.</p>'
                    . '<h2>5. Governing Law &amp; Contact</h2><p>Commercial transactions are governed by applicable laws of the United Arab Emirates. Questions may be directed to <a href="/contact">sales@plumsnpearls.com</a>.</p></section>';
        }
        // 10c. Standalone Unlisted QR Digital Contact Card (noindex, nofollow; excluded from sitemap & main nav)
        elseif ($basePath === '/card') {
            $meta['status'] = 200;
            $meta['robots'] = 'noindex, nofollow';
            $meta['bilingual'] = false;
            $meta['title'] = $lang === 'ar'
                ? 'بلومز آند بيرلز ش.م.ح | بطاقة التواصل الرقمية'
                : 'Plums & Pearls FZE LLC | Digital Contact Card';
            $meta['description'] = $lang === 'ar'
                ? 'بطاقة التواصل الرقمية الرسمية لشركة بلومز آند بيرلز ش.م.ح في ديرة، دبي: واتساب، الهاتف، البريد الإلكتروني، خرائط جوجل، وتصفح الكتالوج.'
                : 'Official digital contact card for Plums and Pearls FZE LLC in Deira, Dubai: WhatsApp, phone, email, Google Maps directions, and catalog links.';
            $meta['canonical'] = self::SITE_URL . $meta['routePath'];
            $meta['h1'] = 'Plums & Pearls FZE LLC';
            $meta['bodyHtml'] = '<section><p>B2B building &amp; industrial automation, switchgear, AC motors &amp; bearings, and enterprise IT hardware sourcing from Deira, Dubai, UAE.</p>'
                . '<ul>'
                . '<li><strong>Address:</strong> Eternity Hub, Business Centre, Omar Bin Al Khattab St, Al Murar, Deira, Dubai, UAE</li>'
                . '<li><strong>Phone (Sales):</strong> <a href="tel:+971558652898">+971 55 865 2898</a></li>'
                . '<li><strong>Phone (Direct):</strong> <a href="tel:+971555660189">+971 55 566 0189</a></li>'
                . '<li><strong>WhatsApp:</strong> <a href="https://wa.me/971558652898">Chat on WhatsApp</a></li>'
                . '<li><strong>Email:</strong> <a href="mailto:sales@plumsnpearls.com">sales@plumsnpearls.com</a></li>'
                . '<li><strong>Hours:</strong> Sunday to Saturday, 10:00 - 18:00 GST</li>'
                . '<li><strong>Map:</strong> <a href="https://www.google.com/maps/place/Plums+and+Pearls+FZE+LLC/@25.2785812,55.3121585,19z/data=!4m6!3m5!1s0x3e5f430070ef539b:0xbd63675a9b867209!8m2!3d25.2785812!4d55.3121585!16s%2Fg%2F11_14y_qvh">Open in Google Maps</a></li>'
                . '</ul>'
                . '<nav><a href="/">Main Website</a> · <a href="/products">Product Catalog</a> · <a href="/brands">OEM Brands</a> · <a href="/sourcing">Products on Request</a> · <a href="/about">About</a> · <a href="/contact">Contact &amp; RFQ</a></nav></section>';
            return $meta;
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
        $meta['title'] = self::fitTitle((string)$meta['title'], 60);
        $meta['description'] = self::fitDescription((string)$meta['description'], 158);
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
        $isAr = ($lang === 'ar');

        $topCats = implode('', array_map(
            fn($c) => '<li><a href="' . self::esc($prefix . '/categories/' . $c['slug']) . '">'
                . self::esc($isAr ? ($c['arName'] ?? $c['name']) : $c['name']) . '</a>: '
                . self::esc((string)($isAr ? ($c['arOverview'] ?? $c['description'] ?? '') : ($c['description'] ?? ''))) . '</li>',
            $categories
        ));

        $topProds = implode('', array_map(
            function ($p) use ($prefix, $isAr) {
                $name = $isAr ? ($p['ar_name'] ?? $p['name']) : $p['name'];
                $desc = $isAr ? ($p['ar_description'] ?? $p['description'] ?? '') : ($p['description'] ?? '');
                return '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">'
                    . self::esc((string)$name) . '</a> (' . self::esc((string)($p['category'] ?? '')) . ' · '
                    . self::esc((string)($p['brandRefs'] ?? '')) . '): '
                    . self::esc((string)$desc) . '</li>';
            },
            array_slice($products, 0, 20)
        ));

        // Group brand links by engineering domain so no single DOM container exceeds 60 direct children
        $brandsByDomain = [];
        foreach ($brands as $b) {
            $dom = trim((string)($b['domain'] ?? 'OEM Partners')) ?: 'OEM Partners';
            $brandsByDomain[$dom][] = '<li><a href="' . self::esc($prefix . '/brands/' . ($b['slug'] ?? '')) . '">' . self::esc((string)$b['name']) . '</a></li>';
        }
        $brandGroupsHtml = '';
        foreach ($brandsByDomain as $domName => $liList) {
            $brandGroupsHtml .= '<h3>' . self::esc($domName) . '</h3><ul>' . implode('', $liList) . '</ul>';
        }
        $heroImgTag = '<p><img src="/img/hero_automation.webp" alt="Architectural KNX glass touch keypad and DIN-rail automation cabinet" width="1200" height="750" loading="eager" fetchpriority="high" /></p>';

        if ($isAr) {
            return '<section>' . $heroImgTag . '<p>تعمل شركة <strong>بلومز آند بيرلز ش.م.ح</strong> من مركز أعمال Eternity Hub في ديرة، دبي كموزع ومكتب مشتريات هندسي لقطاع الأعمال في الإمارات والسعودية وقطر وعُمان والبحرين والكويت والأردن. نوفر أكثر من '
                . $pCount . ' خطاً من معدات أتمتة المباني KNX، وحدات التحكم الصناعية PLC، القواطع المعيارية، أجهزة الاستشعار، ومغذيات DIN عبر '
                . $bCount . '+ علامة تجارية عالمية، بالإضافة إلى تأمين معدات تقنية المعلومات والمكونات حسب الطلب.</p></section>'
                . '<section><h2>القطاعات الهندسية المخدومة</h2>'
                . '<h3>الفلل السكنية والمباني الفاخرة</h3><p>مفاتيح KNX الزجاجية والمعدنية، لوحات التحكم اللمسية، أنظمة التعتيم DALI-2، مشغلات الستائر، ومحطات الطقس من JUNG و Gira و Zennio و MDT و Somfy.</p>'
                . '<h3>الأبراج التجارية والفنادق (GRMS / BMS)</h3><p>لوحات الغرف الفندقية DND/MUR، أجهزة توجيه KNX IP الآمنة، بوابات BACnet و Modbus، حساسات الحضور، وصمامات التكييف.</p>'
                . '<h3>الأتمتة الصناعية ولوحات القواطع</h3><p>وحدات PLC صناعية (Siemens و ABB و WAGO و Beckhoff و Omron)، قواطع MCB/RCBO، حماية الجهد، عدادات الطاقة، ومصادر طاقة DIN-Rail.</p></section>'
                . '<section><h2>فئات المعدات (' . count($categories) . ' فئة هندسية)</h2><ul>' . $topCats . '</ul></section>'
                . '<section><h2>أبرز خطوط الأتمتة والتحكم والقواطع (' . $pCount . '+ منتج)</h2><ul>' . $topProds . '</ul><p><a href="/ar/products">استعراض كافة منتجات الكتالوج</a></p></section>'
                . '<section><h2>توريد أجهزة تقنية المعلومات والقطع حسب الطلب</h2>'
                . '<p>نوفر عبر مكتب المشتريات في دبي محولات الشبكات PoE+، نقاط Wi-Fi، جدران الحماية، الخوادم، أنظمة التخزين، الكابلات الضوئية، أنظمة UPS، وكاميرات المراقبة، إضافة إلى تأمين أرقام القطع الصناعية غير المدرجة عند الطلب.</p>'
                . '<ul><li><a href="/ar/sourcing">توريد تقنية المعلومات والمعدات حسب الطلب</a></li><li><a href="/ar/knowledge">مركز المعرفة الهندسية</a></li><li><a href="/ar/contact">التواصل المباشر وطلب عرض سعر BOQ</a></li></ul></section>'
                . '<section><h2>العلامات التجارية العالمية المتوفرة (' . $bCount . '+ علامة)</h2>' . $brandGroupsHtml . '</section>'
                . '<section><h2>الأسئلة الشائعة للمشتريات</h2>'
                . '<h3>هل توفرون أنظمة أتمتة المباني KNX و DALI-2 متكاملة؟</h3><p>نعم، نوفر مزودات الطاقة والمفاتيح والمشغلات والبوابات والحساسات والكابلات المعتمدة.</p>'
                . '<h3>هل يمكنكم تأمين معدات تقنية المعلومات أو أرقام قطع غير مدرجة؟</h3><p>نعم، شاركونا جدول الكميات عبر واتساب (+971 55 865 2898) أو البريد sales@plumsnpearls.com للحصول على عرض سعر تجاري سريع من دبي.</p></section>';
        }

        return '<section>' . $heroImgTag . '<p>Plums and Pearls FZE LLC is an engineering hardware distributor and B2B procurement desk in Deira, Dubai, United Arab Emirates. We supply '
            . $pCount . '+ home automation equipment lines, KNX smart building automation, industrial PLC control, modular switchgear, DALI-2 lighting control, presence detectors, DIN-rail power supplies, and IT infrastructure hardware across '
            . $bCount . '+ OEM brands to contractors, panel builders, system integrators, hotels, and facility teams throughout the UAE (Dubai, Abu Dhabi, Sharjah), Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p></section>'
            . '<section><h2>Engineering Sectors: Residential, Commercial &amp; Industrial Control</h2>'
            . '<h3>Residential &amp; Luxury Villas</h3><p>Architectural glass and brass KNX switches, capacitive room panels, DALI-2 dimming control, blind and curtain actuators, multi-room climate control, corridor presence lighting, and weather stations across JUNG, Gira, Zennio, MDT Technologies, and Somfy.</p>'
            . '<h3>Commercial Buildings, Hotels &amp; BMS Control</h3><p>Hospitality GRMS keypads and keycard holders with DND/MUR indicators, KNX IP Secure routers, BACnet/Modbus gateways, True-Presence hallway detectors, and HVAC valve/damper actuators engineered for hotels, offices, and commercial towers.</p>'
            . '<h3>Industrial PLC Automation &amp; Switchgear Panels</h3><p>DIN-rail PLCs and remote I/O (Siemens, ABB, WAGO, Beckhoff, Omron), industrial managed Ethernet switches, SSR relays, thermal panel management, MCB/RCBO protection, surge arresters, energy analyzers, and UL/CE DIN-rail power supplies.</p></section>'
            . '<section><h2>Component Categories (' . count($categories) . ' Hardware Families)</h2><ul>' . $topCats . '</ul></section>'
            . '<section><h2>Featured Automation, Control &amp; Switchgear Lines (' . $pCount . '+ SKUs)</h2><ul>' . $topProds . '</ul><p><a href="' . self::esc($prefix . '/products') . '">Explore All ' . $pCount . '+ Catalog Products</a></p></section>'
            . '<section><h2>Products Available on Request &amp; Enterprise IT Hardware Sourcing</h2>'
            . '<p>Beyond our stocked automation range, our Dubai trade desk sources office IT hardware (business laptops, desktops, monitors, laser printers, multifunction copiers, plotters, scanners), enterprise networking switches, Wi-Fi access points, firewalls, servers and SAN/NAS storage, Cat6A/fiber cabling, online UPS systems, IP CCTV cameras, access control hardware, and unlisted or legacy industrial OEM part numbers on request.</p>'
            . '<ul><li><a href="' . self::esc($prefix . '/solutions/home-automation-equipment') . '">Home Automation &amp; Smart Home Equipment Supply</a></li><li><a href="' . self::esc($prefix . '/sourcing/office-it-and-printers') . '">Office IT, Printers, Laptops &amp; Peripherals on Request</a></li><li><a href="' . self::esc($prefix . '/sourcing') . '">Products on Request &amp; IT Sourcing Desk</a></li><li><a href="' . self::esc($prefix . '/knowledge') . '">Technical Automation Knowledge Center</a></li><li><a href="' . self::esc($prefix . '/contact') . '">Direct RFQ &amp; BOQ Trade Desk</a></li></ul></section>'
            . '<section><h2>' . $bCount . '+ Global OEM Brands Supplied From Dubai, UAE</h2>' . $brandGroupsHtml . '</section>'
            . '<section><h2>Procurement Frequently Asked Questions</h2>'
            . '<h3>Do you supply complete KNX &amp; DALI-2 building automation ecosystems?</h3><p>Yes. We supply bus power supplies, IP Secure routers, switching and dimming actuators, touch panels, push buttons, presence detectors, weather stations, and certified LSZH bus cables.</p>'
            . '<h3>Can you source IT hardware, printers, or unlisted OEM part numbers on request?</h3><p>Yes. Whether you need a specific business printer, laptop, server, automation module, or discontinued industrial part not listed in our catalog, share the model number or BOQ schedule via WhatsApp (+971 55 865 2898) or email (sales@plumsnpearls.com) for a commercial quotation from Dubai.</p>'
            . '<h3>Which UAE and GCC regions do you supply?</h3><p>We serve Dubai, Abu Dhabi, Sharjah, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan.</p></section>';
    }

    private static function renderProductsCatalogSection(array $products, string $prefix, string $lang): string
    {
        $isAr = ($lang === 'ar');
        $subset = $isAr ? array_slice($products, 0, 24) : $products;
        $items = implode('', array_map(function ($p) use ($prefix, $isAr) {
            $id = $p['static_id'] ?: $p['id'];
            $name = $isAr ? ($p['ar_name'] ?? $p['name']) : $p['name'];
            $desc = $isAr ? ($p['ar_description'] ?? $p['description'] ?? '') : ($p['description'] ?? '');
            return '<li><a href="' . self::esc($prefix . '/product/' . $id) . '">' . self::esc((string)$name) . '</a> - ' . self::esc((string)($p['category'] ?? '')) . ': ' . self::esc((string)$desc) . '</li>';
        }, $subset));

        $intro = $isAr
            ? '<p>تستعرض هذه الصفحة أبرز مجموعات الأتمتة الصناعية وأتمتة المباني KNX والقواطع المعيارية المتوفرة للتوريد عبر مكتب دبي (' . count($products) . '+ منتجاً، مع توفر البحث الكامل وإعداد قائمة BOQ تفاعلياً).</p>'
            : '<p>Browse ' . count($products) . '+ wholesale industrial automation, KNX smart building, switchgear, presence detection, and power supply lines supplied from Deira, Dubai across UAE and GCC markets.</p>';
        $footer = $isAr
            ? '<p><a href="/ar/categories">تصفح الفئات الهندسية</a> · <a href="/ar/sourcing">تأمين أجهزة تقنية المعلومات والقطع حسب الطلب</a> · <a href="/ar/contact">طلب تسعير BOQ</a></p>'
            : '';

        return '<section>' . $intro . '<ul>' . $items . '</ul>' . $footer . '</section>';
    }

    private static function renderProductDetailSection(array $p, array $allProducts, array $categories, array $brands, string $prefix, string $lang): string
    {
        $isAr = ($lang === 'ar');
        $name = $isAr ? ($p['ar_name'] ?? $p['name']) : $p['name'];
        $desc = $isAr ? ($p['ar_description'] ?? $p['description'] ?? '') : ($p['description'] ?? '');
        $specsHtml = implode('', array_map(fn($s) => '<li>' . self::esc((string)$s) . '</li>', $p['specs'] ?? []));
        $appsList = array_filter(is_array($p['applications'] ?? null) ? $p['applications'] : []);
        $appsHtml = implode('', array_map(fn($a) => '<li>' . self::esc((string)$a) . '</li>', $appsList));

        $catLinks = [];
        foreach ($categories as $c) {
            if (in_array((string)($p['category'] ?? ''), $c['dbCategories'] ?? [], true)) {
                $cName = $isAr ? ($c['arName'] ?? $c['name']) : $c['name'];
                $catLinks[] = '<a href="' . self::esc($prefix . '/categories/' . $c['slug']) . '">' . self::esc($cName) . '</a>';
            }
        }

        $brandHtmlLinks = [];
        $refsLower = strtolower((string)($p['brandRefs'] ?? '') . ' ' . (string)($p['name'] ?? ''));
        foreach ($brands as $b) {
            if (stripos($refsLower, strtolower((string)$b['name'])) !== false) {
                $brandHtmlLinks[] = '<a href="' . self::esc($prefix . '/brands/' . ($b['slug'] ?? '')) . '">' . self::esc((string)$b['name']) . '</a>';
            }
        }

        $rel = array_slice(array_filter($allProducts, fn($x) => ($x['name'] ?? '') !== ($p['name'] ?? '') && ($x['category'] ?? '') === ($p['category'] ?? '')), 0, 4);
        $relHtml = implode('', array_map(function ($r) use ($prefix, $isAr) {
            $rName = $isAr ? ($r['ar_name'] ?? $r['name']) : $r['name'];
            return '<li><a href="' . self::esc($prefix . '/product/' . ($r['static_id'] ?: $r['id'])) . '">' . self::esc((string)$rName) . '</a></li>';
        }, $rel));

        $leadText = (string)($p['leadTime'] ?? 'Commercial quotation on RFQ · Dubai, UAE');

        return '<section><p>' . self::esc((string)$desc) . '</p>'
            . '<p><strong>Category:</strong> ' . self::esc((string)($p['category'] ?? ''))
            . ' | <strong>Protocols:</strong> ' . self::esc((string)($p['protocols'] ?? ''))
            . ' | <strong>Lead Time &amp; Basis:</strong> ' . self::esc($leadText) . '</p>'
            . (!empty($brandHtmlLinks) ? '<p><strong>OEM Manufacturers:</strong> ' . implode(', ', $brandHtmlLinks) . '</p>' : '<p><strong>OEM Brands:</strong> ' . self::esc((string)($p['brandRefs'] ?? '')) . '</p>')
            . (!empty($catLinks) ? '<p><strong>Related Component Family:</strong> ' . implode(', ', array_slice($catLinks, 0, 3)) . '</p>' : '')
            . '</section>'
            . ($specsHtml ? '<section><h2>Technical Highlights &amp; Electrical Scope</h2><ul>' . $specsHtml . '</ul></section>' : '')
            . ($appsHtml ? '<section><h2>Typical Project Applications</h2><ul>' . $appsHtml . '</ul></section>' : '')
            . '<section><h2>Commercial RFQ &amp; GCC Delivery</h2><p>Supplied on wholesale quotation from Eternity Hub, Deira, Dubai by Plums and Pearls FZE LLC across the UAE (Dubai, Abu Dhabi, Sharjah), Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan. Add ' . self::esc((string)$name) . ' to your BOQ or <a href="' . self::esc($prefix . '/contact') . '">request pricing via WhatsApp / Email</a>.</p></section>'
            . ($relHtml ? '<section><h2>Related Components</h2><ul>' . $relHtml . '</ul></section>' : '');
    }

    private static function renderBrandDirectorySection(array $brands, string $lang): string
    {
        $prefix = $lang === 'ar' ? '/ar' : '';
        $isAr = ($lang === 'ar');
        $items = implode('', array_map(function ($b) use ($prefix, $isAr) {
            $spec = $isAr ? ($b['ar_specialty'] ?? $b['specialty'] ?? '') : ($b['specialty'] ?? '');
            return '<li><a href="' . self::esc($prefix . '/brands/' . ($b['slug'] ?? '')) . '">' . self::esc((string)$b['name']) . '</a> - ' . self::esc((string)$spec) . '</li>';
        }, $brands));
        return '<section><p>' . ($isAr ? 'توريد المعدات الأصلية من أبرز المصنّعين العالميين في الأتمتة والكهرباء وتقنية المعلومات عبر دبي.' : 'Explore supported global OEM manufacturers supplied on B2B RFQ terms from Dubai across UAE and GCC.') . '</p><ul>' . $items . '</ul></section>';
    }

    private static function renderBrandDetailSection(array $brand, array $matchedProducts, array $categories, string $prefix, string $lang): string
    {
        $isAr = ($lang === 'ar');
        $spec = $isAr ? ($brand['ar_specialty'] ?? $brand['specialty'] ?? '') : ($brand['specialty'] ?? '');
        $items = implode('', array_map(function ($p) use ($prefix, $isAr) {
            $pName = $isAr ? ($p['ar_name'] ?? $p['name']) : $p['name'];
            return '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">' . self::esc((string)$pName) . '</a> - ' . self::esc((string)($p['protocols'] ?? '')) . '</li>';
        }, $matchedProducts));

        $catSlugs = [];
        foreach ($matchedProducts as $mp) {
            foreach ($categories as $c) {
                if (in_array((string)($mp['category'] ?? ''), $c['dbCategories'] ?? [], true)) {
                    $catSlugs[$c['slug']] = $isAr ? ($c['arName'] ?? $c['name']) : $c['name'];
                }
            }
        }
        $catListHtml = '';
        if (!empty($catSlugs)) {
            $catListHtml = '<h2>Related Engineering Categories</h2><ul>' . implode('', array_map(
                fn($slug, $label) => '<li><a href="' . self::esc($prefix . '/categories/' . $slug) . '">' . self::esc($label) . '</a></li>',
                array_keys($catSlugs),
                array_values($catSlugs)
            )) . '</ul>';
        } elseif (($brand['domain'] ?? '') === 'IT & Networking') {
            $catListHtml = '<h2>IT Hardware Sourcing Categories</h2><ul>'
                . '<li><a href="' . self::esc($prefix . '/sourcing/it-hardware') . '">Enterprise IT Hardware on Request</a></li>'
                . '<li><a href="' . self::esc($prefix . '/sourcing/networking-equipment') . '">Networking Switches &amp; Security Hardware</a></li>'
                . '<li><a href="' . self::esc($prefix . '/sourcing/servers-and-storage') . '">Enterprise Servers &amp; Storage</a></li></ul>';
        } else {
            $catListHtml = '<h2>Related Component Sourcing</h2><ul>'
                . '<li><a href="' . self::esc($prefix . '/sourcing') . '">Products on Request &amp; Unlisted OEM Sourcing</a></li>'
                . '<li><a href="' . self::esc($prefix . '/categories') . '">Browse Automation &amp; Switchgear Categories</a></li></ul>';
        }

        $procNote = $isAr
            ? '<section><h2>التوريد وطلبات التسعير في الإمارات والخليج</h2><p>تتولى شركة بلومز آند بيرلز ش.م.ح في ديرة، دبي تسعير وتأمين مكونات ' . self::esc((string)$brand['name']) . ' الأصلية لطلبات المشاريع وجداول الكميات في الإمارات والسعودية وقطر وعُمان والبحرين والكويت والأردن. <a href="/ar/contact">أرسل أرقام القطع الآن</a>.</p></section>'
            : '<section><h2>UAE &amp; GCC Procurement Scope</h2><p>Plums and Pearls FZE LLC processes commercial RFQ and Bill of Quantities (BOQ) enquiries for ' . self::esc((string)$brand['name']) . ' components from Deira, Dubai across the United Arab Emirates, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and Jordan. Share exact manufacturer part numbers via <a href="/contact">our Dubai trade desk</a> or WhatsApp (+971 55 865 2898) for lead time and quotation support.</p></section>';

        return '<section><p>' . self::esc((string)$spec) . '</p>'
            . '<p><strong>Origin:</strong> ' . self::esc((string)($brand['origin'] ?? 'Global')) . ' | <strong>Domain:</strong> ' . self::esc((string)($brand['domain'] ?? 'Automation')) . '</p></section>'
            . ($items ? '<section><h2>' . count($matchedProducts) . ' Catalog Lines Referencing ' . self::esc((string)$brand['name']) . '</h2><ul>' . $items . '</ul></section>' : '')
            . '<section>' . $catListHtml . '</section>'
            . $procNote;
    }

    private static function renderCategoryIndexSection(array $categories, string $prefix, string $lang = 'en'): string
    {
        $isAr = ($lang === 'ar');
        $items = implode('', array_map(function ($c) use ($prefix, $isAr) {
            $name = $isAr ? ($c['arName'] ?? $c['name']) : $c['name'];
            $desc = $isAr ? ($c['arDescription'] ?? $c['arOverview'] ?? $c['description']) : $c['description'];
            return '<li><a href="' . self::esc($prefix . '/categories/' . $c['slug']) . '">' . self::esc((string)$name) . '</a> - ' . self::esc((string)$desc) . '</li>';
        }, $categories));
        return '<section><p>' . ($isAr ? 'استعرض فئات أنظمة أتمتة المباني KNX وأتمتة PLC الصناعية والقواطع المعيارية والحساسات ومغذيات الطاقة.' : 'Structured B2B product families supplied from Deira, Dubai across UAE and GCC projects.') . '</p><ul>' . $items . '</ul></section>';
    }

    private static function renderCategoryDetailSection(array $cat, array $catProducts, string $prefix, string $lang): string
    {
        $isAr = ($lang === 'ar');
        $ov = $isAr ? ($cat['arOverview'] ?? $cat['overview']) : $cat['overview'];
        $items = implode('', array_map(function ($p) use ($prefix, $isAr) {
            $pName = $isAr ? ($p['ar_name'] ?? $p['name']) : $p['name'];
            return '<li><a href="' . self::esc($prefix . '/product/' . ($p['static_id'] ?: $p['id'])) . '">' . self::esc((string)$pName) . '</a></li>';
        }, $catProducts));
        $proc = $isAr
            ? '<p><a href="/ar/contact">اطلب عرض سعر تجاري من دبي</a></p>'
            : '<p>Available on wholesale BOQ and RFQ terms from Deira, Dubai across UAE &amp; GCC. <a href="/contact">Submit inquiry</a>.</p>';
        return '<section><p>' . self::esc((string)$ov) . '</p></section>'
            . ($items ? '<section><h2>' . ($isAr ? 'المنتجات المتوفرة ضمن الفئة' : 'Relevant Components') . '</h2><ul>' . $items . '</ul></section>' : '')
            . $proc;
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
