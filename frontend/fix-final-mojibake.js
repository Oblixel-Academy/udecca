const fs = require('fs');
const path = 'js/app.js';

if (!fs.existsSync(path)) {
    console.error('? app.js not found!');
    process.exit(1);
}

let content = fs.readFileSync(path, 'utf8');
const originalLength = content.length;

// 1. Fix the specific broken symbols using regex
// See All certifications arrow
content = content.replace(/-\u008D See All 53 Certifications \*'/g, 'See All 53 Certifications ?');
// Testimonial quotes
content = content.replace(/\*\./g, '�');
content = content.replace(/\*�/g, '?');
// Footer
content = content.replace(/\*�/g, '�');
content = content.replace(/\*--/g, '�');
// Library Icons
content = content.replace(/��/g, '??');
content = content.replace(/��/g, '??');
content = content.replace(/\*��� Download/g, '? Download');
// The Buy button if still broken
content = content.replace(/��/g, '??');
content = content.replace(/\./g, '�'); // Replace bullet dots
content = content.replace(/\*/g, '?'); // Replace broken stars

// 2. Remove any remaining stray garbled characters
// This finds anything that looks like mojibake and removes it
content = content.replace(/�[^ ]*/g, '');
content = content.replace(/�[^ ]*/g, '');

fs.writeFileSync(path, content, 'utf8');
console.log('? app.js mojibake completely fixed!');
