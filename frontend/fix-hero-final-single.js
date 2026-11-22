const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
t = t.replace(/function __createHeroSlides__\(\) \{[\s\S]*?\n\}/g, 'function __createHeroSlides__(){ return; } // disabled');
t = t.replace(/function __startHeroSlideshow__\(\) \{[\s\S]*?\n\}/g, 'function __startHeroSlideshow__(){ return; } // disabled');
t += `
/* __HERO_FINAL_SINGLE__ - ONLY hero. Uses /api (relative) */
(function(){
  if (window.__HERO_FINAL_RUNNING) return;
  window.__HERO_FINAL_RUNNING = true;
  var UNSPLASH = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  var ALL = UNSPLASH.slice();
  var idx = 0;
  function apply(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.style.display = 'none'; });
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.75) 0%, rgba(30,41,59,0.50) 50%, rgba(15,23,42,0.75) 100%)', 'important');
    var img = ALL[idx % ALL.length];
    hero.style.setProperty('background-image', "url('" + img + "')", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    var pre = new Image(); pre.src = ALL[(idx+1) % ALL.length];
    console.log('[HERO FINAL] Showing (' + (idx % ALL.length + 1) + '/' + ALL.length + '):', img.substring(0, 90));
    return true;
  }
  function start(){
    if (!apply()) { setTimeout(start, 300); return; }
    if (window.__HERO_FINAL_TIMER) clearInterval(window.__HERO_FINAL_TIMER);
    window.__HERO_FINAL_TIMER = setInterval(function(){ idx++; apply(); }, 5000);
  }
  fetch('/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var mongo = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(function(u){ return u && u.startsWith('http'); });
    mongo = [...new Set(mongo)];
    var yours = [];
    for (var i = 1; i <= 10; i++) yours.push('/images/hero/' + i + '.jpg');
    ALL = [...new Set([...mongo, ...yours, ...UNSPLASH])];
    console.log('[HERO FINAL] MongoDB:', mongo.length, '| Yours:', yours.length, '| Total:', ALL.length);
    try { localStorage.setItem('oblixel_hero_final', JSON.stringify(ALL)); } catch(e){}
    start();
  }).catch(function(){
    try { var c = JSON.parse(localStorage.getItem('oblixel_hero_final') || '[]'); if (c.length) ALL = c; } catch(e){}
    start();
  });
  document.addEventListener('DOMContentLoaded', start);
  setTimeout(start, 500);
})();
`;
fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED: single final hero');
