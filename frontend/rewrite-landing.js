const fs = require('fs');
const path = 'js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Find the start and end of renderLandingPage
const startStr = "function renderLandingPage() {";
const endStr = "// ==================== REGISTER PAGE ====================";

const startIdx = content.indexOf(startStr);
const endIdx = content.indexOf(endStr);

if (startIdx === -1 || endIdx === -1) {
  console.error('❌ Could not find renderLandingPage or the REGISTER PAGE marker!');
  process.exit(1);
}

// 2. The new, perfect renderLandingPage function
const newFunction = `
function renderLandingPage() {
  document.body.classList.add('landing-mode');
  document.body.style.setProperty('background', '#FFFFFF', 'important');
  document.body.style.setProperty('color', '#1C1D1F', 'important');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  var _rootForWhite = document.getElementById('app-root');
  if (_rootForWhite) {
    _rootForWhite.style.setProperty('background', '#FFFFFF', 'important');
    _rootForWhite.style.setProperty('color', '#1C1D1F', 'important');
  }
  
  var nav = document.getElementById('mobileBottomNav');
  if (nav) nav.remove();

  const root = document.getElementById('app-root');
  const ncpCourse = coursesData.find(c => c.id === 'ncp');
  const ccpCourse = coursesData.find(c => c.id === 'ccp');
  const otherCourses = coursesData.filter(c => c.id !== 'ncp' && c.id !== 'ccp');
  const featuredCourses = [ncpCourse, ccpCourse, ...otherCourses].filter(Boolean).slice(0, 6);

  // 3. RENDER SKELETON CARDS IF NO DATA IS LOADED YET
  var coursesHtml = '';
  if (featuredCourses.length === 0) {
    coursesHtml = '<div class="skeleton-white-card"><div class="skeleton-white-card-img" style="height:200px;"></div><div class="skeleton-white-card-body" style="padding:24px;"><div class="skeleton-white-text lg" style="height:24px; margin-bottom:12px;"></div><div class="skeleton-white-text sm" style="height:16px; margin-bottom:16px; width:70%;"></div><div class="skeleton-white" style="height:20px; width:40%; border-radius:4px;"></div></div></div>'.repeat(3);
  } else {
    coursesHtml = featuredCourses.map(renderCourseCard).join('');
  }

  root.innerHTML = \`
    <div class="max-w-7xl mx-auto">
      <!-- HERO SECTION (Instant Gradient Background, No Images Yet) -->
      <section class="hero-slideshow relative min-h-[80vh] flex items-center overflow-hidden" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
        <div class="hero-overlay" style="background: transparent !important;"></div>
        <div class="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6">
          <div class="max-w-2xl" data-aos="fade-right">
            <p class="uppercase tracking-[6px] text-cyan-400 text-sm mb-5">Future Of Professional Certification</p>
            <h1 class="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight" style="text-shadow: 0 2px 20px rgba(0,0,0,0.5); color:#fff;">Build Your <span class="gradient-text">Global Skills</span></h1>
            <p class="mt-4 sm:mt-6 text-gray-200 text-sm sm:text-base lg:text-lg" style="text-shadow: 0 1px 8px rgba(0,0,0,0.4);">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>
            <div class="flex gap-3 sm:gap-5 mt-6 sm:mt-10"><button id="landingStartBtn" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-5 sm:px-8 py-2 sm:py-4 rounded-2xl font-bold text-sm sm:text-base glow">Start Learning</button><button id="landingExploreBtn" style="background:#FFFFFF;color:#1C1D1F;border:2px solid #FFFFFF;padding:12px 24px;border-radius:16px;font-weight:700;font-size:14px;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.background='#F3F4F6';this.style.transform='translateY(-2px)';" onmouseout="this.style.background='#FFFFFF';this.style.transform='translateY(0)';">Explore</button></div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mt-8 sm:mt-12 max-w-2xl"><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">42,000+</h2><p class="text-gray-300 text-xs sm:text-sm">Students</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">200+</h2><p class="text-gray-300 text-xs sm:text-sm">Certifications</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">98%</h2><p class="text-gray-300 text-xs sm:text-sm">Success</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">40+</h2><p class="text-gray-300 text-xs sm:text-sm">Countries</p></div></div>
          </div>
        </div>
      </section>
      
      \${renderCategoryTiles()}
      \${renderWhyUsPanel()}
      
      <!-- COURSES SECTION (Skeleton or Real) -->
      <section class="py-10 sm:py-16" id="certifications">
        <div class="text-center mb-6 sm:mb-12" data-aos="fade-up">
          <h2 class="text-3xl sm:text-5xl font-black">Featured <span class="gradient-text">Certifications</span></h2>
          <p class="text-gray-400 text-sm sm:text-base mt-2">Industry-recognized credentials</p>
        </div>
        <div class="courses-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          \${coursesHtml}
        </div>
        <div class="text-center mt-8 sm:mt-12">
          <button onclick="window.renderPage('courses')" class="glass px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-semibold text-sm sm:text-base">🔍 See All \${coursesData.length > 0 ? coursesData.length : '53'} Certifications →</button>
        </div>
      </section>

      \${renderTestimonials()}
      \${renderCareerPaths()}
      \${renderFinalCTA()}
      \${renderLibrarySection()}
      \${renderTrustedBy()}
      
      <footer class="border-t border-white/10 py-6 sm:py-12 mt-6 sm:mt-10"><div class="flex flex-wrap justify-center gap-3 sm:gap-6 mb-3 sm:mb-6 text-xl sm:text-2xl"><a href="https://www.facebook.com/obliXel" target="_blank" rel="noopener noreferrer" title="Facebook"><i class="fab fa-facebook"></i></a><a href="https://www.instagram.com/oblixelacademy/" target="_blank" rel="noopener noreferrer" title="Instagram"><i class="fab fa-instagram"></i></a><a href="https://www.linkedin.com/company/oblixel" target="_blank" rel="noopener noreferrer" title="LinkedIn"><i class="fab fa-linkedin"></i></a><a href="https://www.youtube.com/@oblixelacademy" target="_blank" rel="noopener noreferrer" title="YouTube"><i class="fab fa-youtube"></i></a><a href="https://www.tiktok.com/@oblixelacademy" target="_blank" rel="noopener noreferrer" title="TikTok"><i class="fab fa-tiktok"></i></a><a href="https://x.com/OblixelAcademy" target="_blank" rel="noopener noreferrer" title="X (Twitter)"><i class="fa-brands fa-x-twitter"></i></a><a href="https://wa.me/263714587259" target="_blank" rel="noopener noreferrer" title="WhatsApp"><i class="fab fa-whatsapp"></i></a></div><p class="text-center text-gray-500 text-xs sm:text-sm">© 2026 obliXel Academy — The future of professional certification</p></footer>
    </div>
  \`;

  // Remove the old static skeleton if it exists
  var skel = document.getElementById('initialSkeleton');
  if (skel) skel.remove();
  var skel2 = document.getElementById('initialWhiteSkeleton');
  if (skel2) skel2.remove();

  document.getElementById('landingStartBtn')?.addEventListener('click', () => currentUser ? renderPage('dashboard') : renderPage('login'));
  document.getElementById('landingExploreBtn')?.addEventListener('click', () => document.getElementById('certifications')?.scrollIntoView({ behavior: 'smooth' }));
  
  showAIWidget();
  if (typeof __startHeroSlideshow__ === 'function') __startHeroSlideshow__();
  if (typeof __smoothHeroSwap === 'function') __smoothHeroSwap();
}
`;

// 4. Replace the function
content = content.substring(0, startIdx) + newFunction + "\n" + content.substring(endIdx);
fs.writeFileSync(path, content, 'utf8');
console.log('✅ renderLandingPage rewritten with skeleton cards!');
