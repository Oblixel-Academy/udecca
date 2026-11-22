const fs = require('fs');
let css = fs.readFileSync('css/style.css', 'utf8');
let orig = css;

// 1. Remove the global fixed block I just added (it breaks grid)
css = css.replace(
  /\.user-sidebar \{\s*position: fixed !important;[\s\S]*?overflow-x: hidden !important;\s*\}/,
  `.user-sidebar {
  background: var(--u-panel);
  border-right: 1px solid var(--u-border);
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: sticky;
  top: 76px;
  height: calc(100vh - 76px);
  overflow-y: auto;
}`
);

// 2. Add DESKTOP-ONLY fixed + keep main in column 2
if (!css.includes('__SIDEBAR_FIXED_DESKTOP_V2__')) {
  css += `
/* __SIDEBAR_FIXED_DESKTOP_V2__ */
@media (min-width: 901px) {
  .user-shell { grid-template-columns: 240px 1fr !important; }
  .user-sidebar {
    position: fixed !important;
    top: 76px !important;
    left: 0 !important;
    width: 240px !important;
    height: calc(100vh - 76px) !important;
    z-index: 50 !important;
    overflow-y: auto !important;
  }
  .user-shell > main {
    grid-column: 2 !important;
    min-width: 0 !important;
    width: 100% !important;
  }
}
`;
}

fs.writeFileSync('css/style.css', css, 'utf8');
console.log(css !== orig ? 'PATCHED: sidebar fixed + main forced to column 2' : 'NO CHANGE');
