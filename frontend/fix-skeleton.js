const fs = require('fs');

// ---------- 1. PATCH index.html ----------
let html = fs.readFileSync('index.html', 'utf8');

if (!html.includes('__oblixelAuthGate__')) {
  // Inline gate BEFORE app.js loads - runs instantly, before paint
  const gate = `
<script>
  // __oblixelAuthGate__ - hide hero skeleton if logged in
  (function(){
    try {
      var hasToken = !!localStorage.getItem('auth_token');
      window.__isLoggedInBoot = hasToken;
      if (hasToken) {
        document.documentElement.style.background = '#0f172a';
        document.documentElement.style.color = '#fff';
        // Hide hardcoded hero as soon as body parses
        document.addEventListener('DOMContentLoaded', function(){
          var root = document.getElementById('app-root');
          if (root) {
            root.innerHTML = '<div style="min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;">Loading your dashboard...</div><style>@keyframes spin{to{transform:rotate(360deg)}}</style></div>';
            root.style.background = '#0f172a';
          }
        }, { once: true });
      }
    } catch(e){}
  })();
</script>
`;
  // Insert right before </head> so it runs first
  html = html.replace('</head>', gate + '</head>');
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('patched index.html gate');
} else {
  console.log('index.html gate already exists');
}

// ---------- 2. PATCH js/app.js skeleton boot ----------
let t = fs.readFileSync('js/app.js', 'utf8');

if (!t.includes('__isLoggedInBoot')) {
  // In the FULL PAGE SKELETON BOOT, check token BEFORE injecting hero
  const oldCheck = "if (root && root.innerHTML.trim() === '') {";
  const newCheck = `if (root && root.innerHTML.trim() === '') {
    // LOGGED IN? Never show hero skeleton - show dark dashboard loader
    if (localStorage.getItem('auth_token') || window.__isLoggedInBoot) {
      root.innerHTML = '<div style="min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;">Loading your dashboard...</div></div>';
      document.body.classList.remove('landing-mode');
      document.documentElement.style.setProperty('background', '#0f172a', 'important');
      return;
    }`;
  // Only replace the FIRST occurrence inside skeleton boot (line ~11106)
  // Find skeleton boot section
  const idx = t.indexOf('FULL PAGE SKELETON BOOT');
  if (idx !== -1) {
    const before = t.slice(0, idx);
    const after = t.slice(idx).replace(oldCheck, newCheck);
    t = before + after;
    console.log('patched app.js skeleton boot');
  }
  fs.writeFileSync('js/app.js', t, 'utf8');
} else {
  console.log('app.js skeleton boot already patched');
}
