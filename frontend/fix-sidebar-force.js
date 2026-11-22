const fs = require('fs');
let css = fs.readFileSync('css/style.css', 'utf8');
let orig = css;

// Replace the whole .user-sidebar block with FORCED fixed version
css = css.replace(
  /\.user-sidebar \{\s*align-self: start;\s*background: var\(--u-panel\);[\s\S]*?overflow-y: auto;\s*\}/,
  `.user-sidebar {
  position: fixed !important;
  top: 76px !important;
  left: 0 !important;
  width: 240px !important;
  height: calc(100vh - 76px) !important;
  z-index: 50 !important;
  background: var(--u-panel);
  border-right: 1px solid var(--u-border);
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto !important;
  overflow-x: hidden !important;
}`
);

fs.writeFileSync('css/style.css', css, 'utf8');
console.log(css !== orig ? 'PATCHED: sidebar is now position:fixed !important' : 'PATTERN NOT FOUND - paste 1791-1802');
console.log('fixed count:', (css.match(/position: fixed !important/g) || []).length);
