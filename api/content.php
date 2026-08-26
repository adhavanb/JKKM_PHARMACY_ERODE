<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Page Content API (Full Page & Section Content + Leadership Person & Image Management)
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: Fetch page content by page_key & section_key
if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $page_key = $_GET['page_key'] ?? '';
    $section_key = $_GET['section_key'] ?? '';

    if ($page_key && $section_key) {
        $stmt = $pdo->prepare("SELECT * FROM page_content WHERE page_key = ? AND section_key = ?");
        $stmt->execute([$page_key, $section_key]);
        $content = $stmt->fetch();
        echo json_encode(['status' => 'success', 'data' => $content]);
    } else if ($page_key) {
        $stmt = $pdo->prepare("SELECT * FROM page_content WHERE page_key = ? ORDER BY id ASC");
        $stmt->execute([$page_key]);
        $contents = $stmt->fetchAll();
        echo json_encode(['status' => 'success', 'data' => $contents]);
    } else {
        $stmt = $pdo->query("SELECT * FROM page_content ORDER BY id ASC");
        $contents = $stmt->fetchAll();
        echo json_encode(['status' => 'success', 'data' => $contents]);
    }
    exit();
}

// POST: Update or Insert page content (Admin)
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $page_key = trim($input['page_key'] ?? '');
    $section_key = trim($input['section_key'] ?? '');
    $title = trim($input['title'] ?? '');
    $subtitle = trim($input['subtitle'] ?? '');
    $person_name = trim($input['person_name'] ?? '');
    $designation = trim($input['designation'] ?? '');
    $image_url = trim($input['image_url'] ?? '');
    $image_url_2 = trim($input['image_url_2'] ?? '');
    $file_path = trim($input['file_path'] ?? '');
    $button_text = trim($input['button_text'] ?? '');
    $button_link = trim($input['button_link'] ?? '');
    $content_text = trim($input['content_text'] ?? '');
    $secondary_content = trim($input['secondary_content'] ?? '');

    if (empty($page_key) || empty($section_key)) {
        echo json_encode(['status' => 'error', 'message' => 'Page key and section key are required']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, person_name, designation, image_url, image_url_2, file_path, button_text, button_link, content_text, secondary_content)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                title = VALUES(title), 
                subtitle = VALUES(subtitle),
                person_name = VALUES(person_name),
                designation = VALUES(designation),
                image_url = VALUES(image_url),
                image_url_2 = VALUES(image_url_2),
                file_path = VALUES(file_path),
                button_text = VALUES(button_text),
                button_link = VALUES(button_link),
                content_text = VALUES(content_text),
                secondary_content = VALUES(secondary_content)
        ");
        $stmt->execute([
            $page_key, $section_key, $title, $subtitle, $person_name, $designation, $image_url, $image_url_2, $file_path, $button_text, $button_link, $content_text, $secondary_content
        ]);

        // Log Activity
        $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Page Content Updated', ?, ?)");
        $log->execute(["Updated section '$section_key' on page '$page_key'", $page_key]);

        echo json_encode(['status' => 'success', 'message' => 'Page content and image references saved successfully']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}
