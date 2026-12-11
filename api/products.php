<?php
// ============================================================
// api/products.php — Public Read-Only Products Endpoint
// GET /api/products.php         -> list all products (?category=X, ?q=search)
// GET /api/products.php?id=X    -> fetch single product
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/CatalogService.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method !== 'GET') {
    sendJSON(['error' => 'Forbidden: public read-only catalog API'], 403);
}

$db = getDB();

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
    }
    sendJSON(['error' => 'Product not found'], 404);
}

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
