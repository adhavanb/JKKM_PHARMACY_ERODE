<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';
try {
    $pdo->exec("ALTER TABLE faculty ADD COLUMN display_order INT DEFAULT 0");
    echo "Column display_order added successfully";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
