<?php
// ============================================================
// Database connection helper (PDO), Auth, Rate Limit & Helpers
// ============================================================
require_once __DIR__ . '/config.php';

// Global CORS headers for stateless Bearer-token API requests
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function getDB(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function sendJSON(mixed $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function getAuthSecret(): string {
    if (defined('AUTH_SECRET') && AUTH_SECRET !== '' && AUTH_SECRET !== 'CHANGE_ME_TO_A_RANDOM_64_CHAR_HEX_SECRET') {
        return AUTH_SECRET;
    }
    $env = getenv('PNP_AUTH_SECRET');
    if (is_string($env) && strlen($env) >= 32) {
        return $env;
    }
    // Derive independent keyed HMAC if AUTH_SECRET has not been populated yet
    return hash_hmac('sha256', DB_HOST . '|' . DB_NAME . '|' . DB_USER, DB_PASS);
}

function generateMobileToken(int $userId, string $username): string {
    $payload = [
        'id'      => $userId,
        'user'    => $username,
        'time'    => time(),
        'expires' => time() + (86400 * 30), // 30 days valid
    ];
    $json = json_encode($payload);
    $signature = hash_hmac('sha256', $json, getAuthSecret());
    return base64_encode($json . '||' . $signature);
}

function verifyMobileToken(string $token): ?array {
    $decoded = base64_decode($token, true);
    if (!$decoded || !str_contains($decoded, '||')) {
        return null;
    }
    [$json, $signature] = explode('||', $decoded, 2);
    $expectedSig = hash_hmac('sha256', $json, getAuthSecret());
    if (!hash_equals($expectedSig, $signature)) {
        return null;
    }
    $payload = json_decode($json, true);
    if (!$payload || !isset($payload['expires']) || $payload['expires'] < time()) {
        return null;
    }
    return $payload;
}

function authRequired(): array {
    // 1. Prefer stateless Bearer token (Mobile App & API clients)
    $authHeader = '';
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }

    if ($authHeader && preg_match('/Bearer\s+(\S+)/i', $authHeader, $matches)) {
        $payload = verifyMobileToken($matches[1]);
        if ($payload) {
            $GLOBALS['current_user'] = $payload;
            return $payload;
        }
    }

    // 2. Session-cookie fallback: require CSRF token for non-GET mutations
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (!empty($_SESSION['admin_logged_in'])) {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            $csrf = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $_POST['csrf_token'] ?? '';
            if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], (string)$csrf)) {
                sendJSON(['error' => 'Forbidden: valid CSRF token or Bearer token required'], 403);
            }
        }
        $user = [
            'id'   => $_SESSION['admin_id'] ?? 1,
            'user' => 'admin',
        ];
        $GLOBALS['current_user'] = $user;
        return $user;
    }

    sendJSON(['error' => 'Unauthorized: valid token or session required'], 401);
}

// ── Shared Login Rate Limiter (5 failed tries -> 60s block) ──
function getThrottleFile(string $key): string {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    return rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'pnp_rl_' . hash('sha256', $ip . '|' . $key) . '.json';
}

function isLoginThrottled(string $key = 'login'): int {
    $file = getThrottleFile($key);
    if (!file_exists($file)) {
        return 0;
    }
    $data = json_decode((string)@file_get_contents($file), true);
    if (!is_array($data)) {
        return 0;
    }
    $now = time();
    if (!empty($data['blocked_until']) && $data['blocked_until'] > $now) {
        return (int)($data['blocked_until'] - $now);
    }
    return 0;
}

function recordLoginFailure(string $key = 'login'): void {
    $file = getThrottleFile($key);
    $now = time();
    $data = ['count' => 0, 'window_start' => $now, 'blocked_until' => 0];
    if (file_exists($file)) {
        $existing = json_decode((string)@file_get_contents($file), true);
        if (is_array($existing) && ($now - ($existing['window_start'] ?? 0)) < 900) {
            $data = $existing;
        }
    }
    $data['count'] = ($data['count'] ?? 0) + 1;
    if ($data['count'] >= 5) {
        $data['blocked_until'] = $now + 60;
        $data['count'] = 0;
    }
    @file_put_contents($file, json_encode($data), LOCK_EX);
}

function clearLoginThrottle(string $key = 'login'): void {
    $file = getThrottleFile($key);
    if (file_exists($file)) {
        @unlink($file);
    }
}

// ── Shared File Delete & Unified Password Policy ─────────────
function deleteAssetFile(string $uploadDir, ?string $filename): void {
    if (!$filename) {
        return;
    }
    $cleanDir  = ltrim(str_replace(['../', '..' . DIRECTORY_SEPARATOR], '', $uploadDir), '/\\');
    $baseDir   = dirname(__DIR__) . DIRECTORY_SEPARATOR . rtrim($cleanDir, '/\\') . DIRECTORY_SEPARATOR;
    $target    = $baseDir . basename($filename);
    if (is_file($target)) {
        @unlink($target);
    }
}

function updateAdminPassword(PDO $db, int $userId, string $currentPw, string $newPw): array {
    if ($currentPw === '' || $newPw === '') {
        return ['ok' => false, 'code' => 400, 'error' => 'Current password and new password are required'];
    }
    if (strlen($newPw) < 8) {
        return ['ok' => false, 'code' => 400, 'error' => 'New password must be at least 8 characters'];
    }
    $stmt = $db->prepare('SELECT password_hash FROM admin_users WHERE id = ?');
    $stmt->execute([$userId]);
    $hash = $stmt->fetchColumn();
    if (!$hash || !password_verify($currentPw, (string)$hash)) {
        return ['ok' => false, 'code' => 400, 'error' => 'Current password is incorrect'];
    }
    $newHash = password_hash($newPw, PASSWORD_BCRYPT, ['cost' => 12]);
    $db->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([$newHash, $userId]);
    return ['ok' => true, 'code' => 200];
}
