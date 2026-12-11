<?php
// ============================================================
// api/auth.php — Mobile & API Authentication Layer
// ============================================================
require_once __DIR__ . '/db.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Parse incoming JSON body if available
$rawInput = file_get_contents('php://input');
$jsonBody = json_decode((string)$rawInput, true);
if (is_array($jsonBody)) {
    $_POST = array_merge($_POST, $jsonBody);
}

// ── Action: LOGIN ─────────────────────────────────────────────
if ($action === 'login' || ($method === 'POST' && !$action && isset($_POST['username']))) {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');

    if (!$username || !$password) {
        sendJSON(['error' => 'Username and password are required'], 400);
    }

    $waitSeconds = isLoginThrottled('api_login_' . strtolower($username));
    if ($waitSeconds > 0) {
        sendJSON(['error' => "Too many login attempts. Retry in {$waitSeconds} seconds."], 429);
    }

    try {
        $db = getDB();
        $stmt = $db->prepare('SELECT id, username, password_hash FROM admin_users WHERE username = ?');
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            clearLoginThrottle('api_login_' . strtolower($username));
            $token = generateMobileToken((int)$user['id'], $user['username']);
            sendJSON([
                'success' => true,
                'token'   => $token,
                'user'    => [
                    'id'       => (int)$user['id'],
                    'username' => $user['username'],
                    'role'     => 'admin',
                ],
                'message' => 'Login successful',
            ]);
        }

        recordLoginFailure('api_login_' . strtolower($username));
        sendJSON(['error' => 'Invalid username or password'], 401);
    } catch (\PDOException $e) {
        error_log('api/auth.php login DB error: ' . $e->getMessage());
        sendJSON(['error' => 'Service temporarily unavailable'], 500);
    }
}

// ── Action: ME (Profile & Overview Stats) ──────────────────────
if ($action === 'me' || ($method === 'GET' && !$action)) {
    $currentUser = authRequired();
    $db = getDB();

    $productCount = (int)$db->query('SELECT COUNT(*) FROM products')->fetchColumn();
    $brandCount   = (int)$db->query('SELECT COUNT(*) FROM brands')->fetchColumn();
    $categories   = $db->query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category != ""')->fetchAll(PDO::FETCH_COLUMN);

    sendJSON([
        'authenticated' => true,
        'user'          => $currentUser,
        'stats'         => [
            'total_products' => $productCount,
            'total_brands'   => $brandCount,
            'categories'     => $categories,
        ],
    ]);
}

// ── Action: CHANGE PASSWORD ──────────────────────────────────
if ($action === 'change_password') {
    if ($method !== 'POST') {
        sendJSON(['error' => 'POST method required'], 405);
    }
    $currentUser = authRequired();
    $currentPw = $_POST['current_password'] ?? '';
    $newPw     = $_POST['new_password'] ?? '';

    $db = getDB();
    $res = updateAdminPassword($db, (int)$currentUser['id'], (string)$currentPw, (string)$newPw);
    if ($res['ok']) {
        sendJSON(['success' => true, 'message' => 'Password changed successfully']);
    }
    sendJSON(['error' => $res['error']], $res['code']);
}

sendJSON(['error' => 'Invalid auth action or method'], 400);
