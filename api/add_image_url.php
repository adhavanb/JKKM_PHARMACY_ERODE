<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';
try {
    $pdo->exec("ALTER TABLE faculty ADD COLUMN image_url VARCHAR(255) DEFAULT ''");
    echo "Column image_url added successfully";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
