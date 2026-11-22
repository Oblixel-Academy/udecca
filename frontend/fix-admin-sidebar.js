const fs = require('fs');
let css = fs.readFileSync('css/style.css', 'utf8');
let orig = css;

if (!css.includes('__ADMIN_SIDEBAR_FIXED__')) {
  css += `
/* __ADMIN_SIDEBAR_FIXED__ - same fix as user sidebar */
@media (min-width: 901px) {
  .admin-shell { grid-template-columns: 240px 1fr !important; }
  .admin-sidebar {
    position: fixed !important;
    top: 76px !important;
    left: 0 !important;
    width: 240px !important;
    height: calc(100vh - 76px) !important;
    z-index: 50 !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
  }
  .admin-shell > main {
    grid-column: 2 !important;
    min-width: 0 !important;
    width: 100% !important;
  }
}
`;
}

fs.writeFileSync('css/style.css', css, 'utf8');
console.log(css !== orig ? 'PATCHED: admin sidebar fixed' : 'ALREADY PATCHED');
