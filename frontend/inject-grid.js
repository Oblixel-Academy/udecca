const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Find where renderCourses ends (before renderExams)
const searchStr = "async function renderExams()";
const insertIdx = content.indexOf(searchStr);

if (insertIdx === -1) {
    console.error('❌ Could not find renderExams to place the function before.');
    process.exit(1);
}

// 2. The new renderCoursesGrid function
const gridFunction = `
function renderCoursesGrid() {
  const gridEl = document.getElementById('coursesGrid');
  if (!gridEl) return;

  const state = window.__adminUserCourseState || { filter: 'all', search: '', categories: [] };
  const search = state.search || '';
  const filter = state.filter || 'all';

  // Filter the courses
  let filtered = (coursesData || []).filter(function(c) {
    // 1. Search filter
    const searchMatch = !search || 
      (c.name || '').toLowerCase().includes(search) || 
      (c.id || '').toLowerCase().includes(search) || 
      (c.category || '').toLowerCase().includes(search);

    // 2. Category filter
    const catMatch = filter === 'all' || (c.category || '').trim() === filter;

    return searchMatch && catMatch;
  });

  // Sort Bestsellers first
  filtered.sort(function(a, b) {
    const aBest = (a.enrolledCount || 0) >= 2000 ? 1 : 0;
    const bBest = (b.enrolledCount || 0) >= 2000 ? 1 : 0;
    if (aBest !== bBest) return bBest - aBest;
    return (b.enrolledCount || 0) - (a.enrolledCount || 0);
  });

  // Render the cards
  if (filtered.length === 0) {
    gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#6A6F73;"><i class="fa-solid fa-inbox" style="font-size:48px;margin-bottom:16px;display:block;color:#D1D5DB;"></i><h3 style="font-size:20px;color:#1C1D1F;margin-bottom:8px;">No courses found</h3><p>Try a different search or category filter.</p></div>';
    return;
  }

  var html = '';
  filtered.forEach(function(c) {
    // Use the real renderCourseCard function if available, otherwise fallback
    if (typeof renderCourseCard === 'function') {
      html += renderCourseCard(c);
    } else {
      html += '<div class="glass" style="padding:20px;border-radius:16px;background:#FFF;border:1px solid #E5E7EB;"><h3 style="color:#1C1D1F;">' + c.name + '</h3></div>';
    }
  });

  gridEl.innerHTML = html;
}
`;

// 3. Insert it right before renderExams
content = content.substring(0, insertIdx) + gridFunction + "\n\n" + content.substring(insertIdx);

// 4. Also ensure the Search and Filter event listeners actually call this function
// The current renderCourses has listeners that call renderCoursesGrid(), but we need to make sure they are attached AFTER the grid is created.
// (They already do, but let's just make sure the function is exposed globally).
content = content.replace("window.__adminUserCourseState = {", "window.renderCoursesGrid = renderCoursesGrid;\n    window.__adminUserCourseState = {");

fs.writeFileSync(path, content, 'utf8');
console.log('✅ renderCoursesGrid() injected successfully!');
