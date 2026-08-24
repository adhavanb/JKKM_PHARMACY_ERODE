<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require 'db.php';
$stmt = $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, subtitle, content_text) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), subtitle=VALUES(subtitle), content_text=VALUES(content_text)");
$stmt->execute([
    'academics',
    'academics-annual-calendar',
    'Academic Calendar',
    'CALENDAR HEADER',
    'Comprehensive year-round schedule of international health days, medical observances, and institutional programs observed across all 12 months.'
]);
echo "Calendar header seeded successfully.";
?>
