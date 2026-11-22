const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// Build the full-page skeleton HTML
const fullSkeleton = `
<div id="initialWhiteSkeleton" style="background:#FFFFFF; width:100vw; min-height:100vh; margin:0; padding:0; overflow-x:hidden;">
  <style>
    #mainNavbar { background: #FFFFFF !important; border-bottom: 1px solid #E5E7EB !important; }
    #mainNavbar *, #mainNavbar a, #mainNavbar span, #mainNavbar button { color: #1C1D1F !important; }
    #navbarLogo { display: flex !important; }
  </style>

  <!-- REAL HERO SECTION -->
  <div style="width:100vw; min-height:80vh; background:linear-gradient(135deg, #0f172a 0%, #1e293b 100%); display:flex; align-items:center; padding-top: 80px;">
    <div style="max-width:1280px; margin:0 auto; width:100%; padding:0 24px;">
      <p style="color:#22d3ee; text-transform:uppercase; letter-spacing:6px; font-size:14px; margin-bottom:24px;">Future Of Professional Certification</p>
      <h1 style="color:#FFFFFF; font-size:64px; font-weight:900; line-height:1.1; margin-bottom:24px;">Build Your <span style="background:linear-gradient(90deg, #7c3aed, #06b6d4); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">Global Skills</span></h1>
      <p style="color:#e2e8f0; font-size:18px; margin-bottom:40px; max-width:600px;">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>
      <div style="display:flex; gap:16px; margin-bottom:48px;">
        <button style="background:linear-gradient(90deg, #7c3aed, #06b6d4); color:#FFFFFF; padding:14px 32px; border-radius:16px; font-weight:700; border:none; cursor:pointer;">Start Learning</button>
        <button style="background:#FFFFFF; color:#1C1D1F; padding:14px 32px; border-radius:16px; font-weight:700; border:none; cursor:pointer;">Explore</button>
      </div>
      <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:32px; max-width:600px;">
        <div><h2 style="color:#22d3ee; font-size:32px; margin:0;">42,000+</h2><p style="color:#94a3b8; font-size:14px; margin:0;">Students</p></div>
        <div><h2 style="color:#22d3ee; font-size:32px; margin:0;">200+</h2><p style="color:#94a3b8; font-size:14px; margin:0;">Certifications</p></div>
        <div><h2 style="color:#22d3ee; font-size:32px; margin:0;">98%</h2><p style="color:#94a3b8; font-size:14px; margin:0;">Success</p></div>
        <div><h2 style="color:#22d3ee; font-size:32px; margin:0;">40+</h2><p style="color:#94a3b8; font-size:14px; margin:0;">Countries</p></div>
      </div>
    </div>
  </div>

  <!-- REAL AI SECTION -->
  <div style="max-width:1280px; margin:0 auto; padding:64px 24px;">
    <div style="background:#F7F9FA; border:1px solid #E5E7EB; border-radius:24px; padding:40px;">
      <h2 style="color:#1C1D1F; font-size:36px; font-weight:800; margin-top:0;">Reimagine your career<br>in the AI era</h2>
      <p style="color:#6A6F73; font-size:16px; margin-bottom:24px;">Future-proof your skills with obliXel Academy. Get certified in weeks, not months. Learn from industry experts and practice with real-world labs.</p>
      <div style="display:flex; flex-wrap:wrap; gap:16px; margin-bottom:24px;">
        <div style="color:#1C1D1F; font-size:16px;">✅ Learn AI and emerging tech</div>
        <div style="color:#1C1D1F; font-size:16px;">✅ Prep for industry certifications</div>
        <div style="color:#1C1D1F; font-size:16px;">✅ Practice with hands-on labs</div>
        <div style="color:#1C1D1F; font-size:16px;">✅ Advance your career</div>
      </div>
      <a href="#certifications" style="color:#7c3aed; font-weight:700; text-decoration:none; font-size:18px;">Explore Certifications →</a>
      <p style="color:#6A6F73; font-size:14px; margin-top:12px;">Starting at $15 per certification</p>
    </div>
  </div>

  <!-- SKELETON COURSES SECTION -->
  <div style="max-width:1280px; margin:0 auto; padding: 0 24px 64px 24px;">
    <div style="text-align:center; margin-bottom:48px;">
      <h2 style="color:#1C1D1F; font-size:36px; font-weight:800; margin:0;">Featured <span style="color:#7c3aed;">Certifications</span></h2>
      <p style="color:#6A6F73; font-size:16px; margin-top:8px;">Industry-recognized credentials</p>
    </div>
    <div class="skeleton-white-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap:32px;">
      ${Array(3).fill('<div class="skeleton-white-card"><div class="skeleton-white-card-img" style="height:200px;"></div><div class="skeleton-white-card-body" style="padding:24px;"><div class="skeleton-white-text lg" style="height:24px; margin-bottom:12px;"></div><div class="skeleton-white-text sm" style="height:16px; margin-bottom:16px; width:70%;"></div><div class="skeleton-white" style="height:20px; width:40%; border-radius:4px;"></div></div></div>').join('')}
    </div>
  </div>

  <!-- SKELETON LIBRARY SECTION -->
  <div style="max-width:1280px; margin:0 auto; padding: 0 24px 64px 24px;">
    <div style="text-align:center; margin-bottom:48px;">
      <h2 style="color:#1C1D1F; font-size:36px; font-weight:800; margin:0;">📚 The obliXel Library</h2>
      <p style="color:#6A6F73; font-size:16px; margin-top:8px;">Read exclusive guides, books, and resources.</p>
    </div>
    <div class="skeleton-white-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap:32px;">
      ${Array(3).fill('<div class="skeleton-white-card"><div class="skeleton-white-card-img" style="height:150px;"></div><div class="skeleton-white-card-body" style="padding:24px;"><div class="skeleton-white-text lg" style="height:24px; margin-bottom:12px;"></div><div class="skeleton-white-text sm" style="height:16px; margin-bottom:16px; width:70%;"></div><div class="skeleton-white" style="height:20px; width:40%; border-radius:4px;"></div></div></div>').join('')}
    </div>
  </div>
</div>
`;

// Escape the HTML so it's safe for JavaScript
const escapedSkeleton = JSON.stringify(fullSkeleton);

// Inject the skeleton script
const injectCode = `
// ==================== FULL PAGE SKELETON BOOT ====================
document.addEventListener('DOMContentLoaded', function() {
  var root = document.getElementById('app-root');
  if (root && root.innerHTML.trim() === '') {
    root.innerHTML = ${escapedSkeleton};
  }
});
// ==============================================================
`;

// Insert into app.js before the boot sequence
const injectPoint = "document.addEventListener('DOMContentLoaded', __obliXelBoot__);";
content = content.replace(injectPoint, injectCode + "\n" + injectPoint);

// Add lazy loading to course cards
content = content.replace('<div class="rc-thumb" style="background-image:url(' + "''" + ' + thumb + ' + "''" + ')">', '<div class="rc-thumb" style="background-image:url(' + "''" + ' + thumb + ' + "''" + '); background-size: cover; background-position: center;" data-src="' + "''" + ' + thumb + ' + "''" + '">');

fs.writeFileSync(path, content, 'utf8');
console.log('✅ Full page skeleton and lazy loading injected!');
