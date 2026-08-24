/**
 * Batch-patch all API PHP files that have session_start() or duplicate headers
 * but are missing error suppression — to fix 500 errors from PHP warnings/notices
 */
const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, 'api');
const files = fs.readdirSync(apiDir).filter(f => f.endsWith('.php') && f !== 'db.php');

let patched = 0;
for (const file of files) {
  const fp = path.join(apiDir, file);
  let content = fs.readFileSync(fp, 'utf8');

  // Skip if already patched
  if (content.includes('@error_reporting(0)')) continue;

  // Insert error suppression right after <?php
  const tag = '<?php';
  const idx = content.indexOf(tag);
  if (idx === -1) continue;

  const insertion = `\n@error_reporting(0);\n@ini_set('display_errors', 0);\n`;
  content = content.slice(0, idx + tag.length) + insertion + content.slice(idx + tag.length);

  // Replace bare session_start() with guarded version
  content = content.replace(
    /^session_start\(\);/m,
    `if (session_status() === PHP_SESSION_NONE) { session_start(); }`
  );

  fs.writeFileSync(fp, content, 'utf8');
  console.log(`Patched: ${file}`);
  patched++;
}

console.log(`\nDone. Patched ${patched} files.`);
