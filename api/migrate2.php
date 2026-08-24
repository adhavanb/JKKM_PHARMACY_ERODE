<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';
try {
    $pdo->exec('ALTER TABLE page_content ADD COLUMN image_url_2 TEXT;');
    
    // Set a default second image for About Us so it doesn't look broken immediately
    $pdo->exec("UPDATE page_content SET image_url_2 = '/assets/images/aboutimg.jpg' WHERE page_key='home' AND section_key='home-about'");
    
    echo "Migration successful.";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
