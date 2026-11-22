const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');

t += `
/* __HERO_YOUR_IMAGES__ - YOUR images + Unsplash, all cycling behind hero */
(function(){
  var BACKEND = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : 'https://oblixel-backend.onrender.com';
  var UNSPLASH = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop'
  ];
  // YOUR local images via Backend - these are YOUR 30 hero images
  var YOUR_LOCAL = [];
  for (var i = 1; i <= 10; i++) {
    YOUR_LOCAL.push(BACKEND + '/images/hero/' + i + '.jpg');
  }
  var ALL = [];
  var idx = 0;
  function applyHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    if (!ALL.length) ALL = UNSPLASH.slice();
    var img = ALL[idx % ALL.length];
    hero.style.setProperty('background-image', "url('" + img + "')", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.78) 0%, rgba(30,41,59,0.55) 50%, rgba(15,23,42,0.78) 100%)', 'important');
    var pre = new Image(); pre.src = ALL[(idx+1) % ALL.length];
    console.log('[HERO] Showing (' + (idx % ALL.length + 1) + '/' + ALL.length + '):', img.substring(0, 80));
    return true;
  }
  function startCycle(){
    if (!applyHero()) { setTimeout(startCycle, 300); return; }
    if (window.__heroYourTimer) clearInterval(window.__heroYourTimer);
    window.__heroYourTimer = setInterval(function(){ idx++; applyHero(); }, 5000);
  }
  // 1. Get YOUR MongoDB images from /api/courses (bannerImage / imageUrl)
  fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var mongoImgs = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(function(u){ return u && u.startsWith('http'); });
    mongoImgs = [...new Set(mongoImgs)];
    // 2. Build final list: YOUR MongoDB first, YOUR local second, Unsplash last
    ALL = [...new Set([...mongoImgs, ...YOUR_LOCAL, ...UNSPLASH])];
    console.log('[HERO] YOUR MongoDB images:', mongoImgs.length, '| YOUR local:', YOUR_LOCAL.length, '| Total:', ALL.length);
    try { localStorage.setItem('oblixel_hero_all', JSON.stringify(ALL)); } catch(e){}
    startCycle();
  }).catch(function(){
    // Offline / API down - use cached YOUR images from last visit, else Unsplash + local
    try {
      var cached = JSON.parse(localStorage.getItem('oblixel_hero_all') || '[]');
      if (cached.length) ALL = cached;
      else ALL = [...YOUR_LOCAL, ...UNSPLASH];
    } catch(e){ ALL = [...YOUR_LOCAL, ...UNSPLASH]; }
    startCycle();
  });
  document.addEventListener('DOMContentLoaded', startCycle);
  setTimeout(startCycle, 500);
})();
`;
  fs.writeFileSync('js/app.js', t, 'utf8');
  console.log('PATCHED: your images + Unsplash cycling');
