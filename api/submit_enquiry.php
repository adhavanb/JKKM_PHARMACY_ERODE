<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON payload']);
    exit();
}

// Very simple security check verification logic from frontend
if (!isset($input['security_check']) || (int)$input['security_check'] !== 18) {
    echo json_encode(['status' => 'error', 'message' => 'Security check failed. 15 + 3 is 18.']);
    exit();
}

// Extract fields
$name = trim($input['name'] ?? '');
$dob = trim($input['dob'] ?? '');
$gender = trim($input['gender'] ?? '');
$email = trim($input['email'] ?? '');
$student_mobile = trim($input['student_mobile'] ?? '');
$father_name = trim($input['father_name'] ?? '');
$parent_mobile = trim($input['parent_mobile'] ?? '');
$address = trim($input['address'] ?? '');
$hsc_group = trim($input['hsc_group'] ?? '');
$school_name = trim($input['school_name'] ?? '');
$marks = trim($input['marks'] ?? '');
$tnau_registered = trim($input['tnau_registered'] ?? '');

// Basic validation
if (empty($name) || empty($dob) || empty($gender) || empty($email) || empty($student_mobile) || empty($father_name) || empty($parent_mobile) || empty($address) || empty($hsc_group) || empty($school_name) || empty($marks) || empty($tnau_registered)) {
    echo json_encode(['status' => 'error', 'message' => 'All fields marked with an asterisk are required.']);
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid email address.']);
    exit();
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO admission_enquiries (
            name, dob, gender, email, student_mobile, father_name, parent_mobile, address, hsc_group, school_name, marks, tnau_registered
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([
        $name, $dob, $gender, $email, $student_mobile, $father_name, $parent_mobile, $address, $hsc_group, $school_name, $marks, $tnau_registered
    ]);

    // Fetch Admin Email and Send Notification
    try {
        $settingStmt = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'admin_email'");
        $adminEmail = $settingStmt ? $settingStmt->fetchColumn() : null;

        if (!empty($adminEmail)) {
            $to = $adminEmail;
            $mailSubject = "New Admission Enquiry: " . $name;
            
            $mailBody = "
            <html>
            <head><title>New Admission Enquiry</title></head>
            <body style='font-family: sans-serif; line-height: 1.6;'>
                <h2 style='color: #4f46e5;'>New Admission Enquiry</h2>
                <table style='border-collapse: collapse; width: 100%; max-width: 600px;'>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Name:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($name) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Email:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($email) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Student Mobile:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($student_mobile) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>DOB:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($dob) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Gender:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($gender) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Father's Name:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($father_name) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Parent Mobile:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($parent_mobile) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>HSC Group:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($hsc_group) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>School Name:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($school_name) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Marks:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($marks) . "</td></tr>
                    <tr><td style='padding: 8px; border: 1px solid #ddd;'><strong>Registered:</strong></td><td style='padding: 8px; border: 1px solid #ddd;'>" . htmlspecialchars($tnau_registered) . "</td></tr>
                </table>
            </body>
            </html>
            ";
            
            $host = isset($_SERVER['HTTP_HOST']) ? preg_replace('/^www\./', '', $_SERVER['HTTP_HOST']) : 'jkkmihscp.org';
            $fromEmail = "noreply@" . $host;
            
            $headers = "MIME-Version: 1.0" . "\r\n";
            $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
            $headers .= "From: Website System <" . $fromEmail . ">\r\n";
            $headers .= "Reply-To: " . htmlspecialchars($name) . " <" . $email . ">\r\n";

            @mail($to, $mailSubject, $mailBody, $headers);
        }
    } catch (Exception $e) {
        // Silently ignore mail errors so the API doesn't crash if mail is unconfigured
    }

    echo json_encode(['status' => 'success', 'message' => 'Enquiry submitted successfully!']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
