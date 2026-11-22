const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// Find renderPage function and add guard at very top
// It looks like: function renderPage(page) {  or  window.renderPage = function(page) {
if (!t.includes('__noLandingFlashGuard__')) {
  // Try all common renderPage signatures
  let patterns = [
    "function renderPage(page) {",
    "function renderPage(page){",
    "window.renderPage = function(page) {",
    "window.renderPage = async function(page) {",
    "async function renderPage(page) {"
  ];
  let done = false;
  for (let p of patterns) {
    if (t.includes(p)) {
      let guard = p + "\n  // __noLandingFlashGuard__ - NEVER show landing if logged in\n  if (page === 'landing' && localStorage.getItem('auth_token')) {\n    if (typeof currentUser !== 'undefined' && currentUser) { page = 'dashboard'; }\n    else {\n      var rr = document.getElementById('app-root');\n      if (rr) rr.innerHTML = '<div style=\"min-height:100vh;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;\"><div style=\"width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;\"></div><div style=\"color:#94a3b8;font-size:14px;\">Loading your dashboard...</div></div>';\n      return;\n    }\n  }\n";
      t = t.replace(p, guard);
      changes.push('renderPage guard added for: ' + p);
      done = true;
      break;
    }
  }
  if (!done) console.log('WARNING: renderPage signature not found, trying fallback');
  // Fallback: patch renderLanding itself
  if (!t.includes('__noLandingFlashGuard2__')) {
    // renderLanding / renderLandingPage
    let idx = t.indexOf('function renderLanding');
    if (idx !== -1) {
      let before = t.slice(0, idx);
      let after = t.slice(idx);
      // Insert guard after function line
      let nl = after.indexOf('\n');
      after = after.slice(0, nl+1) + "  // __noLandingFlashGuard2__\n  if (localStorage.getItem('auth_token')) { if (typeof renderPage === 'function') { renderPage('dashboard'); } return; }\n" + after.slice(nl+1);
      t = before + after;
      changes.push('renderLanding guard added');
    }
  }
} else {
  console.log('Guard already exists');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));

// Show where renderPage is
let lines = t.split('\n');
lines.forEach((l, i) => { if (l.includes('__noLandingFlashGuard__')) console.log('Guard on line', i+1, ':', l.trim().slice(0, 80)); });
