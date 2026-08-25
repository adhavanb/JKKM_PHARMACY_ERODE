<?php
// Centralized Database Connection Helper for JKKM Pharmacy
@error_reporting(0);
@ini_set('display_errors', 0);

// Only send CORS headers and configure session security if headers are not already sent
if (!headers_sent()) {
    // Strict CORS - Allow only specific trusted origins dynamically
    $allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000', 'https://jkkmihscp.org', 'https://www.jkkmihscp.org'];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, $allowedOrigins)) {
        header("Access-Control-Allow-Origin: $origin");
    } else {
        header("Access-Control-Allow-Origin: https://jkkmihscp.org");
    }
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CSRF-Token");

    // Production Security Headers
    header("X-Content-Type-Options: nosniff");
    header("X-Frame-Options: SAMEORIGIN");
    header("Strict-Transport-Security: max-age=31536000; includeSubDomains; preload"); // HSTS
    header("Referrer-Policy: strict-origin-when-cross-origin");
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self'; frame-src *; child-src *; frame-ancestors 'self'");



    // Secure Session Cookie Settings
    @ini_set('session.cookie_httponly', 1);
    @ini_set('session.use_only_cookies', 1);
    $isSecure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
    @ini_set('session.cookie_secure', $isSecure ? 1 : 0);
    @ini_set('session.cookie_samesite', 'Lax');
}

// Global Exception Handler to prevent stack trace leaks
set_exception_handler(function($e) {
    error_log($e->getMessage()); // Log internally
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['status' => 'error', 'message' => 'Internal Server Error']);
    exit();
});

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Central Authentication Guard for Write Requests (POST, PUT, DELETE, PATCH)
$requestMethod = $_SERVER['REQUEST_METHOD'];
if ($requestMethod === 'POST' && isset($_GET['action']) && $_GET['action'] === 'delete') {
    $_SERVER['REQUEST_METHOD'] = 'DELETE';
    $requestMethod = 'DELETE';
}

$isWriteRequest = in_array($requestMethod, ['POST', 'PUT', 'DELETE', 'PATCH']);
$currentScript = basename($_SERVER['SCRIPT_NAME']);
$exemptedScripts = ['submit_enquiry.php', 'feedback.php', 'error_logs.php', 'admin_api.php', 'seed.php', 'home_seed.php', 'db.php', 'clear_db.php', 'migrate.php', 'migrate2.php'];

// Allow public visitors to submit the contact form
$action = $_GET['action'] ?? '';
$isExempt = in_array($currentScript, $exemptedScripts) || ($currentScript === 'contact.php' && $requestMethod === 'POST' && $action !== 'delete_contact');

if ($isWriteRequest && !$isExempt) {
    if (session_status() === PHP_SESSION_NONE) { session_start(); }
    
    // 1. Verify Active Session
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Admin session required']);
        exit();
    }

    // Session Idle Timeout Enforced (30 minutes)
    $timeout_duration = 1800;
    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity']) > $timeout_duration) {
        session_unset();
        session_destroy();
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'Session expired due to inactivity. Please login again.']);
        exit();
    }
    $_SESSION['last_activity'] = time(); // update last activity time stamp

    // 2. Verify CSRF Token
    $clientToken = '';
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        $clientToken = $headers['X-CSRF-Token'] ?? $headers['x-csrf-token'] ?? '';
    }
    if (empty($clientToken) && isset($_SERVER['HTTP_X_CSRF_TOKEN'])) {
        $clientToken = $_SERVER['HTTP_X_CSRF_TOKEN'];
    }

    $serverToken = $_SESSION['csrf_token'] ?? '';

    if (empty($clientToken) || empty($serverToken) || !hash_equals($serverToken, $clientToken)) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'CSRF verification failed']);
        exit();
    }
}

// Load environment variables from .env file if it exists
$envFile = dirname(__DIR__) . '/.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value);
            // Strip surrounding quotes
            if (preg_match('/^"(.*)"$/', $value, $matches) || preg_match('/^\'(.*)\'$/', $value, $matches)) {
                $value = $matches[1];
            }
            if (!array_key_exists($name, $_SERVER) && !array_key_exists($name, $_ENV)) {
                putenv("{$name}={$value}");
                $_ENV[$name] = $value;
                $_SERVER[$name] = $value;
            }
        }
    }
}

// Get database connection parameters from environment or fallback
$envHost = getenv('DB_HOST') ?: ($_ENV['DB_HOST'] ?? $_SERVER['DB_HOST'] ?? null);
$envDbname = getenv('DB_NAME') ?: ($_ENV['DB_NAME'] ?? $_SERVER['DB_NAME'] ?? null);
$envUser = getenv('DB_USER') ?: ($_ENV['DB_USER'] ?? $_SERVER['DB_USER'] ?? null);
$envPass = getenv('DB_PASSWORD') ?: ($_ENV['DB_PASSWORD'] ?? $_SERVER['DB_PASSWORD'] ?? null);

$isLocal = (isset($_SERVER['SERVER_NAME']) && ($_SERVER['SERVER_NAME'] === 'localhost' || $_SERVER['SERVER_NAME'] === '127.0.0.1' || $_SERVER['SERVER_NAME'] === '::1'));

if ($envHost !== null && $envDbname !== null && $envUser !== null && $envPass !== null) {
    $host = $envHost;
    $dbname = $envDbname;
    $user = $envUser;
    $pass = $envPass;
} else {
    if ($isLocal) {
        // Local XAMPP/WAMP Credentials
        $host = '127.0.0.1';
        $dbname = 'pharmacy_db';
        $user = 'root';
        $pass = '';
    } else {
        // In production, environment variables must be defined.
        $host = '';
        $dbname = '';
        $user = '';
        $pass = '';
    }
}

try {
    // Connect without dbname first to allow creation
    $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    // Create database if not exists
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$dbname` ");

    // Global IP Block check
    $clientIP = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        $clientIP = trim($parts[0]);
    }
    try {
        // Query to check if blocked (suppress error if table doesn't exist yet on first boot)
        $stmtBlock = $pdo->prepare("SELECT COUNT(*) FROM blocked_ips WHERE ip_address = ?");
        $stmtBlock->execute([$clientIP]);
        if ($stmtBlock->fetchColumn() > 0) {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['status' => 'error', 'message' => 'Your IP address has been blocked due to security reasons.']);
            exit();
        }
    } catch (Exception $e) {}

    // Automatically perform database schema migrations for base64 column sizes
    try {
        // Ensure blocked_ips table exists first
        $pdo->exec("CREATE TABLE IF NOT EXISTS blocked_ips (
            ip_address VARCHAR(45) PRIMARY KEY,
            reason VARCHAR(255) DEFAULT 'Suspicious login brute force',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure settings table exists first
        $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
            settings_key VARCHAR(50) PRIMARY KEY,
            settings_value LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");

        // Ensure contact_messages table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            phone VARCHAR(50),
            subject VARCHAR(255),
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure activity_logs table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS activity_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            action_title VARCHAR(255) NOT NULL,
            action_detail TEXT,
            target_module VARCHAR(100) DEFAULT NULL,
            user_identifier VARCHAR(255) DEFAULT NULL,
            ip_address VARCHAR(45) DEFAULT NULL,
            result VARCHAR(20) DEFAULT 'success',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure login_attempts table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            login_id VARCHAR(255) NOT NULL,
            ip_address VARCHAR(45) NOT NULL,
            user_agent VARCHAR(500) DEFAULT NULL,
            status VARCHAR(20) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_login_id (login_id),
            INDEX idx_ip_address (ip_address),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure documents table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS documents (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            file_path LONGTEXT,
            original_name VARCHAR(255),
            file_type VARCHAR(50),
            category VARCHAR(100),
            page_key VARCHAR(100),
            section_key VARCHAR(100),
            display_order INT DEFAULT 0,
            is_active TINYINT(1) DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure faculty table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS faculty (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            designation VARCHAR(255) DEFAULT 'ASSISTANT PROFESSOR',
            department VARCHAR(255) DEFAULT 'Pharmaceutics',
            qualification VARCHAR(255) DEFAULT 'M.Pharm.',
            is_teaching TINYINT(1) DEFAULT 1,
            image_url LONGTEXT,
            display_order INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure news table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS news (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            date VARCHAR(100),
            image_url LONGTEXT,
            file_path LONGTEXT,
            category VARCHAR(100) DEFAULT 'Event',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Ensure gallery table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS gallery (
            id INT AUTO_INCREMENT PRIMARY KEY,
            image_url LONGTEXT NOT NULL,
            title VARCHAR(255),
            category VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Check if migration has already run
        $stmtMig = $pdo->prepare("SELECT settings_value FROM settings WHERE settings_key = 'base64_migration_run'");
        $stmtMig->execute();
        $rowMig = $stmtMig->fetch();

        if (!$rowMig || $rowMig['settings_value'] !== '1') {
            $tablesToMigrate = [
                'faculty' => ['image_url'],
                'page_items' => ['image_url'],
                'page_content' => ['image_url', 'image_url_2', 'file_path', 'button_link'],
                'hero_slides' => ['image_url'],
                'news' => ['image_url', 'file_path'],
                'documents' => ['file_path']
            ];
            foreach ($tablesToMigrate as $table => $columns) {
                foreach ($columns as $col) {
                    try {
                        $pdo->exec("ALTER TABLE `$table` MODIFY COLUMN `$col` LONGTEXT");
                    } catch (Exception $e) {
                        // Table or column might not exist yet
                    }
                }
            }
            // Mark migration as run
            $stmtSet = $pdo->prepare("INSERT INTO settings (settings_key, settings_value) VALUES ('base64_migration_run', '1') ON DUPLICATE KEY UPDATE settings_value = '1'");
            $stmtSet->execute();
        }
    } catch (Exception $e) {
        // Safe fallback if settings table or migrations fail
    }
} catch (PDOException $e) {
    // If DB connection fails, output secure generic JSON error
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed'
    ]);
    exit();
}

// Global Security Event Logger Function
function logSecurityEvent($pdo, $title, $detail, $module, $result = 'success') {
    try {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
        if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
            $ip = trim($parts[0]);
        }
        
        if (session_status() === PHP_SESSION_NONE) { session_start(); }
        $user = $_SESSION['admin_user']['username'] ?? 'anonymous';
        
        $stmt = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module, user_identifier, ip_address, result) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $detail, $module, $user, $ip, $result]);
    } catch (Exception $ex) {
        // Fail silently
    }
}
