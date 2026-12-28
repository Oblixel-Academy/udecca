// ===== UNIQUE THUMBNAILS + PURPLE BUTTON =====
(function(){
 var css=document.createElement('style');
 css.textContent=
 'body .ud-card button.ud-add,body .ud button.ud-add,body button.ud-add{background:#a435f0!important;background-image:none!important;color:#fff!important;border:1px solid #a435f0!important;border-radius:6px!important;padding:11px 14px!important;font-weight:700!important;cursor:pointer!important;width:100%!important}'
 +'body .ud-card button.ud-add:hover{background:#8710d8!important}'
 +'body .rc-card button.rc-btn-enroll{background:#a435f0!important;background-image:none!important;color:#fff!important}'
 +'body .rc-card button.rc-btn-enroll:hover{background:#8710d8!important}'
 +'.ud-card img{width:100%!important;aspect-ratio:16/9!important;object-fit:cover!important;display:block!important}';
 document.head.appendChild(css);

 function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
 function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')}
 window.__courseThumb=function(c){
   if(c&&c.bannerImage) return c.bannerImage;
   var id=String((c&&(c.id||c.courseId))||'course');
   var name=String((c&&c.name)||'Learn');
   var cat=String((c&&c.category)||'Udecca');
   var h=hash(id), hue=h%360, hue2=(hue+55)%360;
   var words=name.replace(/^Learn /,'').split(' ');
   var lines=[''],li=0;
   words.forEach(function(w){ if((lines[li]+' '+w).trim().length>16){lines.push(w);li++} else lines[li]=(lines[li]+' '+w).trim(); });
   lines=lines.slice(0,3);
   var tspans=lines.map(function(l,i){return '<tspan x="42" dy="'+(i?52:0)+'">'+esc(l)+'</tspan>'}).join('');
   var circles='';
   for(var i=0;i<7;i++){var cx=(h>>(i*3))%760+20,cy=(h>>(i*2+1))%400+10,r=18+((h>>i)%70);
     circles+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="rgba(255,255,255,0.13)"/>';}
   var svg='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">'
     +'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
     +'<stop offset="0" stop-color="hsl('+hue+',72%,42%)"/><stop offset="1" stop-color="hsl('+hue2+',78%,26%)"/></linearGradient></defs>'
     +'<rect width="800" height="450" fill="url(#g)"/>'+circles
     +'<rect x="42" y="38" rx="8" width="'+(cat.length*11+28)+'" height="34" fill="rgba(255,255,255,0.92)"/>'
     +'<text x="56" y="61" font-family="Arial" font-size="17" font-weight="700" fill="#1c1d1f">'+esc(cat.toUpperCase())+'</text>'
     +'<text x="42" y="150" font-family="Arial" font-size="30" font-weight="700" fill="rgba(255,255,255,0.85)">Learn</text>'
     +'<text y="212" font-family="Arial" font-size="50" font-weight="800" fill="#ffffff">'+tspans+'</text>'
     +'<text x="42" y="408" font-family="Arial" font-size="24" font-weight="800" fill="#ffffff">udecca<tspan fill="#eceb98">.</tspan></text>'
     +'<circle cx="712" cy="372" r="42" fill="rgba(255,255,255,0.95)"/><polygon points="700,352 700,392 734,372" fill="hsl('+hue+',72%,38%)"/>'
     +'</svg>';
   return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
 };
 try{ __getUniqueCourseImage__=window.__courseThumb; }catch(e){}
 try{ __getCourseThumbnail__=window.__courseThumb; }catch(e){}
})();
// ===== END UNIQUE THUMBNAILS =====
