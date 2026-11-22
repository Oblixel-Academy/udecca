const fs = require('fs');
const path = 'js/app.js';
let t = fs.readFileSync(path, 'utf8');
let changed = [];

// --- 1. FIX: Active pill was always 'all' ---
if (t.includes("var isActive = cat === 'all';")) {
  t = t.replace(
    "var isActive = cat === 'all';",
    "var currentFilter = (window.__adminUserCourseState && window.__adminUserCourseState.filter) || 'all';\n      var isActive = cat === currentFilter;"
  );
  changed.push('fixed isActive');
}

// --- 2. FIX: Ensure renderCoursesGrid exists ---
if (!t.includes('function renderCoursesGrid')) {
  const gridFn = `
function renderCoursesGrid() {
  var gridEl = document.getElementById('coursesGrid');
  if (!gridEl) return;
  var state = window.__adminUserCourseState || { filter: 'all', search: '' };
  var filter = state.filter || 'all';
  var search = (state.search || '').toLowerCase().trim();

  // Find data source - try all known names
  var all = window.coursesData || window.allCourses || window.COURSES || window.courses || [];
  if (!all.length && typeof coursesData !== 'undefined') all = coursesData;

  var filtered = all.filter(function(c) {
    var name = (c.name || c.title || '').toLowerCase();
    var id = (c.id || c.code || '').toLowerCase();
    var cat = (c.category || c.cat || '').toLowerCase();
    var searchMatch = !search || name.includes(search) || id.includes(search) || cat.includes(search);
    var catMatch = filter === 'all' || (c.category || c.cat || '').trim() === filter;
    return searchMatch && catMatch;
  });

  if (!filtered.length) {
    gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#6A6F73;"><h3 style="font-size:20px;color:#1C1D1F;">No courses found</h3><p>Try a different search or category.</p></div>';
    return;
  }

  var html = '';
  filtered.forEach(function(c) {
    if (typeof renderCourseCard === 'function') html += renderCourseCard(c);
    else if (typeof window.renderCourseCard === 'function') html += window.renderCourseCard(c);
    else html += '<div style="padding:20px;border-radius:16px;background:#FFF;border:1px solid #E5E7EB;"><h3>' + (c.name || c.title || 'Course') + '</h3><p>' + (c.category || '') + '</p></div>';
  });
  gridEl.innerHTML = html;
}
window.renderCoursesGrid = renderCoursesGrid;
`;
  t += "\n" + gridFn + "\n";
  changed.push('injected renderCoursesGrid');
} else {
  changed.push('renderCoursesGrid already exists - skipped');
}

// --- 3. FIX: Delegated pill listener (survives re-render) ---
if (!t.includes('__courseFilterDelegated')) {
  t += `
if (!window.__courseFilterDelegated) {
  window.__courseFilterDelegated = true;
  document.addEventListener('click', function(e) {
    var btn = e.target.closest ? e.target.closest('[data-course-filter]') : null;
    if (!btn || !btn.closest('#courseFilterRow')) return;
    var filter = btn.getAttribute('data-course-filter');
    if (!window.__adminUserCourseState) window.__adminUserCourseState = {};
    window.__adminUserCourseState.filter = filter;
    document.querySelectorAll('#courseFilterRow [data-course-filter]').forEach(function(b) {
      var active = b === btn;
      b.classList.toggle('active', active);
      b.style.background = active ? '#1C1D1F' : '#F9FAFB';
      b.style.color = active ? '#FFFFFF' : '#6A6F73';
      b.style.borderColor = active ? '#1C1D1F' : '#E5E7EB';
    });
    if (typeof renderCoursesGrid === 'function') renderCoursesGrid();
  });
  // Search input also delegated - survives re-render
  document.addEventListener('input', function(e) {
    if (e.target && e.target.id === 'courseSearchInput') {
      if (!window.__adminUserCourseState) window.__adminUserCourseState = {};
      window.__adminUserCourseState.search = e.target.value;
      if (typeof renderCoursesGrid === 'function') renderCoursesGrid();
    }
  });
}
`;
  changed.push('added delegated pill + search listeners');
}

fs.writeFileSync(path, t, 'utf8');
console.log('PATCHED:', changed.join(' | '));
