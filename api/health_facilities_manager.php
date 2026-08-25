<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Centralized Health & Ambulance Facilities Management API for JKKM Pharmacy
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Function to auto-seed initial data if tables are empty for Health Facilities
function autoSeedHealthFacilitiesData($pdo) {
    // 1. Parent Header
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
            VALUES (
                'health-facilities', 
                'header', 
                'Health Facilities', 
                'Campus Well-being', 
                'J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides an on-campus healthcare centre to support the health and well-being of students and staff. The centre facilitates first aid, basic healthcare assistance and initial support for medical concerns arising on campus. A dedicated ambulance service is available for the timely transportation of individuals requiring emergency care or referral to a hospital.'
            )
        ");
        $stmtIns->execute();
    }

    // 2. Dedicated Health Centre
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'dedicated-centre'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, person_name, designation, button_text, button_link)
            VALUES (
                'health-facilities', 
                'dedicated-centre', 
                'Dedicated Health Centre', 
                'The institution maintains a Memorandum of Understanding with Thanthai Periyar Government Headquarters Hospital, Erode, a 1,100+ bed government hospital, strengthening its healthcare and clinical linkages. Blood-donation camps, medication-education activities and public-health awareness programmes are conducted regularly to promote preventive healthcare, responsible medicine use and community well-being.',
                '24/7', 
                'Availability', 
                'Free', 
                'Consultation'
            )
        ");
        $stmtIns->execute();
    }

    // 3. Emergency Care
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'emergency-care'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, subtitle, person_name, button_text, button_link)
            VALUES (
                'health-facilities', 
                'emergency-care', 
                'Emergency Care', 
                'Immediate response team available round the clock. Equipped with a dedicated ambulance for rapid transit to partner multi-specialty hospitals during critical emergencies.',
                'Emergency Hotline',
                '+91 97893 39900',
                'Call Now',
                'tel:+919789339900'
            )
        ");
        $stmtIns->execute();
    }

    // 4. Digital Health
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'digital-health'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, button_text, button_link)
            VALUES (
                'health-facilities', 
                'digital-health', 
                'Digital Health', 
                'Our campus employs a completely digitized health management system. Students can book appointments, access prescriptions, and view diagnostic reports through the student portal securely.',
                'Access Health Portal',
                'https://portal.jkkmihscp.org'
            )
        ");
        $stmtIns->execute();
    }

    // 5. Daily Health Program Header
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'schedule-header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle)
            VALUES (
                'health-facilities', 
                'schedule-header', 
                'Daily Health Program', 
                'Standard operating hours for routine consultations'
            )
        ");
        $stmtIns->execute();
    }

    // 6. Medical Infrastructure Gallery Header
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'gallery-header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle)
            VALUES (
                'health-facilities', 
                'gallery-header', 
                'Our Medical Infrastructure', 
                'Glimpses of our campus health facilities.'
            )
        ");
        $stmtIns->execute();
    }

    // 7. Medical Staff Profiles in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'medical-staff'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultStaff = [
            ['badge' => 'Campus Doctor', 'name' => 'Dr. U. Manikandan', 'degree' => 'MBBS', 'role' => 'Medical Officer', 'icon' => 'FaUserMd'],
            ['badge' => 'Nursing Staff', 'name' => 'V. Kokila', 'degree' => 'M.Sc. (Nursing)', 'role' => 'Healthcare Nursing Officer', 'icon' => 'FaUserNurse'],
            ['badge' => 'Nursing Staff', 'name' => 'P. Sathya', 'degree' => 'M.Sc. (Nursing)', 'role' => 'Healthcare Nursing Officer', 'icon' => 'FaUserNurse']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, description, image_url, display_order, is_active) VALUES ('health-facilities', 'medical-staff', ?, ?, ?, ?, ?, ?, 1)");
        foreach ($defaultStaff as $idx => $s) {
            $ins->execute([$s['name'], $s['degree'], $s['badge'], $s['role'], $s['icon'], $idx]);
        }
    }

    // 8. Health Care Services in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'services'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultServices = [
            'Primary Medical Consultation',
            'First Aid & Trauma Care',
            'Vaccination Drives',
            'Health Counseling',
            'Blood Pressure & Sugar Monitoring',
            'Pharmacy Dispensary'
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, display_order, is_active) VALUES ('health-facilities', 'services', ?, ?, 1)");
        foreach ($defaultServices as $idx => $srv) {
            $ins->execute([$srv, $idx]);
        }
    }

    // 9. Daily Schedule Slots in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'schedule-slots'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultSchedule = [
            ['time' => '08:00 AM', 'label' => 'Morning OPD', 'highlight' => '0'],
            ['time' => '01:00 PM', 'label' => 'Lunch Break', 'highlight' => '0'],
            ['time' => '02:00 PM', 'label' => 'Evening OPD', 'highlight' => '0'],
            ['time' => '24 Hours', 'label' => 'Emergency Services', 'highlight' => '1']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('health-facilities', 'schedule-slots', ?, ?, ?, ?, 1)");
        foreach ($defaultSchedule as $idx => $sch) {
            $ins->execute([$sch['time'], $sch['label'], $sch['highlight'], $idx]);
        }
    }

    // 10. Medical Infrastructure Gallery in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'gallery-images'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultGallery = [
            ['title' => 'Health Facility 1', 'image_url' => '/assets/images/WhatsApp Image 2026-07-31 at 2.32.01 PM (1).jpeg'],
            ['title' => 'Health Facility 2', 'image_url' => '/assets/images/WhatsApp Image 2026-07-31 at 2.32.01 PM.jpeg'],
            ['title' => 'Health Facility 3', 'image_url' => '/assets/images/WhatsApp Image 2026-07-31 at 2.32.02 PM.jpeg']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, image_url, display_order, is_active) VALUES ('health-facilities', 'gallery-images', ?, ?, ?, 1)");
        foreach ($defaultGallery as $idx => $g) {
            $ins->execute([$g['title'], $g['image_url'], $idx]);
        }
    }
}

// Auto-seed check
autoSeedHealthFacilitiesData($pdo);

// -------------------------------------------------------------
// GET METHOD: Retrieve Health & Ambulance Facilities Data
// -------------------------------------------------------------
if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $type = $_GET['type'] ?? 'all';
    $activeFilter = $public ? " AND is_active = 1" : "";

    try {
        $response = [];

        // 1. Parent Header
        if ($type === 'all' || $type === 'header') {
            $stmt = $pdo->prepare("SELECT title, subtitle, content_text FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'header'");
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['header'] = $row ?: [
                'title' => 'Health Facilities',
                'subtitle' => 'Campus Well-being',
                'content_text' => 'J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides an on-campus healthcare centre...'
            ];
        }

        // 2. Dedicated Health Centre
        if ($type === 'all' || $type === 'dedicated-centre') {
            $stmt = $pdo->prepare("SELECT title, content_text, person_name as stat1_value, designation as stat1_label, button_text as stat2_value, button_link as stat2_label FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'dedicated-centre'");
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['dedicated_centre'] = $row ?: [
                'title' => 'Dedicated Health Centre',
                'content_text' => 'The institution maintains a Memorandum of Understanding with Thanthai Periyar Government Headquarters Hospital...',
                'stat1_value' => '24/7',
                'stat1_label' => 'Availability',
                'stat2_value' => 'Free',
                'stat2_label' => 'Consultation'
            ];
        }

        // 3. Emergency Care
        if ($type === 'all' || $type === 'emergency-care') {
            $stmt = $pdo->prepare("SELECT title, content_text, subtitle as hotline_label, person_name as hotline_number, button_text, button_link FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'emergency-care'");
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['emergency_care'] = $row ?: [
                'title' => 'Emergency Care',
                'content_text' => 'Immediate response team available round the clock. Equipped with a dedicated ambulance...',
                'hotline_label' => 'Emergency Hotline',
                'hotline_number' => '+91 97893 39900',
                'button_text' => 'Call Now',
                'button_link' => 'tel:+919789339900'
            ];
        }

        // 4. Medical Staff Profiles
        if ($type === 'all' || $type === 'medical-staff') {
            $stmt = $pdo->prepare("SELECT id, title as name, subtitle as degree, button_text as badge, description as role, image_url as icon, display_order, is_active FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'medical-staff'$activeFilter ORDER BY display_order ASC, id ASC");
            $stmt->execute();
            $response['medical_staff'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }

        // 5. Health Care Services
        if ($type === 'all' || $type === 'services') {
            $stmt = $pdo->prepare("SELECT id, title as service_name, display_order, is_active FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'services'$activeFilter ORDER BY display_order ASC, id ASC");
            $stmt->execute();
            $response['services'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }

        // 6. Digital Health
        if ($type === 'all' || $type === 'digital-health') {
            $stmt = $pdo->prepare("SELECT title, content_text, button_text, button_link FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'digital-health'");
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['digital_health'] = $row ?: [
                'title' => 'Digital Health',
                'content_text' => 'Our campus employs a completely digitized health management system...',
                'button_text' => 'Access Health Portal',
                'button_link' => 'https://portal.jkkmihscp.org'
            ];
        }

        // 7. Daily Health Program Schedule
        if ($type === 'all' || $type === 'schedule') {
            $headerStmt = $pdo->prepare("SELECT title, subtitle FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'schedule-header'");
            $headerStmt->execute();
            $headerRow = $headerStmt->fetch(PDO::FETCH_ASSOC);

            $slotsStmt = $pdo->prepare("SELECT id, title as time, subtitle as label, button_text as is_highlight, display_order, is_active FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'schedule-slots'$activeFilter ORDER BY display_order ASC, id ASC");
            $slotsStmt->execute();

            $response['schedule'] = [
                'header' => $headerRow ?: ['title' => 'Daily Health Program', 'subtitle' => 'Standard operating hours for routine consultations'],
                'slots' => $slotsStmt->fetchAll(PDO::FETCH_ASSOC)
            ];
        }

        // 8. Medical Infrastructure Gallery
        if ($type === 'all' || $type === 'gallery') {
            $headerStmt = $pdo->prepare("SELECT title, subtitle FROM page_content WHERE page_key = 'health-facilities' AND section_key = 'gallery-header'");
            $headerStmt->execute();
            $headerRow = $headerStmt->fetch(PDO::FETCH_ASSOC);

            $imagesStmt = $pdo->prepare("SELECT id, title as caption, image_url, display_order, is_active FROM page_items WHERE page_key = 'health-facilities' AND section_key = 'gallery-images'$activeFilter ORDER BY display_order ASC, id ASC");
            $imagesStmt->execute();

            $response['gallery'] = [
                'header' => $headerRow ?: ['title' => 'Our Medical Infrastructure', 'subtitle' => 'Glimpses of our campus health facilities.'],
                'images' => $imagesStmt->fetchAll(PDO::FETCH_ASSOC)
            ];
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
            $title = trim($input['title'] ?? 'Health Facilities');
            $subtitle = trim($input['subtitle'] ?? 'Campus Well-being');
            $contentText = trim($input['content_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
                VALUES ('health-facilities', 'header', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text)
            ");
            $stmt->execute([$title, $subtitle, $contentText]);
            echo json_encode(['status' => 'success', 'message' => 'Header settings saved successfully']);
            exit();
        }

        // --- 2. SAVE DEDICATED HEALTH CENTRE ---
        if ($action === 'save_dedicated_centre') {
            $title = trim($input['title'] ?? 'Dedicated Health Centre');
            $contentText = trim($input['content_text'] ?? '');
            $stat1Value = trim($input['stat1_value'] ?? '24/7');
            $stat1Label = trim($input['stat1_label'] ?? 'Availability');
            $stat2Value = trim($input['stat2_value'] ?? 'Free');
            $stat2Label = trim($input['stat2_label'] ?? 'Consultation');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, person_name, designation, button_text, button_link)
                VALUES ('health-facilities', 'dedicated-centre', ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), person_name = VALUES(person_name), designation = VALUES(designation), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $contentText, $stat1Value, $stat1Label, $stat2Value, $stat2Label]);
            echo json_encode(['status' => 'success', 'message' => 'Dedicated Health Centre section saved']);
            exit();
        }

        // --- 3. SAVE EMERGENCY CARE ---
        if ($action === 'save_emergency_care') {
            $title = trim($input['title'] ?? 'Emergency Care');
            $contentText = trim($input['content_text'] ?? '');
            $hotlineLabel = trim($input['hotline_label'] ?? 'Emergency Hotline');
            $hotlineNumber = trim($input['hotline_number'] ?? '+91 97893 39900');
            $buttonText = trim($input['button_text'] ?? 'Call Now');
            $buttonLink = trim($input['button_link'] ?? 'tel:+919789339900');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, subtitle, person_name, button_text, button_link)
                VALUES ('health-facilities', 'emergency-care', ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), subtitle = VALUES(subtitle), person_name = VALUES(person_name), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $contentText, $hotlineLabel, $hotlineNumber, $buttonText, $buttonLink]);
            echo json_encode(['status' => 'success', 'message' => 'Emergency Care section saved']);
            exit();
        }

        // --- 4. SAVE DIGITAL HEALTH ---
        if ($action === 'save_digital_health') {
            $title = trim($input['title'] ?? 'Digital Health');
            $contentText = trim($input['content_text'] ?? '');
            $buttonText = trim($input['button_text'] ?? 'Access Health Portal');
            $buttonLink = trim($input['button_link'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, button_text, button_link)
                VALUES ('health-facilities', 'digital-health', ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $contentText, $buttonText, $buttonLink]);
            echo json_encode(['status' => 'success', 'message' => 'Digital Health section saved']);
            exit();
        }

        // --- 5. SAVE SCHEDULE HEADER ---
        if ($action === 'save_schedule_header') {
            $title = trim($input['title'] ?? 'Daily Health Program');
            $subtitle = trim($input['subtitle'] ?? 'Standard operating hours for routine consultations');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle)
                VALUES ('health-facilities', 'schedule-header', ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle)
            ");
            $stmt->execute([$title, $subtitle]);
            echo json_encode(['status' => 'success', 'message' => 'Schedule header saved']);
            exit();
        }

        // --- 6. SAVE GALLERY HEADER ---
        if ($action === 'save_gallery_header') {
            $title = trim($input['title'] ?? 'Our Medical Infrastructure');
            $subtitle = trim($input['subtitle'] ?? 'Glimpses of our campus health facilities.');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle)
                VALUES ('health-facilities', 'gallery-header', ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle)
            ");
            $stmt->execute([$title, $subtitle]);
            echo json_encode(['status' => 'success', 'message' => 'Gallery header saved']);
            exit();
        }

        // --- 7. REPEATABLE CRUD FOR MEDICAL-STAFF, SERVICES, SCHEDULE-SLOTS, GALLERY-IMAGES ---
        $allowedSections = ['medical-staff', 'services', 'schedule-slots', 'gallery-images'];
        if (in_array($section, $allowedSections)) {
            if ($action === 'add') {
                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM page_items WHERE page_key = 'health-facilities' AND section_key = ?");
                $orderStmt->execute([$section]);
                $nextOrder = $orderStmt->fetchColumn();

                $title = trim($input['title'] ?? ($input['name'] ?? ($input['service_name'] ?? ($input['time'] ?? ($input['caption'] ?? '')))));
                $subtitle = trim($input['subtitle'] ?? ($input['degree'] ?? ($input['label'] ?? '')));
                $buttonText = trim($input['button_text'] ?? ($input['badge'] ?? ($input['is_highlight'] ?? '')));
                $description = trim($input['description'] ?? ($input['role'] ?? ''));
                $imageUrl = trim($input['image_url'] ?? ($input['icon'] ?? ''));

                $stmt = $pdo->prepare("
                    INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, description, image_url, display_order, is_active)
                    VALUES ('health-facilities', ?, ?, ?, ?, ?, ?, ?, 1)
                ");
                $stmt->execute([$section, $title, $subtitle, $buttonText, $description, $imageUrl, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Item added successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $title = trim($input['title'] ?? ($input['name'] ?? ($input['service_name'] ?? ($input['time'] ?? ($input['caption'] ?? '')))));
                $subtitle = trim($input['subtitle'] ?? ($input['degree'] ?? ($input['label'] ?? '')));
                $buttonText = trim($input['button_text'] ?? ($input['badge'] ?? ($input['is_highlight'] ?? '')));
                $description = trim($input['description'] ?? ($input['role'] ?? ''));
                $imageUrl = trim($input['image_url'] ?? ($input['icon'] ?? ''));

                $stmt = $pdo->prepare("
                    UPDATE page_items 
                    SET title = ?, subtitle = ?, button_text = ?, description = ?, image_url = ?
                    WHERE id = ? AND page_key = 'health-facilities' AND section_key = ?
                ");
                $stmt->execute([$title, $subtitle, $buttonText, $description, $imageUrl, $id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ? AND page_key = 'health-facilities' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item deleted successfully']);
                exit();
            }

            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id = ? AND page_key = 'health-facilities' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }

            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE page_items SET display_order = ? WHERE id = ? AND page_key = 'health-facilities' AND section_key = ?");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id, $section]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Items reordered']);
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
