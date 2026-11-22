const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. DISABLE Full Page Skeleton Boot - it injects fake hero
// Find that block and make it do NOTHING except return
if (t.includes('FULL PAGE SKELETON BOOT') && !t.includes('__fakeHeroDisabled__')) {
  let idx = t.indexOf('FULL PAGE SKELETON BOOT');
  let before = t.slice(0, idx);
  let after = t.slice(idx);
  // Replace its DOMContentLoaded handler opening with early return
  after = after.replace(
    "document.addEventListener('DOMContentLoaded', function() {",
    "document.addEventListener('DOMContentLoaded', function() {\n  // __fakeHeroDisabled__ - NO fake hero. Real landing renders straight away. Skeleton only inside sections.\n  return;\n  // --- OLD FAKE HERO CODE DISABLED BELOW ---"
  );
  t = before + after;
  changes.push('fake hero boot disabled');
}

// 2. Make sure renderLanding shows REAL hero instantly, skeleton ONLY for courses
// It already does this at line ~2618 - coursesHtml = skeleton if no data
// Just log it
if (t.includes('skeleton-white-card') && t.includes('RENDER SKELETON CARDS')) {
  changes.push('section skeletons kept (courses + library only)');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
