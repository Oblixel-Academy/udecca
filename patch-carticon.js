const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
const cart='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:8px"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
const before=a;
a=a.split(`: 'Add to cart'}`).join(`: '${cart}Add to cart'}`);
console.log('changed', a!==before);
fs.writeFileSync('frontend/js/app.js',a);
