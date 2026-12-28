const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
let block=fs.readFileSync('udtile-block.js','utf8').replace(/^\ufeff/,'');

// Enroll Now -> Add to cart, button action -> cart (keep enrolled Continue)
a=a.split("'Enroll Now'").join("'Add to cart'");
a=a.replace(/onclick="event\.stopPropagation\(\); window\.handleEnrollClick\('\$\{cert\.id\}'\)">/,
  `onclick="event.stopPropagation(); \${enrolled ? "window.handleEnrollClick('" + cert.id + "')" : "window.addToCart('" + cert.id + "')"}">`);

// courses header: Back to Home + cart SVG right
a=a.replace(
 `h += '<a onclick="window.renderPage(\\'landing\\')" class="back-to-home-btn"><i class="fa-solid fa-arrow-left"></i> Back to Home</a>';`,
 `h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><a onclick="window.renderPage(\\'landing\\')" class="back-to-home-btn"><i class="fa-solid fa-arrow-left"></i> Back to Home</a><span class="ud-cart-btn" title="Cart" onclick="window.openCart()">' + window.__cartSvg + '<span class="ud-cart-count">0</span></span></div>';`
);
a=a.split('certifications available').join('courses available');

// landing banner cart: fa icon -> SVG
a=a.replace('<i class="fa-solid fa-cart-shopping"></i><span class="ud-cart-count"',
            "' + window.__cartSvg + '<span class=\"ud-cart-count\"");

if(!a.includes('UDEMY TILE OVERRIDE')) a += '\n' + block + '\n';
fs.writeFileSync('frontend/js/app.js',a);
console.log('enroll left', a.includes('Enroll Now'));
console.log('cart svg', a.includes('__cartSvg'));
console.log('courses cart btn', a.includes('ud-cart-btn'));
