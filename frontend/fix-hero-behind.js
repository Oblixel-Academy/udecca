const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. KILL all old broken hero functions and replace with one bulletproof one
t = t.replace(/function __createHeroSlides__\(\) \{[\s\S]*?\n\}/, '/* __createHeroSlides__ replaced below */');
t = t.replace(/\/\* __heroImageCache__[\s\S]*?\}\)\(\);/, '');

// 2. Append bulletproof hero at end of file - runs last, wins over everything
t += `
/* __HERO_BEHIND_FINAL__ - images BEHIND hero, always */
(function(){
  var IMAGES = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  var BACKEND = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : 'https://oblixel-backend.onrender.com';
  function buildHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    // Make hero a proper container
    hero.style.position = 'relative';
    hero.style.overflow = 'hidden';
    hero.style.minHeight = '80vh';
    hero.style.background = '#0f172a';
    // Remove old broken slides
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.remove(); });
    // Create slides BEHIND content
    IMAGES.forEach(function(url, i){
      var d = document.createElement('div');
      d.className = 'hero-slide' + (i===0 ? ' active' : '');
      d.setAttribute('data-hero-slide', '1');
      d.style.cssText = 'position:absolute !important;inset:0 !important;display:block !important;z-index:0 !important;background-image:url(' + url + '),url(' + BACKEND + '/images/hero/' + (i+1) + '.jpg);background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;opacity:' + (i===0?'1':'0') + ';transition:opacity 1.2s ease-in-out;pointer-events:none;';
      hero.insertBefore(d, hero.firstChild);
    });
    // Fix overlay - must be semi-transparent, NOT covering images with solid color
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) {
      overlay.style.cssText = 'position:absolute !important;inset:0 !important;z-index:1 !important;pointer-events:none !important;background:linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(30,41,59,0.65) 50%, rgba(15,23,42,0.82) 100%) !important;';
    } else {
      var o = document.createElement('div');
      o.className = 'hero-overlay';
      o.style.cssText = 'position:absolute !important;inset:0 !important;z-index:1 !important;pointer-events:none !important;background:linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(30,41,59,0.65) 50%, rgba(15,23,42,0.82) 100%) !important;';
      hero.insertBefore(o, hero.children[1]);
    }
    // Fix content - must be ABOVE images
    hero.querySelectorAll(':scope > div:not(.hero-slide):not(.hero-overlay)').forEach(function(c){
      c.style.position = 'relative';
      c.style.zIndex = '10';
    });
    // Try 【entity-MongoDB¦canonical_name=MongoDB】 courses for YOUR images - swap in background if they exist
    fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
      var list = Array.isArray(data) ? data : (data.courses || []);
      var urls = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(Boolean);
      urls = [...new Set(urls)].slice(0, 6);
      if (urls.length >= 3) {
        hero.querySelectorAll('.hero-slide').forEach(function(slide, i){
          var u = urls[i % urls.length];
          slide.style.backgroundImage = "url('" + u + "'), url('" + IMAGES[i % IMAGES.length] + "'), url('" + BACKEND + "/images/hero/" + (i+1) + ".jpg')";
        });
        console.log('[HERO] Swapped to MongoDB images:', urls.length);
      }
    }).catch(function(){});
    // Slideshow cycle
    if (window.__heroTimer) clearInterval(window.__heroTimer);
    var cur = 0;
    var slides = hero.querySelectorAll('.hero-slide');
    window.__heroTimer = setInterval(function(){
      slides[cur].style.opacity = '0';
      cur = (cur + 1) % slides.length;
      slides[cur].style.opacity = '1';
    }, 5000);
    console.log('[HERO] BEHIND images built:', slides.length);
    return true;
  }
  // Try now, and after landing renders, and on every route change
  function tryBuild(){ if (!buildHero()) setTimeout(tryBuild, 300); }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(tryBuild, 100); });
  setTimeout(tryBuild, 500);
  setTimeout(tryBuild, 1500);
  // Hook into render - whenever app-root changes, rebuild hero
  var obs = new MutationObserver(function(){ var h = document.querySelector('.hero-slideshow'); if (h && !h.querySelector('.hero-slide')) tryBuild(); });
  setTimeout(function(){ var root = document.getElementById('app-root'); if (root) obs.observe(root, {childList:true, subtree:true}); }, 1000);
})();
`;
  changes.push('bulletproof hero behind added');

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
