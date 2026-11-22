const fs = require('fs');

// --- 1. index.html: remove bootLoader completely, leave main EMPTY ---
let html = fs.readFileSync('index.html', 'utf8');
let before = html.length;

html = html.replace(
  /<main id="app-root"[^>]*>[\s\S]*?<\/main>/,
  `<main id="app-root" class="min-h-screen"></main>`
);

console.log('index.html: bootLoader removed?', !html.includes('bootLoader'));
console.log('index.html: white Loading removed?', !html.includes('>Loading...</div>'));
fs.writeFileSync('index.html', html, 'utf8');

// --- 2. app.js: keep ONLY ONE dashboard loader ---
let t = fs.readFileSync('js/app.js', 'utf8');

// Count how many "Loading your dashboard" exist
let count = (t.match(/Loading your dashboard/g) || []).length;
console.log('app.js dashboard loaders found:', count);

// If more than 1, remove the SECOND+ ones - keep first
if (count > 1) {
  let seen = 0;
  t = t.replace(/<div style="min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;"><div style="width:40px;height:40px;border:3px solid rgba\(255,255,255,0\.2\);border-top-color:#a855f7;border-radius:50%;animation:spin 0\.8s linear infinite;"><\/div><div style="color:#94a3b8;font-size:14px;">Loading your dashboard\.\.\.<\/div><\/div>/g, (m) => {
    seen++;
    return seen === 1 ? m : '';
  });
  console.log('deduped, kept 1');
}

// Also kill any generic white loader that says "Loading..." in app.js boot
// (the old skeleton boot that injects white bg)
t = t.replace(/root\.innerHTML = '<div style="min-height:100vh;background:#FFFFFF[^']*Loading\.\.\.[^']*'/g, "root.innerHTML = '' // removed duplicate white loader");

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('DONE');
