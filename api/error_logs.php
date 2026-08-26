<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (!headers_sent()) {
    header("Access-Control-Allow-Origin: *");
    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CSRF-Token");
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/db.php';

// Auto-create error_logs table
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS error_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        error_type VARCHAR(50) DEFAULT 'runtime',
        error_message TEXT,
        error_stack TEXT,
        page_url VARCHAR(1000),
        user_action TEXT,
        browser VARCHAR(500),
        user_agent VARCHAR(500),
        status VARCHAR(20) DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
} catch (PDOException $e) { /* ignore */ }

$method = $_SERVER['REQUEST_METHOD'];

// GET — fetch all error logs
if ($method === 'GET') {
    $status  = $_GET['status'] ?? null;
    $limit   = min((int)($_GET['limit'] ?? 200), 500);
    $summary = isset($_GET['summary']);

    if ($summary) {
        // Return counts for badge
        $stmt = $pdo->query("SELECT status, COUNT(*) as cnt FROM error_logs GROUP BY status");
        $rows = $stmt->fetchAll();
        $counts = ['open' => 0, 'resolved' => 0, 'ignored' => 0, 'total' => 0];
        foreach ($rows as $r) {
            $counts[$r['status']] = (int)$r['cnt'];
            $counts['total'] += (int)$r['cnt'];
        }
        echo json_encode(['status' => 'success', 'counts' => $counts]);
        exit;
    }

    $sql    = "SELECT * FROM error_logs";
    $params = [];
    if (!empty($status)) { 
        $sql .= " WHERE status = ?"; 
        $params[] = $status; 
    }
    $sql .= " ORDER BY created_at DESC LIMIT $limit";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $logs = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $logs, 'count' => count($logs)]);
    exit;
}

// Read payload for POST & DELETE
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?? [];
$action = $_GET['action'] ?? ($data['action'] ?? '');
$targetId = $_GET['id'] ?? ($data['id'] ?? null);

// DELETE HANDLING (Supports DELETE method and POST action=delete)
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    if (!empty($targetId)) {
        $stmt = $pdo->prepare("DELETE FROM error_logs WHERE id = ?");
        $stmt->execute([$targetId]);
        echo json_encode(['status' => 'success', 'message' => "Log #$targetId deleted successfully"]);
    } elseif (!empty($data['clearResolved']) || (isset($_GET['clearResolved']) && $_GET['clearResolved'] == 'true')) {
        $pdo->exec("DELETE FROM error_logs WHERE status IN ('resolved','ignored')");
        echo json_encode(['status' => 'success', 'message' => 'Cleared all resolved and ignored logs']);
    } else {
        $pdo->exec("TRUNCATE TABLE error_logs");
        echo json_encode(['status' => 'success', 'message' => 'All error logs cleared successfully']);
    }
    exit;
}

// POST — log a new error OR update status
if ($method === 'POST') {
    // Update status (resolve/ignore/reopen)
    if (in_array($action, ['resolve', 'ignore', 'reopen'])) {
        $newStatus = $action === 'resolve' ? 'resolved' : ($action === 'ignore' ? 'ignored' : 'open');
        if (!empty($targetId)) {
            $stmt = $pdo->prepare("UPDATE error_logs SET status = ? WHERE id = ?");
            $stmt->execute([$newStatus, $targetId]);
        } else {
            $stmt = $pdo->prepare("UPDATE error_logs SET status = ?");
            $stmt->execute([$newStatus]);
        }
        echo json_encode(['status' => 'success', 'message' => "Status updated to $newStatus"]);
        exit;
    }

    // Log a new runtime error
    $type    = substr($data['type']    ?? 'runtime',    0, 50);
    $message = substr($data['message'] ?? 'Unknown error', 0, 5000);
    $stack   = substr($data['stack']   ?? '', 0, 10000);
    $url     = substr($data['url']     ?? '', 0, 1000);
    $userAct = substr($data['userAction'] ?? '', 0, 2000);
    $browser = substr($data['browser'] ?? '', 0, 500);
    $ua      = substr($data['userAgent'] ?? '', 0, 500);

    // Deduplicate: don't insert same message+url within 60 seconds
    $stmtCheck = $pdo->prepare("SELECT id FROM error_logs WHERE error_message = ? AND page_url = ? AND created_at > DATE_SUB(NOW(), INTERVAL 60 SECOND) LIMIT 1");
    $stmtCheck->execute([$message, $url]);
    if ($stmtCheck->fetch()) {
        echo json_encode(['status' => 'success', 'message' => 'Duplicate suppressed']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO error_logs (error_type, error_message, error_stack, page_url, user_action, browser, user_agent) VALUES (?,?,?,?,?,?,?)");
    $stmt->execute([$type, $message, $stack, $url, $userAct, $browser, $ua]);
    echo json_encode(['status' => 'success', 'id' => $pdo->lastInsertId()]);
    exit;
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
