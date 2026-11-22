const fs = require('fs');

// 1. FIX CSS - this is the real fix
let css = fs.readFileSync('css/style.css', 'utf8');
let beforeCss = css;

// .user-shell: add align-items:start so sticky can move
css = css.replace(
  `.user-shell {
  display: grid;
  grid-template-columns: 240px 1fr;`,
  `.user-shell {
  display: grid;
  grid-template-columns: 240px 1fr;
  align-items: start;`
);

// .user-sidebar: add align-self:start
css = css.replace(
  `.user-sidebar {
  background: var(--u-panel);`,
  `.user-sidebar {
  align-self: start;
  background: var(--u-panel);`
);

fs.writeFileSync('css/style.css', css, 'utf8');
console.log('CSS fixed:', css !== beforeCss ? 'YES - align-items + align-self added' : 'NO - pattern not found');

// 2. REMOVE my bad flex fix from app.js (it broke the grid)
let js = fs.readFileSync('js/app.js', 'utf8');
let jsBefore = js;
js = js.replace(/\/\* __FIXED_SIDEBAR_DESKTOP__[\s\S]*?\)\(\);\n?/g, '');
fs.writeFileSync('js/app.js', js, 'utf8');
console.log('Bad flex fix removed from app.js:', js !== jsBefore ? 'YES' : 'NO - already gone');
