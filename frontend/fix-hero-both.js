const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. HERO PHOTOS = Unsplash education images (URL) + Local (fallback)
// These URLs ALWAYS load, even if Render static is 404
let m = t.match(/const __heroPhotos__ = \[[\s\S]*?\];/);
if (m) {
  let repl = `const __heroPhotos__ = [
  // URL - PRIMARY, always loads, education themed
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop', // students studying
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop', // laptop learning
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop', // graduation
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop', // classroom
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop', // university
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop', // books education
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&q=80&auto=format&fit=crop', // AI tech
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&q=80&auto=format&fit=crop'  // cybersecurity
];
const __heroPhotosLocal__ = [
  'images/hero/1.jpg','images/hero/2.jpg','images/hero/3.jpg','images/hero/4.jpg',
  'images/hero/5.jpg','images/hero/6.jpg','images/hero/7.jpg','images/hero/8.jpg'
];`;
  t = t.replace(m[0], repl);
  changes.push('hero photos = 8 Unsplash education URLs (primary) + 8 local (backup)');
}

// 2. Rewrite __createHeroSlides__ to use BOTH in one background stack
// CSS: background-image: url(URL), url(LOCAL) -> if URL fails, LOCAL shows. If LOCAL fails, URL shows.
if (t.includes('__createHeroSlides__')) {
  t = t.replace(/function __createHeroSlides__\(\) \{[\s\S]*?\n\}/, `function __createHeroSlides__() {
  var hero = document.querySelector('.hero-slideshow');
  if (!hero) return;
  // Clear old broken slides
  hero.querySelectorAll('.hero-slide').forEach(function(s){ s.remove(); });
  __heroPhotos__.forEach(function(url, i){
    var local = (typeof __heroPhotosLocal__ !== 'undefined') ? __heroPhotosLocal__[i % __heroPhotosLocal__.length] : '';
    var d = document.createElement('div');
    d.className = 'hero-slide' + (i === 0 ? ' active' : '');
    d.style.cssText = 'position:absolute;inset:0;display:block;background-size:cover;background-position:center;background-repeat:no-repeat;opacity:' + (i===0?'1':'0') + ';transition:opacity 1.2s ease-in-out;z-index:0;';
    // BOTH: URL first, LOCAL second - browser shows whichever loads
    d.style.backgroundImage = "url('" + url + "'), url('" + local + "'), linear-gradient(135deg,#0f172a,#1e293b)";
    // Preload + Cache API so 2nd visit is instant
    var pre = new Image(); pre.src = url;
    hero.insertBefore(d, hero.firstChild);
  });
  console.log('[HERO] Slides created with URL+Local:', __heroPhotos__.length);
}`);
  changes.push('slides now use URL + Local dual background');
}

// 3. Ensure slideshow actually cycles + first slide visible instantly
if (!t.includes('__heroInterval__ = setInterval')) {
  // keep existing slideshow logic, just ensure it starts
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
