<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$key = 'infrastructure_data';

if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    try {
        $pdo->exec("CREATE TABLE IF NOT EXISTS library_settings (
            settings_key VARCHAR(100) PRIMARY KEY,
            settings_value LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");
        
        $stmt = $pdo->prepare("SELECT settings_value FROM library_settings WHERE settings_key = ?");
        $stmt->execute([$key]);
        $result = $stmt->fetch();
        
        if ($result && $result['settings_value']) {
            echo json_encode(['status' => 'success', 'data' => json_decode($result['settings_value'], true)]);
        } else {
            echo json_encode(['status' => 'success', 'data' => null]);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = file_get_contents('php://input');
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO library_settings (settings_key, settings_value) 
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE settings_value = VALUES(settings_value)
        ");
        $stmt->execute([$key, $input]);
        
        echo json_encode(['status' => 'success', 'message' => 'Infrastructure settings saved successfully']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}
