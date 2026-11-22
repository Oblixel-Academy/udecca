const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');

// Kill ALL old hero timers so they stop fighting
t = t.replace(/window\.__heroTimer/g, 'window.__heroTimer_OLD_DISABLED');
t = t.replace(/window\.__heroDirectTimer/g, 'window.__heroDirectTimer_OLD_DISABLED');
t = t.replace(/window\.__heroYourTimer/g, 'window.__heroYourTimer_OLD_DISABLED');
// Disable old HERO_DIRECT block - comment out its setInterval
t = t.replace('window.__heroDirectTimer_OLD_DISABLED = setInterval', '/* disabled */ window.__heroDirectTimer_OLD_DISABLED = setInterval');
// Remove preload that warns (photo-167744...)
html = html.replace(/<link rel="preload"[^>]*1677442136019[^>]*>\n?/g, '');
fs.writeFileSync('js/app.js', t, 'utf8');
fs.writeFileSync('index.html', html, 'utf8');
console.log('PATCHED: old hero timers killed, preload removed');
