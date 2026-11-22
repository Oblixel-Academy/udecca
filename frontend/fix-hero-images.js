const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. INDEX.HTML - Preload hero images in <head> so browser fetches BEFORE JS
if (!html.includes('hero-preload-fast')) {
  let preload = `
  <!-- hero-preload-fast: fetch hero images BEFORE page renders -->
  <link rel="preload" as="image" href="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80" fetchpriority="high">
  <link rel="preload" as="image" href="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&q=80" fetchpriority="high">
  <link rel="dns-prefetch" href="https://images.unsplash.com">
  <link rel="preconnect" href="https://images.unsplash.com" crossorigin>
  <style>
    /* Blur placeholder - shows instantly, sharp image fades over it */
    .hero-slide { background-color: #0f172a !important; }
    .hero-slide::before { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); z-index: 0; }
    .hero-slide img { opacity: 0; transition: opacity 0.6s ease; }
    .hero-slide img.loaded { opacity: 1; }
  </style>
`;
  html = html.replace('</head>', preload + '</head>');
  changes.push('index.html preload added');
}

// 2. APP.JS - Cache hero images + instant swap
if (!t.includes('__heroImageCache__')) {
  t += `
/* __heroImageCache__ - preload + cache hero images so 2nd visit is instant */
(function(){
  var HERO_IMAGES = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&q=80',
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1920&q=80'
  ];
  // 1. Preload with Image() - browser caches them
  HERO_IMAGES.forEach(function(src){
    var img = new Image();
    img.src = src;
    img.decoding = 'async';
    img.fetchPriority = 'high';
  });
  // 2. Try Cache API - persists across refreshes, faster than localStorage for images
  if ('caches' in window) {
    caches.open('oblixel-hero-v1').then(function(cache){
      HERO_IMAGES.forEach(function(src){
        cache.match(src).then(function(hit){
          if (!hit) cache.add(src).catch(function(){});
        });
      });
    }).catch(function(){});
  }
  // 3. Mark hero slides as loaded when image finishes - fade in, no pop
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(function(){
      document.querySelectorAll('.hero-slide img, .hero-slideshow img').forEach(function(im){
        if (im.complete) im.classList.add('loaded');
        else im.addEventListener('load', function(){ im.classList.add('loaded'); });
      });
    }, 100);
  });
})();
`;
  changes.push('app.js hero cache added');
}

fs.writeFileSync('index.html', html, 'utf8');
fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
