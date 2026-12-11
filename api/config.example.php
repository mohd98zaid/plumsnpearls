<?php
// ============================================================
// Database & Security Configuration Template
// Copy to api/config.php on Hostinger (never commit real secrets!)
// ============================================================

define('DB_HOST',    getenv('DB_HOST')    ?: 'localhost');
define('DB_NAME',    getenv('DB_NAME')    ?: 'your_database_name');
define('DB_USER',    getenv('DB_USER')    ?: 'your_database_user');
define('DB_PASS',    getenv('DB_PASS')    ?: 'your_database_password');
define('DB_CHARSET', 'utf8mb4');

// Dedicated 64+ hex char HMAC secret for signing API Bearer tokens
define('AUTH_SECRET', getenv('AUTH_SECRET') ?: 'CHANGE_ME_TO_A_RANDOM_64_CHAR_HEX_SECRET');

// Upload directories (relative to api/)
define('UPLOAD_DIR_PRODUCTS', '../prd/');
define('UPLOAD_DIR_BRANDS',   '../bnd/');

// Allowed image types
define('ALLOWED_TYPES', ['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
define('MAX_FILE_SIZE', 5 * 1024 * 1024); // 5MB
