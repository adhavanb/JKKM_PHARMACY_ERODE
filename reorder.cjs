const fs = require('fs');

const file = 'c:/project/pharmacy/src/pages/Home.jsx';
let content = fs.readFileSync(file, 'utf8');

// The markers based on my previous read
const m2 = '{/* 2. CORE FEATURES SECTION */}';
const m3 = '{/* 3. STATS SECTION */}';
const m4 = '{/* 4. ABOUT US SECTION */}';
const m6 = '{/* 6. PROGRAMS OFFERED */}';
const m65 = '{/* 6.5 CAMPUS EVENTS */}';
const m7 = '{/* 7. NEWS & UPDATES */}';
const endTag = '    </div>\r\n  );\r\n}'; // Wait, let's just find the closing tag

// Splitting carefully
let part0 = content.split(m2)[0]; // everything up to Core Features
let part2_3_4_6 = content.split(m2)[1].split(m65)[0]; // Features, Stats, About, Programs
let part65_7_end = content.split(m65)[1]; // Events, News, end

// Let's refine parsing:
const parseSection = (content, startMarker, endMarker) => {
    if(!endMarker) return content.split(startMarker)[1];
    return content.split(startMarker)[1].split(endMarker)[0];
};

const c2 = parseSection(content, m2, m3);
const c3 = parseSection(content, m3, m4);
const c4 = parseSection(content, m4, m6);
const c6 = parseSection(content, m6, m65);
const c65 = parseSection(content, m65, m7);

// We need to find where m7 ends. It ends at the last </div> before );
const temp7 = content.split(m7)[1];
const idxEnd = temp7.lastIndexOf('    </div>');
const c7 = temp7.substring(0, idxEnd);
const endTail = temp7.substring(idxEnd);

// Order requested:
// 1. About (c4)
// 2. Commitment to Excellence (c2) -> Stats (c3) can follow
// 3. Campus Events (c65)
// 4. News (c7)
// 5. Programs (c6)

const newContent = part0 
    + m4 + c4
    + m2 + c2
    + m3 + c3
    + m65 + c65
    + m7 + c7
    + m6 + c6
    + endTail;

fs.writeFileSync(file, newContent, 'utf8');
console.log('Reordered successfully.');
