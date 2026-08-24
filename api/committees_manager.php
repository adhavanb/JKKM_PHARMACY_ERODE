<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Centralized Committees & Welfare Cells Management API for JKKM Pharmacy
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Function to auto-seed initial data if tables are empty for Committees
function autoSeedCommitteesData($pdo) {
    // 1. Seed Parent Header in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'committees-header'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
            VALUES ('committees', 'committees-header', 'Committees & Welfare Cells', 'Governance & Welfare', 'Ensuring student safety, legal compliance, rights protection, and community engagement.')
        ");
        $stmtIns->execute();
    }

    // 2. Seed Anti Ragging Banner Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'anti-ragging-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, button_text, button_link)
            VALUES (
                'committees', 
                'anti-ragging-info', 
                'Ragging is a Social Crime', 
                'As per the statutory guidelines of the Pharmacy Council of India (PCI), ragging is strictly prohibited within and outside the college campus. Any student participating directly or indirectly in ragging is subject to severe disciplinary and legal action, including immediate dismissal from the college and imprisonment up to three years with a fine of ₹50,000.',
                'File Ragging Incident Grievance Online',
                'https://docs.google.com/forms/d/1NXZpn2PyXZ-Tph3yAgpD7QIp3HX8ioVdAP_SqwKUzxo/edit'
            )
        ");
        $stmtIns->execute();
    }

    // 3. Seed Sexual Harassment Committee Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'shc-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, person_name, designation, button_text, button_link)
            VALUES (
                'committees', 
                'shc-info', 
                'Sexual Harassment Prevention Committee', 
                'The Sexual Harassment Prevention Committee is constituted in accordance with the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013. The Committee is committed to fostering a safe, secure, inclusive, and respectful environment for all students, faculty, staff, and visitors. The Committee works to prevent sexual harassment through awareness, sensitization, and timely redressal of complaints. It ensures that every complaint is handled with fairness, confidentiality, and impartiality while protecting the dignity and rights of all individuals. The institution follows a Zero Tolerance Policy towards any form of sexual harassment and strives to maintain a campus culture based on equality, mutual respect, and professional ethics.',
                'Sexual Harassment Prevention Committee (Internal Committee)\nJ.K.K. Munirajah Institute of Health Sciences College of Pharmacy\nT.N. Palayam, Gobichettipalayam, Erode – 638506',
                'abhenaya@jkkmihscp.org',
                'File a Complaint Confidentially',
                'https://docs.google.com/forms/d/1F6ZZr6y0dlRmavprV92rysnBi44DiycJv_f7fyMD554/edit'
            )
        ");
        $stmtIns->execute();
    }

    // 4. Seed SC/ST Cell Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'scst-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, secondary_content)
            VALUES (
                'committees', 
                'scst-info', 
                'Committee for SC / ST Welfare', 
                'The SC/ST cell was established to prevent atrocities and protect the rights of students and staff belonging to Scheduled Castes and Scheduled Tribes. The committee is constituted under the Scheduled Caste and the Scheduled Tribes (Prevention of Atrocities) Act, 1989 (No. 33 of 1989).',
                'The cell is responsible for ensuring social equality on campus, implementing government scholarship allocations, addressing grievances, and building a highly inclusive environment.'
            )
        ");
        $stmtIns->execute();
    }

    // 5. Seed Grievance Redressal Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'grievance-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, person_name, secondary_content, button_text, button_link)
            VALUES (
                'committees', 
                'grievance-info', 
                'Grievance Redressal Committee', 
                'For Students', 
                'The cell maintains a congenial environment, encouraging students to express their concerns candidly without fear of victimization. It develops a responsive, accountable attitude to prevent partiality or issues in academic or hostel services.',
                'For Staff Members',
                'Any staff facing professional or personal campus difficulties can approach the committee. The cell ensures complete confidentiality and works directly with management to deliver resolutions.',
                'Submit Grievance Redressal Form Online',
                'https://docs.google.com/forms/d/1xRBshbpGs4s1Ye-PoOd59nh46BzuAf_4zqx-2anGctQ/edit'
            )
        ");
        $stmtIns->execute();
    }

    // 6. Seed NSS Committee Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'nss-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text, secondary_content)
            VALUES (
                'committees', 
                'nss-info', 
                'National Service Scheme (NSS)', 
                'The National Service Scheme Unit of J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides students with structured opportunities to participate in community service and contribute to social development.',
                'These activities enable pharmacy students to apply their healthcare knowledge in rural settings while developing critical leadership, teamwork, empathy, and civic responsibility.'
            )
        ");
        $stmtIns->execute();
    }

    // 7. Seed Health Facilities Info in page_content
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM page_content WHERE page_key = 'committees' AND section_key = 'health-info'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $stmtIns = $pdo->prepare("
            INSERT INTO page_content (page_key, section_key, title, content_text)
            VALUES (
                'committees', 
                'health-info', 
                'On-Campus Health & Medical Facilities', 
                'The safety and physical well-being of our students and staff members are of highest priority. The college maintains advanced healthcare resources to manage emergencies and daily requirements.'
            )
        ");
        $stmtIns->execute();
    }

    // 8. Seed Anti-Ragging Members if empty
    $armCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'anti-ragging-members'");
    $armCheck->execute();
    if ($armCheck->fetchColumn() == 0) {
        $defaultArm = [
            ['position' => 'Chairman', 'name' => 'Dr. P. PERUMAL', 'role' => 'Principal'],
            ['position' => 'Vice Chairman', 'name' => 'Mr. A. VETRIVEL', 'role' => 'Lawyer'],
            ['position' => 'Member Secretary', 'name' => 'Mr. C. VADIVELKUMAR', 'role' => 'Department Of Police'],
            ['position' => 'Convenor', 'name' => 'Mr. K. ILLAYARAJA', 'role' => 'Reporter'],
            ['position' => 'Member', 'name' => 'Dr. P. MOHANRAJ', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. S. SELVARAJ', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. K. K. SENTHILKUMAR', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. S. KANNAN', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. J. PRIYA', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. G. M. SIVAKUMAR', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. T. P. MANIKANDAN', 'role' => 'Lab Assistant'],
            ['position' => 'Member', 'name' => 'Mr. RANJITHKUMAR S', 'role' => 'Student'],
            ['position' => 'Member', 'name' => 'Ms. JANAT SELVIYA P', 'role' => 'Student'],
            ['position' => 'Member', 'name' => 'Mr. KAVIARASAN. R', 'role' => 'Student']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('committees', 'anti-ragging-members', ?, ?, ?, ?, 1)");
        foreach ($defaultArm as $idx => $m) {
            $ins->execute([$m['name'], $m['role'], $m['position'], $idx]);
        }
    }

    // 9. Seed Anti-Ragging Squad if empty
    $arsCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'anti-ragging-squad'");
    $arsCheck->execute();
    if ($arsCheck->fetchColumn() == 0) {
        $defaultArs = [
            ['position' => 'Chairman', 'name' => 'Dr. P. PERUMAL', 'role' => 'Principal'],
            ['position' => 'Member', 'name' => 'Dr. P. MOHANRAJ', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. S. SELVARAJ', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. K. K. SENTHILKUMAR', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. S. KANNAN', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Dr. J. PRIYA', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. G. M. SIVAKUMAR', 'role' => 'Faculty'],
            ['position' => 'Member', 'name' => 'Mr. KAVIARASAN R', 'role' => 'Student']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('committees', 'anti-ragging-squad', ?, ?, ?, ?, 1)");
        foreach ($defaultArs as $idx => $m) {
            $ins->execute([$m['name'], $m['role'], $m['position'], $idx]);
        }
    }

    // 10. Seed SHC Members if empty
    $shcCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'shc-members'");
    $shcCheck->execute();
    if ($shcCheck->fetchColumn() == 0) {
        $defaultShc = [
            ['position' => 'Chairperson', 'name' => 'Dr. K. Abhenaya', 'role' => 'Presiding Officer'],
            ['position' => 'Member', 'name' => 'Dr. S. Gandhimathi', 'role' => 'Member'],
            ['position' => 'Member', 'name' => 'Mrs. Gomathi', 'role' => 'Member'],
            ['position' => 'Member', 'name' => 'Ms. D. Dineshya', 'role' => 'Member'],
            ['position' => 'Member', 'name' => 'Ms. R. P. Rithika', 'role' => 'Member'],
            ['position' => 'Member', 'name' => 'Ms. R. G. Harishma', 'role' => 'Member'],
            ['position' => 'External Member', 'name' => 'Mrs. S. Uma Roselin', 'role' => 'Advocate']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('committees', 'shc-members', ?, ?, ?, ?, 1)");
        foreach ($defaultShc as $idx => $m) {
            $ins->execute([$m['name'], $m['role'], $m['position'], $idx]);
        }
    }

    // 11. Seed SHC Objectives if empty
    $shcObjCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'shc-objectives'");
    $shcObjCheck->execute();
    if ($shcObjCheck->fetchColumn() == 0) {
        $defaultObjectives = [
            'To provide a safe and harassment-free academic and work environment.',
            'To prevent incidents of sexual harassment through awareness and education.',
            'To receive and redress complaints in a confidential and impartial manner.',
            'To promote gender sensitivity, dignity, and equality across the institution.',
            'To recommend appropriate corrective and preventive measures in accordance with statutory provisions.'
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, display_order, is_active) VALUES ('committees', 'shc-objectives', ?, ?, 1)");
        foreach ($defaultObjectives as $idx => $obj) {
            $ins->execute([$obj, $idx]);
        }
    }

    // 12. Seed SC/ST Members if empty
    $scstCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'scst-members'");
    $scstCheck->execute();
    if ($scstCheck->fetchColumn() == 0) {
        $defaultScst = [
            ['position' => 'Chair Person', 'name' => 'Dr. P. PERUMAL', 'role' => 'Principal'],
            ['position' => 'Member', 'name' => 'Dr. P. MOHANRAJ', 'role' => 'Professor'],
            ['position' => 'Member', 'name' => 'Dr. J. PRIYA', 'role' => 'Associate Professor'],
            ['position' => 'Member', 'name' => 'Ms. M. REVATHI', 'role' => 'Associate Professor'],
            ['position' => 'Member', 'name' => 'Dr. S. YOGA KRISHNAN', 'role' => 'Assistant Professor'],
            ['position' => 'Member', 'name' => 'Mr. K. VARATHARAJAN', 'role' => 'Librarian'],
            ['position' => 'Member', 'name' => 'Mr. T. P. MANIKANDAN', 'role' => 'Non-Teaching Staff']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('committees', 'scst-members', ?, ?, ?, ?, 1)");
        foreach ($defaultScst as $idx => $m) {
            $ins->execute([$m['name'], $m['role'], $m['position'], $idx]);
        }
    }

    // 13. Seed Grievance Members if empty
    $gmCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'grievance-members'");
    $gmCheck->execute();
    if ($gmCheck->fetchColumn() == 0) {
        $defaultGm = [
            ['position' => 'Chair Person', 'name' => 'Dr. P. PERUMAL', 'role' => 'Principal'],
            ['position' => 'Internal Member', 'name' => 'Dr. P. MOHANRAJ', 'role' => 'Professor'],
            ['position' => 'Internal Member', 'name' => 'Dr. S. SELVARAJ', 'role' => 'Professor'],
            ['position' => 'Internal Member', 'name' => 'Dr. K. K. SENTHILKUMAR', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Mr. S. KANNAN', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Dr. J. PRIYA', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Dr. K. ABHENAYA', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Mr. G. M. SIVAKUMAR', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Ms. M. REVATHI', 'role' => 'Associate Professor'],
            ['position' => 'Internal Member', 'name' => 'Mrs. K. AMUDHAVALLI', 'role' => 'Assistant Professor'],
            ['position' => 'Internal Member', 'name' => 'Mr. K. GOBINATH', 'role' => 'Assistant Professor'],
            ['position' => 'Internal Member', 'name' => 'Mr. C. GOVINDARAJ', 'role' => 'Assistant Professor'],
            ['position' => 'Internal Member', 'name' => 'Dr. S. YOGAKRISHNAN', 'role' => 'Assistant Professor'],
            ['position' => 'Student Representative', 'name' => 'Mr. R. KAVIARASAN', 'role' => 'III Pharm D Student'],
            ['position' => 'Student Representative', 'name' => 'Ms. M. KOKILA', 'role' => 'IV B. Pharm Student']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, display_order, is_active) VALUES ('committees', 'grievance-members', ?, ?, ?, ?, 1)");
        foreach ($defaultGm as $idx => $m) {
            $ins->execute([$m['name'], $m['role'], $m['position'], $idx]);
        }
    }

    // 14. Seed NSS Initiatives if empty
    $nssCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'nss-initiatives'");
    $nssCheck->execute();
    if ($nssCheck->fetchColumn() == 0) {
        $defaultNss = [
            'Community health camps and blood-donation campaign setups.',
            'Environmental protection and sanitation/hygiene drives.',
            'Rural medical outreach activities & distribution.',
            'Road-safety educational campaigns and substance-abuse prevention.',
            'Observance of nationally significant days and awareness rallies.'
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, display_order, is_active) VALUES ('committees', 'nss-initiatives', ?, ?, 1)");
        foreach ($defaultNss as $idx => $init) {
            $ins->execute([$init, $idx]);
        }
    }

    // 15. Seed Health Facilities Cards if empty
    $healthCheck = $pdo->prepare("SELECT COUNT(*) FROM page_items WHERE page_key = 'committees' AND section_key = 'health-facilities-list'");
    $healthCheck->execute();
    if ($healthCheck->fetchColumn() == 0) {
        $defaultHealth = [
            ['title' => 'Medical Center', 'description' => 'A dedicated medical room equipped with patient beds, basic testing gear, and essential medicines. A visiting doctor conducts routine health checkups weekly.'],
            ['title' => 'Dedicated Ambulance', 'description' => 'A dedicated 24/7 institutional ambulance stationed on-campus for immediate transit to neighboring multi-specialty partner hospitals in case of emergencies.'],
            ['title' => 'First-Aid Repositories', 'description' => 'Every laboratory, hostel warden desk, and transit bus is equipped with fresh first-aid kits and emergency procedures list.'],
            ['title' => 'Hostel Medical Support', 'description' => 'Residential wardens are trained in first-aid procedures and basic emergency care. Medicine stocks are audited monthly.']
        ];
        $ins = $pdo->prepare("INSERT INTO page_items (page_key, section_key, title, description, display_order, is_active) VALUES ('committees', 'health-facilities-list', ?, ?, ?, 1)");
        foreach ($defaultHealth as $idx => $card) {
            $ins->execute([$card['title'], $card['description'], $idx]);
        }
    }
}

// Auto-seed check
autoSeedCommitteesData($pdo);

// -------------------------------------------------------------
// GET METHOD: Retrieve Committees & Welfare Cells Data
// -------------------------------------------------------------
if ($method === 'GET') {
    $public = isset($_GET['public']) && $_GET['public'] === 'true';
    $type = $_GET['type'] ?? 'all';
    $activeFilter = $public ? " AND is_active = 1" : "";

    try {
        $response = [];

        // Helper to fetch members list
        $fetchMembers = function($sectionKey) use ($pdo, $activeFilter) {
            $stmt = $pdo->prepare("SELECT id, title as name, subtitle as role, button_text as position, display_order, is_active FROM page_items WHERE page_key = 'committees' AND section_key = ?$activeFilter ORDER BY display_order ASC, id ASC");
            $stmt->execute([$sectionKey]);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        };

        // Helper to fetch list items (bullet points)
        $fetchListItems = function($sectionKey) use ($pdo, $activeFilter) {
            $stmt = $pdo->prepare("SELECT id, title as content, display_order, is_active FROM page_items WHERE page_key = 'committees' AND section_key = ?$activeFilter ORDER BY display_order ASC, id ASC");
            $stmt->execute([$sectionKey]);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        };

        // 1. Parent Header
        if ($type === 'all' || $type === 'header') {
            $stmt = $pdo->prepare("SELECT title, subtitle, content_text FROM page_content WHERE page_key = 'committees' AND section_key = 'committees-header'");
            $stmt->execute();
            $header = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['header'] = $header ?: [
                'title' => 'Committees & Welfare Cells',
                'subtitle' => 'Governance & Welfare',
                'content_text' => 'Ensuring student safety, legal compliance, rights protection, and community engagement.'
            ];
        }

        // 2. Anti Ragging Section
        if ($type === 'all' || $type === 'anti-ragging') {
            $stmt = $pdo->prepare("SELECT title, content_text, button_text, button_link FROM page_content WHERE page_key = 'committees' AND section_key = 'anti-ragging-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['anti_ragging'] = [
                'info' => $info ?: [
                    'title' => 'Ragging is a Social Crime',
                    'content_text' => 'As per the statutory guidelines of the Pharmacy Council of India (PCI), ragging is strictly prohibited within and outside the college campus...',
                    'button_text' => 'File Ragging Incident Grievance Online',
                    'button_link' => 'https://docs.google.com/forms/d/1NXZpn2PyXZ-Tph3yAgpD7QIp3HX8ioVdAP_SqwKUzxo/edit'
                ],
                'members' => $fetchMembers('anti-ragging-members'),
                'squad' => $fetchMembers('anti-ragging-squad')
            ];
        }

        // 3. Sexual Harassment Committee Section
        if ($type === 'all' || $type === 'shc' || $type === 'sexual-harassment') {
            $stmt = $pdo->prepare("SELECT title, content_text, person_name as contact_info, designation as contact_email, button_text, button_link FROM page_content WHERE page_key = 'committees' AND section_key = 'shc-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['shc'] = [
                'info' => $info ?: [
                    'title' => 'Sexual Harassment Prevention Committee',
                    'content_text' => 'The Sexual Harassment Prevention Committee is constituted in accordance with the Sexual Harassment of Women at Workplace...',
                    'contact_info' => "Sexual Harassment Prevention Committee (Internal Committee)\nJ.K.K. Munirajah Institute of Health Sciences College of Pharmacy\nT.N. Palayam, Gobichettipalayam, Erode – 638506",
                    'contact_email' => 'abhenaya@jkkmihscp.org',
                    'button_text' => 'File a Complaint Confidentially',
                    'button_link' => 'https://docs.google.com/forms/d/1F6ZZr6y0dlRmavprV92rysnBi44DiycJv_f7fyMD554/edit'
                ],
                'objectives' => $fetchListItems('shc-objectives'),
                'members' => $fetchMembers('shc-members')
            ];
        }

        // 4. SC/ST Cell Section
        if ($type === 'all' || $type === 'scst' || $type === 'sc-st') {
            $stmt = $pdo->prepare("SELECT title, content_text, secondary_content FROM page_content WHERE page_key = 'committees' AND section_key = 'scst-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['scst'] = [
                'info' => $info ?: [
                    'title' => 'Committee for SC / ST Welfare',
                    'content_text' => 'The SC/ST cell was established to prevent atrocities and protect the rights of students and staff belonging to Scheduled Castes and Scheduled Tribes...',
                    'secondary_content' => 'The cell is responsible for ensuring social equality on campus, implementing government scholarship allocations, addressing grievances, and building a highly inclusive environment.'
                ],
                'members' => $fetchMembers('scst-members')
            ];
        }

        // 5. Grievance Redressal Section
        if ($type === 'all' || $type === 'grievance' || $type === 'grievance-redressal') {
            $stmt = $pdo->prepare("SELECT title, subtitle as student_title, content_text as student_text, person_name as staff_title, secondary_content as staff_text, button_text, button_link FROM page_content WHERE page_key = 'committees' AND section_key = 'grievance-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['grievance'] = [
                'info' => $info ?: [
                    'title' => 'Grievance Redressal Committee',
                    'student_title' => 'For Students',
                    'student_text' => 'The cell maintains a congenial environment, encouraging students to express their concerns candidly without fear of victimization...',
                    'staff_title' => 'For Staff Members',
                    'staff_text' => 'Any staff facing professional or personal campus difficulties can approach the committee...',
                    'button_text' => 'Submit Grievance Redressal Form Online',
                    'button_link' => 'https://docs.google.com/forms/d/1xRBshbpGs4s1Ye-PoOd59nh46BzuAf_4zqx-2anGctQ/edit'
                ],
                'members' => $fetchMembers('grievance-members')
            ];
        }

        // 6. NSS Committee Section
        if ($type === 'all' || $type === 'nss') {
            $stmt = $pdo->prepare("SELECT title, content_text, secondary_content FROM page_content WHERE page_key = 'committees' AND section_key = 'nss-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);
            $response['nss'] = [
                'info' => $info ?: [
                    'title' => 'National Service Scheme (NSS)',
                    'content_text' => 'The National Service Scheme Unit of J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides students with structured opportunities...',
                    'secondary_content' => 'These activities enable pharmacy students to apply their healthcare knowledge in rural settings while developing critical leadership, teamwork, empathy, and civic responsibility.'
                ],
                'initiatives' => $fetchListItems('nss-initiatives')
            ];
        }

        // 7. Health Facilities Section
        if ($type === 'all' || $type === 'health' || $type === 'health-facilities') {
            $stmt = $pdo->prepare("SELECT title, content_text FROM page_content WHERE page_key = 'committees' AND section_key = 'health-info'");
            $stmt->execute();
            $info = $stmt->fetch(PDO::FETCH_ASSOC);

            $cardStmt = $pdo->prepare("SELECT id, title, description, display_order, is_active FROM page_items WHERE page_key = 'committees' AND section_key = 'health-facilities-list'$activeFilter ORDER BY display_order ASC, id ASC");
            $cardStmt->execute();
            $cards = $cardStmt->fetchAll(PDO::FETCH_ASSOC);

            $response['health'] = [
                'info' => $info ?: [
                    'title' => 'On-Campus Health & Medical Facilities',
                    'content_text' => 'The safety and physical well-being of our students and staff members are of highest priority. The college maintains advanced healthcare resources to manage emergencies and daily requirements.'
                ],
                'facilities' => $cards
            ];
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
        // --- 1. SAVE PARENT HEADER ---
        if ($action === 'save_header') {
            $title = trim($input['title'] ?? 'Committees & Welfare Cells');
            $subtitle = trim($input['subtitle'] ?? 'Governance & Welfare');
            $contentText = trim($input['content_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text)
                VALUES ('committees', 'committees-header', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text)
            ");
            $stmt->execute([$title, $subtitle, $contentText]);
            echo json_encode(['status' => 'success', 'message' => 'Header settings saved successfully']);
            exit();
        }

        // --- 2. SAVE ANTI RAGGING INFO ---
        if ($action === 'save_anti_ragging_info') {
            $title = trim($input['title'] ?? 'Ragging is a Social Crime');
            $contentText = trim($input['content_text'] ?? '');
            $buttonText = trim($input['button_text'] ?? 'File Ragging Incident Grievance Online');
            $buttonLink = trim($input['button_link'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, button_text, button_link)
                VALUES ('committees', 'anti-ragging-info', ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $contentText, $buttonText, $buttonLink]);
            echo json_encode(['status' => 'success', 'message' => 'Anti-Ragging info saved successfully']);
            exit();
        }

        // --- 3. SAVE SHC INFO ---
        if ($action === 'save_shc_info') {
            $title = trim($input['title'] ?? 'Sexual Harassment Prevention Committee');
            $contentText = trim($input['content_text'] ?? '');
            $contactInfo = trim($input['contact_info'] ?? '');
            $contactEmail = trim($input['contact_email'] ?? '');
            $buttonText = trim($input['button_text'] ?? 'File a Complaint Confidentially');
            $buttonLink = trim($input['button_link'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, person_name, designation, button_text, button_link)
                VALUES ('committees', 'shc-info', ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), person_name = VALUES(person_name), designation = VALUES(designation), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $contentText, $contactInfo, $contactEmail, $buttonText, $buttonLink]);
            echo json_encode(['status' => 'success', 'message' => 'Sexual Harassment info saved successfully']);
            exit();
        }

        // --- 4. SAVE SC/ST INFO ---
        if ($action === 'save_scst_info') {
            $title = trim($input['title'] ?? 'Committee for SC / ST Welfare');
            $contentText = trim($input['content_text'] ?? '');
            $secondaryContent = trim($input['secondary_content'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, secondary_content)
                VALUES ('committees', 'scst-info', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), secondary_content = VALUES(secondary_content)
            ");
            $stmt->execute([$title, $contentText, $secondaryContent]);
            echo json_encode(['status' => 'success', 'message' => 'SC/ST Cell info saved successfully']);
            exit();
        }

        // --- 5. SAVE GRIEVANCE INFO ---
        if ($action === 'save_grievance_info') {
            $title = trim($input['title'] ?? 'Grievance Redressal Committee');
            $studentTitle = trim($input['student_title'] ?? 'For Students');
            $studentText = trim($input['student_text'] ?? '');
            $staffTitle = trim($input['staff_title'] ?? 'For Staff Members');
            $staffText = trim($input['staff_text'] ?? '');
            $buttonText = trim($input['button_text'] ?? 'Submit Grievance Redressal Form Online');
            $buttonLink = trim($input['button_link'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, subtitle, content_text, person_name, secondary_content, button_text, button_link)
                VALUES ('committees', 'grievance-info', ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), subtitle = VALUES(subtitle), content_text = VALUES(content_text), person_name = VALUES(person_name), secondary_content = VALUES(secondary_content), button_text = VALUES(button_text), button_link = VALUES(button_link)
            ");
            $stmt->execute([$title, $studentTitle, $studentText, $staffTitle, $staffText, $buttonText, $buttonLink]);
            echo json_encode(['status' => 'success', 'message' => 'Grievance info saved successfully']);
            exit();
        }

        // --- 6. SAVE NSS INFO ---
        if ($action === 'save_nss_info') {
            $title = trim($input['title'] ?? 'National Service Scheme (NSS)');
            $contentText = trim($input['content_text'] ?? '');
            $secondaryContent = trim($input['secondary_content'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text, secondary_content)
                VALUES ('committees', 'nss-info', ?, ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text), secondary_content = VALUES(secondary_content)
            ");
            $stmt->execute([$title, $contentText, $secondaryContent]);
            echo json_encode(['status' => 'success', 'message' => 'NSS info saved successfully']);
            exit();
        }

        // --- 7. SAVE HEALTH INFO ---
        if ($action === 'save_health_info') {
            $title = trim($input['title'] ?? 'On-Campus Health & Medical Facilities');
            $contentText = trim($input['content_text'] ?? '');

            $stmt = $pdo->prepare("
                INSERT INTO page_content (page_key, section_key, title, content_text)
                VALUES ('committees', 'health-info', ?, ?)
                ON DUPLICATE KEY UPDATE title = VALUES(title), content_text = VALUES(content_text)
            ");
            $stmt->execute([$title, $contentText]);
            echo json_encode(['status' => 'success', 'message' => 'Health Facilities info saved successfully']);
            exit();
        }

        // --- 8. REPEATABLE PAGE_ITEMS CRUD ---
        // Supported section_keys: anti-ragging-members, anti-ragging-squad, shc-members, shc-objectives, scst-members, grievance-members, nss-initiatives, health-facilities-list
        $allowedSections = [
            'anti-ragging-members', 'anti-ragging-squad', 'shc-members', 'shc-objectives', 
            'scst-members', 'grievance-members', 'nss-initiatives', 'health-facilities-list'
        ];

        if (in_array($section, $allowedSections)) {
            if ($action === 'add') {
                $nameOrTitle = trim($input['title'] ?? ($input['name'] ?? ($input['content'] ?? '')));
                $roleOrSubtitle = trim($input['subtitle'] ?? ($input['role'] ?? ''));
                $posOrButtonText = trim($input['button_text'] ?? ($input['position'] ?? ''));
                $desc = trim($input['description'] ?? '');

                $orderStmt = $pdo->prepare("SELECT COALESCE(MAX(display_order), 0) + 1 FROM page_items WHERE page_key = 'committees' AND section_key = ?");
                $orderStmt->execute([$section]);
                $nextOrder = $orderStmt->fetchColumn();

                $stmt = $pdo->prepare("
                    INSERT INTO page_items (page_key, section_key, title, subtitle, button_text, description, display_order, is_active)
                    VALUES ('committees', ?, ?, ?, ?, ?, ?, 1)
                ");
                $stmt->execute([$section, $nameOrTitle, $roleOrSubtitle, $posOrButtonText, $desc, $nextOrder]);
                echo json_encode(['status' => 'success', 'message' => 'Item added successfully', 'id' => $pdo->lastInsertId()]);
                exit();
            }

            if ($action === 'edit') {
                $id = (int)$input['id'];
                $nameOrTitle = trim($input['title'] ?? ($input['name'] ?? ($input['content'] ?? '')));
                $roleOrSubtitle = trim($input['subtitle'] ?? ($input['role'] ?? ''));
                $posOrButtonText = trim($input['button_text'] ?? ($input['position'] ?? ''));
                $desc = trim($input['description'] ?? '');

                $stmt = $pdo->prepare("
                    UPDATE page_items 
                    SET title = ?, subtitle = ?, button_text = ?, description = ?
                    WHERE id = ? AND page_key = 'committees' AND section_key = ?
                ");
                $stmt->execute([$nameOrTitle, $roleOrSubtitle, $posOrButtonText, $desc, $id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item updated successfully']);
                exit();
            }

            if ($action === 'delete') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("DELETE FROM page_items WHERE id = ? AND page_key = 'committees' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Item deleted successfully']);
                exit();
            }

            if ($action === 'toggle') {
                $id = (int)$input['id'];
                $stmt = $pdo->prepare("UPDATE page_items SET is_active = NOT is_active WHERE id = ? AND page_key = 'committees' AND section_key = ?");
                $stmt->execute([$id, $section]);
                echo json_encode(['status' => 'success', 'message' => 'Status toggled']);
                exit();
            }

            if ($action === 'reorder') {
                $orderList = $input['order'] ?? [];
                if (is_array($orderList)) {
                    $stmt = $pdo->prepare("UPDATE page_items SET display_order = ? WHERE id = ? AND page_key = 'committees' AND section_key = ?");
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
