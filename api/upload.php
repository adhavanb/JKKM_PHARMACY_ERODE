<?php
@error_reporting(0);
@ini_set('display_errors', 0);

// Secure File Upload Handler API for JKKM Pharmacy CMS
if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
    exit();
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $errCode = $_FILES['file']['error'] ?? 'No file provided';
    echo json_encode(['status' => 'error', 'message' => 'Upload failed. Error code: ' . $errCode]);
    exit();
}

$file = $_FILES['file'];
$fileName = basename($file['name']);
$fileTmp = $file['tmp_name'];
$fileSize = $file['size'];

$ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

$allowedExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp', 'gif'];
if (!in_array($ext, $allowedExtensions)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid file extension: .' . $ext]);
    exit();
}

// Strict Server-Side MIME Validation
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $detectedMime = finfo_file($finfo, $fileTmp);
    finfo_close($finfo);
    
    $allowedMimes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg', 'image/png', 'image/gif', 'image/webp'
    ];
    
    if (!in_array($detectedMime, $allowedMimes)) {
        echo json_encode(['status' => 'error', 'message' => 'File spoofing detected. Invalid MIME type: ' . $detectedMime]);
        exit();
    }
}

// Convert the uploaded file to Base64 to bypass Windows IIS folder permissions issues
$data = file_get_contents($fileTmp);
if ($data === false) {
    echo json_encode(['status' => 'error', 'message' => 'Failed to read uploaded file.']);
    exit();
}

// Map extensions to mime types
$mimeTypes = [
    'pdf' => 'application/pdf',
    'doc' => 'application/msword',
    'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'jpg' => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png' => 'image/png',
    'webp' => 'image/webp',
    'gif' => 'image/gif'
];
$mimeType = $mimeTypes[$ext] ?? 'application/octet-stream';
$base64 = 'data:' . $mimeType . ';base64,' . base64_encode($data);

// Clean up the temporary uploaded file
@unlink($fileTmp);

// Ensure database table columns are upgraded to LONGTEXT to support storing Base64 data safely
try {
    $pdo->exec("ALTER TABLE page_content MODIFY COLUMN image_url LONGTEXT");
    $pdo->exec("ALTER TABLE page_content MODIFY COLUMN image_url_2 LONGTEXT");
    $pdo->exec("ALTER TABLE page_content MODIFY COLUMN file_path LONGTEXT");
    $pdo->exec("ALTER TABLE page_content MODIFY COLUMN button_link LONGTEXT");
    $pdo->exec("ALTER TABLE page_items MODIFY COLUMN image_url LONGTEXT");
    $pdo->exec("ALTER TABLE hero_slides MODIFY COLUMN image_url LONGTEXT");
    $pdo->exec("ALTER TABLE news MODIFY COLUMN image_url LONGTEXT");
    $pdo->exec("ALTER TABLE news MODIFY COLUMN file_path LONGTEXT");
    $pdo->exec("ALTER TABLE faculty MODIFY COLUMN image_url LONGTEXT");
    $pdo->exec("ALTER TABLE documents MODIFY COLUMN file_path LONGTEXT");
} catch (Exception $e) {
    // Ignore migration errors (e.g. if a table doesn't exist yet)
}

// Return both file_path and url for frontend compatibility
echo json_encode([
    'status' => 'success',
    'message' => 'File uploaded successfully',
    'file_path' => $base64,
    'url' => $base64,
    'original_name' => $fileName,
    'file_type' => $ext,
    'file_size' => $fileSize
]);
exit();
