<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Faculty & Staff Directory API (Teaching & Non-Teaching Full CRUD)
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: List faculty members (filtered by type if specified)
if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $type = $_GET['type'] ?? '';
    if ($type === 'teaching') {
        $stmt = $pdo->prepare("SELECT * FROM faculty WHERE is_teaching = 1 ORDER BY display_order ASC, id ASC");
        $stmt->execute();
    } else if ($type === 'non-teaching') {
        $stmt = $pdo->prepare("SELECT * FROM faculty WHERE is_teaching = 0 ORDER BY display_order ASC, id ASC");
        $stmt->execute();
    } else {
        $stmt = $pdo->query("SELECT * FROM faculty ORDER BY display_order ASC, id ASC");
    }
    $faculty = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $faculty]);
    exit();
}

// POST: Add or Update faculty member
if ($method === 'POST') {
    $role = $_SESSION['admin_user']['role'] ?? '';
    if ($role !== 'superadmin') {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Super Admin access required']);
        exit();
    }
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Check if it's a reorder action
    if (isset($input['action']) && $input['action'] === 'reorder') {
        $order = $input['order'] ?? [];
        if (!empty($order) && is_array($order)) {
            $stmt = $pdo->prepare("UPDATE faculty SET display_order = ? WHERE id = ?");
            foreach ($order as $index => $id) {
                $stmt->execute([$index, intval($id)]);
            }
            echo json_encode(['status' => 'success', 'message' => 'Faculty reordered successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Invalid order data']);
        }
        exit();
    }

    $id = intval($input['id'] ?? 0);
    $name = trim($input['name'] ?? '');
    $designation = trim($input['designation'] ?? 'ASSISTANT PROFESSOR');
    $department = trim($input['department'] ?? 'Pharmaceutics');
    $qualification = trim($input['qualification'] ?? 'M.Pharm.');
    $is_teaching = isset($input['is_teaching']) ? intval($input['is_teaching']) : 1;
    $image_url = trim($input['image_url'] ?? '');

    if (empty($name)) {
        echo json_encode(['status' => 'error', 'message' => 'Faculty name is required']);
        exit();
    }

    // Auto-migrate column to LONGTEXT if storing base64
    if (strpos($image_url, 'data:image') === 0) {
        try {
            $pdo->exec("ALTER TABLE faculty MODIFY COLUMN image_url LONGTEXT");
        } catch (Exception $e) {}
    }

    if ($id > 0) {
        $stmt = $pdo->prepare("UPDATE faculty SET name = ?, designation = ?, department = ?, qualification = ?, is_teaching = ?, image_url = ? WHERE id = ?");
        $stmt->execute([$name, $designation, $department, $qualification, $is_teaching, $image_url, $id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Faculty Record Updated', ?, 'faculty')");
        $log->execute(["Updated $name ($designation)"]);

        echo json_encode(['status' => 'success', 'message' => 'Faculty member updated successfully']);
    } else {
        $stmt = $pdo->prepare("INSERT INTO faculty (name, designation, department, qualification, is_teaching, image_url) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $designation, $department, $qualification, $is_teaching, $image_url]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('New Faculty Member Added', ?, 'faculty')");
        $log->execute(["Added $name ($designation, $department)"]);

        echo json_encode(['status' => 'success', 'message' => 'Faculty member added successfully']);
    }
    exit();
}

// DELETE: Delete faculty member
if ($method === 'DELETE') {
    $role = $_SESSION['admin_user']['role'] ?? '';
    if ($role !== 'superadmin') {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Super Admin access required']);
        exit();
    }
    $id = $_GET['id'] ?? null;
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
    }

    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM faculty WHERE id = ?");
        $stmt->execute([$id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Faculty Member Deleted', ?, 'faculty')");
        $log->execute(["Deleted faculty record ID #$id"]);

        echo json_encode(['status' => 'success', 'message' => 'Faculty member deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Missing ID']);
    }
    exit();
}
