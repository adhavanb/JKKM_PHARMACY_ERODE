<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

try {
    // Create admin_users table if it doesn't exist
    $pdo->exec("DROP TABLE IF EXISTS `admin_users`");
    $pdo->exec("
        CREATE TABLE `admin_users` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `username` VARCHAR(50) NOT NULL UNIQUE,
            `email` VARCHAR(100) NOT NULL UNIQUE,
            `password_hash` VARCHAR(255) NOT NULL,
            `role` VARCHAR(50) DEFAULT 'admin',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // Check for credentials in environment variables or request parameters
    $adminEmail = getenv('ADMIN_EMAIL') ?: ($_ENV['ADMIN_EMAIL'] ?? $_SERVER['ADMIN_EMAIL'] ?? 'admin@jkkmihscp.edu.in');
    $adminPassword = getenv('ADMIN_PASSWORD') ?: ($_ENV['ADMIN_PASSWORD'] ?? $_SERVER['ADMIN_PASSWORD'] ?? null);

    $editorEmail = getenv('EDITOR_EMAIL') ?: ($_ENV['EDITOR_EMAIL'] ?? $_SERVER['EDITOR_EMAIL'] ?? 'editor@jkkmihscp.edu.in');
    $editorPassword = getenv('EDITOR_PASSWORD') ?: ($_ENV['EDITOR_PASSWORD'] ?? $_SERVER['EDITOR_PASSWORD'] ?? null);

    // Alternatively, allow secure supply during seed request
    if (!$adminPassword && isset($_REQUEST['admin_password'])) {
        $adminPassword = $_REQUEST['admin_password'];
    }
    if (!$editorPassword && isset($_REQUEST['editor_password'])) {
        $editorPassword = $_REQUEST['editor_password'];
    }

    if (empty($adminPassword) || empty($editorPassword)) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Initial admin and editor passwords must be provided via environment variables (ADMIN_PASSWORD, EDITOR_PASSWORD) or securely supplied in the request parameters (admin_password, editor_password).'
        ]);
        exit();
    }

    // Check if admin user exists
    $stmt = $pdo->query("SELECT COUNT(*) FROM admin_users WHERE username = 'admin'");
    if ($stmt->fetchColumn() == 0) {
        $password_hash = password_hash($adminPassword, PASSWORD_DEFAULT);
        $insertStmt = $pdo->prepare("INSERT INTO admin_users (username, email, password_hash, role) VALUES (?, ?, ?, ?)");
        $insertStmt->execute(['admin', $adminEmail, $password_hash, 'superadmin']);
    }

    // Check if standard editor admin exists
    $stmt2 = $pdo->query("SELECT COUNT(*) FROM admin_users WHERE username = 'editor'");
    if ($stmt2->fetchColumn() == 0) {
        $password_hash2 = password_hash($editorPassword, PASSWORD_DEFAULT);
        $insertStmt2 = $pdo->prepare("INSERT INTO admin_users (username, email, password_hash, role) VALUES (?, ?, ?, ?)");
        $insertStmt2->execute(['editor', $editorEmail, $password_hash2, 'admin']);
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Database seeded successfully'
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}
?>
