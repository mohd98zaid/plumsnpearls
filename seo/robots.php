<?php
// ============================================================
// Centralized Dynamic Robots.txt Engine
// Applies protected path Disallow rules consistently across EVERY named group.
// Training bots (GPTBot, ClaudeBot, Google-Extended) are independently configurable.
// ============================================================
require_once __DIR__ . '/../api/services/CatalogService.php';

$allowTraining = false;
if (is_file(__DIR__ . '/../api/config.php')) {
    require_once __DIR__ . '/../api/config.php';
    try {
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
        $db = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        if (CatalogService::tableExists($db, 'seo_settings')) {
            $stmt = $db->prepare('SELECT setting_value FROM seo_settings WHERE setting_key = ?');
            $stmt->execute(['allow_ai_training']);
            $val = $stmt->fetchColumn();
            if ($val !== false) {
                $allowTraining = ($val === '1' || strtolower((string)$val) === 'true');
            }
        }
    } catch (\Throwable $e) {
        // Use default cleanly
    }
}

$disallows = ['/admin/', '/api/', '/private/', '/tmp/', '/seo/', '/storage/'];
$disallowLines = implode("\n", array_map(fn($d) => "Disallow: {$d}", $disallows));

$searchBots = [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Applebot',
];

$trainingBots = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'];
$contentSignal = 'search=yes, ai-input=yes, ai-train=' . ($allowTraining ? 'yes' : 'no');

header('Content-Type: text/plain; charset=utf-8');
echo "# Robots.txt for Plums and Pearls FZE LLC\n";
echo "# Generated from centralized crawler policy\n\n";

foreach ($searchBots as $bot) {
    echo "User-agent: {$bot}\nAllow: /\n{$disallowLines}\nContent-Signal: {$contentSignal}\n\n";
}

foreach ($trainingBots as $bot) {
    echo "User-agent: {$bot}\nAllow: /\n{$disallowLines}\nContent-Signal: {$contentSignal}\n\n";
}

echo "User-agent: *\nAllow: /\n{$disallowLines}\nContent-Signal: {$contentSignal}\n\n";
echo "Sitemap: https://plumsnpearls.com/sitemap.xml\n";
