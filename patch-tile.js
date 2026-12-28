const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
// old price
a=a.replace('  var oldPrice = 0;','  var oldPrice = Math.round(enrollPrice * 2.5);');
// button: enrolled stays Continue, else Add to cart
a=a.replace(
`onclick="event.stopPropagation(); window.handleEnrollClick('\${cert.id}')">`,
`onclick="event.stopPropagation(); \${enrolled ? "window.handleEnrollClick('" + cert.id + "')" : "window.addToCart('" + cert.id + "')"}">`
);
a=a.replace("${enrolled ? 'â€“ Continue Learning' : 'Enroll Now'}",
            "${enrolled ? 'Continue Learning' : 'Add to cart'}");
fs.writeFileSync('frontend/js/app.js',a);
console.log('oldPrice', a.includes('enrollPrice * 2.5'));
console.log('addToCart tile', a.includes('window.addToCart'));
