const fs = require('fs');
console.log('=== OBLIXEL FIX-ALL ===');
let t = fs.readFileSync('js/app.js', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
let changes = [];

// 1. PILLS
if (t.includes("var isActive = cat === 'all';")) {
  t = t.replace("var isActive = cat === 'all';", "var currentFilter = (window.__adminUserCourseState && window.__adminUserCourseState.filter) || 'all';\n      var isActive = cat === currentFilter;");
  changes.push('pills fixed');
}
if (!t.includes('function renderCoursesGrid')) {
  t += `\nfunction renderCoursesGrid() {\n  var gridEl = document.getElementById('coursesGrid');\n  if (!gridEl) return;\n  var state = window.__adminUserCourseState || { filter: 'all', search: '' };\n  var filter = state.filter || 'all';\n  var search = (state.search || '').toLowerCase().trim();\n  var all = window.coursesData || [];\n  var filtered = all.filter(function(c) {\n    var name = (c.name || '').toLowerCase();\n    var cat = (c.category || '').toLowerCase();\n    var s = !search || name.includes(search) || cat.includes(search);\n    var cm = filter === 'all' || (c.category || '').trim() === filter;\n    return s && cm;\n  });\n  if (!filtered.length) { gridEl.innerHTML = '<div style="text-align:center;padding:40px;">No courses found</div>'; return; }\n  var h = '';\n  filtered.forEach(function(c) { h += (typeof renderCourseCard === 'function') ? renderCourseCard(c) : '<div>' + c.name + '</div>'; });\n  gridEl.innerHTML = h;\n}\nwindow.renderCoursesGrid = renderCoursesGrid;\n`;
  changes.push('renderCoursesGrid injected');
}
if (!t.includes('__courseFilterDelegated')) {
  t += `\nif (!window.__courseFilterDelegated) {\n  window.__courseFilterDelegated = true;\n  document.addEventListener('click', function(e) {\n    var btn = e.target.closest ? e.target.closest('[data-course-filter]') : null;\n    if (!btn || !btn.closest('#courseFilterRow')) return;\n    if (!window.__adminUserCourseState) window.__adminUserCourseState = {};\n    window.__adminUserCourseState.filter = btn.getAttribute('data-course-filter');\n    document.querySelectorAll('#courseFilterRow [data-course-filter]').forEach(function(b) {\n      var a = b === btn;\n      b.classList.toggle('active', a);\n      b.style.background = a ? '#1C1D1F' : '#F9FAFB';\n      b.style.color = a ? '#FFFFFF' : '#6A6F73';\n      b.style.borderColor = a ? '#1C1D1F' : '#E5E7EB';\n    });\n    if (typeof renderCoursesGrid === 'function') renderCoursesGrid();\n  });\n}\n`;
  changes.push('pills listener added');
}

// 2. MOBILE
if (!t.includes('mobile-dashboard-fix')) {
  t += `\n(function(){ if(document.getElementById('mobile-dashboard-fix')) return; var s=document.createElement('style'); s.id='mobile-dashboard-fix'; s.textContent="*{box-sizing:border-box} html,body{overflow-x:hidden} .rc-card{width:100% !important;max-width:100% !important;min-width:0 !important} @media (max-width:768px){ #app-root > div{padding-left:16px !important;padding-right:16px !important} .rec-row{display:grid !important;grid-template-columns:1fr !important;gap:16px !important;overflow:visible !important;padding:0 !important} .rec-card-wrap{min-width:0 !important;max-width:100% !important;width:100% !important} #coursesGrid{grid-template-columns:1fr !important;gap:16px !important} }"; document.head.appendChild(s); })();\n`;
  changes.push('mobile CSS added');
}
if (!t.includes('class="rec-row"')) { t = t.replace("h += '<div style=\"display:flex;overflow-x:auto;", "h += '<div class=\"rec-row\" style=\"display:flex;overflow-x:auto;"); changes.push('rec-row tagged'); }
if (!t.includes('class="rec-card-wrap"')) { t = t.replace("h += '<div style=\"min-width:280px;max-width:280px;", "h += '<div class=\"rec-card-wrap\" style=\"min-width:280px;max-width:280px;"); }

// 3. SINGLE LOADER - kill white thinking-dots, keep dark only
let dark = "root.innerHTML = '<div style=\"min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;\"><div style=\"width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;\"></div><div style=\"color:#94a3b8;font-size:14px;\">Loading your dashboard...</div></div>';";
let lines = t.split('\n');
let fixed = 0;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('thinking-dots') && lines[i].includes('Loading your dashboard')) {
    lines[i] = '  ' + dark;
    fixed++;
  }
}
t = lines.join('\n');
if (fixed) changes.push('white loader killed: ' + fixed);

// 4. SKELETON BOOT GUARD
if (!t.includes('__skeletonBootGuarded__')) {
  let idx = t.indexOf('FULL PAGE SKELETON BOOT');
  if (idx !== -1) {
    let before = t.slice(0, idx);
    let after = t.slice(idx);
    after = after.replace("document.addEventListener('DOMContentLoaded', function() {", "document.addEventListener('DOMContentLoaded', function() {\n  // __skeletonBootGuarded__\n  if (localStorage.getItem('auth_token')) { var r = document.getElementById('app-root'); if (r) r.innerHTML = '<div style=\"min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;\"><div style=\"width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;\"></div><div style=\"color:#94a3b8;font-size:14px;\">Loading your dashboard...</div></div>'; return; }");
    t = before + after;
    changes.push('skeleton guard added');
  }
}

// 5. INDEX.HTML - nuke hero, remove bootLoader div
if (html.includes('Build Your') && html.includes('id="app-root"')) {
  html = html.replace(/<main id="app-root"[^>]*>[\s\S]*?<\/main>/, '<main id="app-root" class="min-h-screen"></main>');
  changes.push('index.html hero nuked');
}
if (html.includes('id="bootLoader"')) {
  html = html.split('\n').filter(l => !l.includes('id="bootLoader"')).join('\n');
  changes.push('bootLoader div removed');
}
if (!html.includes('__oblixelBootGateV2__')) {
  let gate = "\n<script>\n  // __oblixelBootGateV2__\n  (function(){ try { var hasToken = !!localStorage.getItem('auth_token'); window.__isLoggedInBoot = hasToken; if (hasToken) { document.documentElement.style.background = '#0f172a'; } else { document.documentElement.style.background = '#FFFFFF'; } } catch(e){} })();\n</script>\n";
  html = html.replace('</head>', gate + '</head>');
  changes.push('gate added');
}

fs.writeFileSync('js/app.js', t, 'utf8');
fs.writeFileSync('index.html', html, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
if (!changes.length) console.log(' - Already patched, nothing to do');
