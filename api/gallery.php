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
    $stmt = $pdo->query("SELECT * FROM gallery ORDER BY id DESC");
    $gallery = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $gallery]);
    exit();
}

// POST: Add new gallery photo
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Laboratories');
    $image_url = trim($input['image_url'] ?? '/assets/images/mic.jpeg');

    if (empty($title)) {
        echo json_encode(['status' => 'error', 'message' => 'Photo title is required']);
        exit();
    }

    $stmt = $pdo->prepare("INSERT INTO gallery (title, category, image_url) VALUES (?, ?, ?)");
    $stmt->execute([$title, $category, $image_url]);

    // Log Activity
    $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Added', ?, 'gallery')");
    $log->execute(["Added photo: $title"]);

    echo json_encode(['status' => 'success', 'message' => 'Gallery photo added successfully']);
    exit();
}

// DELETE: Delete gallery photo
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
    }

    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM gallery WHERE id = ?");
        $stmt->execute([$id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Deleted', ?, 'gallery')");
        $log->execute(["Deleted photo ID #$id"]);

        echo json_encode(['status' => 'success', 'message' => 'Gallery photo deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Missing ID']);
    }
    exit();
}

// PUT: Update gallery photo
if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? null;
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Laboratories');
    $image_url = trim($input['image_url'] ?? '');

    if (!$id || empty($title)) {
        echo json_encode(['status' => 'error', 'message' => 'ID and Photo title are required']);
        exit();
    }

    $stmt = $pdo->prepare("UPDATE gallery SET title = ?, category = ?, image_url = ? WHERE id = ?");
    $stmt->execute([$title, $category, $image_url, $id]);

    $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Gallery Photo Updated', ?, 'gallery')");
    $log->execute(["Updated photo ID #$id: $title"]);

    echo json_encode(['status' => 'success', 'message' => 'Gallery photo updated successfully']);
    exit();
}
