<?php
// ============================================================
// api/brands.php — CRUD for brands
// GET    /api/brands.php        → list all brands
// POST   /api/brands.php        → add a brand (admin only)
// DELETE /api/brands.php?id=X   → delete brand (admin only)
// ============================================================
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

// ── GET: Public — list all brands ───────────────────────────
if ($method === 'GET') {
    $db   = getDB();
    $stmt = $db->query('SELECT * FROM brands ORDER BY created_at DESC');
    sendJSON($stmt->fetchAll());
}

// ── POST: Admin only — add a brand ──────────────────────────
if ($method === 'POST') {
    authRequired();
    $name = trim($_POST['name'] ?? '');

    if (!$name) {
        sendJSON(['error' => 'Brand name is required'], 400);
    }

    if (empty($_FILES['logo']['tmp_name'])) {
        sendJSON(['error' => 'Brand logo is required'], 400);
    }

    require_once __DIR__ . '/upload.php';
    $logoPath = handleUpload($_FILES['logo'], UPLOAD_DIR_BRANDS);

    $db   = getDB();
    $stmt = $db->prepare('INSERT INTO brands (name, logo_path) VALUES (?, ?)');
    $stmt->execute([$name, $logoPath]);

    sendJSON(['success' => true, 'id' => $db->lastInsertId()], 201);
}

// ── DELETE: Admin only — delete a brand ─────────────────────
if ($method === 'DELETE') {
    authRequired();
    $id = (int) ($_GET['id'] ?? 0);
    if (!$id) sendJSON(['error' => 'Invalid ID'], 400);

    $db   = getDB();
    $stmt = $db->prepare('SELECT logo_path FROM brands WHERE id = ?');
    $stmt->execute([$id]);
    $row  = $stmt->fetch();

    if ($row) {
        $fullPath = __DIR__ . '/' . UPLOAD_DIR_BRANDS . basename($row['logo_path']);
        if (file_exists($fullPath)) unlink($fullPath);
        $db->prepare('DELETE FROM brands WHERE id = ?')->execute([$id]);
    }

    sendJSON(['success' => true]);
}

sendJSON(['error' => 'Method not allowed'], 405);
