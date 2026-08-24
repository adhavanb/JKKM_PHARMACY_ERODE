<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Centralized Announcements / News Management API for JKKM Pharmacy
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Function to auto-seed initial data if tables are empty for News & Announcements
function autoSeedNewsData($pdo) {
    // 1. Parent Header
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'news' AND section_key = 'header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
            VALUES (
                'news', 
                'header', 
                'News & Updates', 
                'Info Corner', 
                'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.'
            )
        ");
        $stmtIns->execute();
    }

    // 2. Bell Signals Main Header & Intro
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'news' AND section_key = 'bell-signals-intro'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
            VALUES (
                'news', 
                'bell-signals-intro', 
                '🔔 Public Announcement – Bell Signals', 
                'Public Announcements – Bell Signals & Public Address System', 
                'The institution uses a centralized bell and public address system to facilitate academic schedules, official communication, and emergency notifications. Students, faculty, staff, and visitors are requested to respond promptly and appropriately to all announcements.'
            )
        ");
        $stmtIns->execute();
    }

    // 3. Bell Signal Guidelines in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'news' AND section_key = 'bell-signals-guidelines'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultGuidelines = [
            [
                'title' => '• End of Hour Bell',
                'color' => 'text-amber-600',
                'content' => 'The end-of-hour bell indicates the completion of the scheduled class period. Students and faculty members are requested to proceed promptly to their next class or assigned academic activity according to the official timetable.'
            ],
            [
                'title' => '• Emergency Bell',
                'color' => 'text-red-500',
                'content' => 'An emergency bell signifies an urgent situation requiring immediate attention. Upon hearing the emergency bell, all students, faculty, staff, and visitors must remain calm and follow the instructions issued by the designated authorities. Evacuation or other emergency procedures should be carried out safely and without panic.'
            ],
            [
                'title' => '• Public Address (PA) System – Microphone & Speakers',
                'color' => 'text-blue-600',
                'content' => 'The Public Address (PA) System, comprising microphones and speakers installed across the campus, is used to broadcast important announcements, emergency alerts, event information, and other official communications. All members of the institution are advised to pay attention to PA announcements and comply with the instructions provided.'
            ],
            [
                'title' => '• General Announcements',
                'color' => 'text-emerald-600',
                'content' => "The institution may also use the bell and PA system for:\n• Assembly and special programmes\n• Examination-related announcements\n• Guest lectures, seminars, and workshops\n• Cultural and sports events\n• Safety and security instructions\n• Urgent administrative communications"
            ]
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, description, display_order, is_active) VALUES ('news', 'bell-signals-guidelines', ?, ?, ?, ?, 1)");
        foreach ($defaultGuidelines as $idx => $g) {
            $ins->execute([$g['title'], $g['color'], $g['content'], $idx]);
        }
    }

    // 4. Announcement Photos in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'news' AND section_key = 'announcement-photos'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultPhotos = [
            ['title' => 'Announcement Photo 1', 'image_url' => '/assets/images/mic.jpeg'],
            ['title' => 'Announcement Photo 2', 'image_url' => '/assets/images/speaker.jpeg']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, image_url, display_order, is_active) VALUES ('news', 'announcement-photos', ?, ?, ?, 1)");
        foreach ($defaultPhotos as $idx => $p) {
            $ins->execute([$p['title'], $p['image_url'], $idx]);
        }
    }

    // 5. Seed Vigil Pharm Newsletters in documents table if empty
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM documents WHERE category = 'Vigil Pharm Newsletter'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultNewsletters = [
            [
                'title' => 'Vigil Pharm Newsletter - Volume 1, Issue 2',
                'file_path' => '/assets/new navi menu/FINAL COPY OF VOLUME 1 ISSUE 02_.pdf',
                'description' => 'Volume 1, Issue 2'
            ],
            [
                'title' => 'Vigil Pharm Newsletter - Main Issue',
                'file_path' => '/assets/new navi menu/VIGIL PHARM NEWSLETTER.pdf',
                'description' => 'Main Issue'
            ]
        ];
        $ins = $pdo->prepare("INSERT INTO documents (title, file_path, category, description, display_order, is_active) VALUES (?, ?, 'Vigil Pharm Newsletter', ?, ?, 1)");
        foreach ($defaultNewsletters as $idx => $nl) {
            $ins->execute([$nl['title'], $nl['file_path'], $nl['description'], $idx]);
        }
    }
}

// Auto-seed check
autoSeedNewsData($pdo);

// -------------------------------------------------------------
// GET METHOD: Retrieve News, Announcements, and Newsletters
// -------------------------------------------------------------
if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $type = $_GET['type'] ?? 'all';
    $activeFilter = $public ? " AND is_active = 1" : "";
    $docActiveFilter = $public ? " AND is_active = 1" : "";

    try {
        $response = [];

        // 1. Parent Header
        if ($type === 'all' || $type === 'header') {
            $stmt = $pdo->prepare("SELECT title, subtitle, content_text FROM page_content WHERE page_key = 'news' AND section_key = 'header'");
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['header'] = $row ?: [
                'title' => 'News & Updates',
                'subtitle' => 'Info Corner',
                'content_text' => 'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.'
            ];
        }

        // 2. Bell Signals Public Announcement Section
        if ($type === 'all' || $type === 'bell-signals') {
            $stmt = $pdo->prepare("SELECT title, subtitle as intro_title, content_text as intro_description FROM page_content WHERE page_key = 'news' AND section_key = 'bell-signals-intro'");
            $stmt->execute();
            $introRow = $stmt->fetch(PDO::FETCH_ASSOC);

            $guideStmt = $pdo->prepare("SELECT id, title, subtitle as color, description as content, display_order, is_active FROM page_items WHERE page_key = 'news' AND section_key = 'bell-signals-guidelines'$activeFilter ORDER BY display_order ASC, id ASC");
            $guideStmt->execute();
            $guidelines = $guideStmt->fetchAll(PDO::FETCH_ASSOC);

            $photoStmt = $pdo->prepare("SELECT id, title, image_url, display_order, is_active FROM page_items WHERE page_key = 'news' AND section_key = 'announcement-photos'$activeFilter ORDER BY display_order ASC, id ASC");
            $photoStmt->execute();
            $photos = $photoStmt->fetchAll(PDO::FETCH_ASSOC);

            $response['bell_signals'] = [
                'heading' => $introRow['title'] ?? '🔔 Public Announcement – Bell Signals',
                'intro_title' => $introRow['intro_title'] ?? 'Public Announcements – Bell Signals & Public Address System',
                'intro_description' => $introRow['intro_description'] ?? 'The institution uses a centralized bell and public address system to facilitate academic schedules...',
                'guidelines' => $guidelines,
                'photos' => $photos
            ];
        }

        // 3. News Articles
        if ($type === 'all' || $type === 'articles' || $type === 'news') {
            $stmt = $pdo->query("SELECT * FROM news ORDER BY id DESC");
            $newsArticles = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $response['news_articles'] = $newsArticles;
        }

        // 4. Vigil Pharm Newsletters
        if ($type === 'all' || $type === 'newsletters') {
            $stmt = $pdo->prepare("SELECT id, title, file_path, category, description as issue_volume, display_order, is_active, created_at FROM documents WHERE category = 'Vigil Pharm Newsletter'$docActiveFilter ORDER BY display_order ASC, id ASC");
            $stmt->execute();
            $newsletters = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $response['newsletters'] = $newsletters;
        }

        echo json_encode(['status' => 'success', 'data' => $response]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

// -------------------------------------------------------------
// POST METHOD: Save Sections and Repeatable Items CRUD
// -------------------------------------------------------------
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    $section = $input['section'] ?? '';

    try {
        // --- 1. SAVE HEADER ---
        if ($action === 'save_header') {
            $title = trim($input['title'] ?? 'News & Updates');
            $subtitle = trim($input['subtitle'] ?? 'Info Corner');
            $contentText = trim($input['content_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
                VALUES ('news', 'header', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text)
            ");
            $stmt->execute([$title, $subtitle, $contentText]);
            echo json_encode(['status' => 'success', 'message' => 'Header settings saved successfully']);
            exit();
        }

        // --- 2. SAVE BELL SIGNALS INTRO ---
        if ($action === 'save_bell_signals_intro') {
            $heading = trim($input['heading'] ?? '🔔 Public Announcement – Bell Signals');
            $introTitle = trim($input['intro_title'] ?? 'Public Announcements – Bell Signals & Public Address System');
            $introDescription = trim($input['intro_description'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
                VALUES ('news', 'bell-signals-intro', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text)
            ");
            $stmt->execute([$heading, $introTitle, $introDescription]);
            echo json_encode(['status' => 'success', 'message' => 'Bell signals notice saved successfully']);
            exit();
        }

        // --- 3. REPEATABLE CRUD FOR BELL SIGNALS GUIDELINES & ANNOUNCEMENT PHOTOS ---
        if ($section === 'bell-signals-guidelines' || $section === 'announcement-photos') {
            if ($action === 'add') {
                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM page_items WHERE page_key = 'news' AND section_key = ?");
                $orderStmt->execute([$section]);
                $nextOrder = $orderStmt->fetchColumn();

                $title = trim($input['title'] ?? '');
                $subtitle = trim($input['color'] ?? ($input['subtitle'] ?? ''));
                $description = trim($input['content'] ?? ($input['description'] ?? ''));
                $imageUrl = trim($input['image_url'] ?? '');

                $stmt = $pdo->prepare("
                    INSERT INTO page_items (page_key, section_key, title, subtitle, description, image_url, display_order, is_active)
                    VALUES ('news', ?, ?, ?, ?, ?, ?, 1)
                ");
                $stmt->execute([$section, $title, $subtitle, $description, $imageUrl, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Item added successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $title = trim($input['title'] ?? '');
                $subtitle = trim($input['color'] ?? ($input['subtitle'] ?? ''));
                $description = trim($input['content'] ?? ($input['description'] ?? ''));
                $imageUrl = trim($input['image_url'] ?? '');

                $stmt = $pdo->prepare("
                    UPDATE page_items 
                    SET title = ?, subtitle = ?, description = ?, image_url = ?
                    WHERE id = ? AND page_key = 'news' AND section_key = ?
                ");
                $stmt->execute([$title, $subtitle, $description, $imageUrl, $id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ? AND page_key = 'news' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item deleted successfully']);
                exit();
            }

            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id = ? AND page_key = 'news' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }

            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE page_items SET display_order = ? WHERE id = ? AND page_key = 'news' AND section_key = ?");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id, $section]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Items reordered']);
                    exit();
                }
            }
        }

        // --- 4. CRUD FOR NEWS ARTICLES (NEWS TABLE) ---
        if ($section === 'news-articles' || $section === 'news') {
            if ($action === 'add') {
                $title = trim($input['title'] ?? '');
                $category = trim($input['category'] ?? 'Campus');
                $date = trim($input['date'] ?? date('d-m-Y'));
                $description = trim($input['description'] ?? '');
                $imageUrl = trim($input['image_url'] ?? ($input['image'] ?? ''));

                if (empty($title)) {
                    echo json_encode(['status' => 'error', 'message' => 'News title is required']);
                    exit();
                }

                $stmt = $pdo->prepare("INSERT INTO news (title, category, date, description, image_url) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$title, $category, $date, $description, $imageUrl]);
                echo json_encode(['status' => 'success', 'message' => 'News article published successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $title = trim($input['title'] ?? '');
                $category = trim($input['category'] ?? 'Campus');
                $date = trim($input['date'] ?? date('d-m-Y'));
                $description = trim($input['description'] ?? '');
                $imageUrl = trim($input['image_url'] ?? ($input['image'] ?? ''));

                $stmt = $pdo->prepare("UPDATE news SET title = ?, category = ?, date = ?, description = ?, image_url = ? WHERE id = ?");
                $stmt->execute([$title, $category, $date, $description, $imageUrl, $id]);
                echo json_encode(['status' => 'success', 'message' => 'News article updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM news WHERE id = ?");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'News article deleted successfully']);
                exit();
            }
        }

        // --- 5. CRUD FOR VIGIL PHARM NEWSLETTERS (DOCUMENTS TABLE) ---
        if ($section === 'newsletters') {
            if ($action === 'add') {
                $title = trim($input['title'] ?? '');
                $filePath = trim($input['file_path'] ?? ($input['file'] ?? ''));
                $description = trim($input['description'] ?? ($input['issue_volume'] ?? ''));

                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM documents WHERE category = 'Vigil Pharm Newsletter'");
                $orderStmt->execute();
                $nextOrder = $orderStmt->fetchColumn();

                $stmt = $pdo->prepare("
                    INSERT INTO documents (title, file_path, category, description, display_order, is_active)
                    VALUES (?, ?, 'Vigil Pharm Newsletter', ?, ?, 1)
                ");
                $stmt->execute([$title, $filePath, $description, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Newsletter added successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $title = trim($input['title'] ?? '');
                $filePath = trim($input['file_path'] ?? ($input['file'] ?? ''));
                $description = trim($input['description'] ?? ($input['issue_volume'] ?? ''));

                $stmt = $pdo->prepare("
                    UPDATE documents 
                    SET title = ?, file_path = ?, description = ?
                    WHERE id = ? AND category = 'Vigil Pharm Newsletter'
                ");
                $stmt->execute([$title, $filePath, $description, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Newsletter updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM documents WHERE id = ? AND category = 'Vigil Pharm Newsletter'");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Newsletter deleted successfully']);
                exit();
            }

            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE documents SET is_active = NOT is_active WHERE id = ? AND category = 'Vigil Pharm Newsletter'");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }

            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE documents SET display_order = ? WHERE id = ? AND category = 'Vigil Pharm Newsletter'");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Newsletters reordered']);
                    exit();
                }
            }
        }

        echo json_encode(['status' => 'error', 'message' => 'Invalid action or section']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}
?>
