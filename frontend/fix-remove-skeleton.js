const fs = require('fs');

// 1. INDEX.HTML - remove instant skeleton cards + logged-in skeleton swap
let html = fs.readFileSync('index.html', 'utf8');
let origHtml = html;

// Remove skeleton cards block 332-340
html = html.replace(/<!-- INSTANT SKELETON CARDS[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, '<!-- No skeleton - real landing renders straight -->');

// Remove logged-in dark skeleton swap - keep shell empty, real dashboard renders straight
html = html.replace(
  /\/\/ If logged in, swap instant shell to dark dashboard shell instantly[\s\S]*?catch\(e\)\{\}/,
  `// No skeleton - if logged in, real dashboard renders straight, no fake boxes
    try {
      if (localStorage.getItem('auth_token')) {
        document.documentElement.style.background = '#0f172a';
      }
    } catch(e){}`
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html skeleton removed:', html !== origHtml ? 'YES' : 'NO - pattern missed');

// 2. APP.JS - landing: no skeleton cards if no data yet
let js = fs.readFileSync('js/app.js', 'utf8');
let origJs = js;
js = js.replace(
  `if (featuredCourses.length === 0) {
    coursesHtml = '<div class="skeleton-white-card"><div class="skeleton-white-card-img" style="height:200px;"></div><div class="skeleton-white-card-body" style="padding:24px;"><div class="skeleton-white-text lg" style="height:24px; margin-bottom:12px;"></div><div class="skeleton-white-text sm" style="height:16px; margin-bottom:16px; width:70%;"></div><div class="skeleton-white" style="height:20px; width:40%; border-radius:4px;"></div></div></div>'.repeat(3);`,
  `if (featuredCourses.length === 0) {
    coursesHtml = ''; // No skeleton - real cards only, no fake boxes
  }`
);
fs.writeFileSync('js/app.js', js, 'utf8');
console.log('landing skeleton removed:', js !== origJs ? 'YES' : 'NO - pattern missed');
