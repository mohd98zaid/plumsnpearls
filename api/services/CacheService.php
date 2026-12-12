<?php
// ============================================================
// File-based HTML / XML / manifest cache with prefix invalidation
// Hostinger-compatible (zero Redis or daemon requirement).
// ============================================================

class CacheService
{
    public static function cacheDir(): string
    {
        $dir = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'cache';
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        return $dir;
    }

    private static function deployVersion(): string
    {
        $root = dirname(__DIR__, 2);
        $cfgMtime = is_file($root . '/seo.config.json') ? (int)@filemtime($root . '/seo.config.json') : 0;
        $idxMtime = is_file($root . '/index.html') ? (int)@filemtime($root . '/index.html') : 0;
        return $cfgMtime . ':' . $idxMtime;
    }

    private static function pathFor(string $bucket, string $key): string
    {
        $safeBucket = preg_replace('/[^a-z0-9_-]/i', '', $bucket) ?: 'default';
        $dir = self::cacheDir() . DIRECTORY_SEPARATOR . $safeBucket;
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        return $dir . DIRECTORY_SEPARATOR . hash('sha256', self::deployVersion() . '|' . $key) . '.cache';
    }

    public static function get(string $bucket, string $key, int $ttlSeconds = 900): ?string
    {
        $file = self::pathFor($bucket, $key);
        if (!is_file($file)) {
            return null;
        }
        if ($ttlSeconds > 0 && (time() - (int)@filemtime($file)) > $ttlSeconds) {
            @unlink($file);
            return null;
        }
        $raw = @file_get_contents($file);
        return is_string($raw) ? $raw : null;
    }

    public static function put(string $bucket, string $key, string $content): void
    {
        $file = self::pathFor($bucket, $key);
        @file_put_contents($file, $content, LOCK_EX);
    }

    public static function invalidateBucket(string $bucket): int
    {
        $safeBucket = preg_replace('/[^a-z0-9_-]/i', '', $bucket) ?: 'default';
        $dir = self::cacheDir() . DIRECTORY_SEPARATOR . $safeBucket;
        if (!is_dir($dir)) {
            return 0;
        }
        $count = 0;
        foreach (glob($dir . DIRECTORY_SEPARATOR . '*.cache') ?: [] as $file) {
            if (@unlink($file)) {
                $count++;
            }
        }
        return $count;
    }

    public static function invalidateAll(): array
    {
        return [
            'html'    => self::invalidateBucket('html'),
            'sitemap' => self::invalidateBucket('sitemap'),
            'llms'    => self::invalidateBucket('llms'),
            'robots'  => self::invalidateBucket('robots'),
        ];
    }
}
