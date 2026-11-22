const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');

t += `
/* __HERO_DIRECT_BG__ - image directly on hero section, no slides to break */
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
  var idx = 0;
  function applyHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    // Kill anything covering it
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.style.display = 'none'; });
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) {
      overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.78) 0%, rgba(30,41,59,0.55) 50%, rgba(15,23,42,0.78) 100%)', 'important');
      overlay.style.setProperty('opacity', '1', 'important');
    }
    // DIRECT background on the section - this is what you see behind the text
    var img = IMAGES[idx % IMAGES.length];
    hero.style.setProperty('background-image', "url('" + img + "'), url('" + BACKEND + "/images/hero/" + (idx+1) + ".jpg'), linear-gradient(135deg,#0f172a,#1e293b)", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    hero.style.setProperty('min-height', '80vh', 'important');
    // Preload next
    var pre = new Image(); pre.src = IMAGES[(idx+1) % IMAGES.length];
    console.log('[HERO DIRECT] Image behind hero:', img);
    return true;
  }
  function start(){
    if (!applyHero()) { setTimeout(start, 300); return; }
    if (window.__heroDirectTimer) clearInterval(window.__heroDirectTimer);
    window.__heroDirectTimer = setInterval(function(){ idx++; applyHero(); }, 5000);
  }
  // Try MongoDB first - YOUR images from courses
  fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var urls = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(Boolean);
    urls = [...new Set(urls)].filter(function(u){ return u && u.startsWith('http'); }).slice(0, 8);
    if (urls.length >= 2) { IMAGES = urls; console.log('[HERO DIRECT] Using MongoDB images:', urls.length); }
    start();
  }).catch(function(){ start(); });
  document.addEventListener('DOMContentLoaded', start);
  setTimeout(start, 500);
  setTimeout(start, 1500);
  // Re-apply whenever landing re-renders
  var obs = new MutationObserver(function(){
    var h = document.querySelector('.hero-slideshow');
    if (h && (!h.style.backgroundImage || h.style.backgroundImage === 'none')) start();
  });
  setTimeout(function(){ var r = document.getElementById('app-root'); if (r) obs.observe(r, {childList:true, subtree:true}); }, 1000);
})();
`;
  fs.writeFileSync('js/app.js', t, 'utf8');
  console.log('PATCHED: hero direct background');
