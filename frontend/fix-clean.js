const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// Replace broken mojibake with safe Unicode escape sequences
// (No actual emojis in this file, so PowerShell won't crash)

content = content.replace(/See All 53 Certifications \*/g, 'See All 53 Certifications \u2192'); // Arrow ->
content = content.replace(/\*\u00B1/g, '\u23F1'); // Clock
content = content.replace(/\*\u00A9/g, '\u00A9'); // Copyright
content = content.replace(/\*--/g, '\u2014'); // Em dash
content = content.replace(/\u201C\u0161/g, '\uD83D\uDCDA'); // Book 📚
content = content.replace(/\u201C/g, '\uD83D\uDCC1'); // Folder 📁
content = content.replace(/\*\u00AC\u00E7\u00EF\u00B8 Download/g, '\u2B07 Download'); // Down arrow ⬇

// Fix the stars
content = content.replace(/\*\*\*\* /g, '\u2605 '); // Star ★
content = content.replace(/\* /g, ''); // Remove stray broken stars

fs.writeFileSync(path, content, 'utf8');
console.log('✅ app.js fixed successfully!');
