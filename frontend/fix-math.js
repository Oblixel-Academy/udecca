const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Fix the broken multiplication operator in math (e.g., coursePrice ★ 0.30)
content = content.split('coursePrice \u2605 ').join('coursePrice * ');
content = content.split(' \u2605 ').join(' * ');

// 2. Fix any remaining broken stars in the UI to use HTML entity
content = content.split('\u2605 ').join('&#9733; ');

// 3. Fix remaining mojibake
content = content.split('\u201C\u0161').join('&#128218;');
content = content.split('\u201C').join('&#128193;');
content = content.split('*\u00AC\u00E7\u00EF\u00B8 Download').join('&#11015; Download');
content = content.split('*\u00B1').join('&#9201;');
content = content.split('*\u00A9').join('&copy;');
content = content.split('*--').join('&mdash;');
content = content.split('*\u2019').join('&#8594;');

fs.writeFileSync(path, content, 'utf8');
console.log('✅ app.js math operators and mojibake fixed!');
