<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Contact Page Management API
// Handles: Page Content (header, address, phones, admin contact, email, office hours, form settings, map)
//           Telephone Directory (CRUD + reorder + toggle)
// Visitor messages remain in contact.php (unchanged)

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// ---------------------------------------------------------------
// AUTO-CREATE contact_directory TABLE if it doesn't exist
// ---------------------------------------------------------------
$pdo->exec("
    CREATE TABLE IF NOT EXISTS contact_directory (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role_label VARCHAR(150) NOT NULL,
        person_name VARCHAR(200) NOT NULL,
        phone VARCHAR(50) DEFAULT '',
        email VARCHAR(200) DEFAULT '',
        display_order INT DEFAULT 0,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
");

// ---------------------------------------------------------------
// AUTO-SEED initial data if empty
// ---------------------------------------------------------------
function autoSeedContactData($pdo) {
    // 1. Header
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='header'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, subtitle, content_text) VALUES ('contact','header','Contact Us','Get In Touch','Have queries about seat availability, admissions, fee concessions, or research cells? Send us a message.')")->execute();
    }

    // 2. Postal Address
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='postal-address'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text) VALUES ('contact','postal-address','Postal Address','THE PRINCIPAL,\nJ.K.K. Munirajah Institute of Health Sciences College of Pharmacy,\nT.N.Palayam (PO), Gobi Taluk,\nErode District, Tamil Nadu, India - 638506.')")->execute();
    }

    // 3. Phone Contacts (stored as page_items)
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key='contact' AND section_key='phone-contacts'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $phones = [
            ['Landline', '04285-262220'],
            ['Cell', '+91 99524 79006'],
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, display_order, is_active) VALUES ('contact','phone-contacts',?,?,?,1)");
        foreach ($phones as $i => $p) {
            $ins->execute([$p[0], $p[1], $i]);
        }
    }

    // 4. Administrative Contact
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='admin-contact'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text, button_link) VALUES ('contact','admin-contact','Administrative Contact','+91 97893 39900','tel:9789339900')")->execute();
    }

    // 5. Email / Admissions Email
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='email-admissions'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text) VALUES ('contact','email-admissions','Email Admissions','principal309@gmail.com')")->execute();
    }

    // 6. Office Hours
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='office-hours'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text) VALUES ('contact','office-hours','Office Hours','Monday - Saturday: 09:00 AM - 05:00 PM\nSunday: Closed')")->execute();
    }

    // 7. Send Us a Message (form settings)
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='form-settings'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, button_text, secondary_content) VALUES ('contact','form-settings','Send Us a Message','Contact Form','Have queries about seat availability, admissions, fee concessions, or research cells?','Send Query','Message sent successfully! We will get back to you soon.')")->execute();
    }

    // 8. Location / Google Map
    $s = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key='contact' AND section_key='location-map'");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text, button_link) VALUES ('contact','location-map','Campus Map','JKKM Institute Of Health Sciences College Of Pharmacy, T.N.palayam, Gobichettipalayam, Tamil Nadu 638506','https://maps.google.com/maps?q=JKKM+Institute+Of+Health+Sciences+College+Of+Pharmacy%2C+G99W%2B8V2%2C+T.N.palayam%2C+Gobichettipalayam%2C+Tamil+Nadu+638506&t=k&z=17&ie=UTF8&iwloc=&output=embed')")->execute();
    }

    // 9. Telephone Directory
    $s = $pdo->prepare("SELECT COUNT(*) FROM contact_directory");
    $s->execute();
    if ($s->fetchColumn() == 0) {
        $entries = [
            [1, 'Principal', 'Dr. P. Perumal', '9940939295', 'Principal@jkkmihsp.org'],
            [2, 'IQAC', 'Mr. K. Gobinath', '9524398799', 'iqac@jkkmihscp.org'],
            [3, 'M. Pharm Course Coordinator', 'Dr. K. Mohanraj', '9952479006', 'mohanraj@jkkmihscp.org'],
            [4, 'Pharm.D Course Coordinator', 'Dr. K. Abhenaya', '9080356729', 'abhenaya@jkkmihscp.org'],
            [5, 'B. Pharm Course Coordinator', 'Dr. S. T. Logeswar', '8825538848', 'logeswar@jkkmihscp.org'],
            [6, 'D. Pharm Course Coordinator', 'Dr. K. Karunakaran', '7680824529', 'karunakaran@jkkmihscp.org'],
            [7, 'Librarian', 'Mr. K. Varadharajan', '9865343801', 'library@jkkmihscp.org'],
            [8, 'NSS Coordinator', 'Dr. S. T. Logeswar', '8825538848', 'logeswar@jkkmihscp.org'],
            [9, 'Police', 'Bungalow Pudhur Police Station', '04285260225', ''],
            [10, 'Fire', 'Fire Station, Sathymangalam', '04295 220231', ''],
            [11, 'Emergency', 'JKKM Medical Emergency Health Center', '8940355391', ''],
        ];
        $ins = $pdo->prepare("INSERT INTO contact_directory (display_order, role_label, person_name, phone, email, is_active) VALUES (?,?,?,?,?,1)");
        foreach ($entries as $e) {
            $ins->execute($e);
        }
    }
}

autoSeedContactData($pdo);

// ---------------------------------------------------------------
// GET — Return all Contact page content
// ---------------------------------------------------------------
if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $activeFilter = $public ? " AND is_active = 1" : "";

    try {
        $response = [];

        // All singleton sections from page_content
        $sections = ['header', 'postal-address', 'admin-contact', 'email-admissions', 'office-hours', 'form-settings', 'location-map'];
        foreach ($sections as $sec) {
            $st = $pdo->prepare("SELECT * FROM page_content WHERE page_key='contact' AND section_key=?");
            $st->execute([$sec]);
            $row = $st->fetch(PDO::FETCH_ASSOC);
            if ($row) $response[$sec] = $row;
        }

        // Phone contacts (repeatable page_items)
        $st = $pdo->prepare("SELECT id, title as label, subtitle as number, display_order, is_active FROM page_items WHERE page_key='contact' AND section_key='phone-contacts'$activeFilter ORDER BY display_order ASC, id ASC");
        $st->execute();
        $response['phone_contacts'] = $st->fetchAll(PDO::FETCH_ASSOC);

        // Telephone Directory
        $st = $pdo->prepare("SELECT * FROM contact_directory$activeFilter ORDER BY display_order ASC, id ASC");
        // Fix: activeFilter has "AND" prefix, so for non-public we need WHERE
        if ($public) {
            $st2 = $pdo->prepare("SELECT * FROM contact_directory WHERE is_active = 1 ORDER BY display_order ASC, id ASC");
        } else {
            $st2 = $pdo->prepare("SELECT * FROM contact_directory ORDER BY display_order ASC, id ASC");
        }
        $st2->execute();
        $response['directory'] = $st2->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['status' => 'success', 'data' => $response]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

// ---------------------------------------------------------------
// POST — Save / CRUD actions
// ---------------------------------------------------------------
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    $section = $input['section'] ?? '';

    try {
        // --- SAVE SINGLETON PAGE_CONTENT SECTIONS ---
        $singletonSections = ['header', 'postal-address', 'admin-contact', 'email-admissions', 'office-hours', 'form-settings', 'location-map'];
        if (in_array($action, array_map(fn($s) => 'save_' . str_replace('-', '_', $s), $singletonSections))) {
            // Map action back to section key
            $sectionMap = [
                'save_header' => 'header',
                'save_postal_address' => 'postal-address',
                'save_admin_contact' => 'admin-contact',
                'save_email_admissions' => 'email-admissions',
                'save_office_hours' => 'office-hours',
                'save_form_settings' => 'form-settings',
                'save_location_map' => 'location-map',
            ];
            $secKey = $sectionMap[$action] ?? null;

            if ($secKey) {
                $title = trim($input['title'] ?? '');
                $subtitle = trim($input['subtitle'] ?? '');
                $contentText = trim($input['content_text'] ?? '');
                $buttonText = trim($input['button_text'] ?? '');
                $buttonLink = trim($input['button_link'] ?? '');
                $secondaryContent = trim($input['secondary_content'] ?? '');

                $st = $pdo->prepare("
                    INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, button_text, button_link, secondary_content)
                    VALUES ('contact', ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        title = VALUES(title),
                        subtitle = VALUES(subtitle),
                        content_text = VALUES(content_text),
                        button_text = VALUES(button_text),
                        button_link = VALUES(button_link),
                        secondary_content = VALUES(secondary_content)
                ");
                $st->execute([$secKey, $title, $subtitle, $contentText, $buttonText, $buttonLink, $secondaryContent]);
                echo json_encode(['status' => 'success', 'message' => 'Section saved successfully']);
                exit();
            }
        }

        // --- PHONE CONTACTS CRUD ---
        if ($section === 'phone-contacts') {
            if ($action === 'add') {
                $label = trim($input['label'] ?? $input['title'] ?? '');
                $number = trim($input['number'] ?? $input['subtitle'] ?? '');
                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM page_items WHERE page_key='contact' AND section_key='phone-contacts'");
                $orderStmt->execute();
                $nextOrder = $orderStmt->fetchColumn();
                $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, display_order, is_active) VALUES ('contact','phone-contacts',?,?,?,1)")->execute([$label, $number, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Phone added', 'id' => $pdo->lastInsertId()]);
                exit();
            }
            if ($action === 'edit') {
                $id = (int)$input['id'];
                $label = trim($input['label'] ?? $input['title'] ?? '');
                $number = trim($input['number'] ?? $input['subtitle'] ?? '');
                $pdo->prepare("UPDATE page_items SET title=?, subtitle=? WHERE id=? AND page_key='contact' AND section_key='phone-contacts'")->execute([$label, $number, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Phone updated']);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)$input['id'];
                $pdo->prepare("DELETE FROM page_items WHERE id=? AND page_key='contact' AND section_key='phone-contacts'")->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Phone deleted']);
                exit();
            }
            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id=? AND page_key='contact' AND section_key='phone-contacts'")->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }
            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                $st = $pdo->prepare("UPDATE page_items SET display_order=? WHERE id=? AND page_key='contact' AND section_key='phone-contacts'");
                foreach ($orderList as $idx => $id) { $st->execute([$idx, $id]); }
                echo json_encode(['status' => 'success', 'message' => 'Reordered']);
                exit();
            }
        }

        // --- TELEPHONE DIRECTORY CRUD ---
        if ($section === 'directory') {
            if ($action === 'add') {
                $role = trim($input['role_label'] ?? '');
                $name = trim($input['person_name'] ?? '');
                $phone = trim($input['phone'] ?? '');
                $email = trim($input['email'] ?? '');
                $orderStmt = $pdo->query("SELECT COALESCE(MAX(display_order), 0) + 1 FROM contact_directory");
                $nextOrder = $orderStmt->fetchColumn();
                $pdo->prepare("INSERT INTO contact_directory (role_label, person_name, phone, email, display_order, is_active) VALUES (?,?,?,?,?,1)")->execute([$role, $name, $phone, $email, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Directory entry added', 'id' => $pdo->lastInsertId()]);
                exit();
            }
            if ($action === 'edit') {
                $id = (int)$input['id'];
                $role = trim($input['role_label'] ?? '');
                $name = trim($input['person_name'] ?? '');
                $phone = trim($input['phone'] ?? '');
                $email = trim($input['email'] ?? '');
                $pdo->prepare("UPDATE contact_directory SET role_label=?, person_name=?, phone=?, email=? WHERE id=?")->execute([$role, $name, $phone, $email, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Directory entry updated']);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)$input['id'];
                $pdo->prepare("DELETE FROM contact_directory WHERE id=?")->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Directory entry deleted']);
                exit();
            }
            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $pdo->prepare("UPDATE contact_directory SET is_active = NOT is_active WHERE id=?")->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }
            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                $st = $pdo->prepare("UPDATE contact_directory SET display_order=? WHERE id=?");
                foreach ($orderList as $idx => $id) { $st->execute([$idx, $id]); }
                echo json_encode(['status' => 'success', 'message' => 'Directory reordered']);
                exit();
            }
        }

        echo json_encode(['status' => 'error', 'message' => 'Invalid action or section']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
    exit();
}
?>
