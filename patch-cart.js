const fs=require('fs');
let a=fs.readFileSync('frontend/js/app.js','utf8');
const cart=fs.readFileSync('cart-block.js','utf8');
if(!a.includes('UDECCA CART')) a=a.replace('function __udCard(c){', cart+'\nfunction __udCard(c){');
// Add to cart button: enroll -> cart (landing card only, exact string)
a=a.replace("window.handleEnrollClick(\\''+c.id+'\\')\">Add to cart", "window.addToCart(\\''+c.id+'\\')\">Add to cart");
// cart icon -> openCart + badge
a=a.replace(
 `<div class="ud-nav" onclick="window.renderPage('courses')"><i class="fa-solid fa-cart-shopping"></i></div>`,
 `<div class="ud-nav" style="position:relative" onclick="window.openCart()"><i class="fa-solid fa-cart-shopping"></i><span class="ud-cart-count" style="position:absolute;top:2px;right:2px;background:#7c3aed;color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;display:none;align-items:center;justify-content:center">0</span></div>`
);
// featured + cats
a=a.replace("coursesData.find(function(c){return c.id==='ncp'}),coursesData.find(function(c){return c.id==='ccp'})",
 "coursesData.find(function(c){return c.id==='learn-ai-prompting'}),coursesData.find(function(c){return c.id==='learn-sql'}),coursesData.find(function(c){return c.id==='learn-claude-ai'}),coursesData.find(function(c){return c.id==='learn-python'})");
a=a.replace("c.id!=='ncp'&&c.id!=='ccp'","['learn-ai-prompting','learn-sql','learn-claude-ai','learn-python'].indexOf(c.id)<0");
a=a.replace("var cats=['All','Networking','AI','Cloud','Cybersecurity','Development','Data Science'];",
 "var cats=['All','AI','Programming','Web Development','Data Science','Cloud','Cybersecurity','Business','Design'];");
// old price in landing tile
a=a.replace("+'<div class=\"ud-price\">'+fmtPrice(price)+'</div>'",
 "+'<div class=\"ud-price\">'+fmtPrice(price)+' <s style=\"color:#9ca3af;font-weight:400;font-size:13px\">'+fmtPrice(Math.round(price*2.5))+'</s></div>'");
fs.writeFileSync('frontend/js/app.js',a);
console.log('cart patched', a.includes('window.addToCart'), a.includes('ud-cart-count'));
