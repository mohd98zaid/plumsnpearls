<?php
// ============================================================
// admin/seo_panel.php — Integrated SEO Management Module for Dashboard
// ============================================================
if (!defined('PNP_ADMIN_CONTEXT')) {
    http_response_code(403);
    exit('Forbidden');
}

require_once __DIR__ . '/../api/services/CacheService.php';
require_once __DIR__ . '/../api/services/CatalogService.php';
require_once __DIR__ . '/../api/services/IndexNowService.php';
require_once __DIR__ . '/../api/services/RedirectService.php';
require_once __DIR__ . '/../api/services/SeoEventService.php';
require_once __DIR__ . '/../api/services/SeoSyncService.php';

/**
 * Handles SEO-specific POST actions inside dashboard.php after CSRF check.
 */
function handleSeoAdminAction(PDO $db, string $action): array
{
    if ($action === 'seo_clear_cache') {
        $cleared = CacheService::invalidateAll();
        SeoSyncService::logEvent($db, 'admin_clear_cache', 'system', 'all', '/', 'verified', $cleared);
        return ['ok' => true, 'msg' => 'HTML, sitemap, and llms.txt caches invalidated.'];
    }

    if ($action === 'seo_flush_indexnow') {
        $res = IndexNowService::processQueue($db, 50);
        return [
            'ok'  => (bool)($res['ok'] ?? false),
            'msg' => ($res['ok'] ?? false)
                ? ('IndexNow processed: ' . (int)$res['submitted'] . ' URLs submitted.')
                : ('IndexNow status: ' . ($res['reason'] ?? $res['error'] ?? 'Not configured')),
        ];
    }

    if ($action === 'seo_save_settings') {
        if (!CatalogService::tableExists($db, 'seo_settings')) {
            return ['ok' => false, 'msg' => 'Run DB migration 001_seo_upgrade.sql before saving SEO settings.'];
        }
        $allowTrain = !empty($_POST['allow_ai_training']) ? '1' : '0';
        $indexNowKey = trim((string)($_POST['indexnow_key'] ?? ''));
        if ($indexNowKey !== '' && !preg_match('/^[a-zA-Z0-9-]{8,128}$/', $indexNowKey)) {
            return ['ok' => false, 'msg' => 'IndexNow key must be 8-128 alphanumeric/hyphen characters.'];
        }
        $up = $db->prepare('INSERT INTO seo_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');
        $up->execute(['allow_ai_training', $allowTrain]);
        $up->execute(['indexnow_key', $indexNowKey]);
        CacheService::invalidateAll();
        SeoSyncService::logEvent($db, 'seo_settings_updated', 'settings', 'crawler', '/robots.txt', 'verified', ['allow_ai_training' => $allowTrain]);
        return ['ok' => true, 'msg' => 'Crawler & IndexNow settings saved.'];
    }

    if ($action === 'seo_add_redirect') {
        if (!CatalogService::tableExists($db, 'seo_redirects')) {
            return ['ok' => false, 'msg' => 'seo_redirects table missing. Apply migration 001_seo_upgrade.sql.'];
        }
        $src = '/' . ltrim(trim((string)($_POST['source_path'] ?? '')), '/');
        $tgt = trim((string)($_POST['target_url'] ?? ''));
        $code = in_array((int)($_POST['status_code'] ?? 301), [301, 302], true) ? (int)$_POST['status_code'] : 301;
        if ($src === '/' || !RedirectService::isSafeTarget($tgt) || $src === $tgt) {
            return ['ok' => false, 'msg' => 'Invalid or unsafe redirect source/target URL.'];
        }
        $stmt = $db->prepare('INSERT INTO seo_redirects (source_path, target_url, status_code, active) VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE target_url=VALUES(target_url), status_code=VALUES(status_code), active=1');
        $stmt->execute([$src, $tgt, $code]);
        CacheService::invalidateBucket('html');
        SeoSyncService::logEvent($db, 'redirect_saved', 'redirect', $src, $src, 'verified', ['target' => $tgt, 'code' => $code]);
        return ['ok' => true, 'msg' => "Redirect saved ({$src} -> {$tgt})."];
    }

    if ($action === 'seo_delete_redirect') {
        $rid = (int)($_POST['redirect_id'] ?? 0);
        if ($rid > 0 && CatalogService::tableExists($db, 'seo_redirects')) {
            $db->prepare('DELETE FROM seo_redirects WHERE id = ?')->execute([$rid]);
            CacheService::invalidateBucket('html');
        }
        return ['ok' => true, 'msg' => 'Redirect deleted.'];
    }

    if ($action === 'seo_save_page_meta') {
        if (!CatalogService::tableExists($db, 'seo_page_metadata')) {
            return ['ok' => false, 'msg' => 'seo_page_metadata table missing. Apply migration 001_seo_upgrade.sql.'];
        }
        $route = '/' . ltrim(trim((string)($_POST['route_path'] ?? '/')), '/');
        if ($route === '') $route = '/';
        $reset = !empty($_POST['reset_auto']);
        if ($reset) {
            $db->prepare('DELETE FROM seo_page_metadata WHERE route_path = ?')->execute([$route]);
            CacheService::invalidateBucket('html');
            return ['ok' => true, 'msg' => "Reset {$route} back to automatic SEO generation."];
        }
        $title = substr(trim((string)($_POST['seo_title'] ?? '')), 0, 255);
        $desc  = substr(trim((string)($_POST['seo_description'] ?? '')), 0, 500);
        $robots = substr(trim((string)($_POST['robots'] ?? '')), 0, 120);
        $stmt = $db->prepare(
            'INSERT INTO seo_page_metadata (route_path, seo_title, seo_description, robots, is_auto) VALUES (?, ?, ?, ?, 0)
             ON DUPLICATE KEY UPDATE seo_title=VALUES(seo_title), seo_description=VALUES(seo_description), robots=VALUES(robots), is_auto=0'
        );
        $stmt->execute([$route, $title ?: null, $desc ?: null, $robots ?: null]);
        CacheService::invalidateBucket('html');
        SeoSyncService::logEvent($db, 'page_meta_override', 'page', $route, $route, 'verified');
        return ['ok' => true, 'msg' => "Saved custom SEO metadata for {$route}."];
    }

    if ($action === 'seo_generate_draft') {
        if (!CatalogService::tableExists($db, 'seo_ai_drafts')) {
            return ['ok' => false, 'msg' => 'seo_ai_drafts table missing. Apply migration 001_seo_upgrade.sql.'];
        }
        $pid = trim((string)($_POST['entity_id'] ?? ''));
        $item = CatalogService::findProductByIdOrSlug($db, $pid);
        if (!$item) {
            return ['ok' => false, 'msg' => 'Product not found for draft generation.'];
        }
        $draft = SeoEventService::generateDeterministicDraft($item);
        $db->prepare('INSERT INTO seo_ai_drafts (entity_type, entity_id, provider, draft_type, suggested_title, suggested_desc, suggested_body, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute(['product', $pid, $draft['provider'], 'metadata', $draft['suggested_title'], $draft['suggested_desc'], $draft['suggested_body'], 'pending_review']);
        return ['ok' => true, 'msg' => 'SEO content draft queued for administrator review.'];
    }

    return ['ok' => false, 'msg' => ''];
}

function renderSeoDashboardPanel(PDO $db, string $csrf, array $products): void
{
    $diag = SeoEventService::collectDiagnostics($db);
    $redirects = CatalogService::tableExists($db, 'seo_redirects')
        ? $db->query('SELECT * FROM seo_redirects ORDER BY id DESC LIMIT 30')->fetchAll()
        : [];
    $events = CatalogService::tableExists($db, 'seo_events')
        ? $db->query('SELECT * FROM seo_events ORDER BY id DESC LIMIT 20')->fetchAll()
        : [];
    $drafts = CatalogService::tableExists($db, 'seo_ai_drafts')
        ? $db->query('SELECT * FROM seo_ai_drafts ORDER BY id DESC LIMIT 15')->fetchAll()
        : [];
    $convCounts = CatalogService::tableExists($db, 'seo_conversion_events')
        ? $db->query('SELECT event_name, COUNT(*) cnt FROM seo_conversion_events GROUP BY event_name ORDER BY cnt DESC LIMIT 12')->fetchAll()
        : [];
    $allowTraining = '1';
    $indexNowKey = IndexNowService::getKey($db);
    if (CatalogService::tableExists($db, 'seo_settings')) {
        $stmt = $db->prepare('SELECT setting_value FROM seo_settings WHERE setting_key = ?');
        $stmt->execute(['allow_ai_training']);
        $v = $stmt->fetchColumn();
        if ($v !== false) $allowTraining = (string)$v;
    }
    ?>
    <div class="section-header">
        <h2>SEO, GEO &amp; Sync Engine</h2>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <form method="POST" style="display:inline;">
                <input type="hidden" name="_action" value="seo_clear_cache">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
                <button type="submit" class="btn-edit">Flush HTML &amp; Sitemap Cache</button>
            </form>
            <form method="POST" style="display:inline;">
                <input type="hidden" name="_action" value="seo_flush_indexnow">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
                <button type="submit" class="btn-edit">Run IndexNow Queue (<?= (int)$diag['indexnow_queue']['pending'] ?>)</button>
            </form>
        </div>
    </div>

    <div class="stats-row" style="flex-wrap:wrap;">
        <div class="stat-card">
            <small>Active Public Products</small>
            <strong><?= (int)$diag['active_products'] ?></strong>
        </div>
        <div class="stat-card">
            <small>Active Brands</small>
            <strong><?= (int)$diag['active_brands'] ?></strong>
        </div>
        <div class="stat-card">
            <small>Detected Metadata Warnings</small>
            <strong><?= (int)$diag['issues_count'] ?></strong>
        </div>
        <div class="stat-card">
            <small>IndexNow Queue (Pending / Submitted / Failed)</small>
            <strong style="font-size:1.4rem;margin-top:0.5rem;">
                <?= (int)$diag['indexnow_queue']['pending'] ?> / <?= (int)$diag['indexnow_queue']['submitted'] ?> / <?= (int)$diag['indexnow_queue']['failed'] ?>
            </strong>
        </div>
    </div>

    <!-- Crawler & IndexNow Settings -->
    <div class="add-form-wrap">
        <h3>Crawler Policy &amp; IndexNow Configuration</h3>
        <p style="font-size:0.85rem;color:var(--muted);margin-bottom:1rem;">
            Dynamic Sitemap: <a href="/sitemap.xml" target="_blank" style="color:var(--coral);">/sitemap.xml</a> ·
            Robots: <a href="/robots.txt" target="_blank" style="color:var(--coral);">/robots.txt</a> ·
            LLMs Directory: <a href="/llms.txt" target="_blank" style="color:var(--coral);">/llms.txt</a> ·
            Status: <span class="badge"><?= $diag['indexnow_configured'] ? 'Verified' : 'IndexNow Not Configured' ?></span>
        </p>
        <form method="POST">
            <input type="hidden" name="_action" value="seo_save_settings">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
            <div class="form-grid">
                <div class="form-group">
                    <label>IndexNow Domain Verification Key</label>
                    <input type="text" name="indexnow_key" value="<?= htmlspecialchars($indexNowKey, ENT_QUOTES, 'UTF-8') ?>" placeholder="Optional 8-128 hex/alphanumeric key">
                </div>
                <div class="form-group">
                    <label>AI Training Bots (GPTBot / ClaudeBot / Google-Extended)</label>
                    <select name="allow_ai_training">
                        <option value="1" <?= $allowTraining === '1' ? 'selected' : '' ?>>Allowed (Search + Training Allowed)</option>
                        <option value="0" <?= $allowTraining !== '1' ? 'selected' : '' ?>>Disallow Training Bots (Keep Search Bots Allowed)</option>
                    </select>
                </div>
            </div>
            <button type="submit" class="btn-submit">Save Crawler Settings</button>
        </form>
    </div>

    <!-- Page Metadata Override + Reset to Auto -->
    <div class="add-form-wrap">
        <h3>Page Metadata Override (Optional — Auto-Generated by Default)</h3>
        <form method="POST">
            <input type="hidden" name="_action" value="seo_save_page_meta">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
            <div class="form-grid">
                <div class="form-group">
                    <label>Canonical Route Path *</label>
                    <input type="text" name="route_path" required placeholder="/products or /brands/abb">
                </div>
                <div class="form-group">
                    <label>Robots Directive</label>
                    <input type="text" name="robots" placeholder="Leave blank for default indexable policy">
                </div>
                <div class="form-group full">
                    <label>Custom SEO Title</label>
                    <input type="text" name="seo_title" placeholder="Custom override title">
                </div>
                <div class="form-group full">
                    <label>Custom Meta Description</label>
                    <textarea name="seo_description" placeholder="Custom override description..."></textarea>
                </div>
            </div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
                <button type="submit" class="btn-submit">Save Metadata Override</button>
                <button type="submit" name="reset_auto" value="1" class="btn-delete" style="margin-top:0.75rem;">Reset Route to Automatic</button>
            </div>
        </form>
    </div>

    <!-- Redirect Manager -->
    <div class="add-form-wrap">
        <h3>Redirect Manager (301 / 302)</h3>
        <form method="POST" style="margin-bottom:1.25rem;">
            <input type="hidden" name="_action" value="seo_add_redirect">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
            <div class="form-grid">
                <div class="form-group">
                    <label>Source Path *</label>
                    <input type="text" name="source_path" required placeholder="/old-product-path">
                </div>
                <div class="form-group">
                    <label>Target Path / Canonical HTTPS URL *</label>
                    <input type="text" name="target_url" required placeholder="/product/s11">
                </div>
            </div>
            <button type="submit" class="btn-submit">Add Redirect</button>
        </form>
        <?php if (!empty($redirects)): ?>
        <table class="data-table">
            <thead><tr><th>Source</th><th>Target</th><th>Code</th><th>Hits</th><th>Action</th></tr></thead>
            <tbody>
            <?php foreach ($redirects as $r): ?>
                <tr>
                    <td><?= htmlspecialchars((string)$r['source_path'], ENT_QUOTES, 'UTF-8') ?></td>
                    <td><?= htmlspecialchars((string)$r['target_url'], ENT_QUOTES, 'UTF-8') ?></td>
                    <td><?= (int)$r['status_code'] ?></td>
                    <td><?= (int)$r['hits'] ?></td>
                    <td>
                        <form method="POST">
                            <input type="hidden" name="_action" value="seo_delete_redirect">
                            <input type="hidden" name="redirect_id" value="<?= (int)$r['id'] ?>">
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
                            <button type="submit" class="btn-delete">Delete</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
        <?php endif; ?>
    </div>

    <!-- Deterministic Metadata Drafts + Diagnostics -->
    <div class="add-form-wrap">
        <h3>SEO Content Drafts &amp; Procurement Telemetry</h3>
        <form method="POST" style="margin-bottom:1rem;display:flex;gap:0.75rem;align-items:flex-end;flex-wrap:wrap;">
            <input type="hidden" name="_action" value="seo_generate_draft">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
            <div class="form-group" style="min-width:260px;flex:1;">
                <label>Generate Factual SEO Draft for Product</label>
                <select name="entity_id">
                    <?php foreach (array_slice($products, 0, 50) as $p): $pid = $p['id'] ?? ''; if (!$pid) continue; ?>
                        <option value="<?= (int)$pid ?>"><?= htmlspecialchars((string)$p['name'], ENT_QUOTES, 'UTF-8') ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <button type="submit" class="btn-edit" style="height:44px;">Generate Draft</button>
        </form>

        <?php if (!empty($convCounts)): ?>
        <p style="font-size:0.85rem;color:var(--muted);margin-bottom:0.75rem;">Recorded Privacy-Safe Procurement Events:</p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem;">
            <?php foreach ($convCounts as $cv): ?>
                <span class="badge"><?= htmlspecialchars((string)$cv['event_name'], ENT_QUOTES, 'UTF-8') ?>: <?= (int)$cv['cnt'] ?></span>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>

        <?php if (!empty($diag['issues'])): ?>
        <table class="data-table">
            <thead><tr><th>Severity</th><th>Route</th><th>Diagnostic</th></tr></thead>
            <tbody>
            <?php foreach (array_slice($diag['issues'], 0, 12) as $iss): ?>
                <tr>
                    <td><span class="badge"><?= htmlspecialchars((string)$iss['severity'], ENT_QUOTES, 'UTF-8') ?></span></td>
                    <td><?= htmlspecialchars((string)$iss['route'], ENT_QUOTES, 'UTF-8') ?></td>
                    <td><?= htmlspecialchars((string)$iss['issue'], ENT_QUOTES, 'UTF-8') ?></td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
        <?php endif; ?>
    </div>

    <?php if (!empty($events)): ?>
    <div class="add-form-wrap">
        <h3>Recent SEO Sync Activity Logs</h3>
        <table class="data-table">
            <thead><tr><th>Event</th><th>Entity</th><th>Status</th><th>Time</th></tr></thead>
            <tbody>
            <?php foreach ($events as $ev): ?>
                <tr>
                    <td><?= htmlspecialchars((string)$ev['event_type'], ENT_QUOTES, 'UTF-8') ?></td>
                    <td><?= htmlspecialchars((string)($ev['route_path'] ?? $ev['entity_id'] ?? ''), ENT_QUOTES, 'UTF-8') ?></td>
                    <td><span class="badge"><?= htmlspecialchars((string)$ev['status'], ENT_QUOTES, 'UTF-8') ?></span></td>
                    <td><?= htmlspecialchars((string)$ev['created_at'], ENT_QUOTES, 'UTF-8') ?></td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
    <?php endif;
}
