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
$isVideo = in_array($ext, ['mp4', 'webm']);

// Enforce 50MB max file size for videos, 5MB for others
$maxSize = $isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
if ($fileSize > $maxSize) {
    $limitMB = $isVideo ? 50 : 5;
    echo json_encode(['status' => 'error', 'message' => "File exceeds maximum allowed size of {$limitMB}MB."]);
    exit();
}

$allowedExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm'];
if (!in_array($ext, $allowedExtensions)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid file extension: .' . $ext]);
    exit();
}

// Strict Server-Side MIME & Signature Validation
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $detectedMime = finfo_file($finfo, $fileTmp);
    finfo_close($finfo);
    
    $allowedMimes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/webm'
    ];
    
    if ($ext === 'pdf') {
        // Direct binary signature validation for PDF files
        $fh = @fopen($fileTmp, 'rb');
        if ($fh) {
            $sig = fread($fh, 4);
            fclose($fh);
            if ($sig !== "%PDF") {
                echo json_encode(['status' => 'error', 'message' => 'File spoofing detected. Invalid PDF signature.']);
                exit();
            }
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to open temp file for verification.']);
            exit();
        }
    } else {
        if (!in_array($detectedMime, $allowedMimes)) {
            echo json_encode(['status' => 'error', 'message' => 'File spoofing detected. Invalid MIME type: ' . $detectedMime]);
            exit();
        }
    }
}

// Helper to compress and downscale images proportionally to avoid MySQL packet size limits
function compressImage($tempFile, $ext, $maxWidth = 1200, $maxHeight = 1200, $quality = 75) {
    if (!function_exists('imagecreatefromstring')) {
        return ['data' => file_get_contents($tempFile), 'ext' => $ext];
    }
    
    $data = file_get_contents($tempFile);
    $srcImg = @imagecreatefromstring($data);
    if (!$srcImg) {
        return ['data' => $data, 'ext' => $ext];
    }
    
    $width = imagesx($srcImg);
    $height = imagesy($srcImg);
    
    $newWidth = $width;
    $newHeight = $height;
    
    if ($width > $maxWidth || $height > $maxHeight) {
        if ($width > $height) {
            $newWidth = $maxWidth;
            $newHeight = (int)($height * ($maxWidth / $width));
        } else {
            $newHeight = $maxHeight;
            $newWidth = (int)($width * ($maxHeight / $height));
        }
    }
    
    $dstImg = imagecreatetruecolor($newWidth, $newHeight);
    
    // Preserve alpha transparency for PNGs and WebPs
    if ($ext === 'png' || $ext === 'gif' || $ext === 'webp') {
        imagealphablending($dstImg, false);
        imagesavealpha($dstImg, true);
        $transparent = imagecolorallocatealpha($dstImg, 255, 255, 255, 127);
        imagefilledrectangle($dstImg, 0, 0, $newWidth, $newHeight, $transparent);
    }
    
    imagecopyresampled($dstImg, $srcImg, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
    
    ob_start();
    $outExt = $ext;
    
    // Automatically convert PNG/JPEG/WebP to highly compressed WebP to drastically reduce base64 size if supported
    if (($ext === 'png' || $ext === 'jpg' || $ext === 'jpeg' || $ext === 'webp') && function_exists('imagewebp')) {
        imagewebp($dstImg, null, $quality);
        $outExt = 'webp';
    } else {
        switch ($ext) {
            case 'png':
                imagepng($dstImg, null, 6);
                break;
            case 'webp':
                imagewebp($dstImg, null, $quality);
                break;
            case 'gif':
                imagegif($dstImg);
                break;
            case 'jpg':
            case 'jpeg':
            default:
                imagejpeg($dstImg, null, $quality);
                break;
        }
    }
    $compressedData = ob_get_clean();
    
    imagedestroy($srcImg);
    imagedestroy($dstImg);
    
    return [
        'data' => ($compressedData ?: $data),
        'ext' => $outExt
    ];
}

// Convert the uploaded image file to Base64 to bypass Windows IIS folder permissions issues
// For videos, save directly to disk because base64 strings would be too large
$imageExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
$videoExts = ['mp4', 'webm'];
$outExt = $ext;

if (in_array($ext, $videoExts)) {
    // Primary Videos Directory (httpdocs/assets/videos/)
    $primaryDir = dirname(__DIR__) . '/assets/videos/';
    if (!is_dir($primaryDir)) {
        @mkdir($primaryDir, 0777, true);
    }
    
    // Secondary Public Directory (for local dev)
    $secondaryDir = dirname(__DIR__) . '/public/assets/videos/';
    if (!is_dir($secondaryDir)) {
        @mkdir($secondaryDir, 0777, true);
    }
    
    // Generate unique filename
    $newFileName = uniqid('vid_') . '.' . $ext;
    $targetPath = $primaryDir . $newFileName;
    
    if (move_uploaded_file($fileTmp, $targetPath)) {
        // Also copy to secondary dir if it exists
        @copy($targetPath, $secondaryDir . $newFileName);
        
        $finalPath = '/assets/videos/' . $newFileName;
        echo json_encode([
            'status' => 'success',
            'message' => 'Video uploaded successfully',
            'file_path' => $finalPath,
            'url' => $finalPath,
            'original_name' => $fileName,
            'file_type' => $ext,
            'file_size' => $fileSize
        ]);
        exit();
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to save video to disk. Check directory permissions for /assets/videos/.']);
        exit();
    }
}

// Handling for Images and Documents (Base64)
if (in_array($ext, $imageExts)) {
    $category = trim($_POST['category'] ?? $_GET['category'] ?? '');
    $maxWidth = 1600;
    $maxHeight = 1600;
    $quality = 75;

    if ($category === 'settings' || $category === 'logo') {
        $maxWidth = 500;
        $maxHeight = 500;
        $quality = 80;
    } elseif ($category === 'faculty') {
        $maxWidth = 600;
        $maxHeight = 650;
        $quality = 75;
    } elseif ($category === 'news' || $category === 'gallery') {
        $maxWidth = 1200;
        $maxHeight = 900;
        $quality = 75;
    }

    $compressedResult = compressImage($fileTmp, $ext, $maxWidth, $maxHeight, $quality);
    $data = $compressedResult['data'];
    $outExt = $compressedResult['ext'];
} else {
    $data = file_get_contents($fileTmp);
}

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
$mimeType = $mimeTypes[$outExt] ?? 'application/octet-stream';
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

