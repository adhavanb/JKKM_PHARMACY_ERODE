<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Academic Calendar API
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    
    try {
        $monthQuery = "SELECT * FROM academic_calendar_months";
        if ($public) $monthQuery .= " WHERE is_active = 1";
        $monthQuery .= " ORDER BY display_order ASC";
        
        $months = $pdo->query($monthQuery)->fetchAll(PDO::FETCH_ASSOC);
        
        $eventQuery = "SELECT * FROM academic_calendar_events";
        if ($public) $eventQuery .= " WHERE is_active = 1";
        $eventQuery .= " ORDER BY display_order ASC";
        
        $events = $pdo->query($eventQuery)->fetchAll(PDO::FETCH_ASSOC);
        
        // Group events by month_id
        $eventsByMonth = [];
        foreach ($events as $event) {
            $monthId = $event['month_id'];
            if (!isset($eventsByMonth[$monthId])) {
                $eventsByMonth[$monthId] = [];
            }
            $eventsByMonth[$monthId][] = $event;
        }
        
        // Attach events to months
        $data = [];
        foreach ($months as $month) {
            $month['events'] = $eventsByMonth[$month['id']] ?? [];
            $data[] = $month;
        }
        
        echo json_encode(['status' => 'success', 'data' => $data]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    
    try {
        if ($action === 'add_event') {
            $stmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM academic_calendar_events WHERE month_id = ?");
            $stmt->execute([$input['month_id']]);
            $nextOrder = $stmt->fetchColumn();
            
            $stmt = $pdo->prepare("INSERT INTO academic_calendar_events (month_id, date_label, event_name, display_order) VALUES (?, ?, ?, ?)");
            $stmt->execute([$input['month_id'], $input['date_label'], $input['event_name'], $nextOrder]);
            echo json_encode(['status' => 'success', 'message' => 'Event added']);
        }
        elseif ($action === 'edit_event') {
            $stmt = $pdo->prepare("UPDATE academic_calendar_events SET date_label = ?, event_name = ? WHERE id = ?");
            $stmt->execute([$input['date_label'], $input['event_name'], $input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Event updated']);
        }
        elseif ($action === 'toggle_event') {
            $stmt = $pdo->prepare("UPDATE academic_calendar_events SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Event visibility toggled']);
        }
        elseif ($action === 'delete_event') {
            $stmt = $pdo->prepare("DELETE FROM academic_calendar_events WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Event deleted']);
        }
        elseif ($action === 'reorder_events') {
            $order = $input['order'] ?? [];
            $stmt = $pdo->prepare("UPDATE academic_calendar_events SET display_order = ? WHERE id = ?");
            foreach ($order as $index => $id) {
                $stmt->execute([$index + 1, $id]);
            }
            echo json_encode(['status' => 'success', 'message' => 'Events reordered']);
        }
        elseif ($action === 'toggle_month') {
            $stmt = $pdo->prepare("UPDATE academic_calendar_months SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Month visibility toggled']);
        }
        elseif ($action === 'reorder_months') {
            $order = $input['order'] ?? [];
            $stmt = $pdo->prepare("UPDATE academic_calendar_months SET display_order = ? WHERE id = ?");
            foreach ($order as $index => $id) {
                $stmt->execute([$index + 1, $id]);
            }
            echo json_encode(['status' => 'success', 'message' => 'Months reordered']);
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
