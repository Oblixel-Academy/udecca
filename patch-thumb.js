const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
let b=fs.readFileSync('thumb-block.js','utf8').replace(/^\ufeff/,'');
if(!a.includes('UNIQUE THUMBNAILS')) a+='\n'+b+'\n';
fs.writeFileSync('frontend/js/app.js',a);
console.log('thumb block',a.includes('UNIQUE THUMBNAILS'));
