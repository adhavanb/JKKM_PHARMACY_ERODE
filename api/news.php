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
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $stmt = $pdo->query("SELECT * FROM news ORDER BY id DESC");
    $news = $stmt ? $stmt->fetchAll() : [];
    echo json_encode(['status' => 'success', 'data' => $news]);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? ($input['action'] ?? '');
$targetId = intval($_GET['id'] ?? ($input['id'] ?? 0));

// DELETE: Delete news item (Supports DELETE method or POST action=delete)
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    if ($targetId > 0) {
        $stmt = $pdo->prepare("DELETE FROM news WHERE id = ?");
        $stmt->execute([$targetId]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('News Item Deleted', ?, 'news')");
        $log->execute(["Deleted news record ID #$targetId"]);

        echo json_encode(['status' => 'success', 'message' => 'News item deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Valid news ID required']);
    }
    exit();
}

// POST: Add or Update news item
if ($method === 'POST') {
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Event');
    $description = trim($input['description'] ?? '');

    if (empty($title)) {
        echo json_encode(['status' => 'error', 'message' => 'News title is required']);
        exit();
    }

    if ($targetId > 0) {
        // UPDATE existing news item
        $stmt = $pdo->prepare("UPDATE news SET title = ?, category = ?, description = ? WHERE id = ?");
        $stmt->execute([$title, $category, $description, $targetId]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('News Item Updated', ?, 'news')");
        $log->execute(["Updated news #$targetId: $title"]);

        echo json_encode(['status' => 'success', 'message' => 'News item updated successfully']);
    } else {
        // INSERT new news item
        $stmt = $pdo->prepare("INSERT INTO news (title, category, description) VALUES (?, ?, ?)");
        $stmt->execute([$title, $category, $description]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('News Item Published', ?, 'news')");
        $log->execute(["Published news: $title"]);

        echo json_encode(['status' => 'success', 'message' => 'News item published successfully', 'id' => $pdo->lastInsertId()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
