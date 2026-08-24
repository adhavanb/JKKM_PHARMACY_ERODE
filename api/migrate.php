<?php
@error_reporting(0);
@ini_set('display_errors', 0);

require_once __DIR__ . '/db.php';
try {
    $pdo->exec('ALTER TABLE hero_slides ADD COLUMN title TEXT;');
    $pdo->exec('ALTER TABLE hero_slides ADD COLUMN subtitle TEXT;');
    $pdo->exec('ALTER TABLE hero_slides ADD COLUMN button_text TEXT;');
    $pdo->exec('ALTER TABLE hero_slides ADD COLUMN button_link TEXT;');
    
    // Migrate the global hero data to the first slide
    $stmt = $pdo->query("SELECT * FROM page_content WHERE page_key='home' AND section_key='home-hero' LIMIT 1");
    $globalHero = $stmt->fetch();
    
    if ($globalHero) {
        $updateStmt = $pdo->prepare("UPDATE hero_slides SET title=?, subtitle=?, button_text=?, button_link=?, caption=? WHERE sort_order=0 OR id=1 LIMIT 1");
        $updateStmt->execute([
            $globalHero['title'],
            $globalHero['subtitle'],
            $globalHero['button_text'],
            $globalHero['button_link'],
            $globalHero['content_text']
        ]);
    }
    
    echo "Migration successful.";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
