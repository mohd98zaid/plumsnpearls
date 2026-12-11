<?php
// ============================================================
// IndexNow Service: Persistent queue, deduplication, retry, domain verification
// Optional and non-blocking: external failures NEVER break catalog CRUD.
// ============================================================

class IndexNowService
{
    public const HOST = 'plumsnpearls.com';
    public const ENDPOINT = 'https://api.indexnow.org/indexnow';

    public static function getKey(?PDO $db = null): string
    {
        $env = getenv('INDEXNOW_KEY');
        if (is_string($env) && preg_match('/^[a-zA-Z0-9-]{8,128}$/', $env)) {
            return $env;
        }
        if ($db && CatalogService::tableExists($db, 'seo_settings')) {
            try {
                $stmt = $db->prepare('SELECT setting_value FROM seo_settings WHERE setting_key = ?');
                $stmt->execute(['indexnow_key']);
                $val = (string)$stmt->fetchColumn();
                if ($val !== '' && preg_match('/^[a-zA-Z0-9-]{8,128}$/', $val)) {
                    return $val;
                }
            } catch (\Throwable $e) {
                // Ignore
            }
        }
        return '';
    }

    public static function isSameHostUrl(string $url): bool
    {
        $parsed = parse_url($url);
        return !empty($parsed['scheme']) && strtolower($parsed['scheme']) === 'https'
            && !empty($parsed['host']) && strtolower($parsed['host']) === self::HOST;
    }

    public static function enqueue(?PDO $db, array $urls, string $actionType = 'upsert'): int
    {
        if (!$db || !CatalogService::tableExists($db, 'seo_indexnow_queue')) {
            return 0;
        }
        $queued = 0;
        foreach (array_unique($urls) as $url) {
            if (!self::isSameHostUrl((string)$url)) continue;
            $hash = hash('sha256', $actionType . '|' . $url);
            try {
                // Deduplicate pending item for the same hash within 10 minutes
                $check = $db->prepare("SELECT id FROM seo_indexnow_queue WHERE payload_hash = ? AND status = 'pending' LIMIT 1");
                $check->execute([$hash]);
                if ($check->fetchColumn()) continue;

                $ins = $db->prepare('INSERT INTO seo_indexnow_queue (url, action_type, payload_hash, status) VALUES (?, ?, ?, ?)');
                $ins->execute([$url, $actionType === 'delete' ? 'delete' : 'upsert', $hash, 'pending']);
                $queued++;
            } catch (\Throwable $e) {
                error_log('IndexNow enqueue error: ' . $e->getMessage());
            }
        }
        return $queued;
    }

    /**
     * Flush up to 100 pending IndexNow items (used by worker cron & admin manual trigger).
     */
    public static function processQueue(?PDO $db, int $limit = 50): array
    {
        if (!$db || !CatalogService::tableExists($db, 'seo_indexnow_queue')) {
            return ['ok' => false, 'reason' => 'Queue table not migrated yet', 'submitted' => 0];
        }
        $key = self::getKey($db);
        if ($key === '') {
            return ['ok' => false, 'reason' => 'INDEXNOW_KEY not configured in settings or environment', 'submitted' => 0];
        }

        $stmt = $db->prepare(
            "SELECT id, url FROM seo_indexnow_queue
             WHERE status = 'pending' AND (next_retry_at IS NULL OR next_retry_at <= NOW())
             ORDER BY id ASC LIMIT ?"
        );
        $stmt->execute([max(1, min(100, $limit))]);
        $rows = $stmt->fetchAll();
        if (!$rows) {
            return ['ok' => true, 'reason' => 'Queue empty', 'submitted' => 0];
        }

        $urls = array_column($rows, 'url');
        $ids  = array_column($rows, 'id');
        $payload = json_encode([
            'host'        => self::HOST,
            'key'         => $key,
            'keyLocation' => 'https://' . self::HOST . '/' . $key . '.txt',
            'urlList'     => array_values($urls),
        ], JSON_UNESCAPED_SLASHES);

        $httpCode = 0;
        $errMsg = '';
        if (function_exists('curl_init')) {
            $ch = curl_init(self::ENDPOINT);
            curl_setopt_array($ch, [
                CURLOPT_POST           => true,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_HTTPHEADER     => ['Content-Type: application/json; charset=utf-8'],
                CURLOPT_POSTFIELDS     => $payload,
                CURLOPT_TIMEOUT        => 6,
            ]);
            @curl_exec($ch);
            $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $errMsg   = curl_error($ch);
            curl_close($ch);
        } else {
            $errMsg = 'cURL extension unavailable';
        }

        $ok = ($httpCode >= 200 && $httpCode < 300);
        foreach ($ids as $id) {
            if ($ok) {
                $db->prepare("UPDATE seo_indexnow_queue SET status='submitted', submitted_at=NOW(), last_http_code=? WHERE id=?")
                    ->execute([$httpCode, $id]);
            } else {
                $db->prepare(
                    "UPDATE seo_indexnow_queue
                     SET attempts = attempts + 1,
                         status = IF(attempts >= 5, 'failed', 'pending'),
                         last_http_code = ?,
                         last_error = ?,
                         next_retry_at = DATE_ADD(NOW(), INTERVAL POWER(2, LEAST(attempts, 5)) * 5 MINUTE)
                     WHERE id = ?"
                )->execute([$httpCode, substr($errMsg ?: 'HTTP ' . $httpCode, 0, 480), $id]);
            }
        }

        return ['ok' => $ok, 'http_code' => $httpCode, 'submitted' => $ok ? count($ids) : 0, 'error' => $errMsg];
    }
}
