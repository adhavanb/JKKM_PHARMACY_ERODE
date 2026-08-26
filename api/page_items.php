<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Universal Repeater Items API (For Slides, Feature Cards, Recruiters, Members, etc.)
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $page_key = $_GET['page_key'] ?? '';
    $section_key = $_GET['section_key'] ?? '';
    $public = isset($_GET['public']) && $_GET['public'] === 'true';

    try {
        if ($page_key) {
            $query = "SELECT * FROM page_items WHERE page_key = ?";
            $params = [$page_key];
            if ($section_key) {
                $query .= " AND section_key = ?";
                $params[] = $section_key;
            }
            if ($public) {
                $query .= " AND is_active = 1";
            }
            $query .= " ORDER BY section_key ASC, display_order ASC";
            $stmt = $pdo->prepare($query);
            $stmt->execute($params);
            $items = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $items]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Missing page_key']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';

    try {
        if ($action === 'add' || $action === 'edit') {
            $id = $input['id'] ?? null;
            $page_key = trim($input['page_key'] ?? '');
            $section_key = trim($input['section_key'] ?? '');
            $title = trim($input['title'] ?? '');
            $subtitle = trim($input['subtitle'] ?? '');
            $description = trim($input['description'] ?? '');
            $image_url = trim($input['image_url'] ?? '');
            $link_url = trim($input['link_url'] ?? '');
            $button_text = trim($input['button_text'] ?? '');
            $is_active = isset($input['is_active']) ? (int)$input['is_active'] : 1;

            if ($action === 'add') {
                // Get next display_order
                $orderStmt = $pdo->prepare("SELECT MAX(display_order) FROM page_items WHERE page_key = ? AND section_key = ?");
                $orderStmt->execute([$page_key, $section_key]);
                $nextOrder = (int)$orderStmt->fetchColumn() + 1;

                $stmt = $pdo->prepare("
                    INSERT INTO page_items (page_key, section_key, title, subtitle, description, image_url, link_url, button_text, display_order, is_active)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                $stmt->execute([$page_key, $section_key, $title, $subtitle, $description, $image_url, $link_url, $button_text, $nextOrder, $is_active]);
                echo json_encode(['status' => 'success', 'message' => 'Item added successfully', 'id' => $pdo->lastInsertId()]);
            } else {
                $stmt = $pdo->prepare("
                    UPDATE page_items 
                    SET title = ?, subtitle = ?, description = ?, image_url = ?, link_url = ?, button_text = ?, is_active = ?
                    WHERE id = ?
                ");
                $stmt->execute([$title, $subtitle, $description, $image_url, $link_url, $button_text, $is_active, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Item updated successfully']);
            }
        } else if ($action === 'reorder') {
            $orderList = $input['order'] ?? [];
            if (is_array($orderList)) {
                $stmt = $pdo->prepare("UPDATE page_items SET display_order = ? WHERE id = ?");
                foreach ($orderList as $index => $itemId) {
                    $stmt->execute([$index, $itemId]);
                }
                echo json_encode(['status' => 'success', 'message' => 'Order updated']);
            }
        } else if ($action === 'toggle') {
            $id = $input['id'] ?? null;
            $stmt = $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
        } else if ($action === 'delete') {
            $id = $input['id'] ?? null;
            $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['status' => 'success', 'message' => 'Item deleted']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        try {
            $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['status' => 'success', 'message' => 'Item deleted']);
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
    }
    exit();
}
