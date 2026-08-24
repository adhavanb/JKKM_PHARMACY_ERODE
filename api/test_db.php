<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once 'db.php';
$stmt = $pdo->prepare("SELECT content_text FROM page_content WHERE section_key='research-ecell'");
$stmt->execute();
$row = $stmt->fetch(PDO::FETCH_ASSOC);
if ($row) {
    echo "CONTENT FOUND:\n" . $row['content_text'];
} else {
    echo "NO CONTENT FOUND IN DB FOR THIS SECTION";
}
?>
