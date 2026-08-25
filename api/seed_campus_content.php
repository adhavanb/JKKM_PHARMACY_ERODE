<?php
/**
 * Seed Script: Campus Life Section Default Content
 * Inserts default content for all Campus Life admin-editable sections
 * Safe to run multiple times (only fills empty fields)
 */
require_once __DIR__ . '/db.php';

header('Content-Type: text/plain');

$sections = [
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-national-service',
        'title'       => 'National Service Scheme (NSS)',
        'content_text'=> 'The National Service Scheme Unit of J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides students with structured opportunities to participate in community service and contribute to social development. The Unit conducts community health initiatives, public-health awareness programmes, blood-donation campaigns, environmental and sanitation drives, rural outreach activities, road-safety education, substance-abuse prevention programmes and observance of nationally significant days.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-canteen',
        'title'       => 'Hygienic Canteen & Catering',
        'content_text'=> 'The college canteen provides nutritious and hygienic food to students and staff. Managed under strict food safety guidelines, the canteen offers a wide variety of South Indian and North Indian meals, snacks, and beverages at affordable prices, ensuring students remain energized throughout the day.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-sports',
        'title'       => 'Sports & Athletics',
        'content_text'=> 'J.K.K. Munirajah Institute of Health Sciences College of Pharmacy actively promotes physical fitness and team spirit through a comprehensive sports programme. Students participate in inter-collegiate tournaments, annual sports meets, and fitness activities covering cricket, volleyball, basketball, kabaddi, and athletics.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-library',
        'title'       => 'Central Library',
        'content_text'=> 'The well-equipped central library houses an extensive collection of pharmaceutical and medical literature, including textbooks, journals, e-resources, and reference materials. With modern reading halls, digital access terminals, and OPAC facilities, students can access knowledge resources round the clock.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-hostel',
        'title'       => 'Hostel Facilities',
        'content_text'=> 'Separate hostels for boys and girls offer comfortable and secure accommodation with modern amenities. Supervised by wardens and equipped with Wi-Fi connectivity, dining halls, recreational areas, and 24-hour security, the hostels provide a safe home-away-from-home for outstation students.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-transport',
        'title'       => 'Transport Facilities',
        'content_text'=> 'The college operates a fleet of buses covering major routes across Erode, Gobi, Salem, Namakkal, and surrounding districts. GPS-tracked buses ensure safe and timely transportation for students and staff, making the campus accessible from all directions.',
    ],
    [
        'page_key'    => 'campus',
        'section_key' => 'campus-feedback',
        'title'       => 'Stakeholder Feedback',
        'content_text'=> 'We value continuous improvement through structured feedback. Students, parents, faculty, alumni, and employers are encouraged to share their suggestions and experiences to help us enhance academic quality, infrastructure, and student welfare programmes.',
    ],
];

$inserted = 0;
$skipped  = 0;

foreach ($sections as $s) {
    $check = $pdo->prepare("SELECT id, content_text FROM page_content WHERE page_key = ? AND section_key = ?");
    $check->execute([$s['page_key'], $s['section_key']]);
    $existing = $check->fetch();

    if ($existing) {
        if (empty($existing['content_text'])) {
            $upd = $pdo->prepare("UPDATE page_content SET title = ?, content_text = ? WHERE id = ?");
            $upd->execute([$s['title'], $s['content_text'], $existing['id']]);
            echo "UPDATED (was empty): {$s['section_key']}\n";
            $inserted++;
        } else {
            echo "SKIPPED (has content): {$s['section_key']}\n";
            $skipped++;
        }
    } else {
        $ins = $pdo->prepare("INSERT INTO page_content (page_key, section_key, title, content_text) VALUES (?, ?, ?, ?)");
        $ins->execute([$s['page_key'], $s['section_key'], $s['title'], $s['content_text']]);
        echo "INSERTED: {$s['section_key']}\n";
        $inserted++;
    }
}

echo "\nDone! Inserted/Updated: $inserted | Skipped: $skipped\n";
