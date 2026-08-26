<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Campus Gallery API (Full CRUD + PDO Prepared Statements)
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: List all gallery items
if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $stmt = $pdo->query("SELECT * FROM gallery ORDER BY id DESC");
    $gallery = $stmt ? $stmt->fetchAll() : [];
    echo json_encode(['status' => 'success', 'data' => $gallery]);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? ($input['action'] ?? '');
$targetId = intval($_GET['id'] ?? ($input['id'] ?? 0));

// DELETE: Delete gallery photo (Supports DELETE method or POST action=delete)
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    if ($targetId > 0) {
        $stmt = $pdo->prepare("DELETE FROM gallery WHERE id = ?");
        $stmt->execute([$targetId]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Deleted', ?, 'gallery')");
        $log->execute(["Deleted photo ID #$targetId"]);

        echo json_encode(['status' => 'success', 'message' => 'Gallery photo deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Valid photo ID required']);
    }
    exit();
}

// POST: Add or Update gallery photo
if ($method === 'POST') {
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Laboratories');
    $image_url = trim($input['image_url'] ?? '/assets/images/mic.jpeg');

    if (empty($title)) {
        echo json_encode(['status' => 'error', 'message' => 'Photo title is required']);
        exit();
    }

    if ($targetId > 0) {
        // UPDATE existing photo
        $stmt = $pdo->prepare("UPDATE gallery SET title = ?, category = ?, image_url = ? WHERE id = ?");
        $stmt->execute([$title, $category, $image_url, $targetId]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Updated', ?, 'gallery')");
        $log->execute(["Updated photo #$targetId: $title"]);

        echo json_encode(['status' => 'success', 'message' => 'Gallery photo updated successfully']);
    } else {
        // INSERT new photo
        $stmt = $pdo->prepare("INSERT INTO gallery (title, category, image_url) VALUES (?, ?, ?)");
        $stmt->execute([$title, $category, $image_url]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Added', ?, 'gallery')");
        $log->execute(["Added photo: $title"]);

        echo json_encode(['status' => 'success', 'message' => 'Gallery photo added successfully', 'id' => $pdo->lastInsertId()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
