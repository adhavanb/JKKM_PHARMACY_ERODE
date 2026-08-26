<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// PDF & Document Management API for JKKM Pharmacy
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: Fetch documents by page_key, section_key, category, or all
if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $page_key = $_GET['page_key'] ?? '';
    $section_key = $_GET['section_key'] ?? '';
    $category = $_GET['category'] ?? '';

    $params = [];
    $sql = "SELECT * FROM documents WHERE 1=1";

    if (!empty($page_key)) {
        $sql .= " AND page_key = ?";
        $params[] = $page_key;
    }
    if (!empty($section_key)) {
        $sql .= " AND section_key = ?";
        $params[] = $section_key;
    }
    if (!empty($category)) {
        $sql .= " AND category = ?";
        $params[] = $category;
    }

    $sql .= " ORDER BY display_order ASC, id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $documents = $stmt->fetchAll();

    echo json_encode(['status' => 'success', 'data' => $documents]);
    exit();
}

// POST: Add or Replace Document
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Action dispatch
    $action = $_GET['action'] ?? ($input['action'] ?? 'save');

    if ($action === 'delete') {
        $id = intval($_GET['id'] ?? ($input['id'] ?? 0));
        if ($id > 0) {
            $stmt = $pdo->prepare("DELETE FROM documents WHERE id = ?");
            $stmt->execute([$id]);

            // Log activity
            $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Document Deleted', ?, 'documents')");
            $log->execute(["Deleted document ID #$id"]);

            echo json_encode(['status' => 'success', 'message' => 'Document deleted successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Invalid document ID']);
        }
        exit();
    }

    // Save / Update Document
    $id = intval($input['id'] ?? 0);
    $title = trim($input['title'] ?? '');
    $description = trim($input['description'] ?? '');
    $filePath = trim($input['file_path'] ?? '');
    $originalName = trim($input['original_name'] ?? '');
    $fileType = trim($input['file_type'] ?? 'pdf');
    $category = trim($input['category'] ?? 'General');
    $pageKey = trim($input['page_key'] ?? 'general');
    $sectionKey = trim($input['section_key'] ?? 'documents');

    if (empty($title) || empty($filePath)) {
        echo json_encode(['status' => 'error', 'message' => 'Document title and file path are required']);
        exit();
    }

    if ($id > 0) {
        // Update existing document
        $stmt = $pdo->prepare("
            UPDATE documents 
            SET title = ?, description = ?, file_path = ?, original_name = ?, file_type = ?, category = ?, page_key = ?, section_key = ?
            WHERE id = ?
        ");
        $stmt->execute([$title, $description, $filePath, $originalName, $fileType, $category, $pageKey, $sectionKey, $id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Document Updated', ?, 'documents')");
        $log->execute(["Updated document '$title'"]);

        echo json_encode(['status' => 'success', 'message' => 'Document updated successfully']);
    } else {
        // Insert new document
        $stmt = $pdo->prepare("
            INSERT INTO documents (title, description, file_path, original_name, file_type, category, page_key, section_key)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$title, $description, $filePath, $originalName, $fileType, $category, $pageKey, $sectionKey]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Document Uploaded', ?, 'documents')");
        $log->execute(["Uploaded new document '$title'"]);

        echo json_encode(['status' => 'success', 'message' => 'Document record created successfully']);
    }
    exit();
}

// DELETE Method
if ($method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    if ($id > 0) {
        $stmt = $pdo->prepare("DELETE FROM documents WHERE id = ?");
        $stmt->execute([$id]);

        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Document Deleted', ?, 'documents')");
        $log->execute(["Deleted document ID #$id"]);

        echo json_encode(['status' => 'success', 'message' => 'Document deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid document ID']);
    }
    exit();
}
