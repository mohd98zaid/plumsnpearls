<?php
// ============================================================
// api/seo.php — Public Telemetry Beacon Endpoint
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/services/SeoEventService.php';

$action = trim((string)($_GET['action'] ?? $_POST['action'] ?? ''));
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'event' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $json = json_decode((string)$raw, true);
    $db = null;
    try {
        $db = getDB();
    } catch (\Throwable $e) {
        $db = null;
    }
    $ok = is_array($json) && SeoEventService::recordConversion($db, $json);
    sendJSON(['ok' => $ok], $ok ? 202 : 400);
}

sendJSON(['error' => 'Forbidden'], 403);
