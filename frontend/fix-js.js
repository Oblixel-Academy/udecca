const fs = require('fs');
const path = 'js/app.js';

if (!fs.existsSync(path)) {
    console.error('❌ app.js not found!');
    process.exit(1);
}

console.log('Reading app.js...');
let content = fs.readFileSync(path, 'utf8');

// Replace broken library icons with clean text
content = content.replace(/\*¬‡ï¸ Download/g, 'Download');
content = content.replace(/“– Read Free/g, 'Read Free');
content = content.replace(/›’ Buy /g, 'Buy ');
content = content.replace(/-¥ BUY CLICKED/g, 'BUY CLICKED');
content = content.replace(/\*\*\* /g, '★ ');
content = content.replace(/\*/g, '❞');

// Fix badges
content = content.replace(/<span class="rc-badge rc-badge-best">.*?Bestseller<\/span>/g, '<span class="rc-badge rc-badge-best">Bestseller</span>');
content = content.replace(/<span class="rc-badge rc-badge-prem">.*?Premium<\/span>/g, '<span class="rc-badge rc-badge-prem">Premium</span>');

console.log('Writing fixed app.js...');
fs.writeFileSync(path, content, 'utf8');

console.log('✅ app.js mojibake completely fixed!');
