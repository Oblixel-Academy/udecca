const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. REMOVE hardcoded hero/skeleton from <main id="app-root"> ---
// Replace EVERYTHING inside <main ...>...</main> with empty loader shell
html = html.replace(
  /<main id="app-root"[^>]*>[\s\S]*?<\/main>/,
  `<main id="app-root" class="min-h-screen">
  <!-- LOADER ONLY - JS decides landing vs dashboard. NO HERO HERE -->
  <div id="bootLoader" style="min-height:100vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;background:#FFFFFF;">
    <div style="width:40px;height:40px;border:3px solid #E5E7EB;border-top-color:#7c3aed;border-radius:50%;animation:bootSpin 0.8s linear infinite;"></div>
    <div style="color:#6A6F73;font-size:14px;">Loading...</div>
    <style>@keyframes bootSpin{to{transform:rotate(360deg)}}</style>
  </div>
</main>`
);
console.log('nuked hardcoded hero from index.html:', !html.includes('Build Your <span'));

// --- 2. EARLY GATE in <head> - before ANY paint ---
if (!html.includes('__oblixelBootGateV2__')) {
  const gate = `
<script>
  // __oblixelBootGateV2__ - runs BEFORE body paints
  (function(){
    try {
      var hasToken = !!localStorage.getItem('auth_token');
      window.__isLoggedInBoot = hasToken;
      // Set correct bg instantly - no white flash for logged-in users
      if (hasToken) {
        document.documentElement.style.background = '#0f172a';
        document.documentElement.style.setProperty('background', '#0f172a', 'important');
        document.write('<style>html,body{background:#0f172a !important;} #bootLoader{background:#0f172a !important;} #bootLoader div:last-child{color:#94a3b8 !important;}</style>');
      } else {
        document.documentElement.style.background = '#FFFFFF';
      }
    } catch(e){}
  })();
</script>
`;
  html = html.replace('</head>', gate + '</head>');
  console.log('added V2 gate');
}

// --- 3. REMOVE old gate if it exists (V1) ---
html = html.replace(/<script>\s*\/\/ __oblixelAuthGate__[\s\S]*?<\/script>/, '');

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html DONE - hero count:', (html.match(/Build Your/g) || []).length);

// --- 4. PATCH app.js: skeleton boot must NEVER show hero if token ---
let t = fs.readFileSync('js/app.js', 'utf8');
// Make the FULL PAGE SKELETON BOOT return immediately if token exists
// It already has a patch, make it bulletproof: check at very top of that listener
if (!t.includes('__skeletonBootGuarded__')) {
  const idx = t.indexOf('FULL PAGE SKELETON BOOT');
  if (idx !== -1) {
    const before = t.slice(0, idx);
    let after = t.slice(idx);
    after = after.replace(
      "document.addEventListener('DOMContentLoaded', function() {",
      `document.addEventListener('DOMContentLoaded', function() {
  // __skeletonBootGuarded__ - logged in? NEVER inject hero skeleton
  if (localStorage.getItem('auth_token')) {
    var r = document.getElementById('app-root');
    if (r) r.innerHTML = '<div style="min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;">Loading your dashboard...</div></div>';
    return;
  }`
    );
    t = before + after;
    console.log('patched app.js skeleton boot guard');
    fs.writeFileSync('js/app.js', t, 'utf8');
  }
}
