<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    
    try {
        $query = "SELECT * FROM academic_schedule";
        if ($public) {
            $query .= " WHERE is_active = 1";
        }
        $query .= " ORDER BY display_order ASC";
        
        $items = $pdo->query($query)->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['status' => 'success', 'data' => $items]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    
    try {
        if ($action === 'add') {
            $stmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM academic_schedule");
            $stmt->execute();
            $nextOrder = $stmt->fetchColumn();
            
            $stmt = $pdo->prepare("INSERT INTO academic_schedule (session_name, timeline_range, status, display_order) VALUES (?, ?, ?, ?)");
            $stmt->execute([$input['session_name'], $input['timeline_range'], $input['status'], $nextOrder]);
            echo json_encode(['status' => 'success', 'message' => 'Schedule item added']);
        }
        elseif ($action === 'edit') {
            $stmt = $pdo->prepare("UPDATE academic_schedule SET session_name = ?, timeline_range = ?, status = ? WHERE id = ?");
            $stmt->execute([$input['session_name'], $input['timeline_range'], $input['status'], $input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Schedule item updated']);
        }
        elseif ($action === 'delete') {
            $stmt = $pdo->prepare("DELETE FROM academic_schedule WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Schedule item deleted']);
        }
        elseif ($action === 'toggle') {
            $stmt = $pdo->prepare("UPDATE academic_schedule SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Visibility toggled']);
        }
        elseif ($action === 'reorder') {
            $order = $input['order'] ?? [];
            $stmt = $pdo->prepare("UPDATE academic_schedule SET display_order = ? WHERE id = ?");
            foreach ($order as $index => $id) {
                $stmt->execute([$index + 1, $id]);
            }
            echo json_encode(['status' => 'success', 'message' => 'Reordered successfully']);
        }
        else {
            echo json_encode(['status' => 'error', 'message' => 'Unknown action']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}
?>
