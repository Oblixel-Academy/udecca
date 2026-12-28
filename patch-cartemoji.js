const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
let n=0;
a=a.replace(/<svg width="18"[\s\S]*?<\/svg>(?=Add to cart)/g,()=>{n++;return '\u{1F6D2} ';});
fs.writeFileSync('frontend/js/app.js',a);
console.log('replaced',n);
