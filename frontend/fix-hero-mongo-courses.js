const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

if (t.includes('__createHeroSlides__')) {
  t = t.replace(/function __createHeroSlides__\(\) \{[\s\S]*?\n\}/, `function __createHeroSlides__() {
  var hero = document.querySelector('.hero-slideshow');
  if (!hero) return;
  var apiBase = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : 'https://oblixel-backend.onrender.com';
  var unsplashFallback = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  function renderSlides(urls, source) {
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.remove(); });
    urls.forEach(function(url, i){
      var d = document.createElement('div');
      d.className = 'hero-slide' + (i === 0 ? ' active' : '');
      d.style.cssText = 'position:absolute;inset:0;display:block;background-size:cover;background-position:center;background-repeat:no-repeat;opacity:' + (i===0?'1':'0') + ';transition:opacity 1.2s ease-in-out;z-index:0;';
      // TRIPLE: MongoDB URL -> Backend /images -> Unsplash -> Gradient
      var local = apiBase + '/images/hero/' + (i+1) + '.jpg';
      d.style.backgroundImage = "url('" + url + "'), url('" + local + "'), url('" + unsplashFallback[i % unsplashFallback.length] + "'), linear-gradient(135deg,#0f172a,#1e293b)";
      var pre = new Image(); pre.src = url;
      hero.insertBefore(d, hero.firstChild);
    });
    console.log('[HERO] Slides from ' + source + ':', urls.length);
    // Cache in localStorage - just the URLs, not the image bytes (localStorage can't hold images)
    try { localStorage.setItem('oblixel_hero_urls', JSON.stringify(urls)); } catch(e){}
  }
  // 1. Try MongoDB via /api/courses - bannerImage / imageUrl are YOUR MongoDB images
  fetch(apiBase + '/api/courses')
    .then(function(r){ return r.json(); })
    .then(function(data){
      var list = Array.isArray(data) ? data : (data.courses || data.data || []);
      var urls = list.map(function(c){ return c.bannerImage || c.imageUrl || c.image || c.coverImage; }).filter(Boolean);
      // De-dupe, take 6-8
      urls = [...new Set(urls)].slice(0, 8);
      if (urls.length >= 3) renderSlides(urls, 'MongoDB /api/courses');
      else {
        // 2. Try cached URLs from last visit
        try {
          var cached = JSON.parse(localStorage.getItem('oblixel_hero_urls') || '[]');
          if (cached.length) renderSlides(cached, 'localStorage cache');
          else renderSlides(unsplashFallback, 'Unsplash fallback');
        } catch(e){ renderSlides(unsplashFallback, 'Unsplash fallback'); }
      }
    })
    .catch(function(e){
      console.warn('[HERO] MongoDB fetch failed, using cache/Unsplash', e);
      try {
        var cached = JSON.parse(localStorage.getItem('oblixel_hero_urls') || '[]');
        if (cached.length) renderSlides(cached, 'localStorage cache');
        else renderSlides(unsplashFallback, 'Unsplash fallback');
      } catch(err){ renderSlides(unsplashFallback, 'Unsplash fallback'); }
    });
}`);
  changes.push('hero now loads from MongoDB /api/courses bannerImage, cached URLs in localStorage, Unsplash fallback');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
