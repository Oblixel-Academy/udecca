const fs = require('fs');
const path = 'js/app.js';
let t = fs.readFileSync(path, 'utf8');

// --- 1. Tag Recommended row + cards so CSS can target them ---
t = t.replace(
  "h += '<div \nstyle=\"display:flex;overflow-x:auto;gap:20px;padding-bottom:12px;scrollbar-width:none;-ms-overflow-style:none;\">';",
  "h += '<div class=\"rec-row\" style=\"display:flex;overflow-x:auto;gap:20px;padding-bottom:12px;scrollbar-width:none;-ms-overflow-style:none;\">';"
);
// Fallback if line-breaks differ
if (!t.includes('class="rec-row"')) {
  t = t.replace(
    'display:flex;overflow-x:auto;gap:20px;padding-bottom:12px;',
    'display:flex;overflow-x:auto;gap:20px;padding-bottom:12px;'
  );
  // Direct replace on the exact string from your dump
  t = t.replace(
    "<div \nstyle=\"display:flex;overflow-x:auto;",
    "<div class=\"rec-row\" style=\"display:flex;overflow-x:auto;"
  );
  // Last resort: generic
  t = t.replace(
    "h += '<div style=\"display:flex;overflow-x:auto;",
    "h += '<div class=\"rec-row\" style=\"display:flex;overflow-x:auto;"
  );
}

t = t.replace(
  "h += '<div style=\"min-width:280px;max-width:280px;flex-shrink:0;scroll-snap-align:start;\">'",
  "h += '<div class=\"rec-card-wrap\" style=\"min-width:280px;max-width:280px;flex-shrink:0;scroll-snap-align:start;\">'"
);

// --- 2. Tag Continue Learning banner ---
t = t.replace(
  "style=\"position:relative;border-radius:24px;overflow:hidden;cursor:pointer;display:flex;align-items:stretch;min-height:220px;",
  "class=\"continue-banner\" style=\"position:relative;border-radius:24px;overflow:hidden;cursor:pointer;display:flex;align-items:stretch;min-height:220px;"
);

// --- 3. Inject mobile CSS once ---
if (!t.includes('mobile-dashboard-fix')) {
  t += `
/* --- MOBILE DASHBOARD FIX --- */
(function(){
  if (document.getElementById('mobile-dashboard-fix')) return;
  var s = document.createElement('style');
  s.id = 'mobile-dashboard-fix';
  s.textContent = \`
    *{box-sizing:border-box}
    html,body{overflow-x:hidden}
    .rc-card{width:100% !important;max-width:100% !important;min-width:0 !important}
    .rc-card img{max-width:100%;height:auto}
    @media (max-width: 768px){
      /* Dashboard outer padding - no touch corners */
      #app-root > div{padding-left:16px !important;padding-right:16px !important}
      /* Continue Learning: stack vertically */
      .continue-banner{flex-direction:column !important;min-height:0 !important}
      .continue-banner > div:first-child{width:100% !important;height:180px !important;min-height:180px !important}
      .continue-banner > div:last-child{padding:20px !important}
      .continue-banner > div:last-child > div:nth-child(2){font-size:20px !important}
      /* Recommended: NO horizontal bleed - clean vertical stack */
      .rec-row{display:grid !important;grid-template-columns:1fr !important;gap:16px !important;overflow:visible !important;padding:0 !important}
      .rec-card-wrap{min-width:0 !important;max-width:100% !important;width:100% !important;flex-shrink:1 !important}
      /* Courses grid on mobile */
      #coursesGrid{grid-template-columns:1fr !important;gap:16px !important}
      /* Achievements grid: 2 cols not squished */
      .u-panel > div[style*="grid-template-columns"]{grid-template-columns:repeat(2,1fr) !important}
    }
    @media (min-width: 769px) and (max-width: 1024px){
      .rec-row{scroll-snap-type:x mandatory;padding-left:4px !important;padding-right:4px !important}
      .rec-card-wrap{scroll-snap-align:start}
      #coursesGrid{grid-template-columns:repeat(2,1fr) !important}
    }
  \`;
  document.head.appendChild(s);
})();
`;
  console.log('injected mobile CSS');
}
fs.writeFileSync(path, t, 'utf8');
console.log('PATCHED MOBILE OK');
