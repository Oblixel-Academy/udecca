// ===== UDECCA CART + THUMBNAILS =====
var __catImgs={
 AI:['1677442136019-21780ecad995','1620712943543-bcc4688e7485','1555949963-aa79dcee981c','1684369175809-f9642140a1bd','1655720828018-edd2daec9349'],
 Programming:['1555066931-4365d14bab8c','1517180102446-f3ece451e9d8','1461749280684-dccba630e2f6','1526379095098-d400fd0bf935','1627398242454-45a1465c2479'],
 'Web Development':['1547658719-da2b51169166','1633356122544-f134324a6cee','1559028012-481c04fa702d','1587620962725-abab7fe55159'],
 'Data Science':['1551288049-bebda4e38f71','1544383835-bda2bc66a55d','1460925895917-afdab827c52f','1526628953301-3e589a6a8b74'],
 Cloud:['1667372393119-3d4c48d07fc9','1607799279861-4dd421887fb3','1451187580459-43490279c0fa','1558494949-ef010cbdcc31'],
 Cybersecurity:['1550751827-4bd374c3f58b','1614064641938-3bbee52942c7','1563986768609-322da13575f3','1526374965328-7f61d4dc18c5'],
 Business:['1454165804606-c3d57bc86b40','1460925895917-afdab827c52f','1552664730-d307ca884978','1533750349088-cd871a92f312'],
 Design:['1626785774573-4b799315345d','1561070791-2526d30994b5','1558655146-9f40138edfeb','1574717024653-61fd2cf4d44d'],
 Office:['1554224155-6726b3ff858f','1454165804606-c3d57bc86b40','1516321318423-f06f85e504b3'],
 Career:['1521737711867-e3b97375f902','1486312338219-ce68d2c6f44d','1507003211169-0a1dd7228f2d']
};
window.__courseThumb=function(c){
 if(c&&c.bannerImage) return c.bannerImage;
 var pool=__catImgs[c&&c.category]||__catImgs.Programming;
 var s=String((c&&(c.id||c.courseId))||'x'),h=0;
 for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0;
 return 'https://images.unsplash.com/photo-'+pool[h%pool.length]+'?w=800&q=75&fit=crop';
};
try{ __getUniqueCourseImage__=window.__courseThumb; }catch(e){}

window.__cartGet=function(){ try{return JSON.parse(localStorage.getItem('udecca_cart')||'[]')}catch(e){return[]} };
window.__cartSet=function(v){ localStorage.setItem('udecca_cart',JSON.stringify(v)); window.__cartBadge(); };
window.__cartBadge=function(){
 var n=window.__cartGet().length;
 document.querySelectorAll('.ud-cart-count').forEach(function(el){ el.textContent=n; el.style.display=n?'flex':'none'; });
};
window.addToCart=function(id){
 var c=(typeof coursesData!=='undefined'?coursesData:[]).find(function(x){return x.id===id||x.courseId===id});
 if(!c){ if(typeof showToast==='function') showToast('Course not found','warning'); return; }
 var cart=window.__cartGet();
 if(cart.some(function(x){return x.id===c.id})){ window.openCart(); return; }
 cart.push({id:c.id,name:c.name,price:Number(c.price||c.enrollPrice||c.examPrice||0),category:c.category,thumb:window.__courseThumb(c)});
 window.__cartSet(cart);
 if(typeof showToast==='function') showToast('Added to cart: '+c.name,'success');
 window.openCart();
};
window.removeFromCart=function(id){ window.__cartSet(window.__cartGet().filter(function(x){return x.id!==id})); window.openCart(); };
window.openCart=function(){
 var cart=window.__cartGet();
 var total=cart.reduce(function(s,x){return s+Number(x.price||0)},0);
 var old=document.getElementById('udCartDrawer'); if(old) old.remove();
 var d=document.createElement('div'); d.id='udCartDrawer';
 d.innerHTML='<div onclick="document.getElementById(\'udCartDrawer\').remove()" style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9998"></div>'
 +'<aside style="position:fixed;top:0;right:0;height:100%;width:min(420px,94vw);background:#fff;z-index:9999;box-shadow:-8px 0 30px rgba(0,0,0,.2);padding:22px;overflow:auto;font-family:inherit">'
 +'<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;color:#111">Shopping cart</h2><button onclick="document.getElementById(\'udCartDrawer\').remove()" style="border:0;background:#f3f4f6;width:36px;height:36px;border-radius:50%;cursor:pointer">✕</button></div>'
 +'<p style="color:#6b7280">'+cart.length+' course(s) in cart</p>'
 +(cart.length?cart.map(function(x){return '<div style="display:flex;gap:12px;padding:14px 0;border-bottom:1px solid #eee"><img src="'+x.thumb+'" style="width:96px;height:56px;object-fit:cover;border-radius:8px"><div style="flex:1"><b style="color:#111">'+x.name+'</b><div style="color:#6b7280;font-size:13px">'+(x.category||'')+' · Udecca Faculty</div><button onclick="window.removeFromCart(\''+x.id+'\')" style="border:0;background:none;color:#7c3aed;cursor:pointer;padding:4px 0">Remove</button></div><b style="color:#111">$'+Number(x.price).toFixed(2)+'</b></div>'}).join('')
   :'<p style="color:#111;padding:30px 0">Your cart is empty.</p><button onclick="document.getElementById(\'udCartDrawer\').remove();window.renderPage(\'courses\')" style="background:#7c3aed;color:#fff;border:0;padding:12px 18px;border-radius:8px;cursor:pointer">Keep shopping</button>')
 +(cart.length?'<div style="display:flex;justify-content:space-between;font-size:20px;margin:20px 0;color:#111"><span>Total:</span><b>$'+total.toFixed(2)+'</b></div><button onclick="window.checkoutCart()" style="width:100%;background:#7c3aed;color:#fff;border:0;padding:15px;border-radius:8px;font-weight:700;cursor:pointer">Checkout</button><p style="color:#6b7280;font-size:13px;text-align:center">EcoCash · InnBucks · OneMoney · Visa/MC</p>':'')
 +'</aside>';
 document.body.appendChild(d);
};
window.checkoutCart=function(){
 var cart=window.__cartGet(); if(!cart.length) return;
 if(typeof currentUser==='undefined'||!currentUser){
   if(typeof showToast==='function') showToast('Please sign in to checkout','warning');
   document.getElementById('udCartDrawer')?.remove(); window.renderPage('login'); return;
 }
 document.getElementById('udCartDrawer')?.remove();
 window.handleEnrollClick(cart[0].id);
};
document.addEventListener('DOMContentLoaded',function(){ setTimeout(window.__cartBadge,500); });
// ===== END CART =====
