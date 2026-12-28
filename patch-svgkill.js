const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
const before=(a.match(/viewBox=/g)||[]).length;
a=a.replace(/<svg[^>]*>[\s\S]*?<\/svg>(?=\s*Add to cart)/g,'<i class="fa-solid fa-cart-shopping"></i> ');
a=a.replace(/<svg[^>]*>[^<]*$/g,''); // safety no-op
fs.writeFileSync('frontend/js/app.js',a);
console.log('viewBox before',before,'after',(a.match(/viewBox=/g)||[]).length);
console.log('fa-cart',(a.match(/fa-cart-shopping/g)||[]).length);
console.log('Add to cart',(a.match(/Add to cart/g)||[]).length);
let i=a.indexOf('Add to cart'); console.log(a.slice(i-220,i+20));
