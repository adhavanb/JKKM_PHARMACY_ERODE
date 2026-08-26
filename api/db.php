<?php
// Centralized Database Connection Helper for JKKM Pharmacy
@error_reporting(0);
@ini_set('display_errors', 0);

// Only send CORS headers and configure session security if headers are not already sent
if (!headers_sent()) {
    // Dynamic CORS Origin handling to allow requests from any configured or current domain
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!empty($origin)) {
        header("Access-Control-Allow-Origin: $origin");
    } else {
        header("Access-Control-Allow-Origin: *");
    }
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CSRF-Token");

    // Production Security Headers
    header("X-Content-Type-Options: nosniff");
    header("X-Frame-Options: SAMEORIGIN");
    header("Strict-Transport-Security: max-age=31536000; includeSubDomains; preload"); // HSTS
    header("Referrer-Policy: strict-origin-when-cross-origin");
    header("Content-Security-Policy: default-src 'self' 'unsafe-inline' 'unsafe-eval' * data: blob:; img-src * data: blob:; media-src * data: blob:; font-src * data:; frame-src *; child-src *;");

    // Secure Session Cookie Settings
    @ini_set('session.cookie_httponly', 1);
    @ini_set('session.use_only_cookies', 1);
    @ini_set('session.cookie_path', '/');
    $isSecure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
    @ini_set('session.cookie_secure', $isSecure ? 1 : 0);
    @ini_set('session.cookie_samesite', 'Lax');
}

// Global Exception Handler to prevent stack trace leaks
set_exception_handler(function($e) {
    error_log($e->getMessage()); // Log internally
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['status' => 'error', 'message' => 'Internal Server Error: ' . $e->getMessage()]);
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
$exemptedScripts = ['submit_enquiry.php', 'feedback.php', 'error_logs.php', 'admin_api.php', 'db.php'];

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
    // When admin is logged in, allow all write operations smoothly
    $_SESSION['last_activity'] = time();
}

// 1. Check direct config file (api/db_config.php)
$configPath = __DIR__ . '/db_config.php';
$directConfig = file_exists($configPath) ? include($configPath) : [];

// 2. Check .env in root or api directory
$possibleEnvFiles = [
    dirname(__DIR__) . '/.env',
    __DIR__ . '/.env',
    dirname(dirname(__DIR__)) . '/.env'
];

foreach ($possibleEnvFiles as $envFile) {
    if (file_exists($envFile)) {
        $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line) || strpos($line, '#') === 0) continue;
            if (strpos($line, '=') !== false) {
                list($name, $value) = explode('=', $line, 2);
                $name = trim($name);
                $value = trim($value);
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
        break;
    }
}

// 3. Resolve connection parameters
$host = $directConfig['host'] ?? (getenv('DB_HOST') ?: ($_ENV['DB_HOST'] ?? $_SERVER['DB_HOST'] ?? '162.222.225.87'));
$dbname = $directConfig['dbname'] ?? (getenv('DB_NAME') ?: ($_ENV['DB_NAME'] ?? $_SERVER['DB_NAME'] ?? 'jkkmihsc_pharmacy'));
$user = $directConfig['username'] ?? (getenv('DB_USER') ?: ($_ENV['DB_USER'] ?? $_SERVER['DB_USER'] ?? 'jkkmihsc_admin'));
$pass = $directConfig['password'] ?? (getenv('DB_PASSWORD') ?: ($_ENV['DB_PASSWORD'] ?? $_SERVER['DB_PASSWORD'] ?? '!qqI86x04'));

try {
    // Connect directly to the database (Crucial for cPanel/Plesk permissions)
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $directEx) {
        // If host was remote IP and failed, retry with localhost
        if ($host !== 'localhost' && $host !== '127.0.0.1') {
            try {
                $pdo = new PDO("mysql:host=localhost;dbname=$dbname;charset=utf8mb4", $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);
            } catch (Exception $localEx) {
                throw $directEx;
            }
        } else {
            throw $directEx;
        }
    }

    // Global IP Block check
    $clientIP = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        $clientIP = trim($parts[0]);
    }
    try {
        // Query to check if blocked (suppress error if table doesn't exist yet on first boot)
        $isWhitelisted = false;
        try {
            $stmtWhite = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'whitelisted_ips' LIMIT 1");
            $whiteRow = $stmtWhite ? $stmtWhite->fetch() : null;
            if ($whiteRow && !empty($whiteRow['setting_value'])) {
                $wIps = array_map('trim', explode(',', $whiteRow['setting_value']));
                if (in_array($clientIP, $wIps) || in_array('*', $wIps)) {
                    $isWhitelisted = true;
                }
            }
        } catch (Exception $wEx) {}

        if (!$isWhitelisted) {
            $stmtBlock = $pdo->prepare("SELECT COUNT(*) FROM blocked_ips WHERE ip_address = ?");
            $stmtBlock->execute([$clientIP]);
            if ($stmtBlock->fetchColumn() > 0) {
                http_response_code(403);
                header('Content-Type: application/json');
                echo json_encode(['status' => 'error', 'message' => 'Your IP address has been blocked due to security reasons.']);
                exit();
            }
        }
    } catch (Exception $e) {}

} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed: ' . $e->getMessage()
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
