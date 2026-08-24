const fs = require('fs');
const file = 'c:/project/pharmacy/src/pages/Home.jsx';
let content = fs.readFileSync(file, 'utf8');

const m65 = '{/* 6.5 CAMPUS EVENTS */}';
const m7 = '{/* 7. NEWS & UPDATES */}';
const m6 = '{/* 6. PROGRAMS OFFERED */}';

let before = content.split(m65)[0];
let events = content.split(m65)[1].split(m7)[0];
let news = content.split(m7)[1].split(m6)[0];
let after = m6 + content.split(m6)[1];

let newContent = before + m7 + news + m65 + events + after;

fs.writeFileSync(file, newContent, 'utf8');
console.log('Swapped successfully.');
