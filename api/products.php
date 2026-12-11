<?php
// ============================================================
// api/products.php — Full CRUD for Products (Web & Mobile)
// GET    /api/products.php                → list all products (supports ?category=X, ?q=search)
// GET    /api/products.php?id=X           → fetch single product
// POST   /api/products.php                → add or edit a product (admin only)
// DELETE /api/products.php?id=X           → delete product (admin only)
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/SeoSyncService.php';

$method = $_SERVER['REQUEST_METHOD'];

// ── GET: Public — list all products OR fetch single product ──
if ($method === 'GET') {
    $db = getDB();

    // Fetch single product
    if (isset($_GET['id'])) {
        $id = (int) $_GET['id'];
        $hasDeleted = CatalogService::tableHasColumn($db, 'products', 'deleted_at');
        $hasStatus  = CatalogService::tableHasColumn($db, 'products', 'publication_status');
        $sql = 'SELECT * FROM products WHERE id = ?';
        if ($hasStatus)  $sql .= " AND publication_status = 'published'";
        if ($hasDeleted) $sql .= ' AND deleted_at IS NULL';
        $stmt = $db->prepare($sql);
        $stmt->execute([$id]);
        $product = $stmt->fetch();
        if ($product) {
            sendJSON($product);
        } else {
            sendJSON(['error' => 'Product not found'], 404);
        }
    }

    // Filter by category or search query
    $category = trim($_GET['category'] ?? '');
    $query    = trim($_GET['q'] ?? '');

    $sql = 'SELECT * FROM products WHERE 1=1';
    if (CatalogService::tableHasColumn($db, 'products', 'publication_status')) {
        $sql .= " AND publication_status = 'published'";
    }
    if (CatalogService::tableHasColumn($db, 'products', 'deleted_at')) {
        $sql .= ' AND deleted_at IS NULL';
    }
    $params = [];

    if ($category !== '' && strtolower($category) !== 'all') {
        $sql .= ' AND category = ?';
        $params[] = $category;
    }

    if ($query !== '') {
        $sql .= ' AND (name LIKE ? OR description LIKE ?)';
        $params[] = '%' . $query . '%';
        $params[] = '%' . $query . '%';
    }

    $sql .= ' ORDER BY created_at DESC';
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    sendJSON($stmt->fetchAll());
}

// ── POST: Admin only — Add OR Edit a Product ─────────────────
if ($method === 'POST') {
    authRequired();

    $id          = (int) ($_POST['id'] ?? $_GET['id'] ?? 0);
    $name        = trim($_POST['name']        ?? '');
    $category    = trim($_POST['category']    ?? '');
    $description = trim($_POST['description'] ?? '');

    if (!$name || !$category) {
        sendJSON(['error' => 'Name and category are required'], 400);
    }

    $db = getDB();

    // ── EDIT EXISTING PRODUCT ──
    if ($id > 0) {
        $stmt = $db->prepare('SELECT image_path FROM products WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();

        if (!$existing) {
            sendJSON(['error' => 'Product to edit does not exist'], 404);
        }

        // Upload new image & commit DB first before deleting old file
        $imagePath = null;
        if (!empty($_FILES['image']['tmp_name'])) {
            require_once __DIR__ . '/upload.php';
            $imagePath = handleUpload($_FILES['image'], UPLOAD_DIR_PRODUCTS);

            $stmt = $db->prepare(
                'UPDATE products SET name = ?, category = ?, description = ?, image_path = ? WHERE id = ?'
            );
            $stmt->execute([$name, $category, $description, $imagePath, $id]);

            if (!empty($existing['image_path']) && $existing['image_path'] !== $imagePath) {
                deleteAssetFile(UPLOAD_DIR_PRODUCTS, (string)$existing['image_path']);
            }
        } else {
            $stmt = $db->prepare(
                'UPDATE products SET name = ?, category = ?, description = ? WHERE id = ?'
            );
            $stmt->execute([$name, $category, $description, $id]);
        }

        SeoSyncService::onProductSaved($db, $id, [
            'name'        => $name,
            'category'    => $category,
            'description' => $description,
            'image_path'  => $imagePath ?? ($existing['image_path'] ?? ''),
        ]);

        sendJSON(['success' => true, 'message' => 'Product updated successfully', 'id' => $id]);
    }

    // ── ADD NEW PRODUCT ──
    if (empty($_FILES['image']['tmp_name'])) {
        sendJSON(['error' => 'Product image is required for new products'], 400);
    }

    require_once __DIR__ . '/upload.php';
    $imagePath = handleUpload($_FILES['image'], UPLOAD_DIR_PRODUCTS);

    $stmt = $db->prepare(
        'INSERT INTO products (name, category, description, image_path) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$name, $category, $description, $imagePath]);
    $newId = (int)$db->lastInsertId();

    SeoSyncService::onProductSaved($db, $newId, [
        'name'        => $name,
        'category'    => $category,
        'description' => $description,
        'image_path'  => $imagePath,
    ]);

    sendJSON(['success' => true, 'message' => 'Product created successfully', 'id' => $newId], 201);
}

// ── DELETE: Admin only — Delete a Product ─────────────────────
if ($method === 'DELETE' || ($method === 'POST' && ($_POST['_method'] ?? '') === 'DELETE')) {
    authRequired();
    $id = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);
    if (!$id) sendJSON(['error' => 'Invalid ID'], 400);

    $db = getDB();
    $selCols = CatalogService::tableHasColumn($db, 'products', 'static_id')
        ? 'image_path, static_id'
        : 'image_path';
    $stmt = $db->prepare("SELECT {$selCols} FROM products WHERE id = ?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    if ($row) {
        $db->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
        deleteAssetFile(UPLOAD_DIR_PRODUCTS, (string)$row['image_path']);
        SeoSyncService::onProductDeleted($db, $id, $row['static_id'] ?? null);
    }

    sendJSON(['success' => true, 'message' => 'Product deleted successfully', 'id' => $id]);
}

sendJSON(['error' => 'Method not allowed'], 405);
