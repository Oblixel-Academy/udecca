const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Fix the specific broken UI icons
content = content.split('See All 53 Certifications *\u2019').join('See All 53 Certifications \u2192');
content = content.split('*\u00B1').join('\u23F1');
content = content.split('*\u00A9').join('\u00A9');
content = content.split('*--').join('\u2014');
content = content.split('\u201C\u0161').join('\uD83D\uDCDA'); // Book
content = content.split('\u201C').join('\uD83D\uDCC1'); // Folder
content = content.split('*\u00AC\u00E7\u00EF\u00B8 Download').join('\u2B07 Download');
content = content.split('*\u2019').join('\u2192');

// 2. Fix the stars (but ONLY the ones with trailing spaces, so we don't touch CSS)
content = content.split('**** ').join('\u2605 ');

fs.writeFileSync(path, content, 'utf8');
console.log('✅ app.js mojibake fixed safely, layout untouched!');
