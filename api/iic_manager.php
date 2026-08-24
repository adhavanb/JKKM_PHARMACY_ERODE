<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $type = $_GET['type'] ?? 'all';
    
    try {
        $data = [];
        $activeFilter = $public ? " WHERE is_active = 1" : "";
        
        if ($type === 'all' || $type === 'members') {
            $data['members'] = $pdo->query("SELECT * FROM iic_members $activeFilter ORDER BY display_order ASC")->fetchAll(PDO::FETCH_ASSOC);
        }
        if ($type === 'all' || $type === 'activities') {
            $data['activities'] = $pdo->query("SELECT * FROM iic_activities $activeFilter ORDER BY display_order ASC")->fetchAll(PDO::FETCH_ASSOC);
        }
        if ($type === 'all' || $type === 'achievements') {
            $data['achievements'] = $pdo->query("SELECT * FROM iic_achievements $activeFilter ORDER BY display_order ASC")->fetchAll(PDO::FETCH_ASSOC);
        }
        if ($type === 'all' || $type === 'about_lists') {
            $lists = $pdo->query("SELECT * FROM iic_about_lists $activeFilter ORDER BY display_order ASC")->fetchAll(PDO::FETCH_ASSOC);
            $data['about_lists'] = [
                'objective' => [],
                'activity' => [],
                'outcome' => []
            ];
            foreach ($lists as $item) {
                $data['about_lists'][$item['list_type']][] = $item;
            }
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
    $tableMap = [
        'member' => 'iic_members',
        'activity' => 'iic_activities',
        'achievement' => 'iic_achievements',
        'list_item' => 'iic_about_lists'
    ];
    
    $itemType = $input['item_type'] ?? '';
    if (!isset($tableMap[$itemType])) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid item type']);
        exit();
    }
    
    $table = $tableMap[$itemType];
    
    try {
        if ($action === 'add') {
            $stmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM $table" . ($itemType === 'list_item' ? " WHERE list_type = ?" : ""));
            if ($itemType === 'list_item') {
                $stmt->execute([$input['list_type']]);
            } else {
                $stmt->execute();
            }
            $nextOrder = $stmt->fetchColumn();
            
            if ($itemType === 'member') {
                $stmt = $pdo->prepare("INSERT INTO $table (name, member_type, role, display_order) VALUES (?, ?, ?, ?)");
                $stmt->execute([$input['name'], $input['member_type'], $input['role'], $nextOrder]);
            } elseif ($itemType === 'activity') {
                $stmt = $pdo->prepare("INSERT INTO $table (title, event_date, activity_type, display_order) VALUES (?, ?, ?, ?)");
                $stmt->execute([$input['title'], $input['event_date'], $input['activity_type'], $nextOrder]);
            } elseif ($itemType === 'achievement') {
                $stmt = $pdo->prepare("INSERT INTO $table (title, description, display_order) VALUES (?, ?, ?)");
                $stmt->execute([$input['title'], $input['description'], $nextOrder]);
            } elseif ($itemType === 'list_item') {
                $stmt = $pdo->prepare("INSERT INTO $table (list_type, content, display_order) VALUES (?, ?, ?)");
                $stmt->execute([$input['list_type'], $input['content'], $nextOrder]);
            }
            echo json_encode(['status' => 'success', 'message' => ucfirst($itemType) . ' added']);
        }
        elseif ($action === 'edit') {
            if ($itemType === 'member') {
                $stmt = $pdo->prepare("UPDATE $table SET name = ?, member_type = ?, role = ? WHERE id = ?");
                $stmt->execute([$input['name'], $input['member_type'], $input['role'], $input['id']]);
            } elseif ($itemType === 'activity') {
                $stmt = $pdo->prepare("UPDATE $table SET title = ?, event_date = ?, activity_type = ? WHERE id = ?");
                $stmt->execute([$input['title'], $input['event_date'], $input['activity_type'], $input['id']]);
            } elseif ($itemType === 'achievement') {
                $stmt = $pdo->prepare("UPDATE $table SET title = ?, description = ? WHERE id = ?");
                $stmt->execute([$input['title'], $input['description'], $input['id']]);
            } elseif ($itemType === 'list_item') {
                $stmt = $pdo->prepare("UPDATE $table SET content = ? WHERE id = ?");
                $stmt->execute([$input['content'], $input['id']]);
            }
            echo json_encode(['status' => 'success', 'message' => ucfirst($itemType) . ' updated']);
        }
        elseif ($action === 'delete') {
            $stmt = $pdo->prepare("DELETE FROM $table WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => ucfirst($itemType) . ' deleted']);
        }
        elseif ($action === 'toggle') {
            $stmt = $pdo->prepare("UPDATE $table SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Visibility toggled']);
        }
        elseif ($action === 'reorder') {
            $order = $input['order'] ?? [];
            $stmt = $pdo->prepare("UPDATE $table SET display_order = ? WHERE id = ?");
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
