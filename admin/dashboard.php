<?php
// ============================================================
// admin/dashboard.php — Main Admin Panel
// ============================================================
session_start();
if (empty($_SESSION['admin_logged_in'])) {
    header('Location: login.php');
    exit;
}

require_once __DIR__ . '/../api/db.php';
define('PNP_ADMIN_CONTEXT', true);
require_once __DIR__ . '/seo_panel.php';

// ── CSRF Token helper ────────────────────────────────────────
function generateCsrfToken(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrfToken(): void {
    $token = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        http_response_code(403);
        die('Invalid CSRF token. Please go back and try again.');
    }
}

$csrf = generateCsrfToken();

// ── DB connection with error handling ────────────────────────
try {
    $db = getDB();
} catch (\PDOException $e) {
    die('<p style="color:red;font-family:sans-serif;padding:2rem;">Database connection failed. Please check your configuration.</p>');
}

// ── Load data ─────────────────────────────────────────────────
$products   = $db->query('SELECT * FROM products ORDER BY created_at DESC')->fetchAll();
$brands     = $db->query('SELECT * FROM brands ORDER BY created_at DESC')->fetchAll();

// Dynamic Categories: default + distinct ones from existing products
$default_cats = ['Automation', 'Control', 'Motion', 'Power', 'Security', 'Accessories'];
$db_cats      = $db->query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category != ""')->fetchAll(PDO::FETCH_COLUMN);
$categories   = array_unique(array_merge($default_cats, $db_cats));
sort($categories);

$successMsg = '';
$errorMsg   = '';

// ── Handle POST actions ───────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['_action'])) {
    verifyCsrfToken();

    $action = $_POST['_action'];
    $id     = (int) ($_POST['id'] ?? 0);

    // ─── Delete product
    if ($action === 'delete_product' && $id) {
        $selCols = CatalogService::tableHasColumn($db, 'products', 'static_id')
            ? 'image_path, static_id'
            : 'image_path';
        $row = $db->prepare("SELECT {$selCols} FROM products WHERE id = ?");
        $row->execute([$id]);
        $r = $row->fetch();
        if ($r) {
            $db->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
            deleteAssetFile(UPLOAD_DIR_PRODUCTS, $r['image_path']);
            SeoSyncService::onProductDeleted($db, $id, $r['static_id'] ?? null);
        }
    }

    // ─── Delete brand
    if ($action === 'delete_brand' && $id) {
        $row = $db->prepare('SELECT name, logo_path FROM brands WHERE id = ?');
        $row->execute([$id]);
        $r = $row->fetch();
        if ($r) {
            $db->prepare('DELETE FROM brands WHERE id = ?')->execute([$id]);
            deleteAssetFile(UPLOAD_DIR_BRANDS, $r['logo_path']);
            SeoSyncService::onBrandDeleted($db, $id, $r['name'] ?? null);
        }
    }

    // ─── Add product
    if ($action === 'add_product') {
        $name        = trim($_POST['name']        ?? '');
        $category    = trim($_POST['category']    ?? '');
        $description = trim($_POST['description'] ?? '');

        if ($name && $category && !empty($_FILES['image']['tmp_name'])) {
            require_once __DIR__ . '/../api/upload.php';
            // Use the constant defined in config.php so path is always consistent
            $img = handleUpload($_FILES['image'], UPLOAD_DIR_PRODUCTS);
            $db->prepare(
                'INSERT INTO products (name, category, description, image_path) VALUES (?,?,?,?)'
            )->execute([$name, $category, $description, $img]);
            $newPid = (int)$db->lastInsertId();
            SeoSyncService::onProductSaved($db, $newPid, [
                'name'        => $name,
                'category'    => $category,
                'description' => $description,
                'image_path'  => $img,
            ]);
            $successMsg = 'Product added & SEO synced successfully.';
        } else {
            $errorMsg = 'Name, category, and image are required.';
        }
    }

    // ─── Edit product
    if ($action === 'edit_product' && $id) {
        $name        = trim($_POST['name']        ?? '');
        $category    = trim($_POST['category']    ?? '');
        $description = trim($_POST['description'] ?? '');

        if ($name && $category) {
            $newImg = null;
            // Upload new image and commit DB first before deleting old file
            if (!empty($_FILES['image']['tmp_name'])) {
                require_once __DIR__ . '/../api/upload.php';

                $stmt = $db->prepare('SELECT image_path FROM products WHERE id = ?');
                $stmt->execute([$id]);
                $old_img = $stmt->fetchColumn();

                $img = handleUpload($_FILES['image'], UPLOAD_DIR_PRODUCTS);
                $newImg = $img;
                $db->prepare(
                    'UPDATE products SET name = ?, category = ?, description = ?, image_path = ? WHERE id = ?'
                )->execute([$name, $category, $description, $img, $id]);

                if ($old_img && $old_img !== $img) {
                    deleteAssetFile(UPLOAD_DIR_PRODUCTS, (string)$old_img);
                }
            } else {
                $db->prepare(
                    'UPDATE products SET name = ?, category = ?, description = ? WHERE id = ?'
                )->execute([$name, $category, $description, $id]);
            }

            if (CatalogService::tableHasColumn($db, 'products', 'seo_title')) {
                $seoTitle = trim((string)($_POST['seo_title'] ?? ''));
                $seoDesc  = trim((string)($_POST['seo_description'] ?? ''));
                $mpn      = trim((string)($_POST['manufacturer_part_number'] ?? ''));
                $resetSeo = !empty($_POST['reset_seo_auto']);
                $db->prepare(
                    'UPDATE products SET seo_title = ?, seo_description = ?, manufacturer_part_number = ? WHERE id = ?'
                )->execute([
                    $resetSeo ? null : ($seoTitle !== '' ? $seoTitle : null),
                    $resetSeo ? null : ($seoDesc !== '' ? $seoDesc : null),
                    $mpn !== '' ? $mpn : null,
                    $id,
                ]);
            }

            SeoSyncService::onProductSaved($db, $id, [
                'name'        => $name,
                'category'    => $category,
                'description' => $description,
                'image_path'  => $newImg ?? '',
            ]);
            $successMsg = 'Product updated & SEO synced successfully.';
        } else {
            $errorMsg = 'Name and category are required to edit.';
        }
    }

    // ─── Add brand
    if ($action === 'add_brand') {
        $name = trim($_POST['name'] ?? '');
        if ($name && !empty($_FILES['logo']['tmp_name'])) {
            require_once __DIR__ . '/../api/upload.php';
            // Use the constant defined in config.php so path is always consistent
            $logo = handleUpload($_FILES['logo'], UPLOAD_DIR_BRANDS);
            $db->prepare(
                'INSERT INTO brands (name, logo_path) VALUES (?,?)'
            )->execute([$name, $logo]);
            $newBid = (int)$db->lastInsertId();
            SeoSyncService::onBrandSaved($db, $newBid, ['name' => $name, 'logo_path' => $logo]);
            $successMsg = 'Brand added & SEO synced successfully.';
        } else {
            $errorMsg = 'Brand name and logo are required.';
        }
    }

    // ─── SEO Admin Actions
    if (str_starts_with($action, 'seo_')) {
        $seoRes = handleSeoAdminAction($db, $action);
        if ($seoRes['ok']) {
            $successMsg = $seoRes['msg'];
        } else {
            $errorMsg = $seoRes['msg'] ?: 'SEO action failed.';
        }
    }

    // ─── Change password
    if ($action === 'change_password') {
        $currentPw = $_POST['current_password'] ?? '';
        $newPw     = $_POST['new_password']     ?? '';
        $confirmPw = $_POST['confirm_password'] ?? '';

        if ($newPw !== $confirmPw) {
            $errorMsg = 'New passwords do not match.';
        } else {
            $res = updateAdminPassword($db, (int)($_SESSION['admin_id'] ?? 0), (string)$currentPw, (string)$newPw);
            if ($res['ok']) {
                $successMsg = 'Password changed successfully.';
            } else {
                $errorMsg = $res['error'] . '.';
            }
        }
    }

    // Reload data after mutations then redirect to avoid re-submit on refresh
    if (!$errorMsg) {
        header('Location: dashboard.php' . ($successMsg ? '?msg=' . urlencode($successMsg) : ''));
        exit;
    }

    // On error, reload data
    $products = $db->query('SELECT * FROM products ORDER BY created_at DESC')->fetchAll();
    $brands   = $db->query('SELECT * FROM brands ORDER BY created_at DESC')->fetchAll();
}

// Show flash success from redirect
if (!$successMsg && !empty($_GET['msg'])) {
    $successMsg = htmlspecialchars($_GET['msg']);
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard — Plums &amp; Pearls</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
            --navy: #0f182b;
            --navy2: #1a2a44;
            --coral: #ff6f61;
            --coral2: #fa5546;
            --border: rgba(255,255,255,0.1);
            --text: rgba(255,255,255,0.85);
            --muted: rgba(255,255,255,0.45);
            --success-bg: rgba(80,200,120,0.15);
            --success-border: rgba(80,200,120,0.35);
            --success-color: #6fcf97;
            --error-bg: rgba(255,80,80,0.15);
            --error-border: rgba(255,80,80,0.3);
            --error-color: #ff8a8a;
        }

        body {
            font-family: 'Outfit', sans-serif;
            background: var(--navy);
            color: var(--text);
            min-height: 100vh;
        }

        /* ── Top Bar ── */
        .topbar {
            background: var(--navy2);
            border-bottom: 1px solid var(--border);
            padding: 1rem 2rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .topbar h1 { font-size: 1.25rem; color: #fff; }
        .topbar span { color: var(--muted); font-size: 0.9rem; }
        .logout-btn {
            background: rgba(255,111,97,0.15);
            border: 1px solid rgba(255,111,97,0.3);
            color: var(--coral);
            border-radius: 8px;
            padding: 0.45rem 1rem;
            font-family: inherit;
            font-size: 0.9rem;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.2s;
        }
        .logout-btn:hover { background: var(--coral); color: #fff; }

        /* ── Layout ── */
        .container { max-width: 1100px; margin: 0 auto; padding: 2rem; }

        /* ── Flash messages ── */
        .flash {
            border-radius: 10px;
            padding: 0.85rem 1.25rem;
            margin-bottom: 1.5rem;
            font-size: 0.95rem;
        }
        .flash.success { background: var(--success-bg); border: 1px solid var(--success-border); color: var(--success-color); }
        .flash.error   { background: var(--error-bg);   border: 1px solid var(--error-border);   color: var(--error-color); }

        /* ── Stats row ── */
        .stats-row { display: flex; gap: 1.5rem; margin-bottom: 2.5rem; }
        .stat-card {
            flex: 1;
            background: rgba(255,255,255,0.04);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 1.5rem 2rem;
        }
        .stat-card small { color: var(--muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em; }
        .stat-card strong { display: block; font-size: 2.5rem; font-weight: 700; color: var(--coral); }

        /* ── Tabs ── */
        .tabs { display: flex; gap: 0.5rem; margin-bottom: 2rem; flex-wrap: wrap; }
        .tab-btn {
            padding: 0.6rem 1.5rem;
            border-radius: 9999px;
            border: 1px solid var(--border);
            background: transparent;
            color: var(--muted);
            font-family: inherit;
            font-size: 0.95rem;
            cursor: pointer;
            transition: all 0.2s;
        }
        .tab-btn.active, .tab-btn:hover { background: var(--coral); border-color: var(--coral); color: #fff; }

        .tab-panel { display: none; }
        .tab-panel.active { display: block; }

        /* ── Section header ── */
        .section-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 1.5rem;
        }
        .section-header h2 { font-size: 1.35rem; color: #fff; }

        /* ── Add Form (collapsible) ── */
        .add-form-wrap {
            background: rgba(255,255,255,0.04);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 1.75rem;
            margin-bottom: 2rem;
        }
        .add-form-wrap h3 { font-size: 1rem; margin-bottom: 1.25rem; color: var(--coral); }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group.full { grid-column: 1 / -1; }
        label { font-size: 0.82rem; color: var(--muted); letter-spacing: 0.05em; }
        input[type="text"], input[type="password"], input[type="file"], select, textarea {
            background: rgba(255,255,255,0.07);
            border: 1px solid var(--border);
            border-radius: 10px;
            color: #fff;
            padding: 0.75rem 1rem;
            font-family: inherit;
            font-size: 0.95rem;
            width: 100%;
            outline: none;
            transition: border-color 0.2s;
        }
        textarea { resize: vertical; height: 80px; }
        input:focus, select:focus, textarea:focus { border-color: var(--coral); }
        select option { background: var(--navy2); }
        .btn-submit {
            margin-top: 0.75rem;
            padding: 0.75rem 2rem;
            background: linear-gradient(135deg, var(--coral), var(--coral2));
            color: #fff;
            border: none;
            border-radius: 10px;
            font-family: inherit;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: opacity 0.2s, transform 0.2s;
        }
        .btn-submit:hover { opacity: 0.9; transform: translateY(-2px); }

        /* ── Data Table ── */
        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th {
            text-align: left;
            padding: 0.75rem 1rem;
            font-size: 0.78rem;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--muted);
            border-bottom: 1px solid var(--border);
        }
        .data-table td {
            padding: 1rem;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            font-size: 0.95rem;
            vertical-align: middle;
        }
        .data-table tr:hover td { background: rgba(255,255,255,0.03); }
        .thumb {
            width: 52px; height: 52px;
            object-fit: contain;
            border-radius: 8px;
            background: rgba(255,255,255,0.06);
            padding: 4px;
        }
        .badge {
            display: inline-block;
            padding: 0.25rem 0.65rem;
            background: rgba(255,111,97,0.15);
            color: var(--coral);
            border-radius: 9999px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .btn-delete {
            background: rgba(255,80,80,0.12);
            border: 1px solid rgba(255,80,80,0.25);
            color: #ff8a8a;
            border-radius: 8px;
            padding: 0.4rem 0.85rem;
            font-family: inherit;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s;
        }
        .btn-delete:hover { background: rgba(255,80,80,0.25); }
        .btn-edit {
            background: rgba(111,207,151,0.12);
            border: 1px solid rgba(111,207,151,0.25);
            color: #6fcf97;
            border-radius: 8px;
            padding: 0.4rem 0.85rem;
            font-family: inherit;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s;
        }
        .btn-edit:hover { background: rgba(111,207,151,0.25); }
        .empty { color: var(--muted); text-align: center; padding: 3rem 0; font-size: 0.95rem; }

        /* ── Brands grid ── */
        .brands-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 1rem; }
        .brand-tile {
            background: rgba(255,255,255,0.04);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.25rem;
            text-align: center;
            position: relative;
        }
        .brand-tile img { width: 60px; height: 40px; object-fit: contain; filter: brightness(0) invert(0.8); }
        .brand-tile p { margin-top: 0.5rem; font-size: 0.85rem; color: var(--muted); }
        .brand-tile form { margin-top: 0.6rem; }

        /* ── Password change form ── */
        .pw-form-grid { display: grid; grid-template-columns: 1fr; gap: 1rem; max-width: 440px; }
    </style>
</head>
<body>

<div class="topbar">
    <h1>Plums &amp; Pearls &nbsp;<span>Admin</span></h1>
    <a href="logout.php" class="logout-btn">Sign Out</a>
</div>

<div class="container">

    <?php if ($successMsg): ?>
        <div class="flash success"><?= htmlspecialchars($successMsg) ?></div>
    <?php endif; ?>
    <?php if ($errorMsg): ?>
        <div class="flash error"><?= htmlspecialchars($errorMsg) ?></div>
    <?php endif; ?>

    <!-- Stats -->
    <div class="stats-row">
        <div class="stat-card">
            <small>Total Products</small>
            <strong><?= count($products) ?></strong>
        </div>
        <div class="stat-card">
            <small>Total Brands</small>
            <strong><?= count($brands) ?></strong>
        </div>
        <div class="stat-card">
            <small>Categories</small>
            <strong><?= count($categories) ?></strong>
        </div>
    </div>

    <!-- Tabs -->
    <div class="tabs">
        <button class="tab-btn active" onclick="switchTab('products', this)">📦 Products</button>
        <button class="tab-btn" onclick="switchTab('brands', this)">🏷️ Brands</button>
        <button class="tab-btn" onclick="switchTab('seo', this)">🔍 SEO Engine</button>
        <button class="tab-btn" onclick="switchTab('security', this)">🔐 Security</button>
    </div>

    <!-- ── Products Tab ── -->
    <div class="tab-panel active" id="tab-products">
        <div class="section-header">
            <h2>Products</h2>
        </div>

        <!-- Add Product Form -->
        <div class="add-form-wrap">
            <h3>+ Add New Product</h3>
            <form method="POST" enctype="multipart/form-data">
                <input type="hidden" name="_action" value="add_product">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Product Name *</label>
                        <input type="text" name="name" required placeholder="e.g. Smart Switches">
                    </div>
                    <div class="form-group">
                        <label>Category *</label>
                        <input type="text" list="category-options" name="category" required placeholder="Select or type a custom category..." autocomplete="off">
                        <datalist id="category-options">
                            <?php foreach ($categories as $cat): ?>
                                <option value="<?= htmlspecialchars($cat) ?>"></option>
                            <?php endforeach; ?>
                        </datalist>
                    </div>
                    <div class="form-group full">
                        <label>Description</label>
                        <textarea name="description" placeholder="Short description shown on the product card..."></textarea>
                    </div>
                    <div class="form-group full">
                        <label>Product Image * (JPG, PNG, WebP — max 5MB)</label>
                        <input type="file" name="image" accept="image/*" required>
                    </div>
                </div>
                <button type="submit" class="btn-submit">Add Product</button>
            </form>
        </div>

        <!-- Products Table -->
        <?php if (empty($products)): ?>
            <p class="empty">No products yet. Add your first product above.</p>
        <?php else: ?>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Added</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
            <?php foreach ($products as $p): ?>
                <tr>
                    <td><img class="thumb" src="../prd/<?= htmlspecialchars(basename($p['image_path'])) ?>" alt="<?= htmlspecialchars($p['name']) ?>"></td>
                    <td><?= htmlspecialchars($p['name']) ?></td>
                    <td><span class="badge"><?= htmlspecialchars($p['category']) ?></span></td>
                    <td><?= htmlspecialchars(substr($p['description'], 0, 60)) ?>…</td>
                    <td><?= date('d M Y', strtotime($p['created_at'])) ?></td>
                    <td>
                        <div style="display: flex; gap: 0.5rem;">
                            <button
                                type="button"
                                class="btn-edit"
                                data-id="<?= (int)$p['id'] ?>"
                                data-name="<?= htmlspecialchars((string)$p['name'], ENT_QUOTES, 'UTF-8') ?>"
                                data-category="<?= htmlspecialchars((string)$p['category'], ENT_QUOTES, 'UTF-8') ?>"
                                data-description="<?= htmlspecialchars((string)$p['description'], ENT_QUOTES, 'UTF-8') ?>"
                                data-seo-title="<?= htmlspecialchars((string)($p['seo_title'] ?? ''), ENT_QUOTES, 'UTF-8') ?>"
                                data-seo-description="<?= htmlspecialchars((string)($p['seo_description'] ?? ''), ENT_QUOTES, 'UTF-8') ?>"
                                data-mpn="<?= htmlspecialchars((string)($p['manufacturer_part_number'] ?? ''), ENT_QUOTES, 'UTF-8') ?>"
                                onclick="openEditModal(this)"
                            >Edit</button>
                            <form method="POST" onsubmit="return confirm('Delete this product?')">
                                <input type="hidden" name="_action" value="delete_product">
                                <input type="hidden" name="id" value="<?= $p['id'] ?>">
                                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
                                <button type="submit" class="btn-delete">Delete</button>
                            </form>
                        </div>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
        <?php endif; ?>
    </div>

    <!-- ── Brands Tab ── -->
    <div class="tab-panel" id="tab-brands">
        <div class="section-header">
            <h2>Brands</h2>
        </div>

        <!-- Add Brand Form -->
        <div class="add-form-wrap">
            <h3>+ Add New Brand</h3>
            <form method="POST" enctype="multipart/form-data">
                <input type="hidden" name="_action" value="add_brand">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Brand Name *</label>
                        <input type="text" name="name" required placeholder="e.g. Schneider Electric">
                    </div>
                    <div class="form-group">
                        <label>Brand Logo * (PNG recommended — max 5MB)</label>
                        <input type="file" name="logo" accept="image/*" required>
                    </div>
                </div>
                <button type="submit" class="btn-submit">Add Brand</button>
            </form>
        </div>

        <!-- Brands Grid -->
        <?php if (empty($brands)): ?>
            <p class="empty">No brands yet. Add your first brand above.</p>
        <?php else: ?>
        <div class="brands-grid">
            <?php foreach ($brands as $b): ?>
            <div class="brand-tile">
                <img src="../bnd/<?= htmlspecialchars(basename($b['logo_path'])) ?>" alt="<?= htmlspecialchars($b['name']) ?>">
                <p><?= htmlspecialchars($b['name']) ?></p>
                <form method="POST" onsubmit="return confirm('Remove this brand?')">
                    <input type="hidden" name="_action" value="delete_brand">
                    <input type="hidden" name="id" value="<?= $b['id'] ?>">
                    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
                    <button type="submit" class="btn-delete">Remove</button>
                </form>
            </div>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>
    </div>

    <!-- ── SEO Engine Tab ── -->
    <div class="tab-panel" id="tab-seo">
        <?php renderSeoDashboardPanel($db, $csrf, $products); ?>
    </div>

    <!-- ── Security Tab ── -->
    <div class="tab-panel" id="tab-security">
        <div class="section-header">
            <h2>Security</h2>
        </div>

        <div class="add-form-wrap">
            <h3>🔑 Change Password</h3>
            <form method="POST">
                <input type="hidden" name="_action" value="change_password">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
                <div class="pw-form-grid">
                    <div class="form-group">
                        <label>Current Password *</label>
                        <input type="password" name="current_password" required autocomplete="current-password">
                    </div>
                    <div class="form-group">
                        <label>New Password * (min. 8 characters)</label>
                        <input type="password" name="new_password" required minlength="8" autocomplete="new-password">
                    </div>
                    <div class="form-group">
                        <label>Confirm New Password *</label>
                        <input type="password" name="confirm_password" required minlength="8" autocomplete="new-password">
                    </div>
                </div>
                <button type="submit" class="btn-submit">Change Password</button>
            </form>
        </div>
    </div>

</div>

<!-- ── Edit Product Modal ── -->
<div id="editModal" style="display: none; position: fixed; inset: 0; background: rgba(15,24,43,0.8); backdrop-filter: blur(5px); z-index: 999; align-items: center; justify-content: center;">
    <div class="add-form-wrap" style="width: 100%; max-width: 600px; background: var(--navy); border: 1px solid var(--border); box-shadow: 0 20px 40px rgba(0,0,0,0.5); position: relative;">
        <button type="button" onclick="closeEditModal()" style="position: absolute; top: 1rem; right: 1rem; background: transparent; border: none; color: var(--muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
        <h3>✏️ Edit Product</h3>
        <form method="POST" enctype="multipart/form-data">
            <input type="hidden" name="_action" value="edit_product">
            <input type="hidden" name="id" id="edit_id" value="">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf) ?>">
            
            <div class="form-grid">
                <div class="form-group">
                    <label>Product Name *</label>
                    <input type="text" name="name" id="edit_name" required>
                </div>
                <div class="form-group">
                    <label>Category *</label>
                    <input type="text" list="category-options-edit" name="category" id="edit_category" required autocomplete="off">
                    <datalist id="category-options-edit">
                        <?php foreach ($categories as $cat): ?>
                            <option value="<?= htmlspecialchars($cat) ?>"></option>
                        <?php endforeach; ?>
                    </datalist>
                </div>
                <div class="form-group full">
                    <label>Description</label>
                    <textarea name="description" id="edit_description"></textarea>
                </div>
                <div class="form-group full">
                    <label>New Image (Leave blank to keep current image)</label>
                    <input type="file" name="image" accept="image/*">
                </div>
                <div class="form-group">
                    <label>Verified Manufacturer Part Number (MPN, optional)</label>
                    <input type="text" name="manufacturer_part_number" id="edit_mpn" placeholder="Exact OEM MPN">
                </div>
                <div class="form-group">
                    <label>SEO Title Override (optional, auto if blank)</label>
                    <input type="text" name="seo_title" id="edit_seo_title" placeholder="Auto-generated by default">
                </div>
                <div class="form-group full">
                    <label>SEO Meta Description Override (optional)</label>
                    <textarea name="seo_description" id="edit_seo_description" placeholder="Auto-generated if left blank..."></textarea>
                </div>
                <div class="form-group full">
                    <label style="display:flex;align-items:center;gap:0.5rem;">
                        <input type="checkbox" name="reset_seo_auto" value="1" style="width:auto;">
                        Reset SEO overrides back to automatic generation
                    </label>
                </div>
            </div>
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button type="submit" class="btn-submit" style="flex: 1;">Save Changes</button>
                <button type="button" class="btn-submit" onclick="closeEditModal()" style="flex: 1; background: transparent; border: 1px solid var(--border); color: #fff;">Cancel</button>
            </div>
        </form>
    </div>
</div>

<script>
    function switchTab(tabId, btn) {
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.getElementById('tab-' + tabId).classList.add('active');
        btn.classList.add('active');
        // Save state
        localStorage.setItem('adminTab', tabId);
    }

    function openEditModal(btn) {
        const d = btn.dataset;
        document.getElementById('edit_id').value = d.id || '';
        document.getElementById('edit_name').value = d.name || '';
        document.getElementById('edit_category').value = d.category || '';
        document.getElementById('edit_description').value = d.description || '';
        document.getElementById('edit_mpn').value = d.mpn || '';
        document.getElementById('edit_seo_title').value = d.seoTitle || '';
        document.getElementById('edit_seo_description').value = d.seoDescription || '';
        document.getElementById('editModal').style.display = 'flex';
    }

    function closeEditModal() {
        document.getElementById('editModal').style.display = 'none';
        document.getElementById('edit_id').value = '';
    }

    // Restore tab
    const saved = localStorage.getItem('adminTab');
    if (saved) {
        // Find button that switches to this tab
        const btns = document.querySelectorAll('.tab-btn');
        for (let b of btns) {
            if(b.getAttribute('onclick').includes("'" + saved + "'")) {
                switchTab(saved, b);
                break;
            }
        }
    }

    // Remove flash messages after 4 seconds
    setTimeout(() => {
        document.querySelectorAll('.flash').forEach(f => f.style.display = 'none');
    }, 4000);
</script>

</body>
</html>
