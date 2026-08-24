<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once 'db.php';
$stmt = $pdo->prepare("UPDATE page_content SET content_text = NULL WHERE section_key IN ('research-cell', 'research-ecell')");
$stmt->execute();
echo "CLEARED DB CONTENT FOR R&D AND E-CELL";
?>
