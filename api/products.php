<?php
// ============================================================
// api/products.php — CRUD for products
// GET    /api/products.php         → list all products
// POST   /api/products.php         → add a product (admin only)
// DELETE /api/products.php?id=X    → delete product (admin only)
// ============================================================
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

// ── GET: Public — list all products OR fetch single product ──
if ($method === 'GET') {
    $db   = getDB();
    if (isset($_GET['id'])) {
        $id = (int) $_GET['id'];
        $stmt = $db->prepare('SELECT * FROM products WHERE id = ?');
        $stmt->execute([$id]);
        $product = $stmt->fetch();
        if ($product) {
            sendJSON($product);
        } else {
            sendJSON(['error' => 'Product not found'], 404);
        }
    } else {
        $stmt = $db->query('SELECT * FROM products ORDER BY created_at DESC');
        sendJSON($stmt->fetchAll());
    }
}

// ── POST: Admin only — add a product ────────────────────────
if ($method === 'POST') {
    authRequired();
    $name        = trim($_POST['name']        ?? '');
    $category    = trim($_POST['category']    ?? '');
    $description = trim($_POST['description'] ?? '');

    if (!$name || !$category) {
        sendJSON(['error' => 'Name and category are required'], 400);
    }

    // Handle image upload
    if (empty($_FILES['image']['tmp_name'])) {
        sendJSON(['error' => 'Product image is required'], 400);
    }

    require_once __DIR__ . '/upload.php';
    $imagePath = handleUpload($_FILES['image'], UPLOAD_DIR_PRODUCTS);

    $db   = getDB();
    $stmt = $db->prepare(
        'INSERT INTO products (name, category, description, image_path) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$name, $category, $description, $imagePath]);

    sendJSON(['success' => true, 'id' => $db->lastInsertId()], 201);
}

// ── DELETE: Admin only — delete a product ───────────────────
if ($method === 'DELETE') {
    authRequired();
    $id = (int) ($_GET['id'] ?? 0);
    if (!$id) sendJSON(['error' => 'Invalid ID'], 400);

    $db   = getDB();
    // Get image path to delete file too
    $stmt = $db->prepare('SELECT image_path FROM products WHERE id = ?');
    $stmt->execute([$id]);
    $row  = $stmt->fetch();

    if ($row) {
        $fullPath = __DIR__ . '/' . UPLOAD_DIR_PRODUCTS . basename($row['image_path']);
        if (file_exists($fullPath)) unlink($fullPath);
        $db->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
    }

    sendJSON(['success' => true]);
}

sendJSON(['error' => 'Method not allowed'], 405);
