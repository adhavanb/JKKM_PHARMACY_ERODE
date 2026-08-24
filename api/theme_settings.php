<?php
// Theme Settings API
@error_reporting(0);
@ini_set('display_errors', 0);
session_start();
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$settings_key = 'theme_settings';
$video_key    = 'theme_bg_video';  // stored separately to avoid SQL row-size errors

$defaultTheme = [
    'primaryColor'         => '#6C3BFF',
    'secondaryColor'       => '#1A73E8',
    'accentColor'          => '#00D4FF',
    'bgType'               => 'gradient',
    'bgValue'              => 'linear-gradient(to top right, #FAF5FF, #FFFFFF, #F3E8FF)',
    'floatingImageCapsule' => '',
    'floatingImageDna'     => '',
    'floatingSizeCapsule'  => 64,
    'floatingSizeDna'      => 64
];

// Ensure settings table uses LONGTEXT
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
        settings_key VARCHAR(100) PRIMARY KEY,
        settings_value LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )");
    // Upgrade column if it exists as smaller type
    $pdo->exec("ALTER TABLE settings MODIFY settings_value LONGTEXT NOT NULL");
} catch (PDOException $e) { /* ignore */ }

function getSetting($pdo, $key) {
    try {
        $stmt = $pdo->prepare("SELECT settings_value FROM settings WHERE settings_key = ?");
        $stmt->execute([$key]);
        $row = $stmt->fetch();
        return $row ? $row['settings_value'] : null;
    } catch (PDOException $e) { return null; }
}

function setSetting($pdo, $key, $value) {
    $stmt = $pdo->prepare("INSERT INTO settings (settings_key, settings_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE settings_value = VALUES(settings_value)");
    return $stmt->execute([$key, $value]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $raw   = getSetting($pdo, $settings_key);
        $theme = $raw ? json_decode($raw, true) : $defaultTheme;

        // Re-attach large media stored separately (only for legacy base64 '__video__' placeholder)
        if (($theme['bgType'] ?? '') === 'video' && ($theme['bgValue'] ?? '') === '__video__') {
            // Legacy: base64 video was stored in separate DB row
            $theme['bgValue'] = getSetting($pdo, $video_key) ?: '';
        } elseif (($theme['bgType'] ?? '') === 'image' && ($theme['bgValue'] ?? '') === '__image__') {
            $theme['bgValue'] = getSetting($pdo, 'theme_bg_image') ?: '';
        }
        // File URL videos (/uploads/xxx.mp4) are stored directly — no re-attachment needed

        echo json_encode(['status' => 'success', 'data' => $theme]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'success', 'data' => $defaultTheme]);
    }
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['theme_data'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Missing theme_data']);
        exit();
    }

    $theme   = $input['theme_data'];
    $bgType  = $theme['bgType']  ?? 'gradient';
    $bgValue = $theme['bgValue'] ?? '';

    try {
        // Videos uploaded as physical files return short URLs like /uploads/video_xxx.mp4
        // Only large base64 data URIs need separate storage (>1000 chars AND starts with data:)
        $isBase64Blob = strlen($bgValue) > 10000 && strpos($bgValue, 'data:') === 0;

        if ($bgType === 'video' && $isBase64Blob) {
            // Legacy: video was uploaded as base64 — store separately
            setSetting($pdo, $video_key, $bgValue);
            $theme['bgValue'] = '__video__';
        } elseif ($bgType === 'image' && strlen($bgValue) > 500000 && strpos($bgValue, 'data:') === 0) {
            // Large image base64 — store separately
            setSetting($pdo, 'theme_bg_image', $bgValue);
            $theme['bgValue'] = '__image__';
        }
        // Short video file URLs (/uploads/xxx.mp4) are stored directly in theme JSON — no issue

        $json_value = json_encode($theme);
        if (setSetting($pdo, $settings_key, $json_value)) {
            echo json_encode(['status' => 'success', 'message' => 'Theme updated successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update theme']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
