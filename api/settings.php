<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (!headers_sent()) {
    header("Access-Control-Allow-Origin: *");
    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/db.php';

// Auto-create table if not exists
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS site_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(255) NOT NULL UNIQUE,
        setting_value LONGTEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
} catch (PDOException $e) {
    // Ignore schema errors
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $settings = [
        'site_name' => 'JKKMIHSCP COLLEGE OF PHARMACY',
        'site_logo' => '/assets/images/favicon.png',
    ];

    try {
        $stmt = $pdo->query("SELECT setting_key, setting_value FROM site_settings");
        while ($row = $stmt->fetch()) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }
    } catch (PDOException $e) {
        // Fallback to defaults
    }

    // Support ?keys=key1,key2 for filtered public fetches (e.g. footer social links)
    if (!empty($_GET['keys'])) {
        $requested = array_map('trim', explode(',', $_GET['keys']));
        $filtered = [];
        foreach ($requested as $k) {
            $filtered[$k] = $settings[$k] ?? '';
        }
        echo json_encode(['status' => 'success', 'settings' => $filtered]);
        exit;
    }

    echo json_encode(['status' => 'success', 'data' => $settings]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    if (!is_array($data)) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid JSON input']);
        exit;
    }

    try {
        $allowedKeys = [
            'site_name', 'site_logo', 'admin_email', 'site_tagline',
            'contact_phone', 'contact_email', 'site_address',
            'facebook_url', 'twitter_url', 'instagram_url', 'youtube_url', 'linkedin_url',
            // Legacy keys
            'social_facebook', 'social_twitter', 'social_instagram', 'social_youtube', 'social_linkedin',
            'home_video_url', 'logo_zoom', 'menu_zoom'
        ];

        foreach ($allowedKeys as $key) {
            if (isset($data[$key])) {
                $stmt = $pdo->prepare("INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
                    ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
                $stmt->execute([$key, $data[$key]]);
            }
        }

        echo json_encode(['status' => 'success', 'message' => 'Settings saved successfully']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to save: ' . $e->getMessage()]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);

