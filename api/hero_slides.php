<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Hero Slides API - Manage multiple carousel images for the home page
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// Ensure table exists
$pdo->exec("
    CREATE TABLE IF NOT EXISTS `hero_slides` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `image_url` LONGTEXT NOT NULL,
        `mobile_media_url` LONGTEXT,
        `media_type` VARCHAR(20) DEFAULT 'image',
        `title` TEXT,
        `subtitle` TEXT,
        `button_text` TEXT,
        `button_link` TEXT,
        `caption` VARCHAR(500) DEFAULT '',
        `sort_order` INT DEFAULT 0,
        `is_active` TINYINT(1) DEFAULT 1,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

try {
    $pdo->exec("ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS mobile_media_url LONGTEXT AFTER image_url");
    $pdo->exec("ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS media_type VARCHAR(20) DEFAULT 'image' AFTER mobile_media_url");
} catch (Exception $e) {}

// GET: List all slides
if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC");
    $slides = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $slides]);
    exit();
}

// POST: Add new slide OR reorder
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? 'add';

    if ($action === 'reorder') {
        // Expects: { action: 'reorder', order: [id1, id2, id3, ...] }
        $order = $input['order'] ?? [];
        foreach ($order as $i => $id) {
            $pdo->prepare("UPDATE hero_slides SET sort_order = ? WHERE id = ?")->execute([$i, $id]);
        }
        echo json_encode(['status' => 'success', 'message' => 'Slide order updated.']);
        exit();
    }

    if ($action === 'toggle') {
        // Toggle active/inactive
        $id = intval($input['id'] ?? 0);
        $pdo->prepare("UPDATE hero_slides SET is_active = NOT is_active WHERE id = ?")->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Slide toggled.']);
        exit();
    }

    $image_url        = trim($input['image_url'] ?? '');
    $mobile_media_url = trim($input['mobile_media_url'] ?? '');
    $media_type       = trim($input['media_type'] ?? 'image');
    $title            = trim($input['title'] ?? '');
    $subtitle         = trim($input['subtitle'] ?? '');
    $button_text      = trim($input['button_text'] ?? '');
    $button_link      = trim($input['button_link'] ?? '');
    $caption          = trim($input['caption'] ?? '');
    $sort_order       = intval($input['sort_order'] ?? 999);

    if ($action === 'edit') {
        $id = intval($input['id'] ?? 0);
        $stmt = $pdo->prepare("UPDATE hero_slides SET image_url=?, mobile_media_url=?, media_type=?, title=?, subtitle=?, button_text=?, button_link=?, caption=? WHERE id=?");
        $stmt->execute([$image_url, $mobile_media_url, $media_type, $title, $subtitle, $button_text, $button_link, $caption, $id]);
        echo json_encode(['status' => 'success', 'message' => 'Slide updated successfully.']);
        exit();
    }

    if (empty($image_url)) {
        echo json_encode(['status' => 'error', 'message' => 'Image URL is required.']);
        exit();
    }

    $stmt = $pdo->prepare("INSERT INTO hero_slides (image_url, mobile_media_url, media_type, title, subtitle, button_text, button_link, caption, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)");
    $stmt->execute([$image_url, $mobile_media_url, $media_type, $title, $subtitle, $button_text, $button_link, $caption, $sort_order]);
    $newId = $pdo->lastInsertId();

    echo json_encode(['status' => 'success', 'id' => $newId, 'message' => 'Slide added successfully.']);
    exit();
}

// DELETE: Remove a slide
if ($method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    if (!$id) {
        echo json_encode(['status' => 'error', 'message' => 'ID required.']);
        exit();
    }
    $pdo->prepare("DELETE FROM hero_slides WHERE id = ?")->execute([$id]);
    echo json_encode(['status' => 'success', 'message' => 'Slide deleted.']);
    exit();
}

echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
