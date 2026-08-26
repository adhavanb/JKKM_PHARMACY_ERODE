<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Menu Settings API
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$settings_key = 'main_menu';

// Default menu fallback (matches original hardcoded menu)
$defaultMenu = [
    ['name' => 'Home', 'path' => '/'],
    ['name' => 'About Us', 'dropdown' => [
        ['name' => 'Our Vision', 'path' => '/about/vision'],
        ['name' => 'Our Mission', 'path' => '/about/mission'],
        ['name' => "Founder's Message", 'path' => '/about/founder-message'],
        ['name' => "Chairman's Message", 'path' => '/about/chairman-message'],
        ['name' => "Secretary's Message", 'path' => '/about/secretary-message'],
        ['name' => "Principal's Message", 'path' => '/about/principal-message']
    ]],
    ['name' => 'Academics', 'dropdown' => [
        ['name' => 'Programs Offered', 'path' => '/academics/programs'],
        ['name' => 'Academic Calendar', 'path' => '/academics/calendar'],
        ['name' => 'Teaching Faculty', 'path' => '/faculty'],
        ['name' => 'Non-Teaching Faculty', 'path' => '/academics/non-teaching-faculty'],
        ['name' => 'Syllabus Details', 'path' => '/academics/syllabus']
    ]],
    ['name' => 'Research', 'dropdown' => [
        ['name' => 'R & D Cell', 'path' => '/research/rd-cell'],
        ['name' => 'Incubation Centre (E-Cell)', 'path' => '/research/e-cell']
    ]],
    ['name' => 'Placement', 'path' => '/placement'],
    ['name' => 'Quality & Committees', 'dropdown' => [
        ['name' => 'Institutional Innovation Council (IIC)', 'path' => '/research/iic'],
        ['name' => 'IQAC Composition', 'path' => '/iqac/iqac'],
        ['name' => 'MoU Meeting', 'path' => '/iqac/mou'],
        ['name' => 'NAAC Certifications', 'path' => '/iqac/naac'],
        ['name' => 'NIRF Cycle Reports', 'path' => '/nirf'],
        ['name' => 'RTI Disclosures', 'path' => '/iqac/rti'],
        ['name' => 'Anti Ragging Cell', 'path' => '/committees/anti-ragging'],
        ['name' => 'Sexual Harassment Committee', 'path' => '/committees/sexual-harassment'],
        ['name' => 'Internal Complaints Committee', 'path' => '/committees/internal-complaints'],
        ['name' => 'SC/ST Cell Committee', 'path' => '/committees/sc-st'],
        ['name' => 'Grievance Redressal', 'path' => '/committees/grievance-redressal'],
        ['name' => 'Health & Ambulance Facilities', 'path' => '/committees/health-facilities']
    ]],
    ['name' => 'Campus Life', 'dropdown' => [
        ['name' => 'Announcements / News', 'path' => '/news'],
        ['name' => 'Library & Digital Resources', 'path' => '/infrastructure/library'],
        ['name' => 'Hostel Accommodations', 'path' => '/infrastructure/hostels'],
        ['name' => 'Transportation Services', 'path' => '/infrastructure/transportation'],
        ['name' => 'Canteen & Catering', 'path' => '/infrastructure/canteen'],
        ['name' => 'Sports & Athletics', 'path' => '/infrastructure/sports'],
        ['name' => 'NSS (National Service Scheme)', 'path' => '/committees/nss'],
        ['name' => 'Alumni Association', 'path' => '/alumni'],
        ['name' => 'Feedback Forms', 'path' => '/feedback'],
        ['name' => 'Campus Gallery', 'path' => '/gallery']
    ]],
    ['name' => 'Contact', 'path' => '/contact']
];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    try {
        $stmt = $pdo->prepare("SELECT settings_value FROM settings WHERE settings_key = ?");
        $stmt->execute([$settings_key]);
        $row = $stmt->fetch();

        if ($row) {
            echo json_encode(['status' => 'success', 'data' => json_decode($row['settings_value'], true)]);
        } else {
            echo json_encode(['status' => 'success', 'data' => $defaultMenu]);
        }
    } catch (PDOException $e) {
        // Fallback to default if table doesn't exist
        echo json_encode(['status' => 'success', 'data' => $defaultMenu]);
    }
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['menu_data'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Missing menu_data']);
        exit();
    }

    $json_value = json_encode($input['menu_data']);

    try {
        // Ensure table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
            settings_key VARCHAR(50) PRIMARY KEY,
            settings_value LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");

        $stmt = $pdo->prepare("
            INSERT INTO settings (settings_key, settings_value)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE settings_value = VALUES(settings_value)
        ");
        
        if ($stmt->execute([$settings_key, $json_value])) {
            echo json_encode(['status' => 'success', 'message' => 'Menu updated successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update menu']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
