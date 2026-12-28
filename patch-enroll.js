const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
a=a.split(`onclick="window.handleEnrollClick(\\''+c.id+'\\')">Enroll Now</button>`)
   .join(`onclick="window.addToCart(\\''+c.id+'\\')">Add to cart</button>`);
fs.writeFileSync('frontend/js/app.js',a);
console.log('enroll left', a.includes('Enroll Now'));
