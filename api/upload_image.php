<?php
@error_reporting(0);
@ini_set('display_errors', 0);
// Increase limits for large video uploads
@ini_set('upload_max_filesize', '50M');
@ini_set('post_max_size',        '52M');
@ini_set('memory_limit',         '256M');
@ini_set('max_execution_time',   '120');

if (session_status() === PHP_SESSION_NONE) { session_start(); }
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
    exit();
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    $uploadErrors = [
        UPLOAD_ERR_INI_SIZE   => 'File too large (exceeds server upload_max_filesize).',
        UPLOAD_ERR_FORM_SIZE  => 'File too large (exceeds form limit).',
        UPLOAD_ERR_PARTIAL    => 'File was only partially uploaded.',
        UPLOAD_ERR_NO_FILE    => 'No file was uploaded.',
        UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder on server.',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk.',
        UPLOAD_ERR_EXTENSION  => 'Upload blocked by PHP extension.',
    ];
    $errCode = $_FILES['image']['error'] ?? -1;
    $errMsg  = $uploadErrors[$errCode] ?? "Unknown upload error (code $errCode).";
    echo json_encode(['status' => 'error', 'message' => $errMsg]);
    exit();
}

$isLocal  = isset($_SERVER['SERVER_NAME']) && in_array($_SERVER['SERVER_NAME'], ['localhost', '127.0.0.1', '::1']);
$baseDir  = realpath(__DIR__ . DIRECTORY_SEPARATOR . '..');
$fileInfo = pathinfo($_FILES['image']['name']);
$ext      = strtolower($fileInfo['extension'] ?? '');

$allowedImages = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
$allowedVideos = ['mp4', 'webm', 'ogg'];
$isVideo       = in_array($ext, $allowedVideos);
$isImage       = in_array($ext, $allowedImages);

if (!$isImage && !$isVideo) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid file type. Allowed: JPG, PNG, WebP, SVG, GIF, MP4, WebM.']);
    exit();
}

$tmpPath = $_FILES['image']['tmp_name'];

// Strict Server-Side MIME Validation
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $detectedMime = finfo_file($finfo, $tmpPath);
    finfo_close($finfo);
    
    $allowedMimes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/svg',
        'video/mp4', 'video/webm', 'video/ogg', 'application/ogg'
    ];
    
    if (!in_array($detectedMime, $allowedMimes)) {
        echo json_encode(['status' => 'error', 'message' => 'File spoofing detected. Invalid MIME type: ' . $detectedMime]);
        exit();
    }
}

// ─── VIDEOS: always save as physical file (base64 of video is too large for MySQL) ───
if ($isVideo) {
    // Determine upload directory
    if ($isLocal) {
        $uploadDir = $baseDir . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR;
        $urlBase   = '/uploads/';
    } else {
        // Plesk: httpdocs is the web root (one level up from api/)
        $uploadDir = $baseDir . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR;
        $urlBase   = '/uploads/';
    }

    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    // Generate unique filename
    $filename   = 'video_' . uniqid() . '_' . time() . '.' . $ext;
    $destPath   = $uploadDir . $filename;

    if (move_uploaded_file($tmpPath, $destPath)) {
        $url = $urlBase . $filename;
        echo json_encode(['status' => 'success', 'url' => $url, 'type' => 'file']);
    } else {
        // Fallback: if move_uploaded_file fails (permission issues on IIS),
        // try copy then delete
        $data = file_get_contents($tmpPath);
        if ($data !== false && file_put_contents($destPath, $data) !== false) {
            @unlink($tmpPath);
            $url = $urlBase . $filename;
            echo json_encode(['status' => 'success', 'url' => $url, 'type' => 'file']);
        } else {
            // Last resort: stream base64 in chunks (only for small videos)
            $fileSize = filesize($tmpPath);
            if ($fileSize < 5 * 1024 * 1024) { // < 5 MB
                $mime   = 'video/' . $ext;
                $base64 = 'data:' . $mime . ';base64,' . base64_encode(file_get_contents($tmpPath));
                echo json_encode(['status' => 'success', 'url' => $base64, 'type' => 'base64']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Could not save video file. Check server folder permissions for /uploads/. File size: ' . round($fileSize/1024/1024, 1) . 'MB']);
            }
        }
    }
    exit();
}

// ─── IMAGES & SVG: convert to base64 (safe for DB storage) ──────────────────
$mime  = 'image/' . ($ext === 'svg' ? 'svg+xml' : $ext);
$data  = file_get_contents($tmpPath);
if ($data === false) {
    echo json_encode(['status' => 'error', 'message' => 'Failed to read uploaded file.']);
    exit();
}
$base64 = 'data:' . $mime . ';base64,' . base64_encode($data);
@unlink($tmpPath);
echo json_encode(['status' => 'success', 'url' => $base64, 'type' => 'base64']);
