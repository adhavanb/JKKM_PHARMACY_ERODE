<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once 'db.php';
$stmt = $pdo->query("DESCRIBE page_content");
print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
$stmt2 = $pdo->query("DESCRIBE contact_messages");
print_r($stmt2->fetchAll(PDO::FETCH_ASSOC));
$stmt3 = $pdo->query("DESCRIBE admission_enquiries");
print_r($stmt3->fetchAll(PDO::FETCH_ASSOC));
?>
