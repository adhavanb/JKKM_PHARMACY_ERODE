<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

// Security Check: Only logged in admins can view/manage security logs
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Admin access required']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Auto-create blocked_ips and login_attempts table
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS `blocked_ips` (
        `id` int(11) NOT NULL AUTO_INCREMENT,
        `ip_address` varchar(45) NOT NULL UNIQUE,
        `reason` varchar(255) DEFAULT 'Security block',
        `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
} catch (Exception $e) {}

// 1. GET — fetch suspicious brute forcing IPs and active blocklist
if ($method === 'GET') {
    try {
        // Query to find suspicious IPs (IPs with 3 or more failed login attempts in last 15 mins)
        $suspiciousQuery = "
            SELECT ip_address, COUNT(*) as failed_attempts, MAX(created_at) as last_attempt_time
            FROM login_attempts
            WHERE status = 'failed' AND created_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)
            GROUP BY ip_address
            HAVING failed_attempts >= 3
            ORDER BY failed_attempts DESC
        ";
        $stmtSuspicious = $pdo->query($suspiciousQuery);
        $suspiciousList = $stmtSuspicious ? $stmtSuspicious->fetchAll() : [];

        // Check which suspicious IPs are already blocked
        $stmtBlockedCheck = $pdo->query("SELECT ip_address FROM blocked_ips");
        $blockedIpsOnly = $stmtBlockedCheck ? $stmtBlockedCheck->fetchAll(PDO::FETCH_COLUMN) : [];

        foreach ($suspiciousList as &$item) {
            $item['is_blocked'] = in_array($item['ip_address'], $blockedIpsOnly);
        }

        // Fetch currently blocked IPs
        $stmtBlocked = $pdo->query("SELECT * FROM blocked_ips ORDER BY created_at DESC");
        $blockedList = $stmtBlocked ? $stmtBlocked->fetchAll() : [];

        // Fetch overall failed login history (for audit log)
        $stmtHistory = $pdo->query("SELECT * FROM login_attempts WHERE status = 'failed' ORDER BY created_at DESC LIMIT 50");
        $historyList = $stmtHistory ? $stmtHistory->fetchAll() : [];

        echo json_encode([
            'status' => 'success',
            'suspicious' => $suspiciousList,
            'blocked' => $blockedList,
            'history' => $historyList
        ]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Query error: ' . $e->getMessage()]);
    }
    exit();
}

// 2. UNBLOCK ALL / CLEAR LOCKOUTS
if ($action === 'unblock_all' || $action === 'clear_lockouts') {
    try {
        $pdo->exec("TRUNCATE TABLE blocked_ips");
        $pdo->exec("TRUNCATE TABLE login_attempts");
        echo json_encode(['status' => 'success', 'message' => 'All IP blocks and failed login lockouts cleared successfully!']);
    } catch (Exception $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

// 3. POST — Block an IP address manually
if ($method === 'POST' && empty($action)) {
    $data = json_decode(file_get_contents('php://input'), true);
    $ip = trim($data['ip'] ?? '');
    $reason = trim($data['reason'] ?? 'Suspicious login brute force');

    if (empty($ip)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'IP address required']);
        exit();
    }

    $myIP = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        $myIP = trim($parts[0]);
    }
    if ($ip === $myIP) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'You cannot block your own IP address!']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO blocked_ips (ip_address, reason) VALUES (?, ?) ON DUPLICATE KEY UPDATE reason = VALUES(reason)");
        $stmt->execute([$ip, $reason]);
        echo json_encode(['status' => 'success', 'message' => "IP $ip blocked successfully"]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to block IP: ' . $e->getMessage()]);
    }
    exit();
}

// 4. DELETE / POST delete — Unblock an IP address
if ($method === 'DELETE' || ($method === 'POST' && ($action === 'delete' || $action === 'unblock'))) {
    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $ip = trim($_GET['ip'] ?? ($data['ip'] ?? ''));

    if (empty($ip)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'IP address required']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM blocked_ips WHERE ip_address = ?");
        $stmt->execute([$ip]);
        // Also remove login attempts for this IP
        $stmt2 = $pdo->prepare("DELETE FROM login_attempts WHERE ip_address = ?");
        $stmt2->execute([$ip]);
        echo json_encode(['status' => 'success', 'message' => "IP $ip unblocked successfully"]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to unblock IP: ' . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
