<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Contact Messages API (Public Message Submit & Admin Read/Delete)
ini_set('display_errors', 0);
error_reporting(0);
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// GET: List all contact messages (Admin)
if ($method === 'GET' || $action === 'get_contacts') {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        http_response_code(401);
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Admin session required']);
        exit();
    }
    $stmt = $pdo->query("SELECT * FROM contact_messages ORDER BY id DESC");
    $messages = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $messages]);
    exit();
}

// POST: Public submission or Admin delete
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if ($action === 'delete_contact') {
        if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Admin session required']);
            exit();
        }
        $role = $_SESSION['admin_user']['role'] ?? '';
        if ($role !== 'superadmin') {
            http_response_code(403);
            echo json_encode(['status' => 'error', 'message' => 'Unauthorized: Super Admin access required']);
            exit();
        }
        $id = $input['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("DELETE FROM contact_messages WHERE id = ?");
            $stmt->execute([$id]);

            $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Contact Message Deleted', ?, 'contacts')");
            $log->execute(["Deleted inquiry ID #$id"]);

            echo json_encode(['status' => 'success', 'message' => 'Message deleted successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Missing ID']);
        }
        exit();
    }

    // Public Contact Form Submission
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $subject = trim($input['subject'] ?? 'Contact Inquiry');
    $message = trim($input['message'] ?? '');

    if (empty($name) || empty($email) || empty($message)) {
        echo json_encode(['status' => 'error', 'message' => 'Name, email and message are required']);
        exit();
    }

    $stmt = $pdo->prepare("INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $phone, $subject, $message]);

    // Log Activity
    $log = $pdo->prepare("INSERT INTO activity_logs (action_title, action_detail, target_module) VALUES ('Contact Inquiry Received', ?, 'contacts')");
    $log->execute(["Inquiry from $name ($email): $subject"]);

    // Fetch Admin Email and Send Notification
    try {
        $settingStmt = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'admin_email'");
        $adminEmail = $settingStmt ? $settingStmt->fetchColumn() : null;

        if (!empty($adminEmail)) {
            $to = $adminEmail;
            $mailSubject = "New Contact Inquiry: " . $subject;
            
            $mailBody = "
            <html>
            <head><title>New Contact Inquiry</title></head>
            <body style='font-family: sans-serif; line-height: 1.6;'>
                <h2 style='color: #4f46e5;'>New Contact Inquiry</h2>
                <p><strong>Name:</strong> " . htmlspecialchars($name) . "</p>
                <p><strong>Email:</strong> " . htmlspecialchars($email) . "</p>
                <p><strong>Phone:</strong> " . htmlspecialchars($phone) . "</p>
                <p><strong>Message:</strong></p>
                <p style='background: #f8fafc; padding: 15px; border-radius: 8px;'>" . nl2br(htmlspecialchars($message)) . "</p>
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

    echo json_encode(['status' => 'success', 'message' => 'Message sent successfully']);
    exit();
}
