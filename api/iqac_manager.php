<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Centralized IQAC Management & Public Sync API for JKKM Pharmacy
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Ensure supporting table for key functions exists if needed
try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `iqac_functions` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `content` TEXT NOT NULL,
            `display_order` INT NOT NULL DEFAULT 0,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
} catch (PDOException $e) {
    // Ignore if table creation fails
}

// Function to auto-seed initial data if tables are empty for IQAC
function autoSeedIQACData($pdo) {
    // 1. Seed page_content for header
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
            VALUES ('iqac', 'iqac-header', 'Audit & Accreditation Portal', 'Quality Control', 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.')
        ");
        $stmtIns->execute();
    }

    // 2. Seed page_content for intro & vision
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-intro'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, secondary_content)
            VALUES (
                'iqac', 
                'iqac-intro', 
                'Internal Quality Assurance Cell (IQAC)', 
                'Vision of IQAC', 
                'The major goal of the National Assessment and Accreditation Council is to improve the quality of education. The NAAC committee has proposed the concept of forming an Internal Quality Assurance Cell (IQAC). IQAC is a structure that would help educational institutions to improve their work processes and achieve learning outcomes & objectives.',
                'To introduce a consistent plan of action that would lead the organization towards progress, preparing strategies for efficient & timely work processes, academic research, affordable/innovative approaches, use of ICT, and best assessment processes.'
            )
        ");
        $stmtIns->execute();
    }

    // 3. Seed page_content for RTI declaration
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-rti'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, button_text, file_path)
            VALUES (
                'iqac',
                'iqac-rti',
                'Right to Information (RTI) Declaration',
                'As per the regulatory standards set by government commissions, the college maintains complete transparency and lists public disclosures in accordance with the Right to Information Act.',
                'Download RTI-ACT Regulation PDF',
                '/assets/Files/RTI-ACT.pdf'
            )
        ");
        $stmtIns->execute();
    }

    // 4. Seed Key Functions list
    $stmt = $pdo->query("SELECT COUNT(*) FROM iqac_functions");
    if ($stmt->fetchColumn() == 0) {
        $defaultFunctions = [
            'Setting quality benchmarks for academic/non-academic operations',
            'Fostering student-centric learning environment & edTech tools',
            'Collection & assessment of stakeholder feedback data',
            'Submission of Annual Quality Assurance Reports (AQAR)'
        ];
        $fnStmt = $pdo->prepare("INSERT INTO iqac_functions (content, display_order, is_active) VALUES (?, ?, 1)");
        foreach ($defaultFunctions as $idx => $fn) {
            $fnStmt->execute([$fn, $idx]);
        }
    }

    // 5. Seed Committee Members if empty in page_items
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'iqac' AND section_key = 'iqac-composition'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultMembers = [
            ['criteria' => 'Chairperson – Head of the Institution', 'name' => 'Dr. P. PERUMAL', 'role' => 'PROFESSOR CUM PRINCIPAL'],
            ['criteria' => 'Management Representative', 'name' => 'Dr. K. SRIDHARAN', 'role' => 'MANAGEMENT REPRESENTATIVE'],
            ['criteria' => 'IQAC Coordinator', 'name' => 'Mr. S. KANNAN', 'role' => 'ASSOCIATE PROFESSOR'],
            ['criteria' => 'Member of Faculty (Professor)', 'name' => 'Dr. P. MOHANRAJ', 'role' => 'PROFESSOR'],
            ['criteria' => 'Member of Faculty (Professor)', 'name' => 'Dr. S. SELVARAJ', 'role' => 'PROFESSOR'],
            ['criteria' => 'Member of Faculty (Associate Professor)', 'name' => 'Dr. J. PRIYA', 'role' => 'ASSOCIATE PROFESSOR'],
            ['criteria' => 'Member of Faculty (Associate Professor)', 'name' => 'Dr. K. ABHENAYA', 'role' => 'ASSOCIATE PROFESSOR'],
            ['criteria' => 'Member of Faculty (Associate Professor)', 'name' => 'Ms. M. REVATHI', 'role' => 'ASSOCIATE PROFESSOR'],
            ['criteria' => 'Member of Faculty (Assistant Professor)', 'name' => 'Mr. K. GOBINATH', 'role' => 'ASSISTANT PROFESSOR'],
            ['criteria' => 'Student Nominee', 'name' => 'Mr. R. KAVIARASAN', 'role' => 'III Pharm. D Student'],
            ['criteria' => 'Industry Nominee', 'name' => 'Mr. K. KARTHIK', 'role' => 'PRODUCTION MANAGER'],
            ['criteria' => 'Parent Nominee', 'name' => 'Mr. T. SARAVANAKUMAR', 'role' => 'S. VARSHA (IV B. Pharm) Father'],
            ['criteria' => 'Nominee from local society', 'name' => 'Mr. S. ANBUTHANGAM', 'role' => 'LOCAL SOCIETY'],
            ['criteria' => 'Nominee from employer', 'name' => 'Mr. S. SAMAYAMUTHU', 'role' => 'CASHIER'],
            ['criteria' => 'Alumni Nominee', 'name' => 'Mr. S. JEGAN', 'role' => 'ALUMNI']
        ];
        $memStmt = $pdo->prepare("
            INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active)
            VALUES ('iqac', 'iqac-composition', ?, ?, ?, ?, 1)
        ");
        foreach ($defaultMembers as $idx => $m) {
            $memStmt->execute([$m['name'], $m['criteria'], $m['role'], $idx]);
        }
    }

    // 6. Seed default documents if empty in documents table
    $docCheck = $pdo->query("SELECT COUNT(*) FROM documents WHERE category IN ('IQAC MOM', 'NAAC', 'NIRF', 'RTI')");
    if ($docCheck->fetchColumn() == 0) {
        $defaultDocs = [
            ['title' => 'IQAC MOM 2022-23', 'category' => 'IQAC MOM', 'page_key' => 'quality', 'section_key' => 'quality-iqac', 'file_path' => '/assets/Files/IQAC/IQAC MOM 2022-23.pdf', 'display_order' => 0],
            ['title' => 'IQAC MOM 2021-22', 'category' => 'IQAC MOM', 'page_key' => 'quality', 'section_key' => 'quality-iqac', 'file_path' => '/assets/Files/IQAC/IQAC MOM 2021-22.pdf', 'display_order' => 1],
            ['title' => 'IQAC MOM 2020-21', 'category' => 'IQAC MOM', 'page_key' => 'quality', 'section_key' => 'quality-iqac', 'file_path' => '/assets/Files/IQAC/IQAC MOM 2020-21.pdf', 'display_order' => 2],
            ['title' => 'IQAC MOM 2019-20', 'category' => 'IQAC MOM', 'page_key' => 'quality', 'section_key' => 'quality-iqac', 'file_path' => '/assets/Files/IQAC/IQAC MOM 2019-20.pdf', 'display_order' => 3],
            ['title' => 'IQAC MOM 2018-19', 'category' => 'IQAC MOM', 'page_key' => 'quality', 'section_key' => 'quality-iqac', 'file_path' => '/assets/Files/IQAC/IQAC MOM 2018-19.pdf', 'display_order' => 4],
            ['title' => 'NAAC Undertaking', 'category' => 'NAAC', 'page_key' => 'quality', 'section_key' => 'quality-naac', 'file_path' => '/assets/Files/NAAC Undertaking.pdf', 'display_order' => 0],
            ['title' => 'Self Study Report (SSR)', 'category' => 'NAAC', 'page_key' => 'quality', 'section_key' => 'quality-naac', 'file_path' => '/assets/Files/NAAC/SSR/SSR.pdf', 'display_order' => 1],
            ['title' => 'NAAC Self Declaration', 'category' => 'NAAC', 'page_key' => 'quality', 'section_key' => 'quality-naac', 'file_path' => '/assets/Files/NAAC Self Declaration.pdf', 'display_order' => 2],
            ['title' => 'NIRF Report 2026', 'category' => 'NIRF', 'page_key' => 'quality', 'section_key' => 'quality-nirf', 'file_path' => '/assets/Files/NIRF/2026.pdf', 'display_order' => 0],
            ['title' => 'NIRF Report 2025', 'category' => 'NIRF', 'page_key' => 'quality', 'section_key' => 'quality-nirf', 'file_path' => '/assets/Files/NIRF/2025.pdf', 'display_order' => 1],
            ['title' => 'NIRF Report 2024', 'category' => 'NIRF', 'page_key' => 'quality', 'section_key' => 'quality-nirf', 'file_path' => '/assets/Files/NIRF/2024.pdf', 'display_order' => 2],
            ['title' => 'Right to Information (RTI) Act', 'category' => 'RTI', 'page_key' => 'quality', 'section_key' => 'quality-rti', 'file_path' => '/assets/Files/RTI-ACT.pdf', 'display_order' => 0],
        ];
        $docStmt = $pdo->prepare("
            INSERT INTO documents (title, category, page_key, section_key, file_path, display_order)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        foreach ($defaultDocs as $d) {
            $docStmt->execute([$d['title'], $d['category'], $d['page_key'], $d['section_key'], $d['file_path'], $d['display_order']]);
        }
    }
}

// Perform auto-seeding check
autoSeedIQACData($pdo);

// -------------------------------------------------------------
// GET METHOD: Retrieve IQAC Data
// -------------------------------------------------------------
if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $type = $_GET['type'] ?? 'all';

    try {
        $response = [];

        // 1. Header Data
        if ($type === 'all' || $type === 'header') {
            $stmt = $pdo->prepare("SELECT title, subtitle, content_text FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-header'");
            $stmt->execute();
            $header = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['header'] = $header ? [
                'title' => $header['title'] ?? 'Audit & Accreditation Portal',
                'subtitle' => $header['subtitle'] ?? 'Quality Control',
                'content_text' => $header['content_text'] ?? 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.'
            ] : [
                'title' => 'Audit & Accreditation Portal',
                'subtitle' => 'Quality Control',
                'content_text' => 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.'
            ];
        }

        // 2. Intro, Vision, and Section Text
        if ($type === 'all' || $type === 'intro') {
            $stmt = $pdo->prepare("SELECT title, subtitle, content_text, secondary_content FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-intro'");
            $stmt->execute();
            $intro = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['intro'] = $intro ? [
                'heading' => $intro['title'] ?? 'Internal Quality Assurance Cell (IQAC)',
                'vision_title' => $intro['subtitle'] ?? 'Vision of IQAC',
                'intro_text' => $intro['content_text'] ?? '',
                'vision_text' => $intro['secondary_content'] ?? ''
            ] : [
                'heading' => 'Internal Quality Assurance Cell (IQAC)',
                'vision_title' => 'Vision of IQAC',
                'intro_text' => 'The major goal of the National Assessment and Accreditation Council is to improve the quality of education.',
                'vision_text' => 'To introduce a consistent plan of action that would lead the organization towards progress.'
            ];
        }

        // 3. Key Functions List
        if ($type === 'all' || $type === 'functions') {
            $fnQuery = "SELECT id, content, display_order, is_active FROM iqac_functions" . ($public ? " WHERE is_active = 1" : "") . " ORDER BY display_order ASC, id ASC";
            $response['functions'] = $pdo->query($fnQuery)->fetchAll(PDO::FETCH_ASSOC);
        }

        // 4. Committee Members Composition
        if ($type === 'all' || $type === 'members' || $type === 'composition') {
            $memQuery = "SELECT id, title as name, subtitle as criteria, button_text as role, display_order, is_active 
                         FROM page_items 
                         WHERE page_key = 'iqac' AND section_key = 'iqac-composition'" 
                         . ($public ? " AND is_active = 1" : "") . " 
                         ORDER BY display_order ASC, id ASC";
            $response['members'] = $pdo->query($memQuery)->fetchAll(PDO::FETCH_ASSOC);
        }

        // 5. Minutes of Meetings (MOM)
        if ($type === 'all' || $type === 'mom') {
            $momQuery = "SELECT id, title, description, file_path, original_name, display_order 
                         FROM documents 
                         WHERE category = 'IQAC MOM' 
                         ORDER BY display_order ASC, id ASC";
            $response['mom'] = $pdo->query($momQuery)->fetchAll(PDO::FETCH_ASSOC);
        }

        // 5b. MoU Meetings (MOU)
        if ($type === 'all' || $type === 'mou') {
            $mouQuery = "SELECT id, title, description, file_path, original_name, display_order 
                         FROM documents 
                         WHERE category = 'MoU Meeting' 
                         ORDER BY display_order ASC, id ASC";
            $response['mou'] = $pdo->query($mouQuery)->fetchAll(PDO::FETCH_ASSOC);
        }

        // 6. NAAC Certifications
        if ($type === 'all' || $type === 'naac') {
            $naacQuery = "SELECT id, title, description, file_path, original_name, display_order 
                          FROM documents 
                          WHERE category = 'NAAC' 
                          ORDER BY display_order ASC, id ASC";
            $response['naac'] = $pdo->query($naacQuery)->fetchAll(PDO::FETCH_ASSOC);
        }

        // 7. RTI Compliance
        if ($type === 'all' || $type === 'rti') {
            $stmt = $pdo->prepare("SELECT title, content_text, button_text, file_path FROM page_content WHERE page_key = 'iqac' AND section_key = 'iqac-rti'");
            $stmt->execute();
            $rtiHeader = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $rtiDocsQuery = "SELECT id, title, description, file_path, original_name, display_order 
                             FROM documents 
                             WHERE category = 'RTI' 
                             ORDER BY display_order ASC, id ASC";
            $rtiDocs = $pdo->query($rtiDocsQuery)->fetchAll(PDO::FETCH_ASSOC);

            $response['rti'] = [
                'heading' => $rtiHeader['title'] ?? 'Right to Information (RTI) Declaration',
                'description' => $rtiHeader['content_text'] ?? 'As per the regulatory standards set by government commissions, the college maintains complete transparency and lists public disclosures in accordance with the Right to Information Act.',
                'button_text' => $rtiHeader['button_text'] ?? 'Download RTI-ACT Regulation PDF',
                'file_path' => $rtiHeader['file_path'] ?? ($rtiDocs[0]['file_path'] ?? '/assets/Files/RTI-ACT.pdf'),
                'documents' => $rtiDocs
            ];
        }

        // 8. NIRF Reports
        if ($type === 'all' || $type === 'nirf') {
            $nirfQuery = "SELECT id, title, description, file_path, original_name, display_order 
                          FROM documents 
                          WHERE category = 'NIRF' 
                          ORDER BY display_order ASC, id ASC";
            $nirfList = $pdo->query($nirfQuery)->fetchAll(PDO::FETCH_ASSOC);
            
            // Extract year if available
            foreach ($nirfList as &$item) {
                if (preg_match('/\b(20\d{2})\b/', $item['title'] . ' ' . $item['file_path'], $matches)) {
                    $item['year'] = $matches[1];
                } else {
                    $item['year'] = $item['description'] ?: '2026';
                }
            }
            $response['nirf'] = $nirfList;
        }

        echo json_encode(['status' => 'success', 'data' => $response]);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
    exit();
}

// -------------------------------------------------------------
// POST METHOD: Add / Edit / Delete / Reorder / Toggle Operations
// -------------------------------------------------------------
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    $section = $input['section'] ?? '';

    try {
        // --- 1. SAVE HEADER ---
        if ($action === 'save_header') {
            $title = trim($input['title'] ?? 'Audit & Accreditation Portal');
            $subtitle = trim($input['subtitle'] ?? 'Quality Control');
            $contentText = trim($input['content_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
                VALUES ('iqac', 'iqac-header', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text)
            ");
            $stmt->execute([$title, $subtitle, $contentText]);

            echo json_encode(['status' => 'success', 'message' => 'IQAC Header settings saved successfully']);
            exit();
        }

        // --- 2. SAVE INTRO & VISION ---
        if ($action === 'save_intro') {
            $heading = trim($input['heading'] ?? 'Internal Quality Assurance Cell (IQAC)');
            $visionTitle = trim($input['vision_title'] ?? 'Vision of IQAC');
            $introText = trim($input['intro_text'] ?? '');
            $visionText = trim($input['vision_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, secondary_content)
                VALUES ('iqac', 'iqac-intro', ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text), secondary_content = VALUES(secondary_content)
            ");
            $stmt->execute([$heading, $visionTitle, $introText, $visionText]);

            echo json_encode(['status' => 'success', 'message' => 'IQAC Intro & Vision text saved successfully']);
            exit();
        }

        // --- 3. SAVE RTI DECLARATION HEADER ---
        if ($action === 'save_rti_header') {
            $heading = trim($input['heading'] ?? 'Right to Information (RTI) Declaration');
            $description = trim($input['description'] ?? '');
            $buttonText = trim($input['button_text'] ?? 'Download RTI-ACT Regulation PDF');
            $filePath = trim($input['file_path'] ?? '/assets/Files/RTI-ACT.pdf');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, button_text, file_path)
                VALUES ('iqac', 'iqac-rti', ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), button_text = VALUES(button_text), file_path = VALUES(file_path)
            ");
            $stmt->execute([$heading, $description, $buttonText, $filePath]);

            echo json_encode(['status' => 'success', 'message' => 'RTI Declaration updated successfully']);
            exit();
        }

        // --- 4. KEY FUNCTIONS CRUD ---
        if ($section === 'functions') {
            if ($action === 'add') {
                $content = trim($input['content'] ?? '');
                $orderStmt = $pdo->query("SELECT COALESCE(MAX(display_order), 0) + 1 FROM iqac_functions");
                $nextOrder = $orderStmt->fetchColumn();

                $stmt = $pdo->prepare("INSERT INTO iqac_functions (content, display_order, is_active) VALUES (?, ?, 1)");
                $stmt->execute([$content, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Key function added', 'id' => $pdo->lastInsertId()]);
                exit();
            }
            if ($action === 'edit') {
                $id = (int)$input['id'];
                $content = trim($input['content'] ?? '');
                $stmt = $pdo->prepare("UPDATE iqac_functions SET content = ? WHERE id = ?");
                $stmt->execute([$content, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Key function updated']);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM iqac_functions WHERE id = ?");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Key function deleted']);
                exit();
            }
            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE iqac_functions SET is_active = NOT is_active WHERE id = ?");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }
            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE iqac_functions SET display_order = ? WHERE id = ?");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Functions reordered']);
                    exit();
                }
            }
        }

        // --- 5. COMMITTEE MEMBERS CRUD (page_items) ---
        if ($section === 'members' || $section === 'composition') {
            if ($action === 'add') {
                $name = trim($input['name'] ?? '');
                $criteria = trim($input['criteria'] ?? '');
                $role = trim($input['role'] ?? '');

                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM page_items WHERE page_key = 'iqac' AND section_key = 'iqac-composition'");
                $orderStmt->execute();
                $nextOrder = $orderStmt->fetchColumn();

                $stmt = $pdo->prepare("
                    INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active)
                    VALUES ('iqac', 'iqac-composition', ?, ?, ?, ?, 1)
                ");
                $stmt->execute([$name, $criteria, $role, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Committee member added', 'id' => $pdo->lastInsertId()]);
                exit();
            }
            if ($action === 'edit') {
                $id = (int)$input['id'];
                $name = trim($input['name'] ?? '');
                $criteria = trim($input['criteria'] ?? '');
                $role = trim($input['role'] ?? '');

                $stmt = $pdo->prepare("
                    UPDATE page_items 
                    SET title = ?, subtitle = ?, button_text = ?
                    WHERE id = ? AND page_key = 'iqac' AND section_key = 'iqac-composition'
                ");
                $stmt->execute([$name, $criteria, $role, $id]);
                echo json_encode(['status' => 'success', 'message' => 'Committee member updated']);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ? AND page_key = 'iqac' AND section_key = 'iqac-composition'");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Committee member removed']);
                exit();
            }
            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id = ? AND page_key = 'iqac' AND section_key = 'iqac-composition'");
                $stmt->execute([$id]);
                echo json_encode(['status' => 'success', 'message' => 'Visibility toggled']);
                exit();
            }
            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE page_items SET display_order = ? WHERE id = ? AND page_key = 'iqac' AND section_key = 'iqac-composition'");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Members reordered']);
                    exit();
                }
            }
        }

        // --- 6. DOCUMENTS CRUD (MOM, MOU, NAAC, RTI, NIRF in documents table) ---
        if (in_array($section, ['mom', 'mou', 'naac', 'rti_doc', 'nirf'])) {
            $catMap = [
                'mom' => 'IQAC MOM',
                'mou' => 'MoU Meeting',
                'naac' => 'NAAC',
                'rti_doc' => 'RTI',
                'nirf' => 'NIRF'
            ];
            $category = $catMap[$section];

            if ($action === 'add') {
                $title = trim($input['title'] ?? '');
                $description = trim($input['description'] ?? '');
                $filePath = trim($input['file_path'] ?? '');
                $originalName = trim($input['original_name'] ?? '');
                $fileType = 'pdf';

                if (empty($title) || empty($filePath)) {
                    echo json_encode(['status' => 'error', 'message' => 'Title and file path are required']);
                    exit();
                }

                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM documents WHERE category = ?");
                $orderStmt->execute([$category]);
                $nextOrder = $orderStmt->fetchColumn();

                $stmt = $pdo->prepare("
                    INSERT INTO documents (title, description, file_path, original_name, file_type, category, page_key, section_key, display_order)
                    VALUES (?, ?, ?, ?, ?, ?, 'quality', ?, ?)
                ");
                $stmt->execute([$title, $description, $filePath, $originalName, $fileType, $category, 'quality-' . $section, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Document added successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $title = trim($input['title'] ?? '');
                $description = trim($input['description'] ?? '');
                $filePath = trim($input['file_path'] ?? '');
                $originalName = trim($input['original_name'] ?? '');

                if (empty($title) || empty($filePath)) {
                    echo json_encode(['status' => 'error', 'message' => 'Title and file path are required']);
                    exit();
                }

                $stmt = $pdo->prepare("
                    UPDATE documents 
                    SET title = ?, description = ?, file_path = ?, original_name = ?
                    WHERE id = ? AND category = ?
                ");
                $stmt->execute([$title, $description, $filePath, $originalName, $id, $category]);
                echo json_encode(['status' => 'success', 'message' => 'Document updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM documents WHERE id = ? AND category = ?");
                $stmt->execute([$id, $category]);
                echo json_encode(['status' => 'success', 'message' => 'Document deleted successfully']);
                exit();
            }

            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE documents SET display_order = ? WHERE id = ? AND category = ?");
                    foreach ($orderList as $idx => $id) {
                        $stmt->execute([$idx, $id, $category]);
                    }
                    echo json_encode(['status' => 'success', 'message' => 'Documents reordered']);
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
