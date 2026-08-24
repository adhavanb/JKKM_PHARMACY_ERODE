<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        // Fetch specific page by ID
        try {
            $stmt = $pdo->prepare("SELECT * FROM dynamic_pages WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $page = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($page) {
                echo json_encode(['status' => 'success', 'data' => $page]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Page not found']);
            }
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
        }
    } elseif (isset($_GET['slug'])) {
        // Fetch specific page by slug
        try {
            $stmt = $pdo->prepare("SELECT * FROM dynamic_pages WHERE slug = ?");
            $stmt->execute([$_GET['slug']]);
            $page = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($page) {
                echo json_encode(['status' => 'success', 'data' => $page]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Page not found']);
            }
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
        }
    } else {
        // List all pages
        try {
            $stmt = $pdo->query("SELECT id, title, slug, status, created_at, updated_at FROM dynamic_pages ORDER BY created_at DESC");
            $pages = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['status' => 'success', 'data' => $pages]);
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
        }
    }
    exit();
}

if ($method === 'POST') {
    // Create or Update
    $title = $input['title'] ?? '';
    $slug = $input['slug'] ?? '';
    $blocks_json = isset($input['blocks_json']) ? json_encode($input['blocks_json']) : '[]';
    $status = $input['status'] ?? 'draft';
    $id = $input['id'] ?? null;

    if (empty($title) || empty($slug)) {
        echo json_encode(['status' => 'error', 'message' => 'Title and slug are required']);
        exit();
    }

    // Basic slug format enforcement (lowercase, allow hyphens and slashes)
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-\/]+/', '-', $slug)));

    try {
        if ($id) {
            // Update
            $stmt = $pdo->prepare("UPDATE dynamic_pages SET title = ?, slug = ?, blocks_json = ?, status = ? WHERE id = ?");
            $stmt->execute([$title, $slug, $blocks_json, $status, $id]);
            echo json_encode(['status' => 'success', 'message' => 'Page updated successfully']);
        } else {
            // Create
            // Check if slug exists
            $stmt = $pdo->prepare("SELECT id FROM dynamic_pages WHERE slug = ?");
            $stmt->execute([$slug]);
            if ($stmt->fetch()) {
                echo json_encode(['status' => 'error', 'message' => 'Slug already exists. Please choose a different slug.']);
                exit();
            }

            $stmt = $pdo->prepare("INSERT INTO dynamic_pages (title, slug, blocks_json, status) VALUES (?, ?, ?, ?)");
            $stmt->execute([$title, $slug, $blocks_json, $status]);
            echo json_encode(['status' => 'success', 'message' => 'Page created successfully', 'id' => $pdo->lastInsertId()]);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'DELETE') {
    $deleteId = $_GET['id'] ?? ($input['id'] ?? null);
    if (!$deleteId) {
        echo json_encode(['status' => 'error', 'message' => 'Page ID is required']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM dynamic_pages WHERE id = ?");
        $stmt->execute([$deleteId]);
        echo json_encode(['status' => 'success', 'message' => 'Page deleted successfully']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
