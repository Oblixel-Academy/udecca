const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Replace the broken "See All" link
content = content.replace(/See All 53 Certifications \*/g, 'See All 53 Certifications →');

// 2. Replace the broken clock icon with HTML entity
content = content.replace(/\*\u00B1/g, '&#9201;');

// 3. Replace the broken copyright symbol
content = content.replace(/\*\u00A9/g, '&copy;');

// 4. Replace the broken dash
content = content.replace(/\*--/g, ' &mdash; ');

// 5. Replace the broken library icons with HTML entities
content = content.replace(/\u201C\u0161/g, '&#128218;');
content = content.replace(/\u201C/g, '&#128193;');

// 6. Replace the broken download button
content = content.replace(/\*\u00AC\u00E7\u00EF\u00B8 Download/g, '&#11015; Download');

// 7. Catch any remaining mojibake
content = content.replace(/\* /g, '');

fs.writeFileSync(path, content, 'utf8');
console.log('✅ app.js fixed and cleaned!');
