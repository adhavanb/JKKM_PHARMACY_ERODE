<?php
@error_reporting(0);
@ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) { session_start(); }
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
    exit();
}

try {
    $stmt = $pdo->query("SELECT * FROM admission_enquiries ORDER BY created_at DESC");
    $enquiries = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'data' => $enquiries]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
