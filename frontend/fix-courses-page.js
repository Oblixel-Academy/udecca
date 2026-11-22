const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

const startStr = "async function renderCourses() {";
const endStr = "// ==================== END RENDER COURSES ===================="; // We will add this marker later, but we need the right end boundary.

// Find the start of renderCourses
const startIdx = content.indexOf(startStr);
if (startIdx === -1) {
    console.error('❌ Could not find renderCourses');
    process.exit(1);
}

// Find the end of renderCourses by looking for the next function after it.
// We will look for "async function renderExams()" or similar.
const nextFuncStr = "async function renderExams()";
const endIdx = content.indexOf(nextFuncStr);

if (endIdx === -1) {
    console.error('❌ Could not find the end of renderCourses');
    process.exit(1);
}

const newFunction = `
async function renderCourses() {
  document.body.classList.add('landing-mode');
  document.body.style.setProperty('background', '#FFFFFF', 'important');
  document.body.style.setProperty('color', '#1C1D1F', 'important');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  
  if (typeof hideAIWidget === 'function') hideAIWidget();
  if (typeof renderMobileBottomNav === 'function') renderMobileBottomNav('courses');
  
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading courses...</p></div>';

  try {
    if (!coursesData || coursesData.length === 0) {
      await loadCourses();
    }

    const categories = ['all'];
    const seenCats = new Set();
    (coursesData || []).forEach(c => {
      const cat = (c.category || 'Certification').trim();
      if (!seenCats.has(cat)) { seenCats.add(cat); categories.push(cat); }
    });

    // Keep this for the filter logic
    window.__adminUserCourseState = {
      filter: 'all',
      search: '',
      categories
    };

    var skel = document.getElementById('initialSkeleton');
    if (skel) skel.remove();

    // NO USER SHELL OR SIDEBAR!
    let h = '<div style="max-width:1280px;margin:0 auto;padding:100px 20px 60px;">';
    
    // Clean Back Button
    h += '<a onclick="window.renderPage(\\'landing\\')" class="back-to-home-btn"><i class="fa-solid fa-arrow-left"></i> Back to Home</a>';
    
    h += '<div style="margin-bottom:20px;">';
    h += '<div class="u-hero-stats"><span class="u-hero-stat"><i class="fa-solid fa-book"></i> ' + coursesData.length + ' certifications available</span></div>';
    h += '</div>';

    // Search + filters
    h += '<div class="u-panel" style="margin-bottom:16px;padding:14px 16px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;">';
    h += '<div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;">';
    h += '<input type="text" id="courseSearchInput" placeholder="Search courses..." style="flex:1;min-width:180px;height:38px;padding:0 14px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:10px;color:#1C1D1F;font-size:13px;font-family:inherit;outline:none;">';
    h += '</div>';
    h += '<div class="u-filter-row" id="courseFilterRow" style="display:flex;flex-wrap:wrap;gap:8px;">';
    categories.forEach(cat => {
      var isActive = cat === 'all';
      h += '<button class="u-pill' + (isActive ? ' active' : '') + '" data-course-filter="' + escapeHtml(cat) + '" style="padding:8px 16px;border-radius:999px;background:' + (isActive ? '#1C1D1F' : '#F9FAFB') + ';color:' + (isActive ? '#FFFFFF' : '#6A6F73') + ';border:1px solid ' + (isActive ? '#1C1D1F' : '#E5E7EB') + ';font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;">' + escapeHtml(cat === 'all' ? 'All' : cat) + '</button>';
    });
    h += '</div>';
    h += '</div>';

    // Grid
    h += '<div id="coursesGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;"></div>';

    h += '</div>';

    root.innerHTML = h;

    // Wire search + filters
    const searchEl = document.getElementById('courseSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        window.__adminUserCourseState.search = e.target.value.toLowerCase();
        renderCoursesGrid();
      });
    }
    
    // Add the initial render
    if (typeof renderCoursesGrid === 'function') renderCoursesGrid();
    if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();

  } catch (error) {
    console.error('Failed to render courses:', error);
    document.getElementById('app-root').innerHTML = '<div class="glass rounded-3xl p-12 text-center"><p class="text-red-400">Failed to load courses. Please try again.</p></div>';
  }
}

`;

content = content.substring(0, startIdx) + newFunction + content.substring(endIdx);
fs.writeFileSync(path, content, 'utf8');
console.log('✅ renderCourses() rewritten to look like Category Page!');
