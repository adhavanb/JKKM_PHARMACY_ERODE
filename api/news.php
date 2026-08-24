<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// News & Announcements API (Full CRUD + PDO Prepared Statements)
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: List all news items
if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM news ORDER BY id DESC");
    $news = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $news]);
    exit();
}

// POST: Add new news item
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Event');
    $description = trim($input['description'] ?? '');

    if (empty($title)) {
        echo json_encode(['status' => 'error', 'message' => 'News title is required']);
        exit();
    }

    $stmt = $pdo->prepare("INSERT INTO news (title, category, description) VALUES (?, ?, ?)");
    $stmt->execute([$title, $category, $description]);

    // Log Activity
    $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('News Item Published', ?, 'news')");
    $log->execute(["Published news: $title"]);

    echo json_encode(['status' => 'success', 'message' => 'News item published successfully']);
    exit();
}

// DELETE: Delete news item
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
    }

    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM news WHERE id = ?");
        $stmt->execute([$id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('News Item Deleted', ?, 'news')");
        $log->execute(["Deleted news record ID #$id"]);

        echo json_encode(['status' => 'success', 'message' => 'News item deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Missing ID']);
    }
    exit();
}
