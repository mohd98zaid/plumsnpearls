<?php
// ============================================================
// admin/login.php — Admin Login Page
// ============================================================
session_start();

// Already logged in? Go to dashboard
if (!empty($_SESSION['admin_logged_in'])) {
    header('Location: dashboard.php');
    exit;
}

require_once __DIR__ . '/../api/db.php';

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $throttleKey = 'web_login_' . strtolower($username ?: 'anon');
    $wait = isLoginThrottled($throttleKey);

    if ($wait > 0) {
        $error = "Too many failed login attempts. Please wait {$wait} seconds.";
    } elseif ($username && $password) {
        try {
            $db   = getDB();
            $stmt = $db->prepare('SELECT id, password_hash FROM admin_users WHERE username = ?');
            $stmt->execute([$username]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password_hash'])) {
                clearLoginThrottle($throttleKey);
                session_regenerate_id(true);
                $_SESSION['admin_logged_in'] = true;
                $_SESSION['admin_id']        = $user['id'];
                header('Location: dashboard.php');
                exit;
            }
            recordLoginFailure($throttleKey);
            $error = 'Invalid username or password.';
        } catch (\PDOException $e) {
            error_log('admin/login.php DB error: ' . $e->getMessage());
            $error = 'Service temporarily unavailable. Please try again.';
        }
    } else {
        $error = 'Invalid username or password.';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login — Plums & Pearls</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Outfit', sans-serif;
            background: #0f182b;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background-image: radial-gradient(circle at 50% 0%, rgba(255,111,97,0.12) 0%, transparent 60%);
        }
        .login-card {
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 20px;
            padding: 3rem 2.5rem;
            width: 100%;
            max-width: 420px;
            backdrop-filter: blur(12px);
            box-shadow: 0 20px 60px rgba(0,0,0,0.4);
        }
        .logo-row {
            text-align: center;
            margin-bottom: 2rem;
        }
        .logo-row h1 {
            color: #fff;
            font-size: 1.6rem;
            font-weight: 700;
        }
        .logo-row span {
            color: #ff6f61;
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 0.15em;
        }
        label {
            display: block;
            color: rgba(255,255,255,0.7);
            font-size: 0.85rem;
            margin-bottom: 0.4rem;
            letter-spacing: 0.05em;
        }
        input[type="text"], input[type="password"] {
            width: 100%;
            padding: 0.85rem 1.1rem;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.12);
            border-radius: 10px;
            color: #fff;
            font-size: 1rem;
            font-family: inherit;
            outline: none;
            transition: border-color 0.2s;
            margin-bottom: 1.25rem;
        }
        input:focus {
            border-color: #ff6f61;
        }
        .btn-login {
            width: 100%;
            padding: 0.9rem;
            background: linear-gradient(135deg, #ff6f61, #fa5546);
            color: #fff;
            border: none;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 700;
            font-family: inherit;
            cursor: pointer;
            transition: opacity 0.2s, transform 0.2s;
        }
        .btn-login:hover { opacity: 0.9; transform: translateY(-2px); }
        .error {
            background: rgba(255,80,80,0.15);
            border: 1px solid rgba(255,80,80,0.3);
            color: #ff8a8a;
            border-radius: 8px;
            padding: 0.75rem 1rem;
            font-size: 0.9rem;
            margin-bottom: 1.25rem;
        }
    </style>
</head>
<body>
    <div class="login-card">
        <div class="logo-row">
            <h1>Plums &amp; Pearls</h1>
            <span>Admin Portal</span>
        </div>

        <?php if ($error): ?>
            <div class="error"><?= htmlspecialchars($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="">
            <label for="username">Username</label>
            <input type="text" id="username" name="username" autocomplete="username" required>

            <label for="password">Password</label>
            <input type="password" id="password" name="password" autocomplete="current-password" required>

            <button type="submit" class="btn-login">Sign In →</button>
        </form>
    </div>
</body>
</html>
