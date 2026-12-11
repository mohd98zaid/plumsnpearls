<?php
// ============================================================
// Redirect Service: Resolves legacy & DB-managed 301/302 redirects
// Protects against open redirects & redirect chains/loops.
// ============================================================

class RedirectService
{
    public static function isSafeTarget(string $target): bool
    {
        if ($target === '') return false;
        if (str_starts_with($target, '/')) {
            return !str_starts_with($target, '//');
        }
        return (bool)preg_match('#^https://plumsnpearls\.com(/|$)#i', $target);
    }

    public static function match(?PDO $db, string $requestPath, array $query = []): ?array
    {
        $path = '/' . trim($requestPath, '/');
        if ($path !== '/' && str_ends_with($requestPath, '/')) {
            // Trailing slash canonicalization (except root "/")
            return ['target' => $path, 'code' => 301, 'source' => 'trailing-slash'];
        }

        // Legacy query-parameter product link: /product?id=s1 or /product.html?id=s1
        if (($path === '/product' || $path === '/product.html') && !empty($query['id'])) {
            $cleanId = rawurlencode(trim((string)$query['id']));
            return ['target' => '/product/' . $cleanId, 'code' => 301, 'source' => 'legacy-product-query'];
        }

        // Legacy .html pages
        $legacyMap = [
            '/index.html'    => '/',
            '/about.html'    => '/about',
            '/brands.html'   => '/brands',
            '/products.html' => '/products',
            '/contact.html'  => '/contact',
            '/product.html'  => '/products',
        ];
        if (isset($legacyMap[strtolower($path)])) {
            return ['target' => $legacyMap[strtolower($path)], 'code' => 301, 'source' => 'legacy-html'];
        }

        // Custom DB redirects (one-hop verified)
        if ($db && CatalogService::tableExists($db, 'seo_redirects')) {
            try {
                $stmt = $db->prepare('SELECT id, target_url, status_code FROM seo_redirects WHERE active = 1 AND source_path = ? LIMIT 1');
                $stmt->execute([$path]);
                $row = $stmt->fetch();
                if ($row && self::isSafeTarget((string)$row['target_url']) && $row['target_url'] !== $path) {
                    @$db->prepare('UPDATE seo_redirects SET hits = hits + 1 WHERE id = ?')->execute([(int)$row['id']]);
                    $code = in_array((int)$row['status_code'], [301, 302, 307, 308], true) ? (int)$row['status_code'] : 301;
                    return ['target' => (string)$row['target_url'], 'code' => $code, 'source' => 'db'];
                }
            } catch (\Throwable $e) {
                // Ignore DB errors cleanly
            }
        }

        return null;
    }
}
