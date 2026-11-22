const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

if (!t.includes('__FIXED_SIDEBAR_DESKTOP__')) {
  t += `
/* __FIXED_SIDEBAR_DESKTOP__ - left sidebar stays fixed on desktop, right scrolls */
(function(){
  if (document.getElementById('fixed-sidebar-style')) return;
  var s = document.createElement('style');
  s.id = 'fixed-sidebar-style';
  s.textContent = \`
    @media (min-width: 1024px) {
      .user-shell { display: flex !important; align-items: flex-start !important; }
      .user-sidebar {
        position: sticky !important;
        top: 0 !important;
        height: 100vh !important;
        max-height: 100vh !important;
        flex-shrink: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scrollbar-width: thin;
      }
      .user-shell > main { flex: 1 1 auto !important; min-width: 0 !important; }
    }
  \`;
  document.head.appendChild(s);
})();
`;
  changes.push('Injected fixed-sidebar CSS for desktop (sticky, 100vh)');
} else {
  changes.push('Already had fixed-sidebar - skipped duplicate');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
