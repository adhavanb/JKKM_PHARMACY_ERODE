<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';
if (session_status() === PHP_SESSION_NONE) { session_start(); }

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

// Central Session verification for administrative actions
$publicActions = ['login', 'check_auth', 'logout'];
if (!in_array($action, $publicActions)) {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        http_response_code(401);
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Admin session required']);
        exit();
    }
}

// Utility function to get client IP address
function getClientIP() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        $ip = trim($parts[0]);
    }
    return $ip;
}

// Utility function to record login attempt
function recordLoginAttempt($pdo, $login_id, $ip, $ua, $status) {
    try {
        $stmt = $pdo->prepare("INSERT INTO login_attempts (login_id, ip_address, user_agent, status) VALUES (?, ?, ?, ?)");
        $stmt->execute([$login_id, $ip, $ua, $status]);
    } catch (Exception $e) {
        // Fail silently if table not ready
    }
}

// Utility function to check if IP is whitelisted
function isWhitelistedIP($pdo, $ip) {
    try {
        $stmt = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'whitelisted_ips' LIMIT 1");
        $row = $stmt ? $stmt->fetch() : null;
        if ($row && !empty($row['setting_value'])) {
            $ips = array_map('trim', explode(',', $row['setting_value']));
            if (in_array($ip, $ips) || in_array('*', $ips)) return true;
        }
    } catch (Exception $e) {}
    return false;
}

// Utility function to check lockout status
function isLockedOut($pdo, $login_id, $ip, &$reason = '') {
    // Whitelisted IPs never get locked out
    if (isWhitelistedIP($pdo, $ip)) {
        return false;
    }

    $threshold_minutes = 15;
    $max_attempts = 5;

    try {
        // 1. Check Login ID / Account lockout
        // Get last success time for this login_id
        $stmt = $pdo->prepare("SELECT created_at FROM login_attempts WHERE login_id = ? AND status = 'success' ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$login_id]);
        $last_success = $stmt->fetchColumn();
        $last_success_time = $last_success ? $last_success : '1970-01-01 00:00:00';

        // Count consecutive failures after last success within 15 mins
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM login_attempts WHERE login_id = ? AND status = 'failed' AND created_at > ? AND created_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)");
        $stmt->execute([$login_id, $last_success_time, $threshold_minutes]);
        $failed_count = $stmt->fetchColumn();

        if ($failed_count >= $max_attempts) {
            $reason = 'account';
            return true;
        }

        // 2. Check IP Address lockout
        // Get last success time from this IP
        $stmt = $pdo->prepare("SELECT created_at FROM login_attempts WHERE ip_address = ? AND status = 'success' ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$ip]);
        $last_success_ip = $stmt->fetchColumn();
        $last_success_time_ip = $last_success_ip ? $last_success_ip : '1970-01-01 00:00:00';

        $stmt = $pdo->prepare("SELECT COUNT(*) FROM login_attempts WHERE ip_address = ? AND status = 'failed' AND created_at > ? AND created_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)");
        $stmt->execute([$ip, $last_success_time_ip, $threshold_minutes]);
        $failed_count_ip = $stmt->fetchColumn();

        if ($failed_count_ip >= $max_attempts) {
            $reason = 'ip';
            return true;
        }
    } catch (Exception $e) {
        // If query fails, default to no lockout to avoid lockout of everyone
    }

    return false;
}

// LOGIN ACTION
if ($action === 'login') {
    $input = json_decode(file_get_contents('php://input'), true);
    $username = trim($input['username'] ?? '');
    $password = trim($input['password'] ?? '');
    
    $ip = getClientIP();
    $ua = $_SERVER['HTTP_USER_AGENT'] ?? null;

    if (empty($username) || empty($password)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Username and password required']);
        exit();
    }

    // Enforce Lockout / Rate Limiting Check
    $lockoutReason = '';
    if (isLockedOut($pdo, $username, $ip, $lockoutReason)) {
        logSecurityEvent($pdo, 'Brute-Force Lockout Triggered', "IP: $ip, LoginID: $username, Locked out via $lockoutReason", 'security', 'failed');
        http_response_code(429); // Too Many Requests
        header('Retry-After: 900'); // Suggest retry in 15 minutes
        echo json_encode([
            'status' => 'error',
            'message' => 'Too many login attempts. Please try again later.'
        ]);
        exit();
    }

    // Retrieve Admin User using Prepared Statement
    $stmt = $pdo->prepare("SELECT * FROM admin_users WHERE username = ? OR email = ?");
    $stmt->execute([$username, $username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        // Regenerate Session ID to prevent Session Fixation
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
        }

        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_user'] = [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'role' => $user['role']
        ];

        // Record successful attempt (Resets consecutive failure counter)
        recordLoginAttempt($pdo, $username, $ip, $ua, 'success');
        
        // Audit log security event
        logSecurityEvent($pdo, 'Admin Login Successful', "User {$_SESSION['admin_user']['username']} logged in successfully", 'auth', 'success');

        // Generate and store CSRF token upon successful login
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }

        echo json_encode([
            'status' => 'success',
            'message' => 'Login successful',
            'user' => $_SESSION['admin_user'],
            'csrfToken' => $_SESSION['csrf_token']
        ]);
    } else {
        // Record failed attempt
        recordLoginAttempt($pdo, $username, $ip, $ua, 'failed');
        
        // Audit log security event
        logSecurityEvent($pdo, 'Admin Login Failed', "Failed login attempt for LoginID: $username", 'auth', 'failed');

        http_response_code(401); // Unauthorized
        echo json_encode(['status' => 'error', 'message' => 'Invalid login credentials.']);
    }
    exit();
}

// CHECK AUTH
if ($action === 'check_auth') {
    $isLoggedIn = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
    
    // Generate CSRF token if session is valid and token is missing
    if ($isLoggedIn && empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    echo json_encode([
        'logged_in' => $isLoggedIn,
        'user' => $_SESSION['admin_user'] ?? null,
        'csrfToken' => ($isLoggedIn && isset($_SESSION['csrf_token'])) ? $_SESSION['csrf_token'] : null
    ]);
    exit();
}

// LOGOUT ACTION
if ($action === 'logout') {
    session_destroy();
    echo json_encode(['status' => 'success', 'message' => 'Logged out successfully']);
    exit();
}

// REAL DYNAMIC DASHBOARD STATS (SELECT COUNT(*) from MySQL)
if ($action === 'dashboard_stats') {
    try {
        $facultyStmt = $pdo->query("SELECT COUNT(*) FROM faculty WHERE is_teaching = 1");
        $newsStmt = $pdo->query("SELECT COUNT(*) FROM news");
        $galleryStmt = $pdo->query("SELECT COUNT(*) FROM gallery");
        $messagesStmt = $pdo->query("SELECT COUNT(*) FROM contact_messages");
        $docsStmt = $pdo->query("SELECT COUNT(*) FROM documents");
        
        // Dynamic Notification Badges
        $enquiriesStmt = $pdo->query("SELECT COUNT(*) FROM admission_enquiries");
        $bugsStmt = $pdo->query("SELECT COUNT(*) FROM error_logs WHERE status = 'open'");
        $suspiciousQuery = "
            SELECT COUNT(*) FROM (
                SELECT ip_address 
                FROM login_attempts 
                WHERE status = 'failed' AND created_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)
                GROUP BY ip_address
                HAVING COUNT(*) >= 3
            ) AS suspicious_ips
        ";
        $securityStmt = $pdo->query($suspiciousQuery);

        echo json_encode([
            'status' => 'success',
            'data' => [
                'facultyCount' => (int)$facultyStmt->fetchColumn(),
                'newsCount' => (int)$newsStmt->fetchColumn(),
                'galleryCount' => (int)$galleryStmt->fetchColumn(),
                'messagesCount' => (int)$messagesStmt->fetchColumn(),
                'documentsCount' => (int)$docsStmt->fetchColumn(),
                'enquiriesCount' => (int)$enquiriesStmt->fetchColumn(),
                'openBugsCount' => (int)$bugsStmt->fetchColumn(),
                'suspiciousSecurityCount' => (int)$securityStmt->fetchColumn()
            ]
        ]);
    } catch (Exception $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to load dashboard statistics']);
    }
    exit();
}

// REAL ACTIVITY LOGS (SELECT FROM activity_logs)
if ($action === 'activity_logs') {
    try {
        $stmt = $pdo->query("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 5");
        $logs = $stmt->fetchAll();
        echo json_encode(['status' => 'success', 'data' => $logs]);
    } catch (Exception $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to load activity logs']);
    }
    exit();
}

// USER MANAGEMENT (SUPER ADMIN ONLY)
if ($action === 'get_users' || $action === 'add_user' || $action === 'delete_user') {
    $role = $_SESSION['admin_user']['role'] ?? '';
    if ($role !== 'superadmin') {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Super Admin access required']);
        exit();
    }

    if ($action === 'get_users') {
        $stmt = $pdo->query("SELECT id, username, email, role, created_at FROM admin_users ORDER BY id DESC");
        echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
        exit();
    }

    if ($action === 'add_user') {
        $input = json_decode(file_get_contents('php://input'), true);
        $uname = trim($input['username'] ?? '');
        $uemail = trim($input['email'] ?? '');
        $upass = trim($input['password'] ?? '');
        $urole = trim($input['role'] ?? 'admin');

        if (empty($uname) || empty($uemail) || empty($upass)) {
            echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
            exit();
        }

        try {
            $hash = password_hash($upass, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("INSERT INTO admin_users (username, email, password_hash, role) VALUES (?, ?, ?, ?)");
            $stmt->execute([$uname, $uemail, $hash, $urole]);
            
            $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('New Admin Created', ?, 'users')");
            $log->execute(["Created user: $uname"]);

            echo json_encode(['status' => 'success', 'message' => 'User created successfully']);
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) {
                echo json_encode(['status' => 'error', 'message' => 'Username or Email already exists']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Failed to create admin user']);
            }
        }
        exit();
    }

    if ($action === 'delete_user') {
        $input = json_decode(file_get_contents('php://input'), true);
        $uid = intval($input['id'] ?? 0);
        $currentUserId = $_SESSION['admin_user']['id'];

        if ($uid === $currentUserId) {
            echo json_encode(['status' => 'error', 'message' => 'You cannot delete yourself']);
            exit();
        }

        $stmt = $pdo->prepare("DELETE FROM admin_users WHERE id = ?");
        $stmt->execute([$uid]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Admin Deleted', ?, 'users')");
        $log->execute(["Deleted user ID: $uid"]);

        echo json_encode(['status' => 'success', 'message' => 'User deleted successfully']);
        exit();
    }
    
    if ($action === 'change_password') {
        $input = json_decode(file_get_contents('php://input'), true);
        $uid = intval($input['id'] ?? 0);
        $newPass = trim($input['password'] ?? '');

        if (empty($uid) || empty($newPass)) {
            echo json_encode(['status' => 'error', 'message' => 'User ID and new password are required']);
            exit();
        }

        try {
            $hash = password_hash($newPass, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?");
            $stmt->execute([$hash, $uid]);

            $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Admin Password Changed', ?, 'users')");
            $log->execute(["Changed password for user ID: $uid"]);

            echo json_encode(['status' => 'success', 'message' => 'Password updated successfully']);
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update password']);
        }
        exit();
    }
}

echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
