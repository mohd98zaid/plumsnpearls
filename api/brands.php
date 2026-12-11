<?php
// ============================================================
// api/brands.php — CRUD for Brands (Web & Mobile)
// GET    /api/brands.php         → list all brands
// POST   /api/brands.php         → add or edit a brand (admin only)
// DELETE /api/brands.php?id=X    → delete brand (admin only)
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/SeoSyncService.php';

$method = $_SERVER['REQUEST_METHOD'];

// ── GET: Public — list all brands ───────────────────────────
if ($method === 'GET') {
    $db = getDB();
    $hasStatus = CatalogService::tableHasColumn($db, 'brands', 'publication_status');
    $sql = $hasStatus
        ? "SELECT * FROM brands WHERE publication_status = 'published' ORDER BY created_at DESC"
        : 'SELECT * FROM brands ORDER BY created_at DESC';
    $stmt = $db->query($sql);
    sendJSON($stmt->fetchAll());
}

// ── POST: Admin only — Add or Edit Brand ─────────────────────
if ($method === 'POST') {
    authRequired();
    $id   = (int) ($_POST['id'] ?? $_GET['id'] ?? 0);
    $name = trim($_POST['name'] ?? '');

    if (!$name) {
        sendJSON(['error' => 'Brand name is required'], 400);
    }

    $db = getDB();

    // ── EDIT BRAND ──
    if ($id > 0) {
        $stmt = $db->prepare('SELECT logo_path FROM brands WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();

        if (!$existing) {
            sendJSON(['error' => 'Brand not found'], 404);
        }

        if (!empty($_FILES['logo']['tmp_name'])) {
            require_once __DIR__ . '/upload.php';
            $logoPath = handleUpload($_FILES['logo'], UPLOAD_DIR_BRANDS);

            $stmt = $db->prepare('UPDATE brands SET name = ?, logo_path = ? WHERE id = ?');
            $stmt->execute([$name, $logoPath, $id]);

            if (!empty($existing['logo_path']) && $existing['logo_path'] !== $logoPath) {
                deleteAssetFile(UPLOAD_DIR_BRANDS, (string)$existing['logo_path']);
            }
        } else {
            $stmt = $db->prepare('UPDATE brands SET name = ? WHERE id = ?');
            $stmt->execute([$name, $id]);
        }

        SeoSyncService::onBrandSaved($db, $id, ['name' => $name, 'logo_path' => $logoPath ?? ($existing['logo_path'] ?? '')]);

        sendJSON(['success' => true, 'message' => 'Brand updated successfully', 'id' => $id]);
    }

    // ── ADD NEW BRAND ──
    if (empty($_FILES['logo']['tmp_name'])) {
        sendJSON(['error' => 'Brand logo is required'], 400);
    }

    require_once __DIR__ . '/upload.php';
    $logoPath = handleUpload($_FILES['logo'], UPLOAD_DIR_BRANDS);

    $stmt = $db->prepare('INSERT INTO brands (name, logo_path) VALUES (?, ?)');
    $stmt->execute([$name, $logoPath]);
    $newBrandId = (int)$db->lastInsertId();

    SeoSyncService::onBrandSaved($db, $newBrandId, ['name' => $name, 'logo_path' => $logoPath]);

    sendJSON(['success' => true, 'message' => 'Brand added successfully', 'id' => $newBrandId], 201);
}

// ── DELETE: Admin only — Delete Brand ───────────────────────
if ($method === 'DELETE' || ($method === 'POST' && ($_POST['_method'] ?? '') === 'DELETE')) {
    authRequired();
    $id = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);
    if (!$id) sendJSON(['error' => 'Invalid ID'], 400);

    $db   = getDB();
    $stmt = $db->prepare('SELECT name, logo_path FROM brands WHERE id = ?');
    $stmt->execute([$id]);
    $row  = $stmt->fetch();

    if ($row) {
        $db->prepare('DELETE FROM brands WHERE id = ?')->execute([$id]);
        deleteAssetFile(UPLOAD_DIR_BRANDS, (string)$row['logo_path']);
        SeoSyncService::onBrandDeleted($db, $id, $row['name'] ?? null);
    }

    sendJSON(['success' => true, 'message' => 'Brand deleted successfully', 'id' => $id]);
}

sendJSON(['error' => 'Method not allowed'], 405);
