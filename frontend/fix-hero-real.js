const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
let changes = [];

// --- 1. FIX HERO: CREATE slides if they don't exist ---
// Patch __startHeroSlideshow__ to build slides from __heroPhotos__
if (!t.includes('__createHeroSlides__')) {
  let patch = `
/* __createHeroSlides__ - hero had 0 .hero-slide divs, so slideshow never ran */
function __createHeroSlides__() {
  var hero = document.querySelector('.hero-slideshow');
  if (!hero) return;
  if (hero.querySelectorAll('.hero-slide').length > 0) return;
  var photos = (typeof __heroPhotos__ !== 'undefined' && __heroPhotos__.length) ? __heroPhotos__ : ['/images/hero/1.jpg','/images/hero/2.jpg','/images/hero/3.jpg'];
  // Fallbacks if local /images/hero/ is missing on Render
  var fallbacks = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&q=80'
  ];
  photos.forEach(function(src, i){
    var d = document.createElement('div');
    d.className = 'hero-slide' + (i === 0 ? ' active' : '');
    d.style.cssText = 'position:absolute;inset:0;background-size:cover;background-position:center;background-repeat:no-repeat;opacity:' + (i===0?'1':'0') + ';transition:opacity 1.2s ease-in-out;';
    // Try local first, fallback to Unsplash if 404
    var probe = new Image();
    probe.onload = function(){ d.style.backgroundImage = "url('" + src + "')"; };
    probe.onerror = function(){ d.style.backgroundImage = "url('" + fallbacks[i % fallbacks.length] + "')"; };
    probe.src = src;
    // Show something instantly - gradient + fallback while probe loads
    d.style.backgroundImage = "url('" + fallbacks[i % fallbacks.length] + "'), linear-gradient(135deg,#0f172a,#1e293b)";
    hero.insertBefore(d, hero.firstChild);
  });
  // Preload + Cache API so 2nd visit is instant (localStorage can't hold images)
  try {
    photos.forEach(function(src){ var im = new Image(); im.src = src; });
    if ('caches' in window) {
      caches.open('oblixel-hero-v1').then(function(c){
        photos.forEach(function(src){ c.match(src).then(function(h){ if(!h) c.add(src).catch(function(){}); }); });
      });
    }
  } catch(e){}
}
`;
  // Insert before __startHeroSlideshow__
  t = t.replace('function __startHeroSlideshow__()', patch + '\nfunction __startHeroSlideshow__()');
  // Call it at start of slideshow
  t = t.replace('function __startHeroSlideshow__() {\n  __stopHeroSlideshow__();', 'function __startHeroSlideshow__() {\n  __createHeroSlides__();\n  __stopHeroSlideshow__();');
  changes.push('hero slides now auto-created from __heroPhotos__ + Unsplash fallback');
}

// Remove bad Unsplash-only preload that did nothing (old fix at 12258)
if (t.includes('photo-1516321318423-f06f85e504b3') && t.includes('__heroImageCache__')) {
  // keep it, it does no harm, just don't rely on it
  changes.push('kept old cache, new hero uses local paths');
}

// --- 2. FIX MOJIBAKE + CHARSET ---
// Remove duplicate charset - must be FIRST and ONLY ONE
if (html.includes('<meta charset="UTF-8">\n  <meta charset="UTF-8" />')) {
  html = html.replace('<meta charset="UTF-8">\n  <meta charset="UTF-8" />', '<meta charset="UTF-8">');
  changes.push('removed duplicate charset (was breaking emoji decode)');
}
// Fix known mojibake sequences anywhere in both files
let map = {
  'ðŸ’¬': '??', 'ðŸŽ¬': '??', 'ðŸ’€': '??',
  'ðŸ�[STRIPPED 3 bytes]': '??', 'ðŸ”': '??', 'ðŸ‘': '?', 'ðŸ�': '??',
  'â€™': "'", 'â€œ': '"', 'â€�': '"', 'é': '�', 'è': '�'
};
for (let k in map) {
  if (t.includes(k)) { t = t.split(k).join(map[k]); changes.push('fixed mojibake in app.js: ' + k); }
  if (html.includes(k)) { html = html.split(k).join(map[k]); changes.push('fixed mojibake in index.html'); }
}
// Force AI widget text to be clean UTF-8 (rewrite line 118/362 exactly)
t = t.replace(/Ask me anything[^"]*???/g, 'Ask me anything about our 25+ certifications, courses, exam prep, or vouchers! ??');
changes.push('rewrote AI greeting to clean UTF-8');

fs.writeFileSync('js/app.js', t, 'utf8');
fs.writeFileSync('index.html', html, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
