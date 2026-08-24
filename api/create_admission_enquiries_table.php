<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';

try {
    $sql = "CREATE TABLE IF NOT EXISTS admission_enquiries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        dob VARCHAR(20) NOT NULL,
        gender VARCHAR(50) NOT NULL,
        email VARCHAR(255) NOT NULL,
        student_mobile VARCHAR(50) NOT NULL,
        father_name VARCHAR(255) NOT NULL,
        parent_mobile VARCHAR(50) NOT NULL,
        address TEXT NOT NULL,
        hsc_group VARCHAR(255) NOT NULL,
        school_name VARCHAR(255) NOT NULL,
        marks VARCHAR(50) NOT NULL,
        tnau_registered VARCHAR(10) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );";
    
    $pdo->exec($sql);
    echo "Table 'admission_enquiries' checked/created successfully.\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
