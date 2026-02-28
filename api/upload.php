<?php
// ============================================================
// api/upload.php — Shared image upload handler
// ============================================================
require_once __DIR__ . '/config.php';

/**
 * Validate and move an uploaded image file.
 *
 * @param array  $file      The $_FILES entry for the upload.
 * @param string $uploadDir Relative path from the PROJECT ROOT (e.g. 'prd/' or 'bnd/').
 *                          Must match the constants UPLOAD_DIR_PRODUCTS / UPLOAD_DIR_BRANDS.
 * @return string  The generated filename (not full path) on success.
 *                 Calls sendJSON() with an error and exits on failure.
 */
function handleUpload(array $file, string $uploadDir): string {
    // Validate upload errors
    if ($file['error'] !== UPLOAD_ERR_OK) {
        sendJSON(['error' => 'Upload failed with error code: ' . $file['error']], 400);
    }

    // Validate size
    if ($file['size'] > MAX_FILE_SIZE) {
        sendJSON(['error' => 'File too large. Maximum size is 5MB.'], 400);
    }

    // Validate MIME type using finfo (more secure than extension check)
    $finfo    = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file($file['tmp_name']);
    if (!in_array($mimeType, ALLOWED_TYPES, true)) {
        sendJSON(['error' => 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'], 400);
    }

    // Map verified MIME type to a safe extension
    $mimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif'
    ];
    
    // Fallback shouldn't be reached due to prior validation, but added for safety
    $ext      = $mimeToExt[$mimeType] ?? 'png';
    $filename = uniqid('img_', true) . '.' . $ext;

    // Resolve the full upload path anchored to the PROJECT ROOT
    // __DIR__ here is always api/, so PROJECT_ROOT is one level up.
    $projectRoot = dirname(__DIR__) . DIRECTORY_SEPARATOR;
    // Strip any leading '../' from the uploadDir so the final path is always correct
    $cleanDir    = ltrim(str_replace(['../', '..' . DIRECTORY_SEPARATOR], '', $uploadDir), '/\\');
    $destDir     = $projectRoot . $cleanDir;

    if (!is_dir($destDir)) {
        mkdir($destDir, 0755, true);
    }

    $destPath = $destDir . $filename;
    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        sendJSON(['error' => 'Failed to save file. Check directory permissions.'], 500);
    }

    return $filename;
}
