// ==================== GLOBAL CLICK LOGGER ====================
function fmtPrice(n){ n = Number(n||0); return '$' + (Number.isInteger(n) ? n.toString() : n.toFixed(2)); }
document.addEventListener('click', function(e) {
  var el = e.target;
  var tag = el.tagName;
  var id = el.id ? '#' + el.id : '';
  var cls = el.className ? '.' + el.className.split(' ').join('.') : '';
  var nav = el.getAttribute ? el.getAttribute('data-nav') : null;
  var onclick = el.getAttribute ? el.getAttribute('onclick') : null;
  
  console.log('%c[CLICK]', 'color: cyan; font-weight: bold;', {
    element: tag + id + cls,
    dataNav: nav,
    onclick: onclick,
    x: e.clientX,
    y: e.clientY
  });
  
  // Also check if there is an error in the click handler
  try {
    // We don't call anything here, just let the event bubble
  } catch (err) {
    console.error('[CLICK ERROR]', err);
  }
}, true); // Use capture phase to catch everything

console.log('%c✅ Click Logger Attached', 'color: lime; font-weight: bold;');

// ==================== obliXel Academy v13.0 - COMPLETE APP.JS PART 1 ====================

// ==================== OFFLINE DETECTION & GLOBAL FETCH GUARD ====================
(function() {
  var pingInterval = null;
  var bannerEl = null;

  function showOfflineBanner() {
    // DISABLED: offline banner removed per user request
    return;
  }

  function hideOfflineBanner() {
    if (bannerEl) {
      bannerEl.style.opacity = '0';
      var el = bannerEl;
      setTimeout(function() { if(el) el.remove(); }, 300);
      bannerEl = null;
    }
    if (pingInterval) {
      clearInterval(pingInterval);
      pingInterval = null;
    }
    // Back online toast removed
  }

  window.addEventListener('offline', showOfflineBanner);
  window.addEventListener('online', hideOfflineBanner);

  var origFetch = window.fetch;
  window.fetch = function(url, opts) {
    return origFetch.apply(this, arguments).catch(function(err) {
      if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
        showOfflineBanner();
        return Promise.reject(new Error('No internet connection. Please check your network.'));
      }
      throw err;
    });
  };

  if (!navigator.onLine) showOfflineBanner();
})();
// v13.0: Two-column Certificate Settings, Position Sliders, Expiry Date, Verify URL,
//        Custom Text Fields, Live Canvas, Drag-to-Position, Signature Pad, Color Presets,
//        FULL Font Controls for ALL Elements (Name, Course, Date, Expiry, Cert ID, Verify)
console.log('🚀 obliXel Academy v13.0 - Loading Complete App Part 1');

// ==================== GLOBAL VARIABLES ====================
let currentUser = null;
let currentPage = "landing";
let coursesData = [];
let libraryBooksData = [];
let currentCourseModules = null;
let currentModuleProgress = null;
let currentQuizQuestions = null;
let currentQuizOriginalOrder = null;
let currentExamSession = null;
let examTimerInterval = null;
let lastScrollY = 0;
let navbarVisible = true;
let userEnrollmentsCache = [];
let myAdminPrivileges = null;

// Certificate Editor Drag State
let certDragState = {
  isDragging: false,
  draggedElement: null,
  dragStartX: 0,
  dragStartY: 0,
  elementStartX: 0,
  elementStartY: 0,
  canvasScale: 1
};

// Signature Pad State
let signaturePadState = {
  isDrawing: false,
  ctx: null,
  canvas: null,
  lastX: 0,
  lastY: 0,
  penColor: '#1a1a1a',
  penWidth: 3
};

// Custom Text Fields State
let customTextFields = [];

// AI Chat History
let aiChatHistory = [
  { role: "assistant", content: "Hi! I'm ObliXel AI, your study assistant. Ask me anything about our 25+ certifications, courses, exam prep, or vouchers! 🎓" }
];

// Track if AI widget conversation is active
let aiWidgetActive = false;

// Auto-detect API URL - works on localhost AND Render!
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:5001/api'
  : '/api';

console.log('[APP] Using API_BASE_URL:', API_BASE_URL);

// ==================== HELPER FUNCTIONS ====================
function showToast(message, type = "info") {
  console.log(`[TOAST] ${type}: ${message}`);
  const toast = document.createElement('div');
  toast.className = "toast-msg";
  let icon = 'fa-bell';
  let color = 'text-cyan-400';

  if (type === 'success') {
    icon = 'fa-circle-check';
    color = 'text-green-400';
  } else if (type === 'error') {
    icon = 'fa-circle-exclamation';
    color = 'text-red-400';
  } else if (type === 'warning') {
    icon = 'fa-triangle-exclamation';
    color = 'text-yellow-400';
  }

  toast.innerHTML = `<i class="fa-solid ${icon} ${color} mr-2"></i>${message}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function debugLog(action, data = null) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] 🔍 ${action}`, data ? data : '');
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getAuthToken() {
  return localStorage.getItem('auth_token');
}

function formatMoney(amount) {
  return parseFloat(amount || 0).toFixed(2);
}

// ==================== PASSWORD VALIDATION ====================
function isPasswordValid(password) {
  return password.length >= 5;
}

// ==================== PASSWORD INPUT FIX ====================
function fixPasswordInputs() {
  const passwordInputs = document.querySelectorAll('input[type="password"]');
  passwordInputs.forEach(input => {
    if (!input) return;
    input.setAttribute('dir', 'ltr');
    input.style.direction = 'ltr';
    input.style.unicodeBidi = 'normal';
    input.style.textAlign = 'left';
    input.style.letterSpacing = 'normal';
    input.style.setProperty('direction', 'ltr', 'important');
    input.style.setProperty('unicode-bidi', 'normal', 'important');
    input.classList.remove('rtl', 'text-right', 'text-center');
    input.removeAttribute('dir');
    input.setAttribute('dir', 'ltr');
    let cursorPos = 0;
    input.addEventListener('input', function(e) {
      cursorPos = this.selectionStart;
      this.style.direction = 'ltr';
      this.style.unicodeBidi = 'normal';
      const currentValue = this.value;
      this.value = currentValue;
      setTimeout(() => {
        if (this.selectionStart !== cursorPos) {
          this.setSelectionRange(cursorPos, cursorPos);
        }
      }, 0);
    });
    input.addEventListener('keydown', function() {
      this.style.direction = 'ltr';
      this.style.unicodeBidi = 'normal';
      cursorPos = this.selectionStart;
    });
    input.addEventListener('focus', function() {
      this.style.direction = 'ltr';
      this.style.unicodeBidi = 'normal';
      cursorPos = this.selectionStart;
    });
    input.addEventListener('blur', function() {
      this.style.direction = 'ltr';
      this.style.unicodeBidi = 'normal';
    });
  });
}

function applyAllPasswordFixes() {
  setTimeout(() => { fixPasswordInputs(); }, 50);
}

// ==================== API REQUEST FUNCTION ====================
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  debugLog(`API ${options.method || 'GET'} ${endpoint}`);
  try {
    const response = await fetch(url, { ...options, headers });
    const data = await response.json();
    if (!response.ok) {
      // __apiRequestBodyPreserved — attach response body to error
      var err = new Error(data.error || data.message || 'Request failed');
      if (data && typeof data === 'object') {
        Object.keys(data).forEach(function(k) { err[k] = data[k]; });
      }
      err.status = response.status;
      throw err;
    }
    return data;
  } catch (error) {
    debugLog(`API Error: ${error.message}`);
    throw error;
  }
}

// ==================== NAVBAR STYLE ====================
function updateNavbarStyle() {
  const navbar = document.getElementById('mainNavbar');
  if (!navbar) return;
  if (currentUser) {
    navbar.classList.remove('landing-navbar');
    navbar.classList.add('dashboard-navbar');
    const logo = document.getElementById('navbarLogo');
    if (logo) logo.style.display = 'none';
    const hamburger = document.getElementById('mobileMenuBtn');
    if (hamburger) hamburger.style.display = 'block';
  } else {
    navbar.classList.remove('dashboard-navbar');
    navbar.classList.add('landing-navbar');
    const logo = document.getElementById('navbarLogo');
    if (logo) logo.style.display = 'flex';
    const hamburger = document.getElementById('mobileMenuBtn');
    if (hamburger) hamburger.style.display = 'none';
  }
}

// ==================== NAVBAR AUTO-HIDE ====================
function initNavbarAutoHide() {
  const navbar = document.getElementById('mainNavbar');
  if (!navbar) return;

  // Ensure navbar is visible on load
  navbar.classList.remove('navbar-hidden');
  navbarVisible = true;
  lastScrollY = 0;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    // Always show navbar at the very top
    if (currentScrollY <= 10) {
      navbar.classList.remove('navbar-hidden');
      navbarVisible = true;
      lastScrollY = currentScrollY;
      return;
    }

    // Only auto-hide on mobile (<= 768px) AND if not on admin dashboard
    if (window.innerWidth <= 768) {
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        if (navbarVisible) { navbar.classList.add('navbar-hidden'); navbarVisible = false; }
      } else {
        if (!navbarVisible) { navbar.classList.remove('navbar-hidden'); navbarVisible = true; }
      }
    } else {
      // Desktop: never auto-hide
      navbar.classList.remove('navbar-hidden');
      navbarVisible = true;
    }
    
    lastScrollY = currentScrollY;
  });

  document.addEventListener('touchstart', (e) => {
    if (e.touches[0].clientY < 80 && !navbarVisible) {
      navbar.classList.remove('navbar-hidden');
      navbarVisible = true;
      setTimeout(() => {
        if (window.scrollY > 100 && window.innerWidth <= 768 && navbarVisible) { 
          navbar.classList.add('navbar-hidden'); 
          navbarVisible = false; 
        }
      }, 3000);
    }
  });
}

// ==================== AUTH API CALLS ====================
async function register(name, email, password) {
  return apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
}

async function login(email, password, rememberMe) {
  const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, rememberMe }) });
  if (data.token) {
    localStorage.setItem('auth_token', data.token);
    if (rememberMe) { localStorage.setItem('remember_me', 'true'); }
  }
  return data;
}

async function getCurrentUser() {
  return apiRequest('/auth/me');
}

async function forgotPassword(email) {
  return apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
}

function logout() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('remember_me');
  currentUser = null;
  myAdminPrivileges = null;
  userEnrollmentsCache = [];
  customTextFields = [];
  aiChatHistory = [{ role: "assistant", content: "Hi! I'm ObliXel AI, your study assistant. Ask me anything about our 25+ certifications, courses, exam prep, or vouchers! 🎓" }];
  aiWidgetActive = false;
  updateAuthUI();
  updateNavbarStyle();
  document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  renderPage('landing');
  var skel = document.getElementById('initialWhiteSkeleton'); if (skel) skel.remove();
  showToast('Logged out successfully', 'success');
}

// ==================== COURSE API CALLS ====================
var _coursesCache = null;
async function getCourses() {
  if (_coursesCache) return _coursesCache;
  const data = await apiRequest('/courses');
  _coursesCache = data.courses || [];
  return _coursesCache;
}

async function getCourseDetails(courseId) {
  return apiRequest(`/courses/${courseId}`);
}

async function enroll(courseId, type, voucherCode = null) {
  return apiRequest('/courses/enroll', { method: 'POST', body: JSON.stringify({ courseId, type, voucherCode }) });
}

async function getMyEnrollments() {
  return apiRequest('/courses/enrollments/me');
}

async function getModuleProgress(courseId) {
  return apiRequest(`/courses/${courseId}/progress`);
}

async function completeModule(courseId, moduleId, quizScore) {
  return apiRequest(`/courses/${courseId}/modules/${moduleId}/complete`, { method: 'POST', body: JSON.stringify({ quizScore }) });
}

// ==================== EXAM API CALLS ====================
// __showRetakePaymentScreen — pay-to-retake UI
// __showExamStartScreen — unified handler for exam start responses
window.__showExamStartScreen = function(courseId, response) {
  var root = document.getElementById('app-root');
  if (!root) return;
  var course = (typeof coursesData !== 'undefined' && coursesData.find(function(c) { return c.id === courseId || c.courseId === courseId; })) || {};
  var coursePrice = course.pathPrice || course.examPrice || 50;
  var fee = response.feeAmount || Math.max(15, Math.round(coursePrice * 0.30));

  // STATE 1: COOLDOWN
  if (response.error === 'Cooldown') {
    var retakeMs = response.retakeTime ? new Date(response.retakeTime).getTime() : 0;
    var msLeft = Math.max(0, retakeMs - Date.now());
    var totalMins = Math.floor(msLeft / 60000);
    var days = Math.floor(totalMins / 1440);
    var hrs = Math.floor((totalMins % 1440) / 60);
    var mins = totalMins % 60;
    var cdText = days > 0 ? (days + 'd ' + hrs + 'h ' + mins + 'm') : (hrs > 0 ? (hrs + 'h ' + mins + 'm') : (mins + 'm'));
    var dt = new Date(retakeMs);
    var dateStr = dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
    var timeStr = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    root.innerHTML = '<div class="max-w-2xl mx-auto fade-in py-8">' +
      '<div class="glass rounded-3xl p-8 text-center">' +
        '<div class="text-6xl mb-4">⏳</div>' +
        '<h2 class="text-3xl font-black mb-2">Cooldown Active</h2>' +
        '<p class="text-5xl font-black text-red-400 mb-2">' + (response.score || 0) + '%</p>' +
        '<p class="text-sm text-gray-400 mb-6">You failed your previous attempt. Retake is locked for now.</p>' +
        '<div class="glass rounded-2xl p-5 mb-4 text-left border-2 border-amber-500/40">' +
          '<p class="text-lg font-black text-amber-400 mb-2">⏳ Retake Available In</p>' +
          '<p class="text-3xl font-black text-white mb-1">' + cdText + ' remaining</p>' +
          '<p class="text-sm text-gray-300">' + dateStr + ' at ' + timeStr + '</p>' +
        '</div>' +
        '<div class="glass rounded-2xl p-5 mb-6 text-left border-2 border-red-500/40">' +
          '<p class="text-lg font-black text-red-400 mb-2">💰 Retake Fee</p>' +
          '<p class="text-3xl font-black text-cyan-400">&#36;' + fee + ' USD</p>' +
          '<p class="text-xs text-gray-500 mt-1">Required after cooldown expires (30% of course fee)</p>' +
        '</div>' +
        '<button onclick="window.renderPage(\'dashboard\')" class="w-full glass px-6 py-3 rounded-xl font-bold">← Back to Dashboard</button>' +
      '</div>' +
    '</div>';
    if (typeof showToast === 'function') showToast('⏳ Cooldown active. Retake in ' + cdText, 'warning');
    return;
  }

  // STATE 1.5: EXAM FEE REQUIRED (v16 — the wall)
  if (response.error === 'exam_fee_required' || response.examFeeRequired) {
    var examFee = response.examFee || 40;
    var courseName = response.courseName || courseId.toUpperCase();
    root.innerHTML = '<div class="max-w-2xl mx-auto fade-in py-8">' +
      '<div class="glass rounded-3xl p-8 text-center">' +
        '<div style="text-align:center;margin-bottom:20px;">' +
        '<div style="font-size:48px;margin-bottom:12px;">🎓</div>' +
        '<h2 style="font-size:24px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;">Ready for the final exam?</h2>' +
        '<p style="font-size:14px;color:#CBD5E1;margin:0;">Complete the payment to unlock your certification exam.</p>' +
        '</div>' +
        '<div style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:12px;padding:16px;margin-bottom:20px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="font-size:13px;color:#6B7280;">Course</span><span style="font-size:14px;font-weight:600;color:#111827;">' + courseName + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;"><span style="font-size:13px;color:#6B7280;">Exam Fee</span><span style="font-size:18px;font-weight:800;color:#007AFF;">$' + examFee + ' USD</span></div>' +
          '<div style="font-size:12px;color:#9CA3AF;margin-top:8px;">One-time payment · Unlocks final exam + certificate</div>' +
        '</div>' +
        '<button id="examFeePayBtn" class="lib-pay-btn" style="width:100%;padding:14px;background:#007AFF;color:#FFFFFF;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer;">🔒 Pay $' + examFee + ' & Take Exam</button>' +
        '<a href="https://wa.me/263714587259?text=' + encodeURIComponent("Hi obliXel support, I have trouble paying the exam fee.\n\nCourse: " + courseName + "\nExam fee: $" + examFee + "\nUser: " + ((typeof currentUser !== 'undefined' && currentUser && currentUser.email) ? currentUser.email : 'not logged in')) + '" target="_blank" class="block w-full glass py-3 rounded-xl font-semibold text-sm mb-3"><i class="fa-brands fa-whatsapp mr-2" style="color:#25D366;"></i> Having trouble? Contact support</a>' +
        '<button onclick="window.renderCourseDashboard(\'' + courseId + '\')" class="w-full glass px-6 py-3 rounded-xl font-bold text-sm">← Back to course</button>' +
      '</div>' +
    '</div>';

    document.getElementById('examFeePayBtn').onclick = async function() {
      var btn = this;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i>Starting payment...';
      try {
        var token = localStorage.getItem('auth_token');
        var res = await fetch('/api/payments/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ courseId: courseId, type: 'exam_fee' })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to start payment');
        if (data.checkoutUrl) { window.location.href = data.checkoutUrl; return; }
        throw new Error('No checkout URL');
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = 'Pay $' + examFee + ' & Take Exam';
        if (typeof showToast === 'function') showToast(err.message || 'Payment failed', 'error');
      }
    };
    return;
  }
  // STATE 2: RETAKE FEE REQUIRED
  if (response.retakeFeeRequired) {
    if (typeof window.__showRetakePaymentScreen === 'function') {
      window.__showRetakePaymentScreen(courseId, fee);
    }
    return;
  }

  // STATE 4: ALREADY PASSED
  if (response.error === 'Already passed') {
    var certCode = response.certificateCode || '';
    var score = response.score || 0;
    root.innerHTML = '<div class="max-w-2xl mx-auto fade-in py-8">' +
      '<div class="glass rounded-3xl p-8 text-center">' +
        '<div class="text-6xl mb-4">🎉</div>' +
        '<h2 class="text-3xl font-black mb-2">Already Certified!</h2>' +
        '<p class="text-5xl font-black gradient-text mb-2">' + score + '%</p>' +
        '<p class="text-sm text-gray-300 mb-6">You already passed this exam. Your certificate is ready.</p>' +
        (certCode ? ('<div class="glass rounded-2xl p-5 mb-6 text-left"><p class="text-xs text-gray-400 mb-1">🔑 Certificate ID</p><p class="text-lg font-mono font-bold text-cyan-400">' + certCode + '</p></div>') : '') +
        '<button onclick="window.renderPage(\'certificates\')" class="w-full bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-xl font-bold mb-3">📄 View Certificate</button>' +
        '<button onclick="window.renderPage(\'dashboard\')" class="w-full glass px-6 py-3 rounded-xl font-bold">← Back to Dashboard</button>' +
      '</div>' +
    '</div>';
    return;
  }

  // STATE 5: NOT ALL MODULES DONE
  if (response.error === 'Not all modules done') {
    var comp = response.completed || 0;
    var tot = response.total || 15;
    var pct = tot > 0 ? Math.round((comp / tot) * 100) : 0;
    var nextMod = comp + 1;
    root.innerHTML = '<div class="max-w-2xl mx-auto fade-in py-8">' +
      '<div class="glass rounded-3xl p-8 text-center">' +
        '<div class="text-6xl mb-4">🔒</div>' +
        '<h2 class="text-3xl font-black mb-2">Final Exam Locked</h2>' +
        '<p class="text-sm text-gray-300 mb-6">Complete all ' + tot + ' modules first.</p>' +
        '<p class="text-sm text-gray-400 mb-4">You have completed ' + comp + ' of ' + tot + ' modules.</p>' +
        '<div class="glass rounded-2xl p-5 mb-6 text-left">' +
          '<p class="text-xs text-gray-400 mb-2">Progress</p>' +
          '<div class="w-full bg-gray-700 h-3 rounded-full"><div class="bg-gradient-to-r from-purple-600 to-cyan-500 h-3 rounded-full" style="width: ' + pct + '%"></div></div>' +
          '<p class="text-xs text-gray-400 mt-2">' + pct + '%</p>' +
        '</div>' +
        (nextMod <= tot ? ('<button onclick="window.renderModulePage(\'' + courseId + '\', ' + nextMod + ')" class="w-full bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-xl font-bold mb-3">Resume Module ' + nextMod + ' →</button>') : '') +
        '<button onclick="window.renderPage(\'dashboard\')" class="w-full glass px-6 py-3 rounded-xl font-bold">← Back to Dashboard</button>' +
      '</div>' +
    '</div>';
    return;
  }

  // FALLBACK
  if (response.message) {
    if (typeof showToast === 'function') showToast(response.message, 'warning');
  } else {
    if (typeof showToast === 'function') showToast('Could not start exam', 'error');
  }
};


window.__showRetakePaymentScreen = function(courseId, feeAmount) {
  var course = (typeof coursesData !== "undefined" && coursesData.find(function(c) { return c.courseId === courseId || c.id === courseId; })) || {};
  var courseName = course.name || String(courseId).toUpperCase();
  var existing = document.getElementById("retakeModal");
  if (existing) existing.remove();
  var modal = document.createElement("div");
  modal.id = "retakeModal";
  modal.className = "fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4";
  modal.style.backdropFilter = "blur(6px)";
  modal.innerHTML =
    '<div style="background:#FFFFFF;border-radius:16px;max-width:420px;width:100%;padding:28px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.1);">' +
      '<div style="text-align:center;margin-bottom:20px;">' +
      '<div style="font-size:48px;margin-bottom:12px;">🔁</div>' +
      '<h2 style="font-size:24px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;">Retake Fee Required</h2>' +
      '<p style="font-size:14px;color:#6B7280;margin:0;">' + courseName + '</p>' +
      '</div>' +
      '<p style="font-size:14px;color:#6B7280;text-align:center;margin-bottom:20px;">You failed your previous attempt. Pay the retake fee to unlock another attempt.</p>' +
      '<div style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:12px;padding:16px;margin-bottom:20px;text-align:center;">' +
        '<div style="font-size:13px;color:#6B7280;margin-bottom:4px;">Retake Fee</div>' +
        '<div style="font-size:28px;font-weight:800;color:#007AFF;">$' + feeAmount + ' USD</div>' +
        '<div style="font-size:12px;color:#9CA3AF;margin-top:4px;">30% of course fee · minimum </div>' +
      '</div>' +
      '<button id="retakePayBtn" class="lib-pay-btn" style="width:100%;padding:14px;background:#007AFF;color:#FFFFFF;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer;margin-bottom:10px;">🔒 Pay $' + feeAmount + ' to Retake</button>' +
      '<a href="https://wa.me/263714587259?text=' + encodeURIComponent("Hi obliXel support, I have trouble paying the retake fee.\n\nCourse: " + courseName + "\nRetake fee: $" + feeAmount + "\nUser: " + ((typeof currentUser !== 'undefined' && currentUser && currentUser.email) ? currentUser.email : 'not logged in')) + '" target="_blank" class="block w-full glass py-3 rounded-xl font-bold text-sm mb-3"><i class="fa-brands fa-whatsapp mr-2" style="color:#25D366;"></i> Having trouble? Contact support</a>' +
      '<button id="retakeRecoverBtn" class="w-full glass py-3 rounded-xl font-bold text-sm mb-3"><i class="fa-solid fa-bolt mr-2"></i> I already paid - Recover access</button>' +
      '<button id="retakeCancelBtn" class="w-full glass py-3 rounded-xl font-bold text-sm">Cancel</button>' +
      '<p class="text-xs text-gray-500 mt-4">Secured by Linkwa · EcoCash · InnBucks · Visa/MC</p>' +
    '</div>';
  document.body.appendChild(modal);
  document.getElementById("retakeCancelBtn").onclick = function() { modal.remove(); };
  document.getElementById("retakePayBtn").onclick = async function() {
    var btn = document.getElementById("retakePayBtn");
    btn.disabled = true;
    btn.textContent = "Starting payment...";
    try {
      var token = localStorage.getItem("auth_token");
      // __retakeFixApplied — single call to /initiate
      var res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ courseId: courseId, type: "retake" })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start payment");
      var redirect = data.checkoutUrl || data.shortUrl || data.redirectUrl || data.paymentUrl;
      if (redirect) { window.location.href = redirect; return; }
      if (typeof showToast === "function") showToast("Payment initiated. Check your phone.", "info");
      modal.remove();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Pay $ to Retake";
      if (typeof showToast === "function") showToast(err.message || "Failed", "error");
    }
  };
};

async function startExam(courseId) {
  // __wireExamStart — route ALL responses through __showExamStartScreen
  try {
    const examData = await apiRequest('/exams/start', { method: 'POST', body: JSON.stringify({ courseId }) });
    if (examData && examData.sessionId && Array.isArray(examData.questions)) {
      renderExamPage(courseId, examData);
    } else {
      window.__showExamStartScreen(courseId, examData || {});
    }
    return examData;
  } catch (err) {
    window.__showExamStartScreen(courseId, err || {});
    return;
  }
}

async function submitExam(sessionId, courseId, answers, timeSpent) {
  return apiRequest('/exams/submit', { method: 'POST', body: JSON.stringify({ sessionId, courseId, answers, timeSpent }) });
}

async function checkLegalNameStatus() {
  return apiRequest('/exams/check-legal-name');
}

async function updateLegalName(firstName, lastName, idNumber, phone, country) {
  return apiRequest('/exams/update-legal-name', { method: 'POST', body: JSON.stringify({ firstName, lastName, idNumber, phone, country }) });
}

// ==================== CERTIFICATE API CALLS ====================
async function getMyCertificates() {
  return apiRequest('/certificates/my-certificates');
}

async function getCertificateTemplate() {
  return apiRequest('/admin/certificate-template');
}

async function updateCertificateTemplateImage(imageUrl) {
  return apiRequest('/admin/certificate-template/image', { method: 'PUT', body: JSON.stringify({ imageUrl }) });
}

async function updateCertificateTemplateSettings(positions, styles, signatureImage, expiryDateText, expiryPeriod, verifyUrlBase, customTexts) {
  const body = { positions, styles };
  if (signatureImage !== undefined) body.signatureImage = signatureImage;
  if (expiryDateText !== undefined) body.expiryDateText = expiryDateText;
  if (expiryPeriod !== undefined) body.expiryPeriod = expiryPeriod;
  if (verifyUrlBase !== undefined) body.verifyUrlBase = verifyUrlBase;
  if (customTexts !== undefined) body.customTexts = customTexts;
  return apiRequest('/admin/certificate-template/settings', { method: 'PUT', body: JSON.stringify(body) });
}

// ==================== PAYMENT API CALLS ====================
async function createCheckout(courseId, type, voucherCode, billingInfo) {
  return apiRequest('/payments/create-checkout', { method: 'POST', body: JSON.stringify({ courseId, type, voucherCode, billingInfo }) });
}

async function confirmPayment(sessionId, paymentMethod, billingInfo) {
  return apiRequest(`/payments/confirm-payment/${sessionId}`, { method: 'POST', body: JSON.stringify({ paymentMethod, billingInfo }) });
}

async function validateVoucher(code, courseId) {
  try {
    const response = await apiRequest('/payments/validate-voucher', { method: 'POST', body: JSON.stringify({ code, courseId }) });
    return response;
  } catch (error) {
    return { valid: false, message: error.message || 'Failed to validate voucher' };
  }
}

// ==================== AI API CALLS ====================
async function sendAIMessage(message) {
  try {
    aiChatHistory.push({ role: "user", content: message });
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message, history: aiChatHistory.slice(-20), enrollmentFees: (typeof coursesData !== 'undefined' ? coursesData.map(function(c){ return { name: c.name || c.title, price: (c.price != null ? c.price : (c.enrollPrice != null ? c.enrollPrice : c.enrollmentFee)), modules: (c.modules ? c.modules.length : c.totalModules) }; }) : []) })
    });
    const data = await response.json();
    const aiResponse = data.response || data.message || "I'm here to help!";
    let formattedResponse = aiResponse;
    const whatsappNumber = "+263714587259";
    if (aiResponse.includes(whatsappNumber)) {
      formattedResponse = aiResponse.replace(
        new RegExp(escapeRegex(whatsappNumber), 'g'),
        `<a href="https://wa.me/${whatsappNumber.replace(/\+/g, '')}" target="_blank" class="whatsapp-link">${whatsappNumber}</a>`
      );
    }
    aiChatHistory.push({ role: "assistant", content: aiResponse });
    return { response: formattedResponse };
  } catch (error) {
    return { response: "Sorry, I'm having trouble connecting. Please try again later." };
  }
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateAINotes(courseId, moduleName) {
  return apiRequest('/ai/generate-notes', { method: 'POST', body: JSON.stringify({ courseId, moduleName }) });
}

async function generateAIGuiz(courseId, moduleName, topic) {
  return apiRequest('/ai/generate-quiz', { method: 'POST', body: JSON.stringify({ courseId, moduleName, topic, numberOfQuestions: 10 }) });
}

// ==================== USER API CALLS ====================
async function getUserProfile() {
  return apiRequest('/user/profile');
}

async function updateUserProfile(data) {
  return apiRequest('/user/profile', { method: 'PUT', body: JSON.stringify(data) });
}

async function deleteAccount(confirm) {
  return apiRequest('/user/account', { method: 'DELETE', body: JSON.stringify({ confirmDelete: confirm }) });
}

// ==================== ADMIN API CALLS ====================
async function getAdminStats() { return apiRequest('/admin/stats'); }
async function getMyAdminPrivileges() { return apiRequest('/admin/my-privileges'); }
async function getAllUsers() { return apiRequest('/admin/users'); }
async function makeAdmin(userId, privileges) { return apiRequest('/admin/make-admin', { method: 'POST', body: JSON.stringify({ userId, privileges }) }); }
async function removeAdminUser(userId) { return apiRequest('/admin/remove-admin', { method: 'POST', body: JSON.stringify({ userId }) }); }
async function updateAdminPrivileges(userId, privileges) { return apiRequest('/admin/update-admin-privileges', { method: 'POST', body: JSON.stringify({ userId, privileges }) }); }
async function resetRevenue(confirm) { return apiRequest('/admin/reset-revenue', { method: 'POST', body: JSON.stringify({ confirm }) }); }
async function resetEnrollments(confirm) { return apiRequest('/admin/reset-enrollments', { method: 'POST', body: JSON.stringify({ confirm }) }); }
async function resetCertificates(confirm) { return apiRequest('/admin/reset-certificates', { method: 'POST', body: JSON.stringify({ confirm }) }); }
async function createCourse(courseData) { return apiRequest('/admin/courses', { method: 'POST', body: JSON.stringify(courseData) }); }
async function updateCourse(courseId, courseData) { return apiRequest(`/admin/courses/${courseId}`, { method: 'PUT', body: JSON.stringify(courseData) }); }
async function deleteCourse(courseId) { return apiRequest(`/admin/courses/${courseId}`, { method: 'DELETE' }); }
async function createVoucher(voucherData) { return apiRequest('/admin/vouchers', { method: 'POST', body: JSON.stringify(voucherData) }); }
async function createBatchVouchers(batchData) { return apiRequest('/admin/vouchers/batch', { method: 'POST', body: JSON.stringify(batchData) }); }
async function getVouchers() { return apiRequest('/admin/vouchers'); }
async function deleteVoucher(voucherId) { return apiRequest(`/admin/vouchers/${voucherId}`, { method: 'DELETE' }); }
async function deleteUserByAdmin(userId) { return apiRequest(`/admin/users/${userId}`, { method: 'DELETE' }); }
async function getPendingCertificates() { return apiRequest('/admin/pending-certificates'); }
async function approveCertificate(pendingId) { return apiRequest('/admin/certificates/approve', { method: 'POST', body: JSON.stringify({ pendingId }) }); }
async function rejectCertificate(pendingId, reason) { return apiRequest('/admin/certificates/reject', { method: 'POST', body: JSON.stringify({ pendingId, reason }) }); }
async function getFinanceData() { return apiRequest('/admin/finance'); }

// ==================== YOUTUBE METADATA ====================
async function getYouTubeVideoId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&]+)/,
    /(?:youtu\.be\/)([^?]+)/,
    /(?:youtube\.com\/embed\/)([^/]+)/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

async function fetchYouTubeMetadata(url) {
  const videoId = await getYouTubeVideoId(url);
  if (!videoId) return null;
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const response = await fetch(oembedUrl);
    const data = await response.json();
    return {
      videoId,
      title: data.title,
      channel: data.author_name,
      thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  } catch (error) {
    return {
      videoId,
      title: 'Watch Video',
      channel: 'YouTube',
      thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  }
}

function renderYouTubeCard(metadata) {
  if (!metadata) return '';
  return `
    <div class="youtube-card glass rounded-xl overflow-hidden">
      <a href="${metadata.watchUrl}" target="_blank" rel="noopener noreferrer" class="block">
        <div class="relative">
          <img src="${metadata.thumbnail}" alt="${metadata.title}" class="w-full object-cover">
          <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition">
            <i class="fa-solid fa-play text-5xl text-white"></i>
          </div>
        </div>
        <div class="p-3">
          <h4 class="font-semibold text-sm">${escapeHtml(metadata.title)}</h4>
          <p class="text-gray-400 text-xs mt-1"><i class="fab fa-youtube text-red-500 mr-1"></i>${escapeHtml(metadata.channel)}</p>
        </div>
      </a>
    </div>
  `;
}

// ==================== CHECK AUTH STATUS ====================
async function checkAuth() {
  const token = localStorage.getItem('auth_token');
  if (!token) return false;
  try {
    const data = await getCurrentUser();
    currentUser = data.user || data;
    debugLog('User authenticated', { name: currentUser.name, role: currentUser.role });
    
    // Load admin privileges if user is admin
    if (currentUser.role === 'admin') {
      try {
        const privData = await getMyAdminPrivileges();
        myAdminPrivileges = privData;
        currentUser.isMainAdmin = privData.isMainAdmin;
        currentUser.adminPrivileges = privData.privileges;
      } catch (e) {
        myAdminPrivileges = null;
      }
    }
    
    try {
      const enrollmentData = await getMyEnrollments();
      userEnrollmentsCache = enrollmentData.enrollments || [];
    } catch (e) {
      userEnrollmentsCache = [];
    }
    return true;
  } catch (e) {
    localStorage.removeItem('auth_token');
    currentUser = null;
    myAdminPrivileges = null;
    userEnrollmentsCache = [];
    return false;
  }
}

function isAlreadyEnrolled(courseId) {
  return userEnrollmentsCache.some(e => e.courseId === courseId);
}

function getEnrollmentForCourse(courseId) {
  return userEnrollmentsCache.find(e => e.courseId === courseId);
}

// Check if current admin has a specific privilege
function hasAdminPrivilege(privilege) {
  if (!currentUser || currentUser.role !== 'admin') return false;
  if (currentUser.isMainAdmin) return true;
  if (!currentUser.adminPrivileges) return false;
  return currentUser.adminPrivileges[privilege] === true;
}

// ==================== UPDATE NAVIGATION UI ====================
function updateAuthUI() {
  const authDiv = document.getElementById('auth-buttons');
  const userControls = document.getElementById('user-controls');
  const avatar = document.getElementById('user-avatar');
  const adminLink = document.getElementById('admin-nav-link');
  const adminLinkMobile = document.getElementById('admin-nav-link-mobile');
  const logoutBtn = document.getElementById('logout-btn');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
  const aiBtn = document.getElementById('aiChatButton');
  const navLinks = document.querySelectorAll('.nav-link, .nav-link-mobile');
  const mobileMenu = document.getElementById('mobileMenu');
  const hamburgerBtn = document.getElementById('mobileMenuBtn');

  if (currentUser) {
    if (authDiv) authDiv.classList.add('hidden');
    if (userControls) userControls.classList.remove('hidden');
    
    // Show Dashboard/Courses/Exams/Community/Profile/Admin links when logged in
    document.querySelectorAll('[data-nav="dashboard"], [data-nav="courses"], [data-nav="exams"], [data-nav="community"], [data-nav="profile"]').forEach(function(el) {
      el.classList.remove('hidden');
    });
    // SAFETY: always hide admin links first, then show if admin
    const _a1 = document.getElementById('admin-nav-link');
    const _a2 = document.getElementById('admin-nav-link-mobile');
    if (_a1) _a1.classList.add('hidden');
    if (_a2) _a2.classList.add('hidden');
    if (currentUser.role === 'admin') {
      if (_a1) _a1.classList.remove('hidden');
      if (_a2) _a2.classList.remove('hidden');
    }
    if (avatar) { const av = currentUser.avatar; const nm = currentUser.name || ''; const initial = (av && av !== 'U' && av.trim()) ? av : (nm.trim().charAt(0) || 'U').toUpperCase(); avatar.innerText = initial; }
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    if (mobileLogoutBtn) mobileLogoutBtn.classList.remove('hidden');
    if (aiBtn) aiBtn.classList.add('hidden');
    if (hamburgerBtn) hamburgerBtn.style.display = 'block';
    const navbarLogo = document.getElementById('navbarLogo');
    if (navbarLogo) navbarLogo.style.display = 'none';
    if (typeof window.renderMobileBottomNav === 'function') {
      window.renderMobileBottomNav('dashboard'); // Default to dashboard tab
    }
    if (currentUser.role === 'admin' || currentUser.isMainAdmin) {
      if (adminLink) { adminLink.classList.remove('hidden'); adminLink.style.display = 'flex'; }
      if (adminLinkMobile) { adminLinkMobile.classList.remove('hidden'); adminLinkMobile.style.display = 'block'; }
    } else {
      if (adminLink) adminLink.classList.add('hidden');
      if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
      if (adminLink) adminLink.classList.add('hidden');
      if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
    }
    navLinks.forEach(link => {
      if (link.classList.contains('nav-link')) {
        link.style.display = 'none'; // Force hide top nav links
      } else if (link.classList.contains('nav-link-mobile')) {
        link.style.display = 'flex'; // Keep mobile menu links visible
      }
    });
    if (mobileMenu) mobileMenu.classList.add('hidden');
  } else {
    if (authDiv) authDiv.classList.remove('hidden');
    if (userControls) userControls.classList.add('hidden');
    if (logoutBtn) logoutBtn.classList.add('hidden');
    if (mobileLogoutBtn) mobileLogoutBtn.classList.add('hidden');
    if (aiBtn) aiBtn.classList.remove('hidden');
    if (hamburgerBtn) hamburgerBtn.style.display = 'none';
    const navbarLogo = document.getElementById('navbarLogo');
    if (navbarLogo) navbarLogo.style.display = 'flex';
    navLinks.forEach(link => {
      if (link.classList.contains('nav-link') || link.classList.contains('nav-link-mobile')) {
        link.style.display = 'none';
      }
    });
    if (adminLink) adminLink.classList.add('hidden');
    if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
    if (mobileMenu) mobileMenu.classList.add('hidden');
  }
}

// ==================== LOAD COURSES ====================
async function loadCourses() {
  try {
    const data = await getCourses();
    coursesData = data;
    console.log(`✅ Loaded ${coursesData.length} courses successfully`);
    return coursesData;
  } catch (error) {
    console.error('❌ Failed to load courses:', error);
    coursesData = [];
    return [];
  }
}

// ==================== PAGE RENDERING DISPATCHER ====================


function renderLibraryBooks(books) {
  if (books.length === 0) {
    return '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#94a3b8;"><i class="fa-solid fa-book" style="font-size:48px;opacity:0.3;margin-bottom:16px;"></i><p>No books match your search.</p></div>';
  }
  
  var h = '';
  books.forEach(function(book) {
    var isFree = book.price === 0;
    var priceTag = isFree ? 'FREE' : '$' + book.price.toFixed(2);
    var priceColor = isFree ? '#10b981' : '#a855f7';
    var cover = book.thumbnailFileId ? ('/api/library/file/' + book.thumbnailFileId) : (book.thumbnail || book.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=70&fit=crop');
    
    h += '<div style="background:#0f172a;border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden;">';
    h += '<div style="height:320px;background-image:url(' + String.fromCharCode(39) + cover + String.fromCharCode(39) + ');background-size:cover;background-position:center;position:relative;">';
    h += '<div style="position:absolute;bottom:0;left:0;right:0;height:100px;background:linear-gradient(transparent, #0f172a);"></div>';
    h += '</div>';
    h += '<div style="padding:18px;">';
    h += '<div style="font-size:11px;font-weight:700;color:#a855f7;text-transform:uppercase;margin-bottom:6px;">' + ((book.fileType === 'template' ? '📁' : book.fileType === 'legal' ? '⚖️' : book.fileType === 'pdf' ? '📄' : '📚') + ' ' + (book.fileType || 'Book').charAt(0).toUpperCase() + (book.fileType || 'Book').slice(1) + ' · ' + (book.category || 'General')) + '</div>';
    h += '<div style="font-size:17px;font-weight:800;color:#fff;line-height:1.3;margin-bottom:6px;">' + (book.title || 'Untitled') + '</div>';
    h += '<div style="font-size:12px;color:#94a3b8;margin-bottom:12px;">By ' + (book.author || 'obliXel') + (book.fileSize ? ' · ' + book.fileSize : '') + '</div>';
    h += '<button data-lib-id="' + book._id + '" style="width:100%;padding:12px;border-radius:10px;background:' + priceColor + ';color:#fff;font-weight:700;font-size:13px;border:none;cursor:pointer;">';
    var isPurchased = (window._userLibraryPurchases || []).indexOf(book._id) !== -1;
    if (isPurchased) { h += '⬇️ Download'; } else if (isFree) { h += '📖 Read Free'; } else { h += '🛒 Buy ' + priceTag; }
    h += '</button>';
    h += '</div></div>';
  });
  return h;
}

// Filter functions
window.filterLibraryByCat = function(cat) {
  document.querySelectorAll('.lib-cat-btn').forEach(b => {
    const isActive = b.getAttribute('data-cat') === cat;
    b.style.background = isActive ? 'linear-gradient(90deg,#7c3aed,#06b6d4)' : 'rgba(255,255,255,0.05)';
    b.style.borderColor = isActive ? 'transparent' : 'rgba(255,255,255,0.1)';
  });
  window._activeLibraryCat = cat;
  window.filterLibraryBooks();
};

window.filterLibraryBooks = function() {
  var search = (document.getElementById('librarySearch')?.value || '').toLowerCase();
  var cat = window._activeLibraryCat || 'All';
  var all = libraryBooksData || [];
  var filtered = all.filter(function(b) {
    var matchCat = (cat === 'All' || b.category === cat);
    var matchSearch = !search || (b.title || '').toLowerCase().includes(search) || (b.author || '').toLowerCase().includes(search);
    return matchCat && matchSearch;
  });
  var grid = document.getElementById('libraryGrid');
  if (grid) grid.innerHTML = renderLibraryBooks(filtered);
};

window.renderLibraryPage = renderLibraryPage;
function renderPage(page) {
  if (page === 'landing' && window.location.pathname === '/library' && !window.__allowLeaveLibrary) { page = 'library'; }
  if (page === 'library') { window.__allowLeaveLibrary = false; }
  if (page === 'landing' && window.location.pathname === '/library' && !window.__allowLeaveLibrary) { page = 'library'; }
  if (page === 'library') { window.__allowLeaveLibrary = false; }
  // __noLandingFlashGuard__ - NEVER show landing if logged in
  if (page === 'landing' && localStorage.getItem('auth_token')) {
    if (typeof currentUser !== 'undefined' && currentUser) { page = 'dashboard'; }
    else {
      var rr = document.getElementById('app-root');
      if (rr) rr.innerHTML = '<div style="position:fixed;inset:0;z-index:100000;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;margin:0;padding:0;padding-bottom:80px;box-sizing:border-box;text-align:center;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;text-align:center;width:100%;">Loading your dashboard...</div></div>';
      return;
    }
  }

  // Remove static skeleton when we start rendering the real page
  var skel = document.getElementById('initialSkeleton');
  if (skel) skel.remove();
  // DO NOT remove skeleton here — let the page renderer remove it AFTER content loads
  // Ensure only landing page has white theme
  window.__oblixelIsDarkCourses = (page === 'courses' && !!localStorage.getItem('auth_token'));
  window.__oblixelIsDark = (!!localStorage.getItem('auth_token') && page !== 'landing' && page !== 'login' && page !== 'register');
  if (page !== 'landing') {
    document.body.classList.remove('landing-mode');
    if (window.__oblixelIsDark) { document.body.setAttribute('data-theme-dark','1'); document.body.style.setProperty('background', '#0f172a', 'important'); document.body.style.setProperty('color', '#ffffff', 'important'); document.documentElement.style.setProperty('background', '#0f172a', 'important'); if (document.getElementById('app-root')) document.getElementById('app-root').style.setProperty('background', '#0f172a', 'important'); }
    
    
    document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
    if (document.getElementById('app-root')) {
      
    }
  } else {
    document.body.classList.add('landing-mode');
    document.body.style.setProperty('background', '#FFFFFF', 'important');
    document.body.style.setProperty('color', '#1C1D1F', 'important');
    document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
    if (document.getElementById('app-root')) {
      document.getElementById('app-root').style.setProperty('background', '#FFFFFF', 'important');
    }
  }

  // Update URL for shareable links
  // Update URL for shareable links — but DON'T overwrite if there are query params
  if (!window.location.search) {
    if (page === 'library') {
      window.history.pushState({ page: 'library' }, '', '/library');
    } else if (page === 'landing' || page === 'dashboard') {
      window.history.pushState({ page: page }, '', '/');
    }
  }
  if (page !== 'landing' && typeof window.__stopHeroSlideshow__ === 'function') window.__stopHeroSlideshow__();
  // Handle ?page=dashboard&enrolled=xyz from payment redirect
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const urlPage = urlParams.get('page');
    if (urlPage === 'dashboard') {
      page = 'dashboard';
      // Clear the query string
      window.history.replaceState({}, '', window.location.pathname);
    }
  } catch (e) {}

  // Force theme based on page type
  if (page === 'login' || page === 'register') {
    document.body.classList.add('auth-mode');
    document.body.classList.remove('landing-mode');
    document.body.style.setProperty('background', '#FFFFFF', 'important');
    document.body.style.setProperty('color', '#1C1D1F', 'important');
    if (document.getElementById('app-root')) {
      document.getElementById('app-root').style.setProperty('background', '#FFFFFF', 'important');
    }
  } else {
    document.body.classList.remove('auth-mode');
  }

  if (currentUser && page === 'landing') { page = 'dashboard'; }
      currentPage = page;
  
  // Handle bottom nav visibility based on page
  var bottomNav = document.getElementById('mobileBottomNav');
  if (bottomNav) bottomNav.remove();
  
  var adminNav = document.getElementById('adminMobileNav');
  if (adminNav) adminNav.remove();
  
  if (currentUser && page === 'admin') {
    // Show the Admin mobile nav
    if (typeof window.renderAdminMobileNav === 'function') {
      window.renderAdminMobileNav('overview');
    }
  } else if (currentUser && page !== 'landing' && page !== 'login' && page !== 'register') {
    // Show the Student mobile nav
    if (typeof window.renderMobileBottomNav === 'function') {
      window.renderMobileBottomNav(page);
    }
  }
  

  debugLog(`Rendering page: ${page}`);

  if (page === 'landing') renderLandingPage();
  else if (page === 'dashboard') renderDashboard();
  else if (page === 'library') { if (typeof renderLibraryPage === 'function') renderLibraryPage(); else renderLandingPage(); }
  else if (page === 'courses') renderCourses();
  else if (page === 'exams') renderExams();
  else if (page === 'certificates') renderCertificates();
  else if (page === 'profile') renderProfile();
  else if (page === 'admin') { 
    try { 
      if (typeof renderAdmin === 'function') {
        renderAdmin(); 
      } else {
        document.getElementById('app-root').innerHTML = '<div style="padding:40px;text-align:center;"><h2>Admin Panel Loading...</h2><p>The admin module is still loading. Please try again.</p></div>';
      }
    } catch(e) { 
      console.error('Admin error:', e); 
      document.getElementById('app-root').innerHTML = '<div style="padding:40px;text-align:center;color:red;"><h2>Admin Error</h2><p>' + e.message + '</p></div>';
    } 
  }
  else if (page === 'community') renderCommunity();
  else if (page === 'login') renderLogin();
  else if (page === 'register') renderRegister();
  else renderLandingPage();
}

// ==================== AI WIDGET VISIBILITY ====================
function showAIWidget() { const aiBtn = document.getElementById('aiChatButton'); if (aiBtn) aiBtn.classList.remove('hidden'); }
function hideAIWidget() { const aiBtn = document.getElementById('aiChatButton'); if (aiBtn) aiBtn.classList.add('hidden'); }
// ==================== RETURN-TO (intended destination after signin) ====================
function __setReturnTo__(payload) {
  try { sessionStorage.setItem('returnTo', JSON.stringify(payload)); } catch (_) {}
}
function __consumeReturnTo__() {
  try {
    const raw = sessionStorage.getItem('returnTo');
    if (!raw) return null;
    sessionStorage.removeItem('returnTo');
    return JSON.parse(raw);
  } catch (_) { return null; }
}
function __clearReturnTo__() {
  try { sessionStorage.removeItem('returnTo'); } catch (_) {}
}

window.handleEnrollClick = function (courseId) {
    // Gate: require sign-in first — remember the intended course
    if (!currentUser) {
      __setReturnTo__({ action: 'enroll', courseId: courseId });
      if (typeof showToast === 'function') showToast('Please sign in to continue with enrollment', 'warning');
      renderPage('login');
      return;
    }
    // Find course data from cache
    const course = (typeof coursesData !== 'undefined' && coursesData.find(c => c.courseId === courseId || c.id === courseId)) || null;
    if (!course) {
      console.warn('[Enroll] Course not found:', courseId);
      return;
    }

    // __skipModalIfEnrolled — if already enrolled, open course directly
    try {
      if (typeof isAlreadyEnrolled === "function" && isAlreadyEnrolled(course.courseId || course.id)) {
        console.log("[Enroll] Already enrolled in", courseId, "- opening course dashboard");
        if (typeof renderCourseDashboard === "function") {
          renderCourseDashboard(course.courseId || course.id);
        }
        return;
      }
    } catch (e) { console.warn("[Enroll] enrollment check failed", e); }

    if (typeof window.openEnrollModal === 'function') {
      window.openEnrollModal({
        courseId: course.courseId || course.id,
        name: course.name,
        examPrice: course.examPrice || course.price || 0,
        pathPrice: course.pathPrice || course.examPrice || course.price || 0,
        icon: course.icon
      });
    } else {
      alert('Enroll modal not loaded');
    }
  };

// ==================== LANDING PAGE ====================
function __brandSvg__(name) {
  const n = (name || '').toLowerCase();
  if (n === 'google') return '<svg viewBox="0 0 24 24" width="36" height="36"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>';
  if (n === 'aws') return '<svg viewBox="0 0 48 24" width="48" height="24"><text x="0" y="16" font-family="Arial Black,Arial" font-weight="900" font-size="16" fill="#232F3E">aws</text><path d="M2 19c8 5 26 5 36 0" stroke="#FF9900" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36 18l4 1-2 3z" fill="#FF9900"/></svg>';
  if (n === 'cisco') return '<svg viewBox="0 0 90 40" width="72" height="32" xmlns="http://www.w3.org/2000/svg"><text x="45" y="34" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="16" fill="#1BA0D7" letter-spacing="1">cisco</text><g fill="#1BA0D7"><rect x="14" y="18" width="2" height="8"/><rect x="20" y="14" width="2" height="12"/><rect x="26" y="10" width="2" height="16"/><rect x="32" y="14" width="2" height="12"/><rect x="38" y="10" width="2" height="16"/><rect x="44" y="6" width="2" height="20"/><rect x="50" y="10" width="2" height="16"/><rect x="56" y="14" width="2" height="12"/><rect x="62" y="10" width="2" height="16"/><rect x="68" y="14" width="2" height="12"/><rect x="74" y="18" width="2" height="8"/></g></svg>';
  if (n === 'oracle') return '<svg viewBox="0 0 120 32" width="96" height="28" xmlns="http://www.w3.org/2000/svg"><text x="0" y="24" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="22" fill="#C74634" letter-spacing="0.5">ORACLE</text></svg>';
  if (n === 'meta') return '<svg viewBox="0 0 40 24" width="40" height="24"><path fill="#0064E1" d="M8 6c-3 0-5 3-5 6s2 6 5 6c2 0 3-1 4-3l3-5c1-2 2-3 4-3 3 0 5 3 5 6s-2 6-5 6c-2 0-3-1-4-3l-3-5c-1-2-2-3-4-3zm-4 6c0-2 1-4 4-4 1 0 2 .5 3 2l3 5c1 1.5 2 2 3 2 2 0 4-1.5 4-4s-2-4-4-4c-1 0-2 .5-3 2l-3 5c-1 1.5-2 2-3 2-3 0-4-2-4-4z"/></svg>';
  if (n === 'microsoft') return '<svg viewBox="0 0 24 24" width="32" height="32"><rect x="1" y="1" width="10" height="10" fill="#F25022"/><rect x="13" y="1" width="10" height="10" fill="#7FBA00"/><rect x="1" y="13" width="10" height="10" fill="#00A4EF"/><rect x="13" y="13" width="10" height="10" fill="#FFB900"/></svg>';
  if (n === 'ibm') return '<svg viewBox="0 0 40 20" width="40" height="20"><text x="0" y="15" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#052FAD" letter-spacing="1">IBM</text></svg>';
  if (n === 'harvard') return '<svg viewBox="0 0 24 24" width="32" height="32"><rect width="24" height="24" rx="3" fill="#A51C30"/><text x="12" y="17" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="14" fill="#fff">H</text></svg>';
  if (n === 'mit') return '<svg viewBox="0 0 40 20" width="40" height="20"><text x="0" y="15" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#A31F34" letter-spacing="0.5">MIT</text></svg>';
  if (n === 'stanford') return '<svg viewBox="0 0 24 24" width="32" height="32"><rect width="24" height="24" rx="3" fill="#8C1515"/><text x="12" y="17" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="14" fill="#fff">S</text></svg>';
  return '';
}

// ==================== MODULE HEADER BACKGROUNDS ====================
var __moduleHeaderBg = {
  aip:      'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&q=75&fit=crop',
  ncp:      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1600&q=75&fit=crop',
  ccp:      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&q=75&fit=crop',
  clp:      'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=1600&q=75&fit=crop',
  oca:      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&q=75&fit=crop',
  'ocp-core': 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=75&fit=crop',
  wdp:      'https://images.unsplash.com/photo-1547658719-da2b51169166?w=1600&q=75&fit=crop',
  pmp:      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1600&q=75&fit=crop',
  csp:      'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=1600&q=75&fit=crop'
};

function __getModuleHeaderBg(courseId) {
  if (!courseId) return '';
  return __moduleHeaderBg[String(courseId).toLowerCase()] || '';
}
window.__getModuleHeaderBg = __getModuleHeaderBg;

// Inject CSS for module header background
(function() {
  if (document.getElementById('module-head-bg-css')) return;
  var s = document.createElement('style');
  s.id = 'module-head-bg-css';
  s.textContent =
    '.module-header-bg { position: relative; overflow: hidden; }' +
    '.module-header-bg .module-bg-img {' +
      'position: absolute; inset: 0;' +
      'background-size: cover; background-position: center;' +
      'opacity: 0.18; z-index: 0; pointer-events: none;' +
    '}' +
    '.module-header-bg .module-bg-overlay {' +
      'position: absolute; inset: 0;' +
      'background: linear-gradient(135deg, rgba(26,11,61,0.55) 0%, rgba(10,46,61,0.45) 100%);' +
      'z-index: 1; pointer-events: none;' +
    '}' +
    '.module-header-bg > *:not(.module-bg-img):not(.module-bg-overlay) {' +
      'position: relative; z-index: 2;' +
    '}';
  document.head.appendChild(s);
})();

// ==================== UNIFIED TRUSTED-BY CSS ====================
(function() {
  if (document.getElementById('trusted-by-css')) return;
  var s = document.createElement('style');
  s.id = 'trusted-by-css';
  s.textContent = `
    .trusted-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 20px 24px;
      margin-top: 32px;
      align-items: center;
    }
    .trusted-logo {
      display: flex; flex-direction: column; align-items: center; gap: 8px;
      text-decoration: none;
      padding: 16px 8px;
      border-radius: 14px;
      transition: transform .2s ease, background .2s ease;
    }
    .trusted-logo:hover {
      transform: translateY(-3px);
      background: rgba(124,58,237,0.06);
    }
    .trusted-logo-inner {
      height: 44px; display: flex; align-items: center; justify-content: center;
      filter: grayscale(0.3);
      transition: filter .2s ease;
    }
    .trusted-logo:hover .trusted-logo-inner { filter: grayscale(0); }
    .trusted-logo-name {
      font-size: 11px; font-weight: 600;
      color: #64748b;
      text-align: center;
    }
    .trusted-business-cta {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 14px; font-weight: 700;
      color: #7c3aed;
      text-decoration: none;
      padding: 12px 24px;
      border: 2px solid #7c3aed;
      border-radius: 12px;
      transition: background .2s ease, color .2s ease;
    }
    .trusted-business-cta:hover {
      background: #7c3aed;
      color: #fff;
    }
    @media (max-width: 640px) {
      .trusted-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; }
      .trusted-logo { padding: 8px 4px; }
      .trusted-logo-inner { height: 32px; }
      .trusted-logo-inner svg { max-width: 60px; max-height: 32px; }
    }
  `;
  document.head.appendChild(s);
})();
// ==================== LANDING SECTIONS (Phase 2) ====================
(function() {
  if (document.getElementById('landing-sections-css')) return;
  var s = document.createElement('style');
  s.id = 'landing-sections-css';
  s.textContent = `
    /* Section wrappers with subtle contrast */
    .ls-section { position: relative; padding: 60px 0; }
    .ls-section-tight { padding: 32px 0; }
    .ls-section-alt {
      background: linear-gradient(180deg, rgba(255,255,255,0.015) 0%, rgba(255,255,255,0.03) 100%);
      border-top: 1px solid rgba(255,255,255,0.04);
      border-bottom: 1px solid rgba(255,255,255,0.04);
    }

    /* ===== Category tiles ===== */
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin-top: 32px;
    }
    .cat-tile {
      position: relative;
      padding: 24px 20px;
      border-radius: 20px;
      overflow: hidden;
      cursor: pointer;
      transition: transform .25s ease, box-shadow .25s ease;
      border: 1px solid rgba(255,255,255,0.08);
      min-height: 160px;
      display: flex; flex-direction: column; justify-content: space-between;
      text-decoration: none; color: inherit;
    }
    .cat-tile::before {
      content: '';
      position: absolute; inset: 0;
      opacity: .18;
      transition: opacity .25s ease;
      background-size: cover; background-position: center;
    }
    .cat-tile:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
    .cat-tile:hover::before { opacity: .3; }
    .cat-tile > * { position: relative; z-index: 1; }
    .cat-icon {
      font-size: 32px; margin-bottom: 12px;
      display: flex; align-items: center; justify-content: center;
      width: 56px; height: 56px;
      border-radius: 14px;
      backdrop-filter: blur(8px);
      background: rgba(0,0,0,0.4);
    }
    .cat-name { font-size: 17px; font-weight: 800; color: #fff; margin-bottom: 4px; }
    .cat-desc { font-size: 12.5px; color: rgba(255,255,255,0.75); line-height: 1.4; }
    .cat-explore {
      font-size: 12px; font-weight: 700; color: #fff;
      margin-top: 12px; display: inline-flex; align-items: center; gap: 4px;
      opacity: .85;
    }
    .cat-tile:hover .cat-explore { opacity: 1; gap: 8px; }

    /* ===== Dark Why-Us panel ===== */
    .whyus-panel {
      background: linear-gradient(135deg, #0f172a 0%, #1a0b3d 100%);
      border: 1px solid rgba(168,85,247,0.2);
      border-radius: 28px;
      padding: 40px 32px;
      position: relative;
      overflow: hidden;
    }
    .whyus-panel::before {
      content: '';
      position: absolute;
      top: -50%; right: -10%;
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%);
      pointer-events: none;
    }
    .whyus-title {
      font-size: 28px; font-weight: 900; color: #fff;
      margin-bottom: 12px; line-height: 1.15;
    }
    .whyus-sub {
      font-size: 15px; color: #cbd5e1; line-height: 1.6;
      margin-bottom: 24px; max-width: 520px;
    }
    .whyus-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 28px; }
    .whyus-item {
      display: flex; align-items: center; gap: 12px;
      font-size: 14.5px; color: #e2e8f0;
    }
    .whyus-check {
      width: 28px; height: 28px; border-radius: 8px;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; color: #fff; flex-shrink: 0;
    }
    .whyus-cta {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 14px 28px; border-radius: 14px;
      background: #fff; color: #0a0a1a;
      font-weight: 800; font-size: 15px;
      text-decoration: none;
      transition: transform .2s ease, box-shadow .2s ease;
    }
    .whyus-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(255,255,255,0.2); }
    .whyus-price { font-size: 13px; color: #94a3b8; margin-top: 16px; }

    /* ===== Testimonials ===== */
    .testi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px; margin-top: 32px;
    }
    .testi-card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      padding: 24px;
      transition: transform .2s ease, border-color .2s ease;
    }
    .testi-card:hover { transform: translateY(-3px); border-color: rgba(168,85,247,0.4); }
    .testi-quote { font-size: 32px; color: #7c3aed; line-height: 1; margin-bottom: 8px; }
    .testi-text { font-size: 14px; color: #cbd5e1; line-height: 1.6; margin-bottom: 20px; }
    .testi-user { display: flex; align-items: center; gap: 12px; }
    .testi-avatar {
      width: 44px; height: 44px; border-radius: 50%;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; font-size: 15px;
      flex-shrink: 0;
    }
    .testi-name { font-size: 14px; font-weight: 700; color: #fff; }
    .testi-role { font-size: 12px; color: #94a3b8; }

    /* ===== Career paths ===== */
    .career-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px; margin-top: 32px;
    }
    .career-card {
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.08);
      cursor: pointer;
      transition: transform .25s ease, box-shadow .25s ease;
      text-decoration: none; color: inherit;
      display: block;
    }
    .career-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
    .career-img {
      height: 140px;
      background-size: cover; background-position: center;
      position: relative;
    }
    .career-img::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 100%);
    }
    .career-body { padding: 18px 20px 20px; }
    .career-name { font-size: 17px; font-weight: 800; color: #fff; margin-bottom: 8px; }
    .career-meta { display: flex; gap: 12px; font-size: 12px; color: #94a3b8; flex-wrap: wrap; }
    .career-meta span { display: inline-flex; align-items: center; gap: 4px; }
    .career-rating { color: #f59e0b; font-weight: 700; }

    /* ===== Final CTA ===== */
    .final-cta {
      background: linear-gradient(135deg, #1a0b3d 0%, #0a2e3d 100%);
      border: 1px solid rgba(168,85,247,0.25);
      border-radius: 28px;
      padding: 48px 32px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .final-cta::before {
      content: '';
      position: absolute;
      bottom: -50%; left: -10%;
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%);
      pointer-events: none;
    }
    .final-cta-title {
      font-size: 30px; font-weight: 900; color: #fff;
      margin-bottom: 12px; line-height: 1.2;
      position: relative;
    }
    .final-cta-sub {
      font-size: 15px; color: #cbd5e1; margin-bottom: 28px;
      position: relative;
    }
    .final-cta-btn {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 16px 36px; border-radius: 14px;
      background: linear-gradient(90deg, #7c3aed, #06b6d4);
      color: #fff; font-weight: 800; font-size: 15px;
      border: none; cursor: pointer;
      text-decoration: none;
      transition: transform .2s ease, box-shadow .2s ease;
      position: relative;
    }
    .final-cta-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(124,58,237,0.4); }

    /* ===== Section headers (shared) ===== */
    .ls-header { text-align: center; margin-bottom: 8px; }
    .ls-header h2 {
      font-size: 30px; font-weight: 900; color: #fff;
      margin-bottom: 8px; line-height: 1.2;
    }
    .ls-header p { font-size: 14px; color: #94a3b8; }

    /* Responsive */
    @media (max-width: 640px) {
      .whyus-panel, .final-cta { padding: 32px 20px; }
      .whyus-title, .final-cta-title { font-size: 22px; }
      .ls-header h2 { font-size: 22px; }
      .cat-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
      .cat-tile { padding: 16px 14px; min-height: 130px; }
      .cat-icon { width: 44px; height: 44px; font-size: 24px; }
      .cat-name { font-size: 14px; }
      .cat-desc { font-size: 11px; }
    }
  `;
  document.head.appendChild(s);
})();

// ==================== LANDING SECTION RENDERERS (Phase 2) ====================

// A) CATEGORY TILES
// ==================== CATEGORY MAP + LOGIC ====================
var __categoryTileMap__ = {
  ai:    { label: 'AI & Machine Learning', desc: 'LLMs, neural networks, deep learning', icon: 'fa-robot',          cats: ['AI'] },
  it:    { label: 'IT Certifications',     desc: 'CompTIA, Cisco, Microsoft, AWS',         icon: 'fa-certificate',    cats: ['Networking', 'Telecommunications'] },
  cloud: { label: 'Cloud Computing',       desc: 'AWS, Azure, GCP, Kubernetes',            icon: 'fa-cloud',          cats: ['Cloud'] },
  cyber: { label: 'Cybersecurity',         desc: 'SOC, threat detection, ethical hacking', icon: 'fa-shield-halved',  cats: ['Cybersecurity'] },
  web:   { label: 'Web Development',       desc: 'HTML, CSS, JS, React, Node.js',          icon: 'fa-code',           cats: ['Development'] },
  pm:    { label: 'Project Management',    desc: 'PMP, Agile, Scrum, PRINCE2',             icon: 'fa-diagram-project', cats: ['Business', 'Marketing', 'Leadership', 'Finance'] }
};

function __countCoursesInCategory__(tileId) {
  var tile = __categoryTileMap__[tileId];
  if (!tile || !coursesData) return 0;
  return coursesData.filter(function(c) { return tile.cats.indexOf(c.category) !== -1; }).length;
}

function renderCategoryPage(tileId, levelFilter) {
  var tile = __categoryTileMap__[tileId];
  if (!tile) { document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  renderPage('landing');
  var skel = document.getElementById('initialWhiteSkeleton'); if (skel) skel.remove(); return; }

  try { if (typeof window.__stopHeroSlideshow__ === 'function') window.__stopHeroSlideshow(); } catch(e) {}

  var matching = (coursesData || []).filter(function(c) {
    return tile.cats.indexOf(c.category) !== -1;
  }).sort(function(a, b) {
    // Sort: Bestseller (enrolledCount >= 2000) first, then by rating
    var aBest = (a.enrolledCount || 0) >= 2000 ? 1 : 0;
    var bBest = (b.enrolledCount || 0) >= 2000 ? 1 : 0;
    if (aBest !== bBest) return bBest - aBest;
    return (b.enrolledCount || 0) - (a.enrolledCount || 0);
  });

  if (levelFilter && levelFilter !== 'all') {
    matching = matching.filter(function(c) {
      return (c.level || '').toLowerCase() === levelFilter.toLowerCase();
    });
  }

  var totalInCat = (coursesData || []).filter(function(c) {
    return tile.cats.indexOf(c.category) !== -1;
  }).length;

  var h = '<div style="max-width:1280px;margin:0 auto;padding:100px 20px 60px;">';
  h += '<a onclick="window.renderPage(\'landing\')" style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;background:#1C1D1F;border:1px solid #1C1D1F;color:#FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,0.4);font-size:13px;font-weight:600;cursor:pointer;margin-bottom:24px;text-decoration:none;"><i class="fa-solid fa-arrow-left"></i> Back to Home</a>';

  // Category banner image — unique per tile
  var bannerImgs = {
    ai:    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&q=70&fit=crop',
    it:    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1600&q=70&fit=crop',
    cloud: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=1600&q=70&fit=crop',
    cyber: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&q=70&fit=crop',
    web:   'https://images.unsplash.com/photo-1547658719-da2b51169166?w=1600&q=70&fit=crop',
    pm:    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1600&q=70&fit=crop'
  };
  var bannerUrl = bannerImgs[tileId] || bannerImgs.ai;
  h += '<div style="position:relative;border-radius:24px;overflow:hidden;margin-bottom:32px;min-height:220px;background-image:url(\'' + bannerUrl + '\');background-size:cover;background-position:center;">';
  h += '<div style="position:absolute;inset:0;background:linear-gradient(135deg,rgba(10,10,26,0.75) 0%,rgba(10,10,26,0.5) 100%);"></div>';
  h += '<div style="position:relative;z-index:2;padding:36px 32px;">';
  h += '<div style="font-size:34px;font-weight:900;color:#fff;line-height:1.15;margin-bottom:8px;text-shadow:0 2px 12px rgba(0,0,0,0.5);">' + tile.label + '</div>';
  h += '<div style="font-size:15px;color:rgba(255,255,255,0.85);line-height:1.5;text-shadow:0 1px 6px rgba(0,0,0,0.5);">' + tile.desc + '</div>';
  h += '<div style="display:inline-block;margin-top:12px;font-size:13px;font-weight:700;padding:6px 14px;border-radius:999px;background:rgba(16,185,129,0.3);color:#6ee7b7;border:1px solid rgba(16,185,129,0.5);backdrop-filter:blur(8px);">' + totalInCat + ' ' + (totalInCat === 1 ? 'course' : 'courses') + ' available</div>';
  h += '</div>';
  h += '</div>';

  // Level filters
  var levels = ['all', 'Foundation', 'Associate', 'Professional', 'Expert'];
  h += '<div style="display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap;">';
  levels.forEach(function(lvl) {
    var isActive = (!levelFilter && lvl === 'all') || (levelFilter === lvl);
    var label = lvl === 'all' ? 'All Levels' : lvl;
    h += '<button onclick="window.renderCategoryPage(\'' + tileId + '\', \'' + lvl + '\')" style="padding:8px 16px;border-radius:10px;background:' + (isActive ? 'linear-gradient(90deg,#7c3aed,#06b6d4)' : 'rgba(255,255,255,0.08)') + ';border:1px solid ' + (isActive ? 'transparent' : 'rgba(255,255,255,0.15)') + ';color:' + (isActive ? '#fff' : '#e2e8f0') + ';font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">' + label + '</button>';
  });
  h += '</div>';

  // Course grid
  if (matching.length > 0) {
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">';
    matching.forEach(function(c) {
      h += (typeof renderCourseCard === 'function') ? renderCourseCard(c) : '<div style="padding:20px;background:rgba(255,255,255,0.04);border-radius:16px;">' + c.name + '</div>';
    });
    h += '</div>';
  } else {
    h += '<div style="text-align:center;padding:80px 20px;color:#94a3b8;"><i class="fa-solid fa-inbox" style="font-size:56px;color:rgba(124,58,237,0.35);margin-bottom:20px;display:block;"></i><h3 style="color:#fff;font-size:20px;margin-bottom:8px;">No courses found</h3><p>Try a different level filter or browse all categories.</p></div>';
  }

  h += '</div>';

  var root = document.getElementById('app-root');
  if (root) { root.innerHTML = h; window.scrollTo(0, 0); }
  currentPage = 'category:' + tileId;
}

window.renderCategoryPage = renderCategoryPage;
window.__countCoursesInCategory__ = __countCoursesInCategory__;
window.__categoryTileMap__ = __categoryTileMap__;
// ==================== GET CERTIFIED SECTION ====================
function renderCategoryTiles() {
  var categories = [
    { id: 'ai', name: 'AI & Machine Learning', desc: 'LLMs, neural networks, deep learning', icon: 'fa-robot',
      bg: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=60&fit=crop' },
    { id: 'it', name: 'IT Certifications', desc: 'CompTIA, Cisco, Microsoft, AWS', icon: 'fa-certificate',
      bg: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=60&fit=crop' },
    { id: 'cloud', name: 'Cloud Computing', desc: 'AWS, Azure, GCP, Kubernetes', icon: 'fa-cloud',
      bg: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&q=60&fit=crop' },
    { id: 'cyber', name: 'Cybersecurity', desc: 'SOC, threat detection, ethical hacking', icon: 'fa-shield-halved',
      bg: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=60&fit=crop' },
    { id: 'web', name: 'Web Development', desc: 'HTML, CSS, JS, React, Node.js', icon: 'fa-code',
      bg: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=600&q=60&fit=crop' },
    { id: 'pm', name: 'Project Management', desc: 'PMP, Agile, Scrum, PRINCE2', icon: 'fa-diagram-project',
      bg: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=60&fit=crop' }
  ];

  var html = '<section class="ls-section" style="background:#ffffff !important; color:#1e293b !important;">';
  html += '<div class="ls-header">';
  html += '<h2>Explore by category</h2>';
  html += '<p>Find the certification path that matches your career goals</p>';
  html += '</div>';
  html += '<div class="cat-grid">';

  categories.forEach(function(cat) {
    html += '<a class="cat-tile" href="#" onclick="event.preventDefault(); window.renderCategoryPage(\'' + cat.id + '\')" data-cat="' + cat.id + '">';
    html += '<div class="cat-tile-inner" style="background-image:url(\'' + cat.bg + '\');position:absolute;inset:0;opacity:.22;background-size:cover;background-position:center;"></div>';
    html += '<div class="cat-icon"><i class="fa-solid ' + cat.icon + '"></i></div>';
    html += '<div>';
    html += '<div class="cat-name">' + cat.name + '</div>';
    html += '<div class="cat-desc">' + cat.desc + '</div>';
    html += '<div class="cat-explore">Explore <i class="fa-solid fa-arrow-right"></i></div>';
    html += '</div>';
    html += '</a>';
  });

  html += '</div>';
  html += '</section>';
  return html;
}

// B) DARK WHY-US PANEL
function renderWhyUsPanel() {
  return `
    <section class="ls-section">
      <div class="whyus-panel">
        <h2 class="whyus-title">Reimagine your career<br>in the AI era</h2>
        <p class="whyus-sub">Future-proof your skills with obliXel Academy. Get certified in weeks, not months. Learn from industry experts and practice with real-world labs.</p>
        <div class="whyus-list">
          <div class="whyus-item"><div class="whyus-check"><i class="fa-solid fa-check"></i></div> Learn AI and emerging tech</div>
          <div class="whyus-item"><div class="whyus-check"><i class="fa-solid fa-check"></i></div> Prep for industry certifications</div>
          <div class="whyus-item"><div class="whyus-check"><i class="fa-solid fa-check"></i></div> Practice with hands-on labs</div>
          <div class="whyus-item"><div class="whyus-check"><i class="fa-solid fa-check"></i></div> Advance your career</div>
        </div>
        <a href="#certifications" class="whyus-cta">Explore Certifications <i class="fa-solid fa-arrow-right"></i></a>
        <p class="whyus-price">Starting at $15 per certification</p>
      </div>
    </section>
  `;
}

// C) TESTIMONIALS
function renderTestimonials() {
  var testis = [
    { text: 'The NCP course changed my career. Landed a network engineer role within 6 weeks of finishing.', name: 'Cris M.', role: 'Network Engineer · NCP Graduate', initials: 'CM' },
    { text: 'Best $50 I ever spent. The hands-on labs made everything click. Got my first IT job after CCP.', name: 'John D.', role: 'IT Support · CCP Graduate', initials: 'JD' },
    { text: 'The AI certification opened doors I didn\'t know existed. Now working on production ML models.', name: 'Amina K.', role: 'ML Engineer · AIP Graduate', initials: 'AK' },
    { text: 'Went from zero coding experience to building my first full-stack app in 8 weeks. The WDP course structure is unmatched.', name: 'Tendai M.', role: 'Full-Stack Developer · WDP Graduate', initials: 'TM' }
  ];

  var html = '<section class="ls-section ls-section-alt">';
  html += '<div class="ls-header">';
  html += '<h2>Join others transforming their careers</h2>';
  html += '<p>Real students, real results</p>';
  html += '</div>';
  html += '<div class="testi-grid">';

  testis.forEach(function(t) {
    html += '<div class="testi-card">';
    html += '<div class="testi-quote">❝</div>';
    html += '<p class="testi-text">' + t.text + '</p>';
    html += '<div class="testi-user">';
    html += '<div class="testi-avatar">' + t.initials + '</div>';
    html += '<div><div class="testi-name">' + t.name + '</div><div class="testi-role">' + t.role + '</div></div>';
    html += '</div>';
    html += '</div>';
  });

  html += '</div>';
  html += '</section>';
  return html;
}

// D) CAREER PATHS
function renderCareerPaths() {
  var careers = [
    { name: 'Cloud Engineer', rating: '4.7', reviews: '336K', hours: '29h', img: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=70&fit=crop' },
    { name: 'Data Scientist', rating: '4.5', reviews: '229K', hours: '47h', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=70&fit=crop' },
    { name: 'Cybersecurity Analyst', rating: '4.6', reviews: '189K', hours: '35h', img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=70&fit=crop' }
  ];

  var html = '<section class="ls-section" style="background:#ffffff !important; color:#1e293b !important;">';
  html += '<div class="ls-header">';
  html += '<h2>Ready to reimagine your career?</h2>';
  html += '<p>Get the skills and real-world experience employers want</p>';
  html += '</div>';
  html += '<div class="career-grid">';

  careers.forEach(function(c) {
    html += '<a class="career-card" href="#" onclick="event.preventDefault(); window.renderPage && window.renderPage(\'courses\')">';
    html += '<div class="career-img" style="background-image:url(\'' + c.img + '\')"></div>';
    html += '<div class="career-body">';
    html += '<div class="career-name">' + c.name + '</div>';
    html += '<div class="career-meta">';
    html += '<span class="career-rating">⭐ ' + c.rating + '</span>';
    html += '<span>(' + c.reviews + ')</span>';
    html += '<span>⏱ ' + c.hours + '</span>';
    html += '</div>';
    html += '</div>';
    html += '</a>';
  });

  html += '</div>';
  html += '</section>';
  return html;
}

// E) FINAL CTA
function renderFinalCTA() {
  return `
    <section class="ls-section">
      <div class="final-cta">
        <h2 class="final-cta-title">Ready to transform your career?</h2>
        <p class="final-cta-sub">Join 42,000+ learners already building their future with obliXel Academy</p>
        <button class="final-cta-btn" onclick="window.renderPage && window.renderPage('courses')">
          Start Learning Free <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    </section>
  `;
}

// F) UNIFIED TRUSTED-BY (merged with Global Partners — no repetition)
function renderTrustedBy() {
  var partners = [
    { name: "Google", icon: "fab fa-google", url: "https://cloud.google.com", color: "#4285F4" },
    { name: "AWS", icon: "fab fa-aws", url: "https://aws.amazon.com", color: "#FF9900" },
    
    { name: "Microsoft", icon: "fab fa-microsoft", url: "https://microsoft.com", color: "#00A4EF" },
    { name: "Cisco", icon: "fab fa-cisco", url: "https://cisco.com", color: "#1BA0D7" },
    { name: "Oracle", icon: "fas fa-database", url: "https://oracle.com", color: "#C74634" },
    { name: "IBM", icon: "fab fa-ibm", url: "https://ibm.com", color: "#052FAD" },
    { name: "Harvard", icon: "fas fa-university", url: "https://harvard.edu", color: "#A51C30" },
    { name: "MIT", icon: "fas fa-link", url: "https://mit.edu", color: "#A31F34" },
    { name: "Stanford", icon: "fas fa-robot", url: "https://stanford.edu", color: "#8C1515" }
  ];

  var html = '<section class="ls-section ls-section-alt">';
  html += '<div class="ls-header">';
  html += '<h2>Trusted by 17,000+ companies worldwide</h2>';
  html += '<p>Join professionals from the world\'s leading organizations</p>';
  html += '</div>';
  html += '<div class="trusted-grid">';

  partners.forEach(function(p) {
    var svg = (typeof __brandSvg__ === 'function') ? __brandSvg__(p.name) : '';
    var display = svg || '<i class="' + p.icon + '" style="color:' + p.color + ';font-size:28px"></i>';
    html += '<a class="trusted-logo" href="' + p.url + '" target="_blank" rel="noopener noreferrer" title="' + p.name + '">';
    html += '<div class="trusted-logo-inner">' + display + '</div>';
    html += '<span class="trusted-logo-name">' + p.name + '</span>';
    html += '</a>';
  });

  html += '</div>';
  html += '<div style="text-align:center;margin-top:32px">';
  html += '<a href="#" class="trusted-business-cta">Try obliXel for Business <i class="fa-solid fa-arrow-right"></i></a>';
  html += '</div>';
  html += '</section>';
  return html;
}

// Expose to window
window.renderCategoryTiles = renderCategoryTiles;
window.renderWhyUsPanel = renderWhyUsPanel;
window.renderTestimonials = renderTestimonials;
window.renderCareerPaths = renderCareerPaths;
window.renderFinalCTA = renderFinalCTA;
window.renderTrustedBy = renderTrustedBy;
// ==================== WHITE THEME TEST (landing-only, scoped) ====================
(function() {
  if (document.getElementById('white-theme-test')) return;
  var s = document.createElement('style');
  s.id = 'white-theme-test';
  s.textContent = `
    /* ===== WHITE THEME — ONLY applies when body.landing-mode ===== */
    body.landing-mode {
      background: #ffffff !important;
      color: #1e293b !important;
    }

    body.landing-mode nav,
    body.landing-mode header,
    body.landing-mode .navbar {
      background: #ffffff !important;
      border-bottom: 1px solid #e2e8f0 !important;
    }
    body.landing-mode nav a,
    body.landing-mode nav span,
    body.landing-mode header a,
    body.landing-mode header span {
      color: #1e293b !important;
    }

    body.landing-mode .ls-section,
    body.landing-mode section[style*='background:#0a0a1a'] { background:#0a0a1a !important; }
    body.landing-mode #obliXelLibrary { background: #0a0a1a !important; border-top: 1px solid rgba(255,255,255,0.05) !important; border-bottom: 1px solid rgba(255,255,255,0.05) !important; }
        /* Fix Ask AI Button on Landing Page */
    body.landing-mode #aiToggleBtn,
    body.landing-mode #aiWidgetButton,
    body.landing-mode .ai-fab,
    body.landing-mode [onclick*="toggleAI"],
    body.landing-mode [onclick*="openAI"] {
      background: linear-gradient(135deg, #7c3aed, #06b6d4) !important;
      color: #ffffff !important;
      border: none !important;
      box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4) !important;
    }
    
    body.landing-mode .ls-section-alt {
      background: #ffffff !important;
      border-color: #e2e8f0 !important;
    }

    body.landing-mode .ls-header h2 { color: #0f172a !important; }
    body.landing-mode .ls-header p { color: #64748b !important; }
    /* Specific override for category tiles header */
    body.landing-mode .ls-section[style*='#ffffff'] .ls-header h2 { color: #0f172a !important; }
    body.landing-mode .ls-section[style*='#ffffff'] .ls-header p { color: #64748b !important; }
    /* Ensure the icon chip is dark purple on light bg */
    .cat-icon {
      background: rgba(0,0,0,0.4) !important;
      color: #fff !important;
      border: none !important;
    }

    /* Hero text — keep readable on photos */
    body.landing-mode .hero-slideshow h1,
    body.landing-mode .hero-slideshow h2 { color: #ffffff !important; }
    body.landing-mode .hero-slideshow p { color: #e2e8f0 !important; }

    /* Course cards */
    body.landing-mode .rc-card {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    body.landing-mode .rc-card:hover {
      box-shadow: 0 12px 40px rgba(124,58,237,0.15) !important;
      border-color: #a855f7 !important;
    }
    body.landing-mode .rc-title { color: #0f172a !important; }
    body.landing-mode .rc-instructor { color: #64748b !important; }
    body.landing-mode .rc-price { color: #0f172a !important; }
    body.landing-mode .rc-price-old { color: #94a3b8 !important; }
    body.landing-mode .rc-rating { color: #475569 !important; }
    body.landing-mode .rc-meta { color: #64748b !important; }

    /* Category tiles */
    body.landing-mode .cat-tile { border: 1px solid #e2e8f0 !important; }
    body.landing-mode .cat-name { color: #0f172a !important; }
    body.landing-mode .cat-desc { color: #64748b !important; }
    body.landing-mode .cat-explore { color: #7c3aed !important; }
    body.landing-mode .cat-icon {
      background: rgba(255,255,255,0.85) !important;
      color: #7c3aed !important;
    }

    /* Testimonials */
    body.landing-mode .testi-card {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
    }
    body.landing-mode .testi-text { color: #334155 !important; }
    body.landing-mode .testi-name { color: #0f172a !important; }
    body.landing-mode .testi-role { color: #64748b !important; }

    /* Career cards */
    body.landing-mode .career-card {
      border: 1px solid #e2e8f0 !important;
      background: #ffffff !important;
    }
    body.landing-mode .career-name { color: #0f172a !important; }
    body.landing-mode .career-meta { color: #64748b !important; }

    /* Marquee */
    body.landing-mode .marquee {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
    }

    /* Existing glass becomes light on white */
    body.landing-mode .glass {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
    }

    /* Footer */
    body.landing-mode footer {
      background: #ffffff !important;
      border-top: 1px solid #e2e8f0 !important;
      color: #64748b !important;
    }
    body.landing-mode footer p { color: #64748b !important; }
    body.landing-mode footer a { color: #475569 !important; }
    body.landing-mode footer a:hover { color: #7c3aed !important; }

    /* Featured cert header */
    body.landing-mode #certifications h2 { color: #0f172a !important; }
    body.landing-mode #certifications p { color: #64748b !important; }
    body.landing-mode .glass.rounded-2xl h3 { color: #0f172a !important; }
  `;
  document.head.appendChild(s);
})();
// ==================== END WHITE THEME TEST ====================
// ==================== REDESIGNED COURSE CARDS (Phase 1) ====================
(function() {
  if (document.getElementById('redesigned-course-cards-css')) return;
  var s = document.createElement('style');
  s.id = 'redesigned-course-cards-css';
  s.textContent = `
    .rc-card {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      overflow: hidden;
      transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
      display: flex; flex-direction: column;
      height: 100%;
    }
    .rc-card:hover {
      transform: translateY(-4px);
      border-color: rgba(168,85,247,0.5);
      box-shadow: 0 12px 40px rgba(168,85,247,0.18);
    }
    .rc-thumb {
      position: relative;
      aspect-ratio: 16 / 9;
      background-size: cover;
      background-position: center;
      background-color: #1a1a2e;
      overflow: hidden;
    }
    .rc-thumb::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.65) 100%);
    }
    .rc-badges {
      position: absolute; top: 12px; left: 12px;
      display: flex; gap: 6px; z-index: 2;
    }
    .rc-badge {
      font-size: 11px; font-weight: 700;
      padding: 4px 10px; border-radius: 6px;
      letter-spacing: .3px;
      backdrop-filter: blur(8px);
    }
    .rc-badge-best { background: #fef3c7; color: #92400e; }
    .rc-badge-prem { background: #7c3aed; color: #fff; }
    .rc-icon-overlay {
      position: absolute; bottom: 12px; right: 12px;
      width: 40px; height: 40px; border-radius: 12px;
      background: rgba(0,0,0,0.55);
      backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
      color: #a855f7; font-size: 18px;
      z-index: 2;
    }
    .rc-body {
      padding: 16px 18px 18px;
      display: flex; flex-direction: column;
      flex: 1;
    }
    .rc-chips {
      display: flex; gap: 6px; margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .rc-chip {
      font-size: 11px; font-weight: 600;
      padding: 3px 10px; border-radius: 999px;
      background: rgba(168,85,247,0.12);
      color: #c4b5fd;
      border: 1px solid rgba(168,85,247,0.25);
    }
    .rc-chip-alt {
      background: rgba(6,182,212,0.12);
      color: #67e8f9;
      border: 1px solid rgba(6,182,212,0.25);
    }
    .rc-title {
      font-size: 17px; font-weight: 700;
      line-height: 1.3; color: #fff;
      margin-bottom: 6px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .rc-instructor {
      font-size: 12px; color: #94a3b8;
      margin-bottom: 10px;
    }
    .rc-rating {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; color: #cbd5e1;
      margin-bottom: 6px;
    }
    .rc-rating-stars { color: #f59e0b; font-weight: 700; }
    .rc-rating-count { color: #64748b; font-size: 12px; }
    .rc-meta {
      display: flex; gap: 14px;
      font-size: 12px; color: #94a3b8;
      margin-bottom: 14px;
      flex-wrap: wrap;
    }
    .rc-meta span { display: inline-flex; align-items: center; gap: 5px; }
    .rc-price-row {
      display: flex; align-items: baseline; gap: 8px;
      margin-bottom: 12px;
      margin-top: auto;
    }
    .rc-price { font-size: 22px; font-weight: 800; color: #fff; }
    .rc-price-old { font-size: 14px; color: #64748b; text-decoration: line-through; }
    .rc-discount {
      font-size: 11px; font-weight: 700;
      padding: 3px 8px; border-radius: 6px;
      background: rgba(16,185,129,0.15);
      color: #34d399;
      margin-left: auto;
    }
    .rc-cta-row { display: flex; gap: 8px; }
    .rc-btn-enroll {
      flex: 1;
      background: linear-gradient(90deg, #7c3aed 0%, #06b6d4 100%);
      color: #fff; font-weight: 700;
      padding: 11px 16px; border-radius: 12px;
      border: none; cursor: pointer;
      font-size: 14px;
      transition: opacity .2s ease, transform .15s ease;
    }
    .rc-btn-enroll:hover { opacity: .9; transform: translateY(-1px); }
    .rc-btn-enroll.rc-enrolled {
      background: rgba(16,185,129,0.15);
      color: #34d399;
      border: 1px solid rgba(16,185,129,0.3);
    }
    .rc-btn-share {
      width: 42px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      color: #cbd5e1;
      border-radius: 12px; cursor: pointer;
      transition: background .2s ease;
      display: flex; align-items: center; justify-content: center;
    }
    .rc-btn-share:hover { background: rgba(255,255,255,0.1); }
  `;
  document.head.appendChild(s);
})();

// ==================== COURSE CARD RENDERER (Phase 1) ====================
// ==================== COURSE THUMBNAIL SOURCES ====================
var __courseThumbnails__ = {
  'AI':                 ['https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=70&fit=crop'],
  'Data Science':       ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=70&fit=crop'],
  'Networking':         ['https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=70&fit=crop'],
  'Telecommunications': ['https://images.unsplash.com/photo-1516110833967-0b5716ca1387?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&q=70&fit=crop'],
  'Cloud':              ['https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=70&fit=crop'],
  'Cybersecurity':      ['https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=70&fit=crop'],
  'Development':        ['https://images.unsplash.com/photo-1547658719-da2b51169166?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=70&fit=crop'],
  'Business':           ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=70&fit=crop'],
  'Marketing':          ['https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=70&fit=crop'],
  'Finance':            ['https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=70&fit=crop'],
  'Leadership':         ['https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=70&fit=crop'],
  'Professional Skills':['https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=70&fit=crop'],
  'Education':          ['https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&q=70&fit=crop'],
  '_default':           ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=70&fit=crop', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=70&fit=crop']
};

function __getCourseThumbnail__(cert) {
  if (!cert) return __courseThumbnails__._default[0];
  // 1. Admin uploaded banner
  if (cert.bannerImage && cert.bannerImage.trim()) return cert.bannerImage;
  // 2. Category default (rotating by course id for variety)
  var cat = cert.category || '';
  var pool = __courseThumbnails__[cat] || __courseThumbnails__._default;
  var idx = (String(cert.id || cert.courseId || '0').split('').reduce(function(a, c) { return a + c.charCodeAt(0); }, 0)) % pool.length;
  return pool[idx];
}
// ==================== UNIQUE COURSE IMAGES (one per course) ====================
var __courseImageMap__ = {
  // Networking
  'ncp': 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=70&fit=crop',
  'one': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=70&fit=crop',
  'cnp': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=70&fit=crop',
  'sdn': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=70&fit=crop',
  'nse': 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&q=70&fit=crop',
  // Development
  'ccp': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=70&fit=crop',
  'wdp': 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=70&fit=crop',
  'jsd': 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&q=70&fit=crop',
  'rjp': 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=70&fit=crop',
  'pyw': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=70&fit=crop',
  'fsw': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=70&fit=crop',
  'adp': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=70&fit=crop',
  // AI
  'aip': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=70&fit=crop',
  'mlf': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=70&fit=crop',
  'dlp': 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=70&fit=crop',
  'nlp': 'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=800&q=70&fit=crop',
  'cvp': 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=70&fit=crop',
  'llm': 'https://images.unsplash.com/photo-1684369175809-f9642140a1bd?w=800&q=70&fit=crop',
  // Cloud
  'clp': 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=70&fit=crop',
  'aws': 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=800&q=70&fit=crop',
  'azr': 'https://images.unsplash.com/photo-1614064642639-e398cf05badb?w=800&q=70&fit=crop',
  'k8s': 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=70&fit=crop',
  'dev': 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=70&fit=crop',
  // Cybersecurity
  'oca': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=70&fit=crop',
  'ocp': 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&q=70&fit=crop',
  'oce': 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=70&fit=crop',
  'cet': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=70&fit=crop',
  'csa': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=70&fit=crop',
  'ehp': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=70&fit=crop',
  // Data Science
  'dap': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=70&fit=crop',
  'pyd': 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=800&q=70&fit=crop',
  'sqm': 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=70&fit=crop',
  'mld': 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=70&fit=crop',
  'bis': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=70&fit=crop',
  // Business & Marketing
  'bap': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=70&fit=crop',
  'dmp': 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&q=70&fit=crop',
  'fmp': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=70&fit=crop',
  'acp': 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=70&fit=crop',
  'hrp': 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&q=70&fit=crop',
  'esp': 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=70&fit=crop',
  'lcp': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=70&fit=crop',
  'pmp': 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=800&q=70&fit=crop',
  // Telecom & Engineering
  'tcp': 'https://images.unsplash.com/photo-1516110833967-0b5716ca1387?w=800&q=70&fit=crop',
  'mcp': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=70&fit=crop',
  'ecp': 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&q=70&fit=crop',
  'acp-auto': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=70&fit=crop',
  // Creative
  'gdp': 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=70&fit=crop',
  'mep': 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=70&fit=crop',
  // Support & Service
  'hsp': 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=800&q=70&fit=crop',
  'csp': 'https://images.unsplash.com/photo-1553775282-20af80779df7?w=800&q=70&fit=crop',
  // Education
  'ttp': 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=70&fit=crop',
  'ocp-core': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=70&fit=crop',
  // Default
  '_default': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=70&fit=crop'
};

function __getUniqueCourseImage__(cert) {
  if (!cert) return __courseImageMap__._default;
  // Admin uploaded banner takes priority
  if (cert.bannerImage && String(cert.bannerImage).trim()) return cert.bannerImage;
  var id = String(cert.id || cert.courseId || '').toLowerCase();
  return __courseImageMap__[id] || __courseImageMap__._default;
}
function renderCourseCard(cert) {
  if (!cert) return '';
  var enrolled = (typeof currentUser !== 'undefined' && currentUser && typeof isAlreadyEnrolled === 'function')
    ? isAlreadyEnrolled(cert.id)
    : false;

  var enrollPrice = Number(cert.enrollPrice || cert.price || cert.examPrice || 0);
  var oldPrice = 0;
  var discountPct = 0;

  var enrolledCount = Number(cert.enrolledCount || 0);
  var isBestseller = enrolledCount >= 2000;
  var isPremium = enrollPrice >= 100;

  // Stable fake rating: derived from enrollment so it never changes on reload
  var rating = 4.5 + ((enrolledCount % 5) / 10);
  var ratingText = rating.toFixed(1);
  var reviews = Math.round(enrolledCount * 0.73);

  // Thumbnail: admin bannerImage > __moduleHeaderBg > fallback gradient
  var thumb = (typeof __getUniqueCourseImage__ === 'function') ? __getUniqueCourseImage__(cert) : (cert.bannerImage || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1600&q=75&fit=crop');

  var icon = cert.icon || 'fa-certificate';
  var abbr = cert.abbreviation || (cert.id ? String(cert.id).toUpperCase() : '');
  var category = cert.category || 'Professional';
  var duration = cert.duration || '8 weeks';
  var modules = cert.totalModules || 8;

  return `
    <div class="rc-card" data-course-id="${cert.id}">
      <div class="rc-thumb" style="background-image:url('${thumb}')">
        <div class="rc-badges">
          ${isBestseller ? '<span class="rc-badge rc-badge-best">🏆 Bestseller</span>' : ''}
          ${isPremium ? '<span class="rc-badge rc-badge-prem">💎 Premium</span>' : ''}
        </div>
        <div class="rc-icon-overlay"><i class="fa-solid ${icon}"></i></div>
      </div>
      <div class="rc-body">
        <div class="rc-chips">
          ${abbr ? `<span class="rc-chip">${abbr}</span>` : ''}
          <span class="rc-chip rc-chip-alt">${category}</span>
        </div>
        <h3 class="rc-title">${escapeHtml(cert.name || 'Untitled Course')}</h3>
        <p class="rc-instructor">By obliXel Faculty</p>
        <div class="rc-rating">
          <span class="rc-rating-stars">⭐ ${ratingText}</span>
          <span class="rc-rating-count">(${reviews.toLocaleString()} ratings)</span>
        </div>
        <div class="rc-meta">
          <span><i class="fa-solid fa-users"></i> ${enrolledCount.toLocaleString()} students</span>
          <span><i class="fa-solid fa-book"></i> ${modules} modules</span>
          <span><i class="fa-solid fa-clock"></i> ${duration}</span>
        </div>
        <div class="rc-price-row">
          <span class="rc-price">${fmtPrice(enrollPrice)}</span>
          ${oldPrice > enrollPrice ? `<span class="rc-price-old">${fmtPrice(oldPrice)}</span>` : ''}
          ${discountPct > 0 ? `` : ''}
        </div>
        <div class="rc-cta-row">
          <button class="rc-btn-enroll ${enrolled ? 'rc-enrolled' : ''}"
                  onclick="event.stopPropagation(); window.handleEnrollClick('${cert.id}')">
            ${enrolled ? '📖 Continue Learning' : 'Enroll Now'}
          </button>
          <button class="rc-btn-share"
                  onclick="event.stopPropagation(); window.shareCourse('${cert.id}')"
                  title="Share this course">
            <i class="fa-solid fa-share-nodes"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}
window.renderCourseCard = renderCourseCard;
// ==================== HERO SLIDESHOW ====================

// Auto-tag course cards with background class
function __tagCourseCards() {
  try {
    var cards = document.querySelectorAll('[onclick*="renderCourseDashboard"]');
    cards.forEach(function(card) {
      var onclick = card.getAttribute('onclick') || '';
      var match = onclick.match(/renderCourseDashboard\(['"]([^'"]+)['"]\)/);
      if (match) {
        var id = match[1].toLowerCase();
        if (id === 'ncp' && !card.classList.contains('course-card-ncp')) card.classList.add('course-card-ncp');
        if (id === 'ccp' && !card.classList.contains('course-card-ccp')) card.classList.add('course-card-ccp');
        if ((id === 'clp' || id === 'oca' || id === 'ocp' || id === 'ocp-core') && !card.classList.contains('course-card-clp')) card.classList.add('course-card-clp');
      }
    });
  } catch (e) {}
}
window.__tagCourseCards = __tagCourseCards;

// Run after any render
var __origRenderPage = window.renderPage;
if (typeof __origRenderPage === 'function' && !__origRenderPage.__tagged) {
  var _wrap = function(page) {
    var r = __origRenderPage.apply(this, arguments);
    setTimeout(__tagCourseCards, 150);
    return r;
  };
  _wrap.__tagged = true;
  window.renderPage = _wrap;
}

// Also run periodically as a safety net
setInterval(__tagCourseCards, 1500);


// Kick off hero preload as soon as the script loads
try { setTimeout(function() { if (typeof window.__preloadHeroImages === 'function') window.__preloadHeroImages(); }, 0); } catch (_) {}

const __heroPhotos__ = [
  // URL - PRIMARY, always loads, education themed
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop', // students studying
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop', // laptop learning
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop', // graduation
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop', // classroom
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop', // university
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop', // books education
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1920&q=80&auto=format&fit=crop', // AI tech
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&q=80&auto=format&fit=crop'  // cybersecurity
];
const __heroPhotosLocal__ = [
  'images/hero/1.jpg','images/hero/2.jpg','images/hero/3.jpg','images/hero/4.jpg',
  'images/hero/5.jpg','images/hero/6.jpg','images/hero/7.jpg','images/hero/8.jpg'
];

const __preloadHeroImages = function() {
  try {
    var loaded = 0;
    __heroPhotos__.forEach(function(url, i) {
      var img = new Image();
      img.onload = function() {
        loaded++;
        if (i === 0) {
          // First image loaded — immediately make it visible if not already
          var first = document.querySelector('.hero-slide');
          if (first && !first.classList.contains('active')) first.classList.add('active');
        }
      };
      img.onerror = function() { console.warn('[HERO] Failed to preload', url); };
      img.src = url;
    });
    console.log('[HERO] Preloading ' + __heroPhotos__.length + ' images');
  } catch (e) { console.warn('[HERO] Preload error', e); }
};

window.__preloadHeroImages = __preloadHeroImages;

let __heroInterval__ = null;


/* __createHeroSlides__ - hero had 0 .hero-slide divs, so slideshow never ran */
/* __createHeroSlides__ replaced below */

function __startHeroSlideshow__(){ return; } // disabled

// Preload all images once page is idle so transitions are instant
function __smoothHeroSwap() {
  if (window.__heroPreloaded) return;
  window.__heroPreloaded = true;
  __heroPhotos__.forEach(function(url) {
    var img = new Image();
    img.src = url;
  });
  console.log('[HERO] Background preload started for', __heroPhotos__.length, 'images');
}

function __stopHeroSlideshow__() {
  if (__heroInterval__) {
    clearInterval(__heroInterval__);
    __heroInterval__ = null;
    console.log('[HERO] Slideshow stopped');
  }
}

window.__stopHeroSlideshow__ = __stopHeroSlideshow__;


// Course card backgrounds
(function() {
  if (document.getElementById('course-card-bg-css')) return;
  var style = document.createElement('style');
  style.id = 'course-card-bg-css';
  style.textContent = 
    '.course-card-ncp { position: relative; overflow: hidden; }' +
    '.course-card-ncp::before {' +
      'content: ""; position: absolute; inset: 0;' +
      'background-image: url("https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&q=70&fit=crop");' +
      'background-size: cover; background-position: center;' +
      'opacity: 0.18; z-index: 0; pointer-events: none;' +
    '}' +
    '.course-card-ncp > * { position: relative; z-index: 1; }' +
    '.course-card-ccp { position: relative; overflow: hidden; }' +
    '.course-card-ccp::before {' +
      'content: ""; position: absolute; inset: 0;' +
      'background-image: url("https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=70&fit=crop");' +
      'background-size: cover; background-position: center;' +
      'opacity: 0.15; z-index: 0; pointer-events: none;' +
    '}' +
    '.course-card-ccp > * { position: relative; z-index: 1; }' +
    '.course-card-clp { position: relative; overflow: hidden; }' +
    '.course-card-clp::before {' +
      'content: ""; position: absolute; inset: 0;' +
      'background-image: url("https://images.unsplash.com/photo-1544197150-2b5f6c4e8d8c?w=1200&q=70&fit=crop");' +
      'background-size: cover; background-position: center;' +
      'opacity: 0.15; z-index: 0; pointer-events: none;' +
    '}' +
    '.course-card-clp > * { position: relative; z-index: 1; }';
  document.head.appendChild(style);
// Loading spinner for success screen
(function(){
  var s = document.createElement('style');
  s.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
})();
// Library pay button hover
(function(){
  var s = document.createElement('style');
  s.textContent = '.lib-pay-btn:hover { background: #0062CC !important; }';
  document.head.appendChild(s);
})();
})();

// Hero slideshow CSS
(function() {
  // ==================== HERO FULL-BLEED OVERRIDE ====================
(function() {
  if (document.getElementById('hero-fullbleed-css')) return;
  var s = document.createElement('style');
  s.id = 'hero-fullbleed-css';
  s.textContent = `
    /* Make hero full-bleed: escape any parent max-width container */
    .hero-slideshow {
      position: relative !important;
      width: 100vw !important;
      max-width: 100vw !important;
      margin-left: calc(-50vw + 50%) !important;
      margin-right: calc(-50vw + 50%) !important;
      padding: 0 !important;
      border-radius: 0 !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
    }

    /* Slides fill 100% of hero */
    .hero-slide {
      background-size: cover !important;
      background-position: center center !important;
      background-repeat: no-repeat !important;
    }

    /* Kill parent max-width padding bleed for the hero's siblings */
    .hero-slideshow ~ * {
      /* preserve layout of next siblings */
    }

    @media (max-width: 768px) {
      .hero-slideshow {
        width: 100vw !important;
        max-width: 100vw !important;
        margin-left: calc(-50vw + 50%) !important;
        margin-right: calc(-50vw + 50%) !important;
      }
    }
  `;
  document.head.appendChild(s);
})();
if (document.getElementById('hero-slideshow-css')) return;
  var style = document.createElement('style');
  style.id = 'hero-slideshow-css';
  style.textContent = '.hero-slideshow { position: relative; }' +
    '.hero-slide { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; transition: opacity 1.2s ease-in-out; will-change: opacity; }' +
    '.hero-slide.active { opacity: 1; }' +
    '.hero-overlay { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(26,11,61,0.78) 0%, rgba(10,46,61,0.62) 50%, rgba(26,11,61,0.72) 100%); z-index: 1; }' +
    '@media (max-width: 640px) { .hero-overlay { background: linear-gradient(135deg, rgba(26,11,61,0.85) 0%, rgba(10,46,61,0.75) 100%); } }';
  document.head.appendChild(style);
// Loading spinner for success screen
(function(){
  var s = document.createElement('style');
  s.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
})();
// Library pay button hover
(function(){
  var s = document.createElement('style');
  s.textContent = '.lib-pay-btn:hover { background: #0062CC !important; }';
  document.head.appendChild(s);
})();
})();

// ==================== OBLIXEL LIBRARY (STOREFRONT) ====================
function renderLibrarySection() {
  const allBooks = libraryBooksData || [];
  if (allBooks.length === 0) return '';
  const books = allBooks.slice(0, 8); // Show 8 on landing

  // Dark background wrapper
  var h = '<section id="obliXelLibrary" style="padding:60px 0;">';
  h += '<div class="max-w-7xl mx-auto px-4">';

  // Header
  h += '<div style="text-align:center;margin-bottom:40px;">';
  h += '<h2 style="font-size:32px;font-weight:900;color:#fff;margin-bottom:8px;">📚 The obliXel Library</h2>';
  h += '<p style="font-size:15px;color:#94a3b8;">Read exclusive guides, books, and resources. Free for enrolled students, or buy individually.</p>';
  h += '</div>';

  // Books Grid
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(220px, 1fr));gap:24px;">';

  books.forEach(function(book) {
    var isFree = book.price === 0;
    var priceTag = isFree ? 'FREE' : '$' + book.price.toFixed(2);
    var priceColor = isFree ? '#10b981' : '#a855f7';
    var cover = book.thumbnailFileId ? ('/api/library/file/' + book.thumbnailFileId) : (book.thumbnail || book.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=70&fit=crop');

    h += '<div style="background:#0f172a;border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden;">';
    h += '<div style="height:280px;background-image:url(' + String.fromCharCode(39) + cover + String.fromCharCode(39) + ');background-size:cover;background-position:center;position:relative;">';
    h += '<div style="position:absolute;bottom:0;left:0;right:0;height:100px;background:linear-gradient(transparent, #0f172a);"></div>';
    h += '</div>';
    h += '<div style="padding:16px;">';
    h += '<div style="font-size:11px;font-weight:700;color:#a855f7;text-transform:uppercase;margin-bottom:4px;">' + ((book.fileType === 'template' ? '📁' : book.fileType === 'legal' ? '⚖️' : book.fileType === 'pdf' ? '📄' : '📚') + ' ' + (book.fileType || 'Book').charAt(0).toUpperCase() + (book.fileType || 'Book').slice(1) + ' · ' + (book.category || 'General')) + '</div>';
    h += '<div style="font-size:16px;font-weight:800;color:#fff;line-height:1.2;margin-bottom:4px;">' + (book.title || 'Untitled') + '</div>';
    h += '<div style="font-size:12px;color:#94a3b8;margin-bottom:12px;">By ' + (book.author || 'obliXel') + (book.fileSize ? ' · ' + book.fileSize : '') + '</div>';
    h += '<button data-lib-id="' + book._id + '" style="width:100%;padding:10px;border-radius:10px;background:' + priceColor + ';color:#fff;font-weight:700;font-size:13px;border:none;cursor:pointer;">';
    var isPurchased = (window._userLibraryPurchases || []).indexOf(book._id) !== -1;
    if (isPurchased) { h += '⬇️ Download'; } else if (isFree) { h += '📖 Read Free'; } else { h += '🛒 Buy ' + priceTag; }
    h += '</button>';
    h += '</div></div>';
  });

  h += '</div>';

  // See More Button
  h += '<div style="text-align:center;margin-top:40px;">';
  h += '<button onclick="window.renderPage(' + String.fromCharCode(39) + 'library' + String.fromCharCode(39) + ')" style="padding:14px 32px;border-radius:12px;background:linear-gradient(90deg,#7c3aed,#06b6d4);color:#fff;font-weight:700;font-size:15px;border:none;cursor:pointer;">📚 See more books →</button>';
  h += '</div>';

  h += '</div></section>';
  return h;
}

// Temporary checkout handler (Phase 3 will add Linkwa)
window.openBookCheckout = function(bookId, priceTag) {
  if (priceTag === 'FREE') {
    window.location.href = '/api/library/' + bookId + '/read'; // Placeholder for PDF view
  } else {
    showToast('Payment gateway coming soon for ' + priceTag, 'info');
    // TODO: Call /api/payments/initiate with type: 'book'
  }
};


function renderLandingPage() {
  if (window.location.pathname === '/library' && !window.__allowLeaveLibrary) { if (typeof renderPage === 'function') { renderPage('library'); } return; }
  // __noLandingFlashGuard2__
  if (localStorage.getItem('auth_token')) { if (typeof renderPage === 'function') { renderPage('dashboard'); } return; }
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
    coursesHtml = ''; // No skeleton - real cards only, no fake boxes
  } else {
    coursesHtml = featuredCourses.map(renderCourseCard).join('');
  }

  root.innerHTML = `
    <div class="max-w-7xl mx-auto">
      <!-- HERO SECTION (Instant Gradient Background, No Images Yet) -->
      <section class="hero-slideshow relative min-h-[80vh] flex items-center overflow-hidden" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
        <div class="hero-overlay" style="background: transparent !important;"></div>
        <div class="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6">
          <div class="max-w-2xl" data-aos="fade-right">
            <p class="uppercase tracking-[6px] text-cyan-400 text-sm mb-5">Future Of Professional Certification</p>
            <h1 class="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight" style="text-shadow: 0 2px 20px rgba(0,0,0,0.5); color:#fff;">Build Your <span class="gradient-text">Global Skills</span></h1>
            <p class="mt-4 sm:mt-6 text-gray-200 text-sm sm:text-base lg:text-lg" style="text-shadow: 0 1px 8px rgba(0,0,0,0.4);">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>
            <div class="flex gap-3 sm:gap-5 mt-6 sm:mt-10"><button id="landingStartBtn" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-5 sm:px-8 py-2 sm:py-4 rounded-2xl font-bold text-sm sm:text-base glow">Start Learning</button><button id="landingExploreBtn" style="background:#FFFFFF;color:#000000;border:2px solid #FFFFFF;padding:12px 24px;border-radius:16px;font-weight:800;font-size:14px;cursor:pointer;" onmouseover="this.style.background='#F3F4F6';this.style.transform='translateY(-2px)';" onmouseout="this.style.background='#FFFFFF';this.style.transform='translateY(0)';">Explore</button></div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mt-8 sm:mt-12 max-w-2xl"><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">42,000+</h2><p class="text-gray-300 text-xs sm:text-sm">Students</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">200+</h2><p class="text-gray-300 text-xs sm:text-sm">Certifications</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">98%</h2><p class="text-gray-300 text-xs sm:text-sm">Success</p></div><div><h2 class="text-3xl sm:text-4xl font-black gradient-text">40+</h2><p class="text-gray-300 text-xs sm:text-sm">Countries</p></div></div>
          </div>
        </div>
      </section>
      
      ${renderCategoryTiles()}
      ${renderWhyUsPanel()}
      
      <!-- COURSES SECTION (Skeleton or Real) -->
      <section class="py-10 sm:py-16" id="certifications">
        <div class="text-center mb-6 sm:mb-12" data-aos="fade-up">
          <h2 class="text-3xl sm:text-5xl font-black">Featured <span class="gradient-text">Certifications</span></h2>
          <p class="text-gray-400 text-sm sm:text-base mt-2">Industry-recognized credentials</p>
        </div>
        <div class="courses-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          ${coursesHtml}
        </div>
        <div class="text-center mt-8 sm:mt-12">
          <button onclick="window.renderPage('courses')" class="glass px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-semibold text-sm sm:text-base">🔍 See All ${coursesData.length > 0 ? coursesData.length : '53'} Certifications →</button>
        </div>
      </section>

      ${renderTestimonials()}
      ${renderCareerPaths()}
      ${renderFinalCTA()}
      ${renderLibrarySection()}
      ${renderTrustedBy()}
      
      <footer class="border-t border-white/10 py-6 sm:py-12 mt-6 sm:mt-10"><div class="flex flex-wrap justify-center gap-3 sm:gap-6 mb-3 sm:mb-6 text-xl sm:text-2xl"><a href="https://www.facebook.com/obliXel" target="_blank" rel="noopener noreferrer" title="Facebook"><i class="fab fa-facebook"></i></a><a href="https://www.instagram.com/oblixelacademy/" target="_blank" rel="noopener noreferrer" title="Instagram"><i class="fab fa-instagram"></i></a><a href="https://www.linkedin.com/company/oblixel" target="_blank" rel="noopener noreferrer" title="LinkedIn"><i class="fab fa-linkedin"></i></a><a href="https://www.youtube.com/@oblixelacademy" target="_blank" rel="noopener noreferrer" title="YouTube"><i class="fab fa-youtube"></i></a><a href="https://www.tiktok.com/@oblixelacademy" target="_blank" rel="noopener noreferrer" title="TikTok"><i class="fab fa-tiktok"></i></a><a href="https://x.com/OblixelAcademy" target="_blank" rel="noopener noreferrer" title="X (Twitter)"><i class="fa-brands fa-x-twitter"></i></a><a href="https://wa.me/263714587259" target="_blank" rel="noopener noreferrer" title="WhatsApp"><i class="fab fa-whatsapp"></i></a></div><p class="text-center text-gray-500 text-xs sm:text-sm">© 2026 obliXel Academy — The future of professional certification</p></footer>
    </div>
  `;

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

// ==================== REGISTER PAGE ====================
function renderRegister() {
  hideAIWidget();
  const root = document.getElementById('app-root');
  root.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <a class="auth-back" onclick="window.renderPage('landing')"><i class="fa-solid fa-arrow-left"></i> Back</a>

        <div class="auth-logo">O</div>
        <div class="auth-title">Create account</div>
        <div class="auth-sub">Join thousands of students getting certified</div>

        <div id="regError" class="auth-error hidden"><i class="fa-solid fa-circle-exclamation"></i><span id="regErrorText"></span></div>

        <div class="auth-field">
          <label class="auth-label">Full name</label>
          <div class="auth-input-wrap">
            <input id="regName" type="text" class="auth-input" placeholder="Sarah Jones" autocomplete="name" autocapitalize="words" spellcheck="false">
          </div>
        </div>

        <div class="auth-field">
          <label class="auth-label">Email</label>
          <div class="auth-input-wrap">
            <input id="regEmail" type="email" class="auth-input" placeholder="you@example.com" autocomplete="email" autocapitalize="off" spellcheck="false">
          </div>
        </div>

        <div class="auth-field">
          <label class="auth-label">
            <span>Password</span>
            <span style="font-size:11px;color:var(--u-muted);text-transform:none;letter-spacing:0;">Min 5 characters</span>
          </label>
          <div class="auth-input-wrap">
            <input id="regPass" type="password" class="auth-input has-icon" placeholder="Create a password" autocomplete="new-password">
            <button id="toggleRegPass" class="auth-toggle-pass" type="button" tabindex="-1" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
          </div>
        </div>

        <button id="doRegister" class="auth-cta" style="margin-top:14px;" type="button">Create Account</button>

        <div class="auth-switch">
          Already have an account?
          <a id="switchToLogin">Sign in →</a>
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    const el = document.getElementById('regName');
    if (el) el.focus();
  }, 100);

  // Password direction fix
  const regPass = document.getElementById('regPass');
  regPass.setAttribute('dir', 'ltr');
  regPass.style.direction = 'ltr';
  regPass.style.unicodeBidi = 'normal';

  // Toggle password visibility
  let vis = false;
  document.getElementById('toggleRegPass').addEventListener('click', () => {
    vis = !vis;
    regPass.type = vis ? 'text' : 'password';
    document.getElementById('toggleRegPass').innerHTML = vis
      ? '<i class="fa-regular fa-eye-slash"></i>'
      : '<i class="fa-regular fa-eye"></i>';
  });

  // Enter key submit
  ['regName', 'regEmail', 'regPass'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); doRegisterClick(); }
    });
  });

  function showRegError(msg) {
    const box = document.getElementById('regError');
    const txt = document.getElementById('regErrorText');
    if (!box || !txt) return;
    txt.textContent = msg;
    box.classList.remove('hidden');
    const card = document.querySelector('.auth-card');
    if (card) {
      card.classList.remove('auth-shake');
      void card.offsetWidth;
      card.classList.add('auth-shake');
    }
  }

  function hideRegError() {
    const box = document.getElementById('regError');
    if (box) box.classList.add('hidden');
  }

  ['regName', 'regEmail', 'regPass'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', hideRegError);
  });

  async function doRegisterClick() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const password = regPass.value;

    hideRegError();

    if (!name || !email || !password) {
      showRegError('Please fill in all fields.');
      return;
    }
    if (name.length < 2) {
      showRegError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showRegError('Please enter a valid email address.');
      return;
    }
    if (password.length < 5) {
      showRegError('Password must be at least 5 characters.');
      return;
    }

    const btn = document.getElementById('doRegister');
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Creating account...';

    try {
      // 1. Register
      await register(name, email, password);

      // 2. Auto-login with the same credentials
      try {
        const data = await login(email, password, false);
        currentUser = data.user;

        // Load admin privileges if admin
        if (currentUser.role === 'admin') {
          try {
            const privData = await getMyAdminPrivileges();
            myAdminPrivileges = privData;
            currentUser.isMainAdmin = privData.isMainAdmin;
            currentUser.adminPrivileges = privData.privileges;
          } catch (e) { myAdminPrivileges = null; }
        }

        try {
          const enrollmentData = await getMyEnrollments();
          userEnrollmentsCache = enrollmentData.enrollments || [];
        } catch (e) { userEnrollmentsCache = []; }

        showToast(`Welcome to obliXel, ${name.split(' ')[0]}! 🎉`, 'success');
        updateAuthUI();
        updateNavbarStyle();
        await loadCourses();

        // 3. Auto-route to dashboard
        renderPage('dashboard');
        return;
      } catch (loginErr) {
        // Login after register failed — fall back to login page
        console.warn('Auto-login after register failed:', loginErr);
        showToast('Account created! Please sign in.', 'success');
        renderPage('login');
        return;
      }
    } catch (error) {
      const msg = (error && error.message) ? error.message : 'Registration failed. Please try again.';
      showRegError(msg);
      btn.disabled = false;
      btn.innerHTML = originalHTML;
    }
  }

  document.getElementById('doRegister').addEventListener('click', doRegisterClick);
  document.getElementById('switchToLogin').addEventListener('click', (e) => {
    e.preventDefault(); renderPage('login');
  });

  applyAllPasswordFixes();
}
// ==================== LOGIN PAGE ====================
function renderLogin() {
  hideAIWidget();
  const root = document.getElementById('app-root');
  root.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <a class="auth-back" onclick="window.renderPage('landing')"><i class="fa-solid fa-arrow-left"></i> Back</a>

        <div class="auth-logo">O</div>
        <div class="auth-title">Welcome back</div>
        <div class="auth-sub">Sign in to continue learning</div>

        <div id="loginError" class="auth-error hidden"><i class="fa-solid fa-circle-exclamation"></i><span id="loginErrorText"></span></div>

        <div class="auth-field">
          <label class="auth-label">Email</label>
          <div class="auth-input-wrap">
            <input id="loginEmail" name="username" type="email" class="auth-input" placeholder="you@example.com" autocomplete="username" autocapitalize="off" spellcheck="false">
          </div>
        </div>

        <div class="auth-field">
          <label class="auth-label"><span>Password</span></label>
          <div class="auth-input-wrap">
            <input id="loginPass" name="password" type="password" class="auth-input has-icon" placeholder="Your password" autocomplete="current-password">
            <button id="togglePassword" class="auth-toggle-pass" type="button" tabindex="-1" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
          </div>
          <div style="text-align:right; margin-top:8px; margin-bottom:2px;">
            <a id="forgotPasswordLink" style="font-size:13px; color:#06b6d4; cursor:pointer;">Forgot password?</a>
          </div>
        </div>
        <label class="auth-check-row">
          <input type="checkbox" id="rememberMe">
          <span>Keep me signed in</span>
        </label>

        <button id="doLogin" class="auth-cta" type="button">Sign In</button>

        <div class="auth-switch">
          New here?
          <a id="switchToRegister">Create account →</a>
        </div>
      </div>
    </div>
  `;

  // Auto-focus email
  setTimeout(() => {
    const el = document.getElementById('loginEmail');
    if (el) el.focus();
  }, 100);

  // Enter key anywhere in the form submits
  ['loginEmail', 'loginPass'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); doLoginClick(); }
    });
  });

  // Password direction fix
  const loginPass = document.getElementById('loginPass');
  loginPass.setAttribute('dir', 'ltr');
  loginPass.style.direction = 'ltr';
  loginPass.style.unicodeBidi = 'normal';

  // Toggle password visibility
  let vis = false;
  document.getElementById('togglePassword').addEventListener('click', () => {
    vis = !vis;
    loginPass.type = vis ? 'text' : 'password';
    document.getElementById('togglePassword').innerHTML = vis
      ? '<i class="fa-regular fa-eye-slash"></i>'
      : '<i class="fa-regular fa-eye"></i>';
  });

  function showLoginError(msg) {
    const box = document.getElementById('loginError');
    const txt = document.getElementById('loginErrorText');
    if (!box || !txt) return;
    txt.textContent = msg;
    box.classList.remove('hidden');
    const card = document.querySelector('.auth-card');
    if (card) {
      card.classList.remove('auth-shake');
      void card.offsetWidth; // force reflow
      card.classList.add('auth-shake');
    }
  }

  function hideLoginError() {
    const box = document.getElementById('loginError');
    if (box) box.classList.add('hidden');
  }

  // Clear error on typing
  ['loginEmail', 'loginPass'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', hideLoginError);
  });

  async function doLoginClick() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = loginPass.value;
    const rememberMe = document.getElementById('rememberMe').checked;

    hideLoginError();

    if (!email || !password) {
      showLoginError('Please enter both email and password.');
      return;
    }

    const btn = document.getElementById('doLogin');
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Signing in...';

    try {
      const data = await login(email, password, rememberMe);
      currentUser = data.user;

      if (currentUser.role === 'admin') {
        try {
          const privData = await getMyAdminPrivileges();
          myAdminPrivileges = privData;
          currentUser.isMainAdmin = privData.isMainAdmin;
          currentUser.adminPrivileges = privData.privileges;
        } catch (e) { myAdminPrivileges = null; }
      }

      try {
        const enrollmentData = await getMyEnrollments();
        userEnrollmentsCache = enrollmentData.enrollments || [];
      } catch (e) { userEnrollmentsCache = []; }

      showToast(`Welcome back, ${(currentUser.name || '').split(' ')[0]}!`, 'success');
      updateAuthUI();
      updateNavbarStyle();
      await loadCourses();

      // Honor returnTo (deeplink back to enroll)
      const __ret = __consumeReturnTo__();
      if (__ret && __ret.action === 'enroll' && __ret.courseId) {
        console.log('[RETURN-TO] resuming enroll for', __ret.courseId);
        document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  document.body.classList.add('landing-mode');
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  renderPage('landing');
  var skel = document.getElementById('initialWhiteSkeleton'); if (skel) skel.remove();
        setTimeout(() => {
          if (typeof window.handleEnrollClick === 'function') window.handleEnrollClick(__ret.courseId);
        }, 250);
        return;
      }

      // Auto-route to dashboard
      renderPage('dashboard');
    } catch (error) {
      const msg = (error && error.message) ? error.message : 'Login failed. Check your email and password.';
      showLoginError(msg);
      btn.disabled = false;
      btn.innerHTML = originalHTML;
      loginPass.focus();
      loginPass.select();
    }
  }

    document.getElementById('doLogin').addEventListener('click', doLoginClick);
  
  // Auto-submit on Enter key for email and password
  var _emailInput = document.getElementById('loginEmail');
  var _passInput = document.getElementById('loginPass');
  
  if (_emailInput) {
    _emailInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doLoginClick(); }
    });
  }
  if (_passInput) {
    _passInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doLoginClick(); }
    });
  }
  
  // Auto-submit on Enter key in email or password fields
  var emailInput = document.getElementById('loginEmail');
  var passInput = document.getElementById('loginPassword'); // check the exact ID
  
  if (emailInput) {
    emailInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doLoginClick(); }
    });
  }
  if (passInput) {
    passInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doLoginClick(); }
    });
  }

  document.getElementById('switchToRegister').addEventListener('click', (e) => {
    e.preventDefault(); renderPage('register');
  });

  (document.getElementById('forgotPasswordLink') || { addEventListener: function(){} }).addEventListener('click', (e) => {
    e.preventDefault();
    if (typeof window.openForgotPassword === 'function') {
      window.openForgotPassword();
    } else {
      showToast('Reset modal not loaded — refresh the page', 'error');
    }
  });

  applyAllPasswordFixes();
}
// ==================== DASHBOARD PAGE ====================
// ==================== DASHBOARD v15 (Sidebar + Next Step) ====================

// ==================== MOBILE BOTTOM NAV ====================
// ==================== ADMIN MOBILE BOTTOM NAV ====================
function renderAdminMobileNav(activeTab) {
  var tabs = [
    { id: 'overview',    icon: 'fa-chart-pie', label: 'Overview' },
    { id: 'users',       icon: 'fa-users',     label: 'Users' },
    { id: 'courses',     icon: 'fa-book',      label: 'Courses' },
    { id: 'vouchers',    icon: 'fa-ticket',    label: 'Vouchers' },
    { id: 'certificates',icon: 'fa-certificate', label: 'Certs' },
    { id: 'library',     icon: 'fa-book',      label: 'Library' },
    { id: 'analytics',   icon: 'fa-chart-line', label: 'Analytics' },
    { id: 'settings',    icon: 'fa-gear',      label: 'Settings' }
  ];

  var h = '<nav id="adminMobileNav" style="position:fixed;bottom:0;left:0;right:0;height:64px;background:#0f172a;border-top:1px solid rgba(255,255,255,0.1);z-index:9999;display:flex;align-items:center;overflow-x:auto;padding:0 8px;scrollbar-width:none;">';
  
  tabs.forEach(function(t) {
    var isActive = t.id === activeTab;
    var color = isActive ? '#a855f7' : '#64748b';
    var bg = isActive ? 'rgba(168,85,247,0.1)' : 'transparent';
    
    h += '<a onclick="window.switchAdminTab(\'' + t.id + '\')" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:70px;cursor:pointer;text-decoration:none;color:' + color + ';background:' + bg + ';border-radius:10px;padding:8px 4px;">';
    h += '<i class="fa-solid ' + t.icon + '" style="font-size:18px;pointer-events:none;"></i>';
    h += '<span style="font-size:10px;font-weight:600;pointer-events:none;white-space:nowrap;">' + t.label + '</span>';
    h += '</a>';
  });
  h += '</nav>';

  var existing = document.getElementById('adminMobileNav');
  if (existing) existing.remove();
  document.body.insertAdjacentHTML('beforeend', h);
}
window.renderAdminMobileNav = renderAdminMobileNav;

// The switchAdminTab function (will be used by the nav)


function renderMobileBottomNav(activeTab) {
  var tabs = [
    { id: 'dashboard',    route: 'dashboard',    icon: 'fa-house', label: 'Home' },
    { id: 'courses',      route: 'courses',      icon: 'fa-book',  label: 'Courses' },
    { id: 'certificates', route: 'certificates', icon: 'fa-award', label: 'Certs' },
    { id: 'community',    route: 'community',    icon: 'fa-users', label: 'Social' },
    { id: 'profile',      route: 'profile',      icon: 'fa-user',  label: 'Me' }
  ];

  if (currentUser && (currentUser.role === 'admin' || currentUser.isMainAdmin)) {
    tabs.push({ id: 'admin', route: 'admin', icon: 'fa-crown', label: 'Admin' });
  }

  var h = '<nav id="mobileBottomNav" style="display:none;position:fixed;bottom:0;left:0;right:0;height:64px;background:#0f172a;border-top:1px solid rgba(255,255,255,0.1);z-index:9999;justify-content:space-around;align-items:center;padding:0 8px;">';
  
  tabs.forEach(function(t) {
    var isActive = t.id === activeTab;
    var color = isActive ? '#a855f7' : '#64748b';
    // Use inline onclick directly on the A tag
    h += '<a onclick="window.renderPage(' + String.fromCharCode(39) + t.route + String.fromCharCode(39) + ')" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;flex:1;cursor:pointer;text-decoration:none;color:' + color + ';">';
    h += '<i class="fa-solid ' + t.icon + '" style="font-size:18px;pointer-events:none;"></i>';
    h += '<span style="font-size:10px;font-weight:600;pointer-events:none;">' + t.label + '</span>';
    h += '</a>';
  });
  h += '</nav>';

  var existing = document.getElementById('mobileBottomNav');
  if (existing) existing.remove();
  document.body.insertAdjacentHTML('beforeend', h);

  if (window.innerWidth <= 768) {
    document.getElementById('mobileBottomNav').style.display = 'flex';
  }
}
window.renderMobileBottomNav = renderMobileBottomNav;

window.addEventListener('resize', function() {
  var nav = document.getElementById('mobileBottomNav');
  if (nav) {
    nav.style.display = window.innerWidth <= 768 ? 'flex' : 'none';
  }
});

async function renderDashboard() {
  if (typeof renderMobileBottomNav === 'function') renderMobileBottomNav('dashboard');
  if (!currentUser) { renderPage('login'); return; }
  hideAIWidget();
  document.body.classList.remove('landing-mode');
  
  const root = document.getElementById('app-root');
  root.innerHTML = '<div style="position:fixed;inset:0;z-index:100000;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;margin:0;padding:0;padding-bottom:80px;box-sizing:border-box;text-align:center;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;text-align:center;width:100%;">Loading your dashboard...</div></div>';

  try {
    const profileData = await getUserProfile();
    const user = profileData.user;
    const stats = profileData.stats;
    const enrollmentsData = profileData.enrollments || [];
    
    // Filter out completed courses for "Recommended"
    const enrolledIds = enrollmentsData.map(e => e.courseId);
    const recommended = (coursesData || []).filter(c => !enrolledIds.includes(c.id)).slice(0, 10);

    var skel = document.getElementById('initialSkeleton');
    if (skel) skel.remove();
    let h = '<div class="user-shell">';
    h += renderUserSidebar('dashboard');
    h += '<main style="min-width:0"><div class="user-content">';

    // --- HERO HEADER ---
    const firstName = (user.name || 'Learner').split(' ')[0];
    const streak = user.streak || 0;
    h += '<div style="margin-bottom:30px;">';
    h += '<div style="font-size:28px;font-weight:800;color:#fff;margin-bottom:8px;">Good evening, ' + firstName + ' 👋</div>';
    h += '<div style="display:flex;gap:12px;font-size:13px;color:#94a3b8;font-weight:600;">';
    h += '<span>🔥 ' + streak + '-day streak</span>';
    h += '<span>·</span>';
    h += '<span>🏅 Level ' + (user.level || 1) + '</span>';
    h += '</div>';
    h += '</div>';

        // --- CONTINUE LEARNING - ALL COURSES YOU ARE DOING - GO RIGHT ON MOBILE ---
    if (enrollmentsData.length > 0) {
      h += '<div style="margin-bottom:32px;">';
      h += '<h2 style="font-size:20px;font-weight:800;color:#fff;margin-bottom:16px;">Continue Learning</h2>';
      h += '<div class="continue-row" style="display:flex;overflow-x:auto;gap:16px;padding-bottom:12px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;">';
      enrollmentsData.forEach(function(active){
        var courseInfo = (coursesData || []).find(function(c){ return c.id === active.courseId; }) || {};
        var pct2 = active.progress || 0;
        var img2 = courseInfo.bannerImage || __courseImageMap__[active.courseId] || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80&fit=crop';
        h += '<div onclick="window.renderCourseDashboard(\'' + active.courseId + '\')" style="min-width:300px;max-width:300px;flex-shrink:0;scroll-snap-align:start;border-radius:24px;overflow:hidden;cursor:pointer;border:1px solid rgba(255,255,255,0.1);background:#0f172a;">';
        h += '<div style="height:170px;background-image:url(' + String.fromCharCode(39) + img2 + String.fromCharCode(39) + ');background-size:cover;background-position:center;"></div>';
        h += '<div style="padding:20px;">';
        h += '<div style="font-size:12px;font-weight:700;color:#a855f7;text-transform:uppercase;margin-bottom:8px;">' + (courseInfo.category || 'Course') + '</div>';
        h += '<div style="font-size:18px;font-weight:900;color:#fff;line-height:1.2;margin-bottom:12px;">' + (active.courseName || courseInfo.name || 'Course') + '</div>';
        h += '<div style="display:flex;justify-content:space-between;font-size:13px;color:#cbd5e1;font-weight:600;margin-bottom:8px;"><span>' + (active.moduleProgress?.completedCount || 0) + ' / ' + (active.moduleProgress?.totalModules || 15) + ' modules complete</span><span style="color:#a855f7;">' + pct2 + '%</span></div>';
        h += '<div style="height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden;margin-bottom:16px;"><div style="height:100%;width:' + pct2 + '%;background:linear-gradient(90deg,#7c3aed,#06b6d4);border-radius:4px;"></div></div>';
        h += '<button style="padding:10px 20px;border-radius:12px;background:linear-gradient(90deg,#7c3aed,#06b6d4);color:#fff;font-weight:700;font-size:14px;border:none;cursor:pointer;">Continue Learning →</button>';
        h += '</div></div>';
      });
      h += '</div></div>';
    }// --- RECOMMENDED FOR YOU ---
    if (recommended.length > 0) {
      h += '<div style="margin-bottom:40px;">';
      h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">';
      h += '<h2 style="font-size:20px;font-weight:800;color:#fff;margin:0;">Recommended for You</h2>';
      h += '<a onclick="window.renderPage(\'courses\')" style="color:#a855f7;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;">See all →</a>';
      h += '</div>';
      
      h += '<div class="rec-row" style="display:flex;overflow-x:auto;gap:20px;padding-bottom:12px;scrollbar-width:none;-ms-overflow-style:none;">';
      recommended.forEach(c => {
        h += '<div class="rec-card-wrap" style="min-width:280px;max-width:280px;flex-shrink:0;scroll-snap-align:start;">' + renderCourseCard(c) + '</div>';
      });
      h += '</div></div>';
    }

    // --- ACHIEVEMENTS ---
    h += '<div class="u-panel">';
    h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-trophy"></i> Achievements</div></div>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:16px;">';
    // Hardcoded achievements for now, can be expanded later
    h += '<div style="text-align:center;padding:16px;background:rgba(255,255,255,0.03);border-radius:12px;"><div style="font-size:32px;margin-bottom:8px;">🔥</div><div style="font-size:12px;font-weight:700;color:#fff;">7-day streak</div></div>';
    h += '<div style="text-align:center;padding:16px;background:rgba(255,255,255,0.03);border-radius:12px;"><div style="font-size:32px;margin-bottom:8px;">📚</div><div style="font-size:12px;font-weight:700;color:#fff;">First Course</div></div>';
    h += '</div></div>';

    h += '</div></main></div>';
    root.innerHTML = h;

  } catch (error) {
    var msg = (error.message || '').toLowerCase();
    var isOffline = msg.includes('failed to fetch') || msg.includes('no internet') || msg.includes('networkerror');
    
    var html = '<div style="padding:60px 20px;text-align:center;max-width:400px;margin:40px auto;">';
    html += '<div style="font-size:64px;margin-bottom:20px;">' + (isOffline ? '📡' : '⚠️') + '</div>';
    html += '<h2 style="color:#fff;font-size:22px;margin-bottom:12px;">' + (isOffline ? 'No Internet Connection' : 'Something went wrong') + '</h2>';
    html += '<p style="color:#94a3b8;font-size:14px;line-height:1.6;margin-bottom:24px;">' + (isOffline ? 'Please check your network connection and try again.' : 'We could not load your dashboard. Please try again.') + '</p>';
    html += '<button onclick="location.reload()" style="padding:12px 28px;background:linear-gradient(90deg,#7c3aed,#06b6d4);color:#fff;border:none;border-radius:10px;font-weight:700;cursor:pointer;font-size:14px;margin-right:8px;">🔄 Retry</button>';
    html += '<button onclick="renderPage(\'landing\')" style="padding:12px 28px;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:10px;font-weight:700;cursor:pointer;font-size:14px;">← Home</button>';
    html += '</div>';
    
    root.innerHTML = html;
  }
}

// ==================== SHARED SIDEBAR + MOBILE TABS ====================
function renderUserSidebar(active) {
  const isAdmin = currentUser && (currentUser.role === 'admin' || currentUser.isMainAdmin);
  const tabs = [
    { id: 'home',         route: 'dashboard',    icon: 'fa-house',         label: 'Home' },
    { id: 'courses',      route: 'courses',      icon: 'fa-book-open',     label: 'Courses' },
    { id: 'certificates', route: 'certificates', icon: 'fa-certificate',   label: 'Certificates' },
    { id: 'community',    route: 'community',    icon: 'fa-users',         label: 'Community' },
    { id: 'profile',      route: 'profile',      icon: 'fa-user',          label: 'Me' }
  ];

  let h = '<aside class="user-sidebar">';
  h += '<div class="user-sidebar-brand">';
  h += '<div class="user-sidebar-brand-title">obliXel Academy</div>';
  h += '<div class="user-sidebar-brand-sub">' + escapeHtml((currentUser && currentUser.name) || 'Student') + '</div>';
  h += '</div>';
  h += '<div class="user-nav-section">Menu</div>';
  tabs.forEach(t => {
    // Use inline onclick directly
    h += '<div class="user-nav-item' + (t.id === active ? ' active' : '') + '" onclick="window.renderPage(' + "'" + t.route + "'" + ')" style="cursor:pointer;">';
    h += '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + '</span>';
    h += '</div>';
  });
  h += '<div style="flex:1"></div>';
  if (isAdmin) {
    h += '<div class="user-nav-section">Admin</div>';
    h += '<div class="user-nav-item" onclick="window.renderPage(' + "'admin'" + ')" style="cursor:pointer;"><i class="fa-solid fa-crown"></i><span>Admin Console</span></div>';
  }
  h += '<div class="user-nav-section">Account</div>';
  h += '<div class="user-nav-item" onclick="window.logout && window.logout()" style="cursor:pointer;"><i class="fa-solid fa-right-from-bracket"></i><span>Logout</span></div>';
  h += '</aside>';
  return h;
}

function renderUserMobileTabs(active) {
  const isAdmin = currentUser && currentUser.role === 'admin';
  const tabs = [
    { id: 'home',         icon: 'fa-house',         label: 'Home' },
    { id: 'courses',      icon: 'fa-book-open',     label: 'Courses' },
    { id: 'certificates', icon: 'fa-certificate',   label: 'Certs' },
    { id: 'community',    icon: 'fa-users',         label: 'Social' },
    { id: 'profile',      icon: 'fa-user',          label: 'Me' }
  ];
  if (isAdmin) {
    tabs.push({ id: 'admin', icon: 'fa-crown', label: 'Admin', className: 'admin-tab' });
  }
  let h = '<nav class="user-mobile-tabs">';
  tabs.forEach(t => {
    h += '<button class="user-mobile-tab' + (t.id === active ? ' active' : '') + (t.className ? ' ' + t.className : '') + '" data-user-nav="' + t.id + '">';
    h += '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + '</span>';
    h += '</button>';
  });
  h += '</nav>';
  return h;
}

function wireUserNav() {
  document.querySelectorAll('[data-user-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const target = el.getAttribute('data-user-nav');
      if (target === 'home') renderPage('dashboard');
      else if (target === 'courses') renderPage('courses');
      else if (target === 'certificates') renderPage('certificates');
      else if (target === 'community') renderPage('community');
      else if (target === 'profile') renderPage('profile');
      else if (target === 'admin') renderPage('admin');
    });
  });
}
window.renderUserSidebar = renderUserSidebar;
window.renderUserMobileTabs = renderUserMobileTabs;
window.wireUserNav = wireUserNav;
// ==================== LEGAL NAME MODAL ====================
window.showLegalNameModal = function() {
  const existingFirstName = currentUser.firstName || '';
  const existingLastName = currentUser.lastName || '';
  const existingIdNumber = currentUser.idNumber || '';
  const existingPhone = currentUser.phone || '';
  const existingCountry = currentUser.country || 'Zimbabwe';
  
  const modal = document.createElement('div');
  modal.id = 'legalNameModal';
  modal.className = 'fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4';
  modal.style.backdropFilter = 'blur(4px)';
  modal.innerHTML = `
    <div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div class="sticky top-0 bg-gradient-to-r from-green-600 to-emerald-500 px-6 py-4 flex justify-between items-center rounded-t-3xl">
        <h2 class="text-xl font-bold"><i class="fa-solid fa-id-card mr-2"></i> Legal Name for Certificates</h2>
        <button onclick="closeModal('legalNameModal')" class="text-white/80 hover:text-white text-2xl">&times;</button>
      </div>
      <div class="p-6">
        <p class="text-sm text-gray-400 mb-4">This name will appear on all your certificates. Please enter your legal full name exactly as you want it displayed.</p>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">First Name *</label>
            <input type="text" id="legalFirstName" value="${escapeHtml(existingFirstName)}" placeholder="e.g., John" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-green-400 transition" autocomplete="off">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Last Name *</label>
            <input type="text" id="legalLastName" value="${escapeHtml(existingLastName)}" placeholder="e.g., Doe" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-green-400 transition" autocomplete="off">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">ID Number (optional)</label>
            <input type="text" id="legalIdNumber" value="${escapeHtml(existingIdNumber)}" placeholder="e.g., 00-1234567X00" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-green-400 transition" autocomplete="off">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Phone Number (optional)</label>
            <input type="text" id="legalPhone" value="${escapeHtml(existingPhone)}" placeholder="e.g., +263771234567" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-green-400 transition" autocomplete="off">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Country (optional)</label>
            <select id="legalCountry" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-green-400 transition">
              <option value="Zimbabwe" ${existingCountry === 'Zimbabwe' ? 'selected' : ''}>Zimbabwe</option>
              <option value="South Africa" ${existingCountry === 'South Africa' ? 'selected' : ''}>South Africa</option>
              <option value="Botswana" ${existingCountry === 'Botswana' ? 'selected' : ''}>Botswana</option>
              <option value="Zambia" ${existingCountry === 'Zambia' ? 'selected' : ''}>Zambia</option>
              <option value="Malawi" ${existingCountry === 'Malawi' ? 'selected' : ''}>Malawi</option>
              <option value="Mozambique" ${existingCountry === 'Mozambique' ? 'selected' : ''}>Mozambique</option>
              <option value="Namibia" ${existingCountry === 'Namibia' ? 'selected' : ''}>Namibia</option>
              <option value="Kenya" ${existingCountry === 'Kenya' ? 'selected' : ''}>Kenya</option>
              <option value="Nigeria" ${existingCountry === 'Nigeria' ? 'selected' : ''}>Nigeria</option>
              <option value="Ghana" ${existingCountry === 'Ghana' ? 'selected' : ''}>Ghana</option>
              <option value="United Kingdom" ${existingCountry === 'United Kingdom' ? 'selected' : ''}>United Kingdom</option>
              <option value="United States" ${existingCountry === 'United States' ? 'selected' : ''}>United States</option>
              <option value="Other" ${existingCountry === 'Other' ? 'selected' : ''}>Other</option>
            </select>
          </div>
          <div class="pt-4 flex gap-3">
            <button onclick="window.saveLegalName()" class="flex-1 bg-green-600 hover:bg-green-500 py-3 rounded-xl font-bold transition">💾 Save Legal Name</button>
            <button onclick="closeModal('legalNameModal')" class="flex-1 glass py-3 rounded-xl font-bold">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
};

window.saveLegalName = async function() {
  const firstName = document.getElementById('legalFirstName')?.value?.trim();
  const lastName = document.getElementById('legalLastName')?.value?.trim();
  const idNumber = document.getElementById('legalIdNumber')?.value?.trim() || '';
  const phone = document.getElementById('legalPhone')?.value?.trim() || '';
  const country = document.getElementById('legalCountry')?.value || '';
  
  if (!firstName || !lastName) {
    showToast('First name and last name are required', 'error');
    return;
  }
  
  try {
    const result = await updateLegalName(firstName, lastName, idNumber, phone, country);
    if (result.success) {
      currentUser.firstName = firstName;
      currentUser.lastName = lastName;
      currentUser.fullName = `${firstName} ${lastName}`;
      currentUser.hasProvidedLegalName = true;
      currentUser.idNumber = idNumber;
      currentUser.phone = phone;
      currentUser.country = country;
      closeModal('legalNameModal');
      showToast('Legal name saved! This will appear on your certificates.', 'success');
      // Re-render dashboard to hide the banner
      renderDashboard();
    }
  } catch (error) {
    if (error.contactSupport || (error.message && error.message.toLowerCase().includes("locked"))) {
      showToast("Legal name is locked. Opening WhatsApp support...", "info");
      var msg = "Hi obliXel support, I need to change my legal name for certificates."
        + "\n\nAccount email: " + (currentUser.email || "")
        + "\nCurrent name: " + (currentUser.firstName || "") + " " + (currentUser.lastName || "");
      setTimeout(function() {
        window.open("https://wa.me/263714587259?text=" + encodeURIComponent(msg), "_blank");
      }, 800);
      return;
    }
    showToast("Failed to save: " + error.message, "error");
  }
};

// ==================== EXAM START WITH LEGAL NAME CHECK ====================
window.startExamCheck = async function(courseId) {
  if (!currentUser) { renderPage('login'); return; }
  
  try {
    const nameStatus = await checkLegalNameStatus();
    if (!nameStatus.hasProvidedLegalName || !nameStatus.firstName || !nameStatus.lastName) {
      showToast('Please provide your legal full name before taking the exam', 'warning');
      window.showLegalNameModal();
      return;
    }
    window.startExam(courseId);
  } catch (error) {
    window.startExam(courseId);
  }
};

// ==================== COURSES PAGE ====================
// ==================== COURSES v15 (Shell + Filters) ====================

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
    window.renderCoursesGrid = renderCoursesGrid;
    window.__adminUserCourseState = {
      filter: 'all',
      search: '',
      categories
    };

    var skel = document.getElementById('initialSkeleton');
    if (skel) skel.remove();

    // NO USER SHELL OR SIDEBAR!
    var __darkC = (typeof window !== 'undefined' && window.__oblixelIsDarkCourses);
    var __wrapBg = __darkC ? '#0f172a' : '#FFFFFF';
    var __panelBg = __darkC ? '#1e293b' : '#FFFFFF';
    var __inputBg = __darkC ? '#0f172a' : '#F9FAFB';
    var __txt = __darkC ? '#ffffff' : '#1C1D1F';
    var __subTxt = __darkC ? '#94a3b8' : '#6A6F73';
    let h = '<div style="max-width:1280px;margin:0 auto;padding:100px 16px 60px;background:' + __wrapBg + ';min-height:100vh;box-sizing:border-box;">';
    
    // Clean Back Button
    h += '<a onclick="window.renderPage(\'landing\')" class="back-to-home-btn"><i class="fa-solid fa-arrow-left"></i> Back to Home</a>';
    
    h += '<div style="margin-bottom:20px;">';
    h += '<div class="u-hero-stats"><span class="u-hero-stat"><i class="fa-solid fa-book"></i> ' + coursesData.length + ' certifications available</span></div>';
    h += '</div>';

    // Search + filters
    h += '<div class="u-panel" style="margin-bottom:16px;padding:14px 16px;background:' + __panelBg + ';border:1px solid ' + (__darkC ? 'rgba(255,255,255,0.1)' : '#E5E7EB') + ';border-radius:12px;">';
    h += '<div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;">';
    h += '<input type="text" id="courseSearchInput" placeholder="Search courses..." style="flex:1;min-width:180px;height:38px;padding:0 14px;background:' + __inputBg + ';border:1px solid ' + (__darkC ? 'rgba(255,255,255,0.15)' : '#E5E7EB') + ';border-radius:10px;color:' + __txt + ';font-size:13px;font-family:inherit;outline:none;">';
    h += '</div>';
    h += '<div class="u-filter-row" id="courseFilterRow" style="display:flex;flex-wrap:wrap;gap:8px;">';
    categories.forEach(cat => {
      var currentFilter = (window.__adminUserCourseState && window.__adminUserCourseState.filter) || 'all';
      var isActive = cat === currentFilter;
      h += '<button class="u-pill' + (isActive ? ' active' : '') + '" data-course-filter="' + escapeHtml(cat) + '" style="padding:8px 16px;border-radius:999px;background:' + (isActive ? (__darkC ? '#a855f7' : '#1C1D1F') : (__darkC ? '#0f172a' : '#F9FAFB')) + ';color:' + (isActive ? '#FFFFFF' : __subTxt) + ';border:1px solid ' + (isActive ? (__darkC ? '#a855f7' : '#1C1D1F') : (__darkC ? 'rgba(255,255,255,0.15)' : '#E5E7EB')) + ';font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;">' + escapeHtml(cat === 'all' ? 'All' : cat) + '</button>';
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


async function renderExams() {
  hideAIWidget();
  if (!currentUser) { renderPage('login'); return; }
  try {
    const enrollments = await getMyEnrollments();
    const activeExams = enrollments.enrollments?.filter(e => e.status !== 'failed') || [];
    const root = document.getElementById('app-root');
    root.innerHTML = `
      <div class="max-w-4xl mx-auto fade-in">
        <button onclick="window.renderPage('dashboard')" class="text-gray-400 hover:text-white mb-4 text-sm"><i class="fa-solid fa-arrow-left mr-1"></i> Back to Dashboard</button>
        <h1 class="text-2xl font-black mb-6">Certification Exams</h1>
        ${activeExams.length > 0 ? activeExams.map(e => `
          <div class="glass rounded-2xl p-5 mb-4 flex justify-between items-center flex-wrap gap-3">
            <div>
              <h2 class="text-xl font-bold">${escapeHtml(e.courseName)}</h2>
              <p class="text-gray-400">Attempts: ${e.examAttempts || 0}</p>
              ${e.score ? `<p class="text-xs ${e.score >= 70 ? 'text-green-400' : 'text-red-400'}">Last score: ${e.score}%</p>` : ''}
            </div>
            ${e.status !== 'certified' ? `<button onclick="window.startExamCheck('${e.courseId}')" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2 rounded-xl text-sm">Start Final Exam →</button>` : '<span class="text-green-400 font-bold">✅ Certified!</span>'}
          </div>
        `).join('') : '<div class="glass rounded-3xl p-12 text-center"><p>No active exams available.</p><button onclick="renderPage(\'courses\')" class="mt-4 bg-purple-600 px-6 py-2 rounded-xl">Browse Courses</button></div>'}
      </div>
    `;
  } catch (error) {
    document.getElementById('app-root').innerHTML = `<div class="glass rounded-3xl p-12 text-center"><p class="text-red-400">Failed to load exams</p></div>`;
  }
}

// ==================== CERTIFICATES PAGE ====================
// ==================== CERTIFICATES v15 (Shell + Status Groups) ====================
async function renderCertificates() {
  if (typeof renderMobileBottomNav === 'function') renderMobileBottomNav('certificates');
  if (!currentUser) { renderPage('login'); return; }
  hideAIWidget();
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading certificates...</p></div>';

  try {
    const data = await getMyCertificates();
    const earned = data.earned || [];
    const pending = data.pending || [];

    let userEnrollments = [];
    if (currentUser) {
      try {
        const profileData = await getUserProfile();
        userEnrollments = profileData.enrollments || [];
      } catch (e) { console.warn('Profile fetch failed:', e.message); }
    }

    const inProgress = userEnrollments.filter(e => e.status === 'enrolled' || e.status === 'failed');

    var skel = document.getElementById('initialSkeleton');
    if (skel) skel.remove();
    let h = '<div class="user-shell">';
    h += renderUserSidebar('certificates');
    h += '<main style="min-width:0"><div class="user-content">';

    // Header
    h += '<div style="margin-bottom:20px;">';
    h += '<div class="u-hero-greeting">Certificates</div>';
    h += '<div class="u-hero-stats">';
    h += '<span class="u-hero-stat"><i class="fa-solid fa-circle-check" style="color:var(--u-success);"></i> ' + earned.length + ' issued</span>';
    h += '<span style="opacity:.3;">·</span>';
    h += '<span class="u-hero-stat"><i class="fa-solid fa-hourglass"></i> ' + pending.length + ' pending</span>';
    h += '<span style="opacity:.3;">·</span>';
    h += '<span class="u-hero-stat"><i class="fa-solid fa-book"></i> ' + inProgress.length + ' in progress</span>';
    h += '</div>';
    h += '</div>';

    // ISSUED
    h += '<div class="u-panel" style="margin-bottom:16px;">';
    h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-award" style="color:var(--u-success);"></i> Issued Certificates</div></div>';
    if (earned.length === 0) {
      h += '<div class="u-empty"><i class="fa-solid fa-certificate"></i>No certificates issued yet.<br>Pass an exam to earn your first one!</div>';
    } else {
      earned.forEach(cert => {
        h += '<div style="display:flex;align-items:center;gap:14px;padding:14px;background:var(--u-elevated);border-radius:10px;margin-bottom:10px;flex-wrap:wrap;">';
        h += '<div style="width:44px;height:44px;border-radius:10px;background:rgba(16,185,129,0.15);color:#34d399;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fa-solid fa-certificate"></i></div>';
        h += '<div style="flex:1;min-width:180px;">';
        h += '<div style="font-size:14px;font-weight:600;color:var(--u-text);">' + escapeHtml(cert.courseName || 'Certificate') + '</div>';
        h += '<div style="font-size:12px;color:var(--u-muted);margin-top:2px;">ID: ' + escapeHtml(cert.certificateId || '—') + ' · ' + (cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : '—') + '</div>';
        h += '</div>';
        h += '<div style="display:flex;gap:6px;flex-wrap:wrap;">';
        h += '<button class="u-btn u-btn-ghost" onclick="window.downloadCertificate && window.downloadCertificate(\'' + (cert.certificateId || cert.id) + '\')"><i class="fa-solid fa-download"></i> Download</button>';
        h += '</div>';
        h += '</div>';
      });
    }
    h += '</div>';

    // PENDING
    if (pending.length > 0) {
      h += '<div class="u-panel" style="margin-bottom:16px;">';
      h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-hourglass" style="color:var(--u-warning);"></i> Pending Approval</div></div>';
      pending.forEach(cert => {
        h += '<div style="display:flex;align-items:center;gap:14px;padding:14px;background:var(--u-elevated);border-radius:10px;margin-bottom:10px;border:1px solid rgba(245,158,11,0.2);">';
        h += '<div style="width:44px;height:44px;border-radius:10px;background:rgba(245,158,11,0.15);color:#fbbf24;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fa-solid fa-hourglass-half"></i></div>';
        h += '<div style="flex:1;">';
        h += '<div style="font-size:14px;font-weight:600;color:var(--u-text);">' + escapeHtml(cert.courseName || 'Certificate') + '</div>';
        h += '<div style="font-size:12px;color:var(--u-muted);margin-top:2px;">Exam passed · awaiting admin approval</div>';
        h += '</div>';
        h += '</div>';
      });
      h += '</div>';
    }

    // IN PROGRESS
    if (inProgress.length > 0) {
      h += '<div class="u-panel">';
      h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-spinner"></i> In Progress</div></div>';
      inProgress.forEach(e => {
        const pct = e.progress || 0;
        h += '<div style="display:flex;align-items:center;gap:14px;padding:14px;background:var(--u-elevated);border-radius:10px;margin-bottom:10px;">';
        h += '<div style="width:44px;height:44px;border-radius:10px;background:rgba(139,92,246,0.15);color:var(--u-accent-hi);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;"><i class="fa-solid ' + (e.courseIcon || 'fa-book') + '"></i></div>';
        h += '<div style="flex:1;min-width:0;">';
        h += '<div style="font-size:14px;font-weight:600;color:var(--u-text);">' + escapeHtml(e.courseName) + '</div>';
        h += '<div style="font-size:12px;color:var(--u-muted);margin-top:2px;">' + (e.moduleProgress?.completedCount || 0) + '/' + (e.moduleProgress?.totalModules || 8) + ' modules · ' + pct + '%</div>';
        h += '<div class="u-progress-bar" style="margin-top:6px;"><div class="u-progress-fill" style="width:' + pct + '%"></div></div>';
        h += '</div>';
        h += '<button class="u-btn" onclick="window.renderCourseDashboard(\'' + e.courseId + '\')"><i class="fa-solid fa-play"></i></button>';
        h += '</div>';
      });
      h += '</div>';
    }

    h += '</div></main>';
    h += '</div>';
    h += renderUserMobileTabs('certificates');

    root.innerHTML = h;
    wireUserNav();
  } catch (error) {
    console.error('Certificates error:', error);
    root.innerHTML = '<div class="u-panel" style="margin:40px auto;max-width:480px;text-align:center;padding:40px;"><p style="color:var(--u-danger);">Failed to load certificates: ' + error.message + '</p></div>';
  }
}
// ==================== PROFILE / ME TAB v15 ====================
async function renderProfile() {
  if (!currentUser) { renderPage('login'); return; }
  hideAIWidget();
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading profile...</p></div>';

  try {
    const profileData = await getUserProfile();
    const user = profileData.user;
    const stats = profileData.stats || {};
    const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase();

    var skel = document.getElementById('initialSkeleton');
    if (skel) skel.remove();
    let h = '<div class="user-shell">';
    h += renderUserSidebar('profile');
    h += '<main style="min-width:0"><div class="user-content">';

    h += '<div style="margin-bottom:20px;"><div class="u-hero-greeting">Me</div><div class="u-hero-stats"><span class="u-hero-stat"><i class="fa-solid fa-user"></i> Your account</span></div></div>';

    // Profile card
    h += '<div class="u-panel" style="margin-bottom:16px;">';
    h += '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">';
    h += '<div style="width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,var(--u-accent),#6d28d9);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;color:#fff;">' + escapeHtml(initial) + '</div>';
    h += '<div style="flex:1;min-width:180px;">';
    h += '<div style="font-size:20px;font-weight:700;color:var(--u-text);">' + escapeHtml(user.fullName || user.name || '') + '</div>';
    h += '<div style="font-size:13px;color:var(--u-meta);margin-top:2px;">' + escapeHtml(user.email || '') + '</div>';
    h += '<div style="font-size:11px;color:var(--u-muted);margin-top:4px;">Member since ' + (user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—') + '</div>';
    h += '</div>';
    h += '</div>';
    h += '</div>';

    // Stats row
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-bottom:16px;">';
    h += '<div class="u-panel" style="padding:14px 16px;margin:0;"><div style="font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:var(--u-muted);">Enrolled</div><div style="font-size:24px;font-weight:700;color:var(--u-text);margin-top:4px;">' + (stats.enrolledCourses || 0) + '</div></div>';
    h += '<div class="u-panel" style="padding:14px 16px;margin:0;"><div style="font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:var(--u-muted);">Certificates</div><div style="font-size:24px;font-weight:700;color:var(--u-text);margin-top:4px;">' + (stats.earnedCertificates || 0) + '</div></div>';
    h += '<div class="u-panel" style="padding:14px 16px;margin:0;"><div style="font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:var(--u-muted);">Level</div><div style="font-size:24px;font-weight:700;color:var(--u-text);margin-top:4px;">' + (user.level || 1) + '</div></div>';
    h += '<div class="u-panel" style="padding:14px 16px;margin:0;"><div style="font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:var(--u-muted);">Streak</div><div style="font-size:24px;font-weight:700;color:var(--u-text);margin-top:4px;">' + (user.streak || 0) + 'd</div></div>';
    h += '</div>';

    // Legal name status
    h += '<div class="u-panel" style="margin-bottom:16px;">';
    h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-id-card"></i> Legal Name</div></div>';
    if (user.hasProvidedLegalName) {
      h += '<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(16,185,129,0.08);border-radius:10px;border:1px solid rgba(16,185,129,0.25);flex-wrap:wrap;">';
      h += '<i class="fa-solid fa-circle-check" style="color:var(--u-success);"></i>';
      h += '<div style="flex:1;min-width:160px;font-size:13px;color:var(--u-text);"><strong>' + escapeHtml(user.firstName || '') + ' ' + escapeHtml(user.lastName || '') + '</strong></div>';
      h += '<a href="https://wa.me/263714587259?text=' + encodeURIComponent("Hi obliXel support, I need to change my legal name.\nAccount email: " + (user.email || '')) + '" target="_blank" style="font-size:12px;color:var(--u-accent-hi);text-decoration:none;font-weight:600;">Contact support to change →</a>';
      h += '</div>';
    } else {
      h += '<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(245,158,11,0.08);border-radius:10px;border:1px solid rgba(245,158,11,0.25);flex-wrap:wrap;">';
      h += '<i class="fa-solid fa-triangle-exclamation" style="color:var(--u-warning);"></i>';
      h += '<div style="flex:1;min-width:160px;font-size:13px;color:#fbbf24;">Not set — required for certificates</div>';
      h += '<button class="u-btn" style="height:32px;padding:0 12px;font-size:12px;" onclick="window.showLegalNameModal()">Set Now</button>';
      h += '</div>';
    }
    h += '</div>';

    // Quick links
    h += '<div class="u-panel">';
    h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-gear"></i> Account</div></div>';
    h += '<div style="display:flex;flex-direction:column;gap:6px;">';
    h += '<a class="u-quick-item" href="https://wa.me/263714587259" target="_blank"><i class="fa-brands fa-whatsapp"></i> Contact Support</a>';
    h += '<button class="u-quick-item" style="text-align:left;border:1px solid transparent;background:transparent;cursor:pointer;font-family:inherit;" onclick="openChangePasswordFlow()"><i class="fa-solid fa-key"></i> Change Password</button>';
    h += '<a class="u-quick-item" href="https://oblixelacademy.com/verify" target="_blank"><i class="fa-solid fa-shield-halved"></i> Verify a Certificate</a>';
    h += '<button class="u-quick-item" style="text-align:left;border:1px solid transparent;" onclick="window.logout && window.logout()"><i class="fa-solid fa-right-from-bracket" style="color:var(--u-danger);"></i> Logout</button>';
    h += '</div>';
    h += '</div>';

    h += '</div></main>';
    h += '</div>';
    h += renderUserMobileTabs('profile');

    root.innerHTML = h;
    wireUserNav();
  } catch (error) {
    console.error('Profile error:', error);
    root.innerHTML = '<div class="u-panel" style="margin:40px auto;max-width:480px;text-align:center;padding:40px;"><p style="color:var(--u-danger);">Failed to load profile: ' + error.message + '</p></div>';
  }
}
console.log('✅ Part 1 (Core & Auth + All Pages + v13.0 Prepped) loaded');

// ==================== obliXel Academy v13.0 - COMPLETE APP.JS PART 2 ====================
// v13.0: Two-column Certificate Settings, Position Sliders, AUTO-CALCULATE Expiry Date (Clean),
//        Verify URL with Render default, Custom Text Fields, Live Canvas, Drag-to-Position,
//        Signature Pad, Color Presets, FULL Font Controls for ALL Elements
//        BUG FIX: expiryPeriod and verifyUrlBase now save correctly
console.log('🚀 Loading Part 2 (Course Dashboard, Exams, Checkout, Admin Panel v13.0)');

// ==================== COURSE DASHBOARD ====================
// ==================== NEW COURSE DASHBOARD (v2) ====================
// __renderExamCard - dashboard exam card for each state
// __prettyExamCard — dashboard exam state cards (prettier + clickable)
function __renderExamCard(courseId, progress) {
  var es = progress.examStatus || {};
  var state = es.state || 'not_attempted';
  var fee = es.retakeFeeAmount || 15;
  var cdH = es.cooldownHoursLeft || 0;
  var cdM = es.cooldownMinutesLeft || 0;
  var totalMins = cdH * 60 + cdM;
  var days = Math.floor(totalMins / 1440);
  var hrs = Math.floor((totalMins % 1440) / 60);
  var mins = totalMins % 60;
  var cdText = days > 0 ? (days + 'd ' + hrs + 'h') : (hrs > 0 ? (hrs + 'h ' + mins + 'm') : (mins + 'm'));
  var retakeTimeIso = es.cooldownUntil || '';

  if (state === 'passed') {
    return '<div class="glass rounded-2xl p-5 border-2 border-emerald-500/60 relative overflow-hidden">' +
      '<div class="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none"></div>' +
      '<div class="flex items-center gap-4 relative">' +
        '<div class="text-4xl">🎓</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-black text-lg text-emerald-400">Certified!</h3>' +
          '<p class="text-xs text-gray-300 mt-1">You passed with <strong class="text-white">' + (es.score || 0) + '%</strong>. Your certificate is ready.</p>' +
        '</div>' +
        '<button onclick="renderPage(\'certificates\')" class="bg-gradient-to-r from-emerald-500 to-green-500 px-4 py-2 rounded-xl font-bold text-sm">View Certificate</button>' +
      '</div>' +
    '</div>';
  }

  if (state === 'failed_cooldown') {
    return '<div class="glass rounded-2xl p-5 border-2 border-amber-500/50 relative overflow-hidden cursor-pointer hover:border-amber-400 transition" onclick="__showCooldownFullScreen(\'' + courseId + '\', ' + (es.score || 0) + ', \'' + retakeTimeIso + '\', ' + fee + ')">' +
      '<div class="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent pointer-events-none"></div>' +
      '<div class="flex items-center gap-4 relative">' +
        '<div class="text-4xl">⏳</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-black text-lg text-amber-400">Cooldown Active</h3>' +
          '<p class="text-xs text-gray-300 mt-1">You scored <strong class="text-white">' + (es.score || 0) + '%</strong>. Retake available in <strong class="text-amber-300">' + cdText + '</strong></p>' +
          '<p class="text-xs text-gray-500 mt-1">Tap to see details</p>' +
        '</div>' +
        '<div class="text-amber-400 text-2xl">→</div>' +
      '</div>' +
    '</div>';
  }

  if (state === 'failed_fee_required') {
    return '<div class="glass rounded-2xl p-5 border-2 border-red-500/50 relative overflow-hidden">' +
      '<div class="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent pointer-events-none"></div>' +
      '<div class="flex items-center gap-4 relative">' +
        '<div class="text-4xl">💰</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-black text-lg text-red-400">Retake Fee Required</h3>' +
          '<p class="text-xs text-gray-300 mt-1">You scored <strong class="text-white">' + (es.score || 0) + '%</strong>. Pay the retake fee to unlock your next attempt.</p>' +
          '<p class="text-xs text-cyan-400 mt-1"><strong>¥' + fee + ' USD</strong> · 30% of course fee</p>' +
        '</div>' +
        '<button onclick="__showRetakePaymentScreen(\'' + courseId + '\', ' + fee + ')" class="bg-gradient-to-r from-red-600 to-orange-500 px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap">Pay &#36;' + fee + '</button>' +
      '</div>' +
    '</div>';
  }

  if (state === 'failed_paid_ready') {
    return '<div class="glass rounded-2xl p-5 border-2 border-cyan-500/60 glow relative overflow-hidden">' +
      '<div class="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent pointer-events-none"></div>' +
      '<div class="flex items-center gap-4 relative">' +
        '<div class="text-4xl">✅</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-black text-lg text-cyan-400">Ready to Retake</h3>' +
          '<p class="text-xs text-gray-300 mt-1">Payment received. You have <strong class="text-white">1 attempt</strong> ready.</p>' +
        '</div>' +
        '<button onclick="window.startExamCheck(\'' + courseId + '\')" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 rounded-xl font-bold text-sm glow whitespace-nowrap">Start Final Exam</button>' +
      '</div>' +
    '</div>';
  }

  if (progress.examUnlocked) {
    return '<div class="glass rounded-2xl p-5 border-2 border-purple-500/60 glow relative overflow-hidden">' +
      '<div class="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-cyan-500/5 pointer-events-none"></div>' +
      '<div class="flex items-center gap-4 relative">' +
        '<div class="text-4xl">🎓</div>' +
        '<div class="flex-1">' +
          '<h3 class="font-black text-lg">Final Exam Ready!</h3>' +
          '<p class="text-xs text-gray-300 mt-1">All modules complete. Take the exam to earn your certificate.</p>' +
          '<p class="text-xs text-gray-400 mt-1">📋 40 questions · ⏱ 30 minutes · 70% to pass</p>' +
        '</div>' +
        '<button onclick="window.startExamCheck(\'' + courseId + '\')" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 rounded-xl font-bold text-sm glow whitespace-nowrap">Start Final Exam</button>' +
      '</div>' +
    '</div>';
  }

  return '';
}

// __showCooldownFullScreen — pretty full-screen cooldown with live ticking countdown
window.__showCooldownFullScreen = function(courseId, score, retakeTimeIso, fee) {
  var root = document.getElementById('app-root');
  if (!root) return;
  var course = (typeof coursesData !== 'undefined' && coursesData.find(function(c) { return c.id === courseId || c.courseId === courseId; })) || {};
  var courseName = course.name || String(courseId).toUpperCase();
  var target = retakeTimeIso ? new Date(retakeTimeIso).getTime() : 0;
  if (!target || target <= Date.now()) {
    if (typeof window.startExamCheck === 'function') window.startExamCheck(courseId);
    return;
  }

  var initialTotalMs = Math.max(1, target - Date.now());
  var timerHandle = null;

  function pad(n) { return n < 10 ? ('0' + n) : String(n); }

  function render() {
    var msLeft = Math.max(0, target - Date.now());
    var t = Math.max(0, Math.floor(msLeft / 1000));
    var d = Math.floor(t / 86400);
    var h = Math.floor((t % 86400) / 3600);
    var m = Math.floor((t % 3600) / 60);
    var s = t % 60;
    var hoursText = d > 0 ? (d + 'd ' + h + 'h ' + m + 'm') : (h > 0 ? (h + 'h ' + m + 'm') : (m + 'm'));
    var bigText = d > 0
      ? (d + 'd ' + pad(h) + ':' + pad(m) + ':' + pad(s))
      : (pad(h) + ':' + pad(m) + ':' + pad(s));
    var pct = Math.min(100, Math.max(0, 100 - (msLeft / initialTotalMs) * 100));

    root.innerHTML = '<div class="max-w-2xl mx-auto fade-in py-8">' +
      '<div class="glass rounded-3xl p-8 text-center relative overflow-hidden">' +
        '<div class="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-purple-500/10 pointer-events-none"></div>' +
        '<div class="relative">' +
          '<div class="text-6xl mb-4 animate-pulse">⏳</div>' +
          '<h2 class="text-3xl font-black mb-2">Cooldown Active</h2>' +
          '<p class="text-sm text-gray-300 mb-6">' + courseName + '</p>' +
          '<div class="mb-6">' +
            '<p class="text-xs text-gray-400 uppercase tracking-wider mb-2">Your Score</p>' +
            '<p class="text-5xl font-black text-red-400">' + score + '%</p>' +
          '</div>' +
          '<div class="glass rounded-2xl p-6 mb-4 border-2 border-amber-500/40">' +
            '<p class="text-sm text-amber-400 font-bold mb-3">⏱ Time Remaining</p>' +
            '<p class="text-5xl font-black text-white mb-3 font-mono">' + bigText + '</p>' +
            '<div class="w-full bg-gray-700/50 h-2 rounded-full overflow-hidden mb-3">' +
              '<div class="h-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-1000" style="width: ' + pct + '%"></div>' +
            '</div>' +
            '<p class="text-xs text-gray-400">Roughly ' + hoursText + ' remaining</p>' +
          '</div>' +
          '<div class="glass rounded-2xl p-5 mb-6 text-left border-2 border-red-500/40">' +
            '<p class="text-sm font-black text-red-400 mb-2">💰 Retake Fee (after cooldown)</p>' +
            '<p class="text-3xl font-black text-cyan-400">&#36;' + fee + ' USD</p>' +
            '<p class="text-xs text-gray-500 mt-1">30% of course fee · Required to unlock next attempt</p>' +
          '</div>' +
          '<div class="glass rounded-2xl p-4 mb-6">' +
            '<p class="text-xs text-gray-400">💡 Use this time to review the module content and prepare for your retake.</p>' +
          '</div>' +
          '<button onclick="if (window.__cooldownStop) window.__cooldownStop(); window.renderPage(\'dashboard\')" class="w-full glass px-6 py-3 rounded-xl font-bold">← Back to Dashboard</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  window.__cooldownStop = function() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  };

  render();
  timerHandle = setInterval(function() {
    if (Date.now() >= target) {
      clearInterval(timerHandle);
      timerHandle = null;
      if (typeof showToast === 'function') showToast('⏳ Cooldown expired! You can retake now.', 'success');
      if (typeof window.startExamCheck === 'function') window.startExamCheck(courseId);
      return;
    }
    render();
  }, 1000);
};





// ==================== OBLIXEL CHALKBOARD (PROFESSOR CARLOS) ====================
(function() {
  // --- 1. CSS INJECTION ---
  var style = document.createElement('style');
  style.textContent = `
    #chalkboardOverlay { position: fixed; inset: 0; z-index: 10000; background: #0d1117; display: none; flex-direction: column; font-family: 'Inter', sans-serif; color: #fff; padding-bottom: 80px; }
    #chalkboardHeader { min-height: 60px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #161b22; gap: 10px; flex-wrap: wrap; }
    #chalkboardTitle { font-weight: 800; font-size: 16px; flex: 1; min-width: 150px; }
    .offline-banner { background: rgba(251,191,36,0.15); color: #fbbf24; border: 1px solid rgba(251,191,36,0.4); padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 600; display: none; margin: 0 10px; }
    #chalkboardExit { background: rgba(255,255,255,0.1); border: none; color: #fff; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; }
    #chalkboardArea { flex: 1; position: relative; overflow: hidden; background: #0d1117; }
    #chalkboardSvg { width: 100%; height: 100%; position: absolute; inset: 0; }
    
    .chalk-group { opacity: 0; transition: opacity 0.5s ease; }
    .chalk-group.fade-out { opacity: 0 !important; }
    .chalk-group.visible { opacity: 1; }
    .chalk-text { fill: #e6edf3; font-family: 'Kalam', 'Caveat', 'Comic Sans MS', cursive, sans-serif; font-weight: 700; letter-spacing: 0.5px; }
    .chalk-line { stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1000; stroke-dashoffset: 1000; transition: stroke-dashoffset 1.5s ease-in-out; }
    .chalk-line.draw { stroke-dashoffset: 0; }
    
    /* REAL IMAGE SUPPORT */
    .chalk-image { opacity: 0; transition: opacity 1s ease; border: 4px solid #fff; border-radius: 12px; box-shadow: 0 0 30px rgba(0,0,0,0.5); }
    .chalk-image.visible { opacity: 1; }

    /* THE VIBRATING SIRI ORB */
    #siriOrbContainer { 
      position: absolute; width: 140px; height: 140px; border-radius: 50%; 
      overflow: hidden; box-shadow: 0 0 50px rgba(124,58,237,0.5); 
      transition: all 1.5s cubic-bezier(0.4, 0, 0.2, 1); 
      background: #000; z-index: 10; top: 50%; left: 50%; transform: translate(-50%, -50%);
      border: 2px solid rgba(255,255,255,0.1);
    }
    .orb-blob { position: absolute; width: 100%; height: 100%; border-radius: 50%; filter: blur(25px); opacity: 0.8; }
    .orb-blob-1 { background: #7c3aed; top: -20%; left: -20%; animation: orbSpin1 6s linear infinite; }
    .orb-blob-2 { background: #06b6d4; bottom: -20%; right: -20%; animation: orbSpin2 8s linear infinite; }
    .orb-blob-3 { background: #ec4899; top: 20%; left: 20%; animation: orbSpin3 10s linear infinite; }
    
    @keyframes orbSpin1 { 0% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.3); } 100% { transform: rotate(360deg) scale(1); } }
    @keyframes orbSpin2 { 0% { transform: rotate(0deg) scale(1.2); } 50% { transform: rotate(-180deg) scale(1); } 100% { transform: rotate(-360deg) scale(1.2); } }
    @keyframes orbSpin3 { 0% { transform: rotate(0deg) translate(20px, 0); } 50% { transform: rotate(180deg) translate(0, 20px); } 100% { transform: rotate(360deg) translate(20px, 0); } }

    .orb-speaking { top: calc(100% - 120px) !important; left: calc(100% - 90px) !important; width: 60px !important; height: 60px !important; box-shadow: 0 0 100px rgba(6,182,212,1); opacity: 0.8; }
    .orb-speaking .orb-blob { animation-duration: 1s; filter: blur(15px); opacity: 1; }

    @keyframes orbVibrate {
      0% { transform: translate(-50%, -50%) scale(1); }
      25% { transform: translate(-50%, -52%) scale(1.05); }
      50% { transform: translate(-50%, -50%) scale(1.1); }
      75% { transform: translate(-50%, -48%) scale(1.05); }
      100% { transform: translate(-50%, -50%) scale(1); }
    }
    .orb-vibrating { animation: orbVibrate 0.15s infinite !important; }

    #chalkboardControls { min-height: 80px; padding: 12px 16px; background: #161b22; border-top: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    #chalkboardInput { flex: 1; min-width: 200px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px 16px; color: #fff; font-size: 14px; outline: none; }
    .send-btn { width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #7c3aed, #06b6d4); color: #fff; font-size: 20px; flex-shrink: 0; }
    .send-btn:disabled { background: #333; color: #666; cursor: not-allowed; }
    .play-btn { background: linear-gradient(90deg,#7c3aed,#06b6d4); border: none; color: #fff; padding: 12px 20px; border-radius: 12px; font-weight: 700; cursor: pointer; font-size: 14px; flex-shrink: 0; }

    @media (max-width: 768px) {
      #chalkboardOverlay { padding-bottom: 70px; }
      #chalkboardHeader { flex-direction: column; align-items: flex-start; padding: 10px; }
      #chalkboardTitle { font-size: 14px; }
      .offline-banner { font-size: 10px; padding: 4px 8px; margin: 5px 0; }
      #chalkboardExit { position: absolute; top: 10px; right: 10px; padding: 6px 12px; font-size: 12px; }
      body.chalkboard-active #mobileBottomNav { display: none !important; }
      body.chalkboard-active #adminMobileNav { display: none !important; }
      #chalkboardControls { flex-wrap: wrap; justify-content: center; padding: 10px; }
      #chalkboardInput { width: 100%; min-width: 0; }
      .send-btn { width: 40px; height: 40px; }
      .play-btn { width: 100%; text-align: center; }
      #siriOrbContainer { width: 100px; height: 100px; }
      .orb-speaking { top: 20px !important; left: calc(100% - 50px) !important; width: 40px !important; height: 40px !important; }
    }
  `;
  document.head.appendChild(style);
// Loading spinner for success screen
(function(){
  var s = document.createElement('style');
  s.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
})();
// Library pay button hover
(function(){
  var s = document.createElement('style');
  s.textContent = '.lib-pay-btn:hover { background: #0062CC !important; }';
  document.head.appendChild(s);
})();

  // --- 2. HTML INJECTION ---
  var html = `
    <div id="chalkboardOverlay">
      <div id="chalkboardHeader">
        <div id="chalkboardTitle">🎓 Professor Carlos</div>
        <div class="offline-banner" id="offlineBanner">📡 Lecture Mode: Network is busy</div>
        <button id="chalkboardExit" onclick="window.closeChalkboard()">✕ Exit</button>
      </div>
      <div id="chalkboardArea">
        <svg id="chalkboardSvg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4" />
    </marker>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
    <linearGradient id="serverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2a3241" />
      <stop offset="100%" stop-color="#161b22" />
    </linearGradient>
  </defs>
</svg>
        <div id="siriOrbContainer">
          <div class="orb-blob orb-blob-1"></div>
          <div class="orb-blob orb-blob-2"></div>
          <div class="orb-blob orb-blob-3"></div>
        </div>
      </div>
      <div id="chalkboardControls">
        <input type="text" id="chalkboardInput" placeholder="Ask Professor Carlos...">
        <button class="send-btn" id="sendBtn" title="Send">➤</button>
        <button class="play-btn" id="chalkboardPlayBtn">▶ Start Lesson</button>
      </div>
    </div>
  `;
  var container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container.firstElementChild);

  var orb = document.getElementById('siriOrbContainer');
  var svg = document.getElementById('chalkboardSvg');
  var playBtn = document.getElementById('chalkboardPlayBtn');
  var sendBtn = document.getElementById('sendBtn');
  var inputBox = document.getElementById('chalkboardInput');
  var offlineBanner = document.getElementById('offlineBanner');
  
  var conversationHistory = [];
  var isOffline = false;

  window.openChalkboard = function() { 
    document.body.classList.add('chalkboard-active');
    document.getElementById('chalkboardOverlay').style.display = 'flex'; 
  };
  
  window.closeChalkboard = function() { 
    document.body.classList.remove('chalkboard-active');
    document.getElementById('chalkboardOverlay').style.display = 'none'; 
    speechSynthesis.cancel(); 
    if(typeof renderPage === 'function') renderPage('dashboard'); 
  };

  // --- 3. AUDIO & ORB LOGIC ---
  
  // ORB HELPERS
  function orbToCenter() {
    orb.classList.remove('orb-speaking');
    orb.classList.remove('orb-vibrating');
    // Fade out all drawings and then wipe them completely
    Array.from(svg.children).forEach(child => {
      if(child.tagName !== 'defs') child.classList.add('fade-out');
    });
    setTimeout(() => {
      Array.from(svg.children).forEach(child => {
        if(child.tagName !== 'defs') child.remove();
      });
    }, 500); // Wait for the 0.5s CSS fade-out to finish before deleting
  }

  function orbToCorner() {
    orb.classList.add('orb-speaking');
    // Fade drawings back in (if they exist)
    Array.from(svg.children).forEach(child => {
      child.classList.remove('fade-out');
    });
  }
  function speak(text, callback, isLecture) {
    speechSynthesis.cancel();
    
    // Split text into sentences to prevent Chrome's 15-second cutoff bug
    var sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    var currentSentence = 0;

    orb.classList.add('orb-speaking'); 
    orb.classList.add('orb-vibrating');

    function speakNext() {
      if (currentSentence >= sentences.length) {
        // All done speaking
        orb.classList.remove('orb-vibrating'); 
        // KEEP the orb-speaking class so it stays in the corner!
        if(callback) callback();
        return;
      }

      var utterance = new SpeechSynthesisUtterance(sentences[currentSentence].trim());
      utterance.rate = 0.95;
      
      utterance.onend = function() {
        currentSentence++;
        // Add a tiny 200ms pause between sentences for a natural feel
        setTimeout(speakNext, 200); 
      };
      
      utterance.onerror = function(e) {
        console.warn("Speech error, skipping sentence:", e);
        currentSentence++;
        speakNext();
      };

      speechSynthesis.speak(utterance);
    }

    setTimeout(speakNext, 50);
  }

  // --- 4. MAIN START LOGIC ---
  window.startChalkboardLesson = async function() {
    window.autoTeachMode = true;
    window.autoTeachMode = true;
    window.autoTeachMode = true;
    playBtn.style.display = 'none';
    svg.innerHTML = `<text x="500" y="300" class="chalk-text" text-anchor="middle" font-size="24">Loading syllabus...</text>`;
    
    // Unlock audio on click
    var unlock = new SpeechSynthesisUtterance(' ');
    unlock.volume = 0;
    speechSynthesis.speak(unlock);
    
    // Turn on auto-teach mode
    window.autoTeachMode = true;

    try {
      var token = localStorage.getItem('auth_token');
      var statusRes = await fetch('/api/tutor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ question: "Start the lesson. Introduce the syllabus and begin teaching Chapter 1 in detail.", history: [] })
      });
      var data = await statusRes.json();
      
      if (data.error === 'AI_UNAVAILABLE') {
        isOffline = true;
        offlineBanner.style.display = 'block';
        inputBox.disabled = true;
        inputBox.placeholder = 'Live Q&A disabled. Listening to lecture.';
        sendBtn.disabled = true;
        
        var userName = currentUser ? currentUser.name.split(' ')[0] : 'Learner';
        speak(`Hello ${userName}. The network is busy, so I will teach you from the offline lecture. Let's begin Chapter 1.`, function() {
          setTimeout(function() { playScript(data.script, 0); }, 500);
        }, false);
      } else {
        // He is teaching!
        renderBoard(data.board_actions);
        speak(data.speech, function() {
          // Once he finishes the intro, he can wait for the user to type
        }, false);
      }
    } catch (e) {
      console.error('Start lesson failed:', e);
      svg.innerHTML = `<text x="500" y="300" class="chalk-text" text-anchor="middle" font-size="24" fill="red">Error starting lesson. Check console.</text>`;
    }
  };

  // --- 5. THE LECTURE SCRIPT PLAYER ---
  function playScript(script, index) {
    if (index >= script.length) {
      svg.innerHTML += `<text x="500" y="550" class="chalk-text" text-anchor="middle" font-size="24">End of lecture.</text>`;
      return;
    }

    var step = script[index];
    
    // 1. Start drawing immediately
    if (step.board_actions) {
      renderBoard(step.board_actions);
    }
    
    // 2. Wait 600ms for drawings to start, then speak
    setTimeout(() => {
      speak(step.speech, function() {
        // When speaking ends, wait for the pause, then go to next step
        var delay = step.pause || 1000;
        setTimeout(function() { playScript(script, index + 1); }, delay);
      }, true);
    }, 600);
  }

  // --- 6. LIVE Q&A LOGIC ---
  sendBtn.addEventListener('click', handleQuestion);
  inputBox.addEventListener('keypress', function(e) { if (e.key === 'Enter') handleQuestion(); });

  function handleQuestion(autoText) {
    if (isOffline) return;
    var text = typeof autoText === 'string' ? autoText : inputBox.value.trim();
    if (!text) return;
    
    // If user typed something, turn OFF autoTeachMode so he listens to the user
    if (typeof autoText !== 'string') {
      window.autoTeachMode = false;
      inputBox.value = '';
    }
    
    speechSynthesis.cancel();
    
    if (typeof autoText !== 'string') {
      orbToCenter();
      setTimeout(() => { svg.innerHTML = ''; }, 500);
      svg.innerHTML = `<text x="500" y="300" class="chalk-text" text-anchor="middle" font-size="24" opacity="1">Thinking...</text>`;
    }

    var token = localStorage.getItem('auth_token');
    
    fetch('/api/tutor/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ question: text, history: conversationHistory })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error === 'AI_UNAVAILABLE') {
        isOffline = true;
        offlineBanner.style.display = 'block';
        inputBox.disabled = true;
        sendBtn.disabled = true;
        speak('The network is busy. Let me teach you from the lecture.');
        setTimeout(function() { playScript(data.script, 0); }, 3000);
        return;
      }
      
      conversationHistory.push({ role: 'user', content: text });
      conversationHistory.push({ role: 'assistant', content: JSON.stringify(data) });
      
      orbToCorner();
      
      if (data.board_actions && data.board_actions[0] && data.board_actions[0].type === 'clear') {
         svg.innerHTML = '';
         data.board_actions = data.board_actions.slice(1);
      }
      
      renderBoard(data.board_actions);
      
      // THE HARD LOOP
      var speakCallback = function() {
         if (window.autoTeachMode) {
            // Force 3 seconds pause so user can read the board before next chapter
            setTimeout(() => {
               // Check if user interrupted while he was speaking
               if (!window.autoTeachMode) return; 
               
               handleQuestion("Continue teaching the next part of the lesson. Do not ask me if I understand. Do not stop. Just teach the next step in detail and draw it on the board. Clear the board if moving to a new concept.");
            }, 3000); 
         }
      };
      
      speak(data.speech, speakCallback);
      
      if (conversationHistory.length > 10) conversationHistory = conversationHistory.slice(-10);
    })
    .catch(err => {
      svg.innerHTML = `<text x="500" y="300" class="chalk-text" text-anchor="middle" font-size="20" fill="red" opacity="1">Error: ${err.message}</text>`;
      orbToCenter();
    });
  }

  // --- 7. THE DRAWING ENGINE ---
  function renderBoard(actions) {
    if (!actions) return;
    
    // Clear the board if requested
    if (actions[0] && actions[0].type === 'clear') {
      svg.innerHTML = '';
      actions = actions.slice(1); // Remove clear from queue
    }
    
    // Stagger the drawings by 1000ms (1 second)
    actions.forEach((act, i) => {
      setTimeout(() => {
        if (act.type === 'spawn') {
          var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
          g.setAttribute('class', 'chalk-group');
          g.innerHTML = getAssetSvg(act.asset, act.x, act.y);
          svg.appendChild(g);
          setTimeout(() => g.classList.add('visible'), 50);
        }
        if (act.type === 'text') {
          var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
          g.setAttribute('class', 'chalk-group');
          g.innerHTML = `<text x="${act.x}" y="${act.y}" class="chalk-text" text-anchor="middle" font-size="26" fill="${act.color || '#e6edf3'}">${act.text}</text>`;
          svg.appendChild(g);
          setTimeout(() => g.classList.add('visible'), 50);
        }
        if (act.type === 'line' || act.type === 'arrow') {
          var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
          g.setAttribute('class', 'chalk-group');
          var marker = act.type === 'arrow' ? 'marker-end="url(#arrowhead)"' : '';
          g.innerHTML = `<line x1="${act.x1}" y1="${act.y1}" x2="${act.x2}" y2="${act.y2}" stroke="${act.color || '#06b6d4'}" stroke-width="4" ${marker} filter="url(#glow)" class="chalk-line" />`;
          svg.appendChild(g);
          setTimeout(() => { g.classList.add('visible'); g.querySelector('.chalk-line').classList.add('draw'); }, 50);
        }
        if (act.type === 'image') {
          var img = document.createElementNS("http://www.w3.org/2000/svg", "image");
          img.setAttribute('href', act.url);
          img.setAttribute('x', act.x);
          img.setAttribute('y', act.y);
          img.setAttribute('width', act.width || 300);
          img.setAttribute('height', act.height || 200);
          img.setAttribute('class', 'chalk-image');
          svg.appendChild(img);
          setTimeout(() => img.classList.add('visible'), 100);
        }
      }, i * 1000); // 1 second per item
    });
  }

  // --- 8. SVG ASSETS ---
  function getAssetSvg(type, x, y) {
    if (type === 'pc') {
      return `<rect x="${x-70}" y="${y-60}" width="140" height="85" rx="8" stroke="#06b6d4" stroke-width="3" fill="#1e293b"/><rect x="${x-55}" y="${y-45}" width="110" height="55" rx="4" fill="#0f172a" stroke="#06b6d4" stroke-width="2"/><circle cx="${x-35}" cy="${y-30}" r="4" fill="#10b981"/><rect x="${x-25}" y="${y-35}" width="60" height="4" fill="#06b6d4" opacity="0.6"/><rect x="${x-25}" y="${y-25}" width="40" height="4" fill="#06b6d4" opacity="0.6"/><path d="M ${x-20} ${y+25} L ${x+20} ${y+25} L ${x+30} ${y+40} L ${x-30} ${y+40} Z" fill="#06b6d4" opacity="0.3"/>`;
    }
    if (type === 'server') {
      return `<rect x="${x-60}" y="${y-80}" width="120" height="160" rx="8" stroke="#a78bfa" stroke-width="3" fill="#1e293b"/><rect x="${x-45}" y="${y-65}" width="90" height="35" rx="3" fill="#0f172a" stroke="#a78bfa" stroke-width="1"/><circle cx="${x-35}" cy="${y-50}" r="4" fill="#10b981"/><rect x="${x-20}" y="${y-55}" width="50" height="4" fill="#a78bfa" opacity="0.5"/><rect x="${x-45}" y="${y-20}" width="90" height="35" rx="3" fill="#0f172a" stroke="#a78bfa" stroke-width="1"/><circle cx="${x-35}" cy="${y-5}" r="4" fill="#10b981"/><rect x="${x-20}" y="${y-10}" width="50" height="4" fill="#a78bfa" opacity="0.5"/><rect x="${x-45}" y="${y+25}" width="90" height="35" rx="3" fill="#0f172a" stroke="#a78bfa" stroke-width="1"/><circle cx="${x-35}" cy="${y+40}" r="4" fill="#10b981"/><rect x="${x-20}" y="${y+35}" width="50" height="4" fill="#a78bfa" opacity="0.5"/><rect x="${x-40}" y="${y+75}" width="80" height="5" fill="#a78bfa"/>`;
    }
        if (type === 'database') {
      return `<g filter="url(#glow)">
        <path d="M ${x-50} ${y-60} L ${x+50} ${y-60} L ${x+70} ${y-40} L ${x-30} ${y-40} Z" fill="#1e293b" stroke="#06b6d4" stroke-width="2"/>
        <path d="M ${x-30} ${y-40} L ${x+70} ${y-40} L ${x+70} ${y+60} L ${x-30} ${y+60} Z" fill="url(#serverGrad)" stroke="#06b6d4" stroke-width="2"/>
        <path d="M ${x-50} ${y-60} L ${x-30} ${y-40} L ${x-30} ${y+60} L ${x-50} ${y+40} Z" fill="#161b22" stroke="#06b6d4" stroke-width="2"/>
        <ellipse cx="${x-10}" cy="${y-40}" rx="40" ry="10" fill="#0d1117" stroke="#06b6d4" stroke-width="2"/>
        <ellipse cx="${x-10}" cy="${y-20}" rx="40" ry="10" fill="#0d1117" stroke="#06b6d4" stroke-width="2"/>
        <ellipse cx="${x-10}" cy="${y}" rx="40" ry="10" fill="#0d1117" stroke="#06b6d4" stroke-width="2"/>
        <circle cx="${x+20}" cy="${y-40}" r="3" fill="#10b981"/>
        <circle cx="${x+20}" cy="${y-20}" r="3" fill="#10b981"/>
        <circle cx="${x+20}" cy="${y}" r="3" fill="#10b981"/>
      </g>`;
    }
    if (type === 'firewall') {
      return `<g filter="url(#glow)">
        <path d="M ${x-50} ${y-50} L ${x+50} ${y-50} L ${x+70} ${y-30} L ${x-30} ${y-30} Z" fill="#1e293b" stroke="#ef4444" stroke-width="2"/>
        <path d="M ${x-30} ${y-30} L ${x+70} ${y-30} L ${x+70} ${y+50} L ${x-30} ${y+50} Z" fill="url(#serverGrad)" stroke="#ef4444" stroke-width="2"/>
        <path d="M ${x-50} ${y-50} L ${x-30} ${y-30} L ${x-30} ${y+50} L ${x-50} ${y+30} Z" fill="#161b22" stroke="#ef4444" stroke-width="2"/>
        <path d="M ${x} ${y-40} L ${x+10} ${y-20} L ${x-10} ${y-20} L ${x+5} ${y} L ${x-15} ${y+10} L ${x-5} ${y-20} L ${x-20} ${y-20} Z" fill="#ef4444" />
      </g>`;
    }
    if (type === 'router') {
      return `<rect x="${x-80}" y="${y-35}" width="160" height="70" rx="12" stroke="#fbbf24" stroke-width="3" fill="#1e293b"/><rect x="${x-65}" y="${y-25}" width="130" height="50" rx="6" fill="#0f172a" stroke="#fbbf24" stroke-width="1"/><circle cx="${x-30}" cy="${y}" r="5" fill="#10b981"/><circle cx="${x}" cy="${y}" r="5" fill="#10b981"/><circle cx="${x+30}" cy="${y}" r="5" fill="#10b981"/><line x1="${x-40}" y1="${y-35}" x2="${x-60}" y2="${y-80}" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/><line x1="${x+40}" y1="${y-35}" x2="${x+60}" y2="${y-80}" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${y-35}" x2="${x}" y2="${y-85}" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (type === 'user' || type === 'stickman') {
      return `<circle cx="${x}" cy="${y-55}" r="28" stroke="#10b981" stroke-width="4" fill="#1e293b"/><circle cx="${x-10}" cy="${y-60}" r="4" fill="#10b981"/><circle cx="${x+10}" cy="${y-60}" r="4" fill="#10b981"/><path d="M ${x-10} ${y-45} Q ${x} ${y-35} ${x+10} ${y-45}" stroke="#10b981" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M ${x-15} ${y-70} Q ${x} ${y-90} ${x+15} ${y-70}" stroke="#10b981" stroke-width="4" fill="none" stroke-linecap="round"/><line x1="${x}" y1="${y-27}" x2="${x}" y2="${y+35}" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${y-10}" x2="${x-35}" y2="${y+15}" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${y-10}" x2="${x+35}" y2="${y+15}" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${y+35}" x2="${x-30}" y2="${y+80}" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${y+35}" x2="${x+30}" y2="${y+80}" stroke="#10b981" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (type === 'cloud') {
      return `<path d="M ${x-70} ${y+15} Q ${x-85} ${y-45} ${x-25} ${y-45} Q ${x-15} ${y-95} ${x+35} ${y-60} Q ${x+80} ${y-85} ${x+80} ${y-15} Q ${x+105} ${y-15} ${x+90} ${y+35} Z" stroke="#ec4899" stroke-width="4" fill="#1e293b"/><path d="M ${x-70} ${y+15} Q ${x-85} ${y-45} ${x-25} ${y-45} Q ${x-15} ${y-95} ${x+35} ${y-60} Q ${x+80} ${y-85} ${x+80} ${y-15} Q ${x+105} ${y-15} ${x+90} ${y+35} Z" fill="#ec4899" opacity="0.15"/>`;
    }
    if (type === 'lock') {
      return `<rect x="${x-30}" y="${y-15}" width="60" height="50" rx="8" stroke="#fbbf24" stroke-width="4" fill="#1e293b"/><path d="M ${x-18} ${y-15} L ${x-18} ${y-45} A 18 18 0 0 1 ${x+18} ${y-45} L ${x+18} ${y-15}" stroke="#fbbf24" stroke-width="4" fill="none"/><circle cx="${x}" cy="${y+10}" r="6" fill="#fbbf24"/><rect x="${x-2}" y="${y+10}" width="4" height="12" fill="#fbbf24"/>`;
    }
    if (type === 'packet') {
      return `<rect x="${x-25}" y="${y-25}" width="50" height="50" rx="6" fill="#06b6d4" opacity="0.9"/><text x="${x}" y="${y+7}" fill="#000" font-size="16" font-weight="bold" font-family="monospace" text-anchor="middle">PKT</text>`;
    }
    if (type === 'domain') {
      return `<rect x="${x-110}" y="${y-25}" width="220" height="50" rx="10" fill="#1e293b" stroke="#a78bfa" stroke-width="3"/><text x="${x}" y="${y+10}" fill="#a78bfa" font-size="28" font-weight="bold" font-family="monospace" text-anchor="middle">google.com</text>`;
    }
    return '';
  }

  playBtn.addEventListener('click', window.startChalkboardLesson);
})();
// ==================== END CHALKBOARD ====================

async function renderCourseDashboard(courseId) {
  // INTERCEPT FOR AI TUTOR DEMO
  if (courseId === 'ai-tutor') {
    if (typeof window.openChalkboard === 'function') {
      window.openChalkboard();
      return;
    }
  }
  document.body.classList.remove('landing-mode');
  hideAIWidget();
  if (!currentUser) { renderPage('login'); return; }
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading course...</p></div>';

  try {
    // Fetch fresh course + progress
    const [courseRes, progressRes] = await Promise.all([
      fetch('/api/courses/' + courseId).then(r => r.json()),
      apiRequest('/courses/' + courseId + '/progress')
    ]);

    const course = courseRes.course;
    const modules = courseRes.modules || [];
    const progress = progressRes.progress;

    currentCourseModules = modules;
    currentModuleProgress = progress;

    const completedCount = progress.completedCount || 0;
    const totalModules = modules.length || progress.totalModules || 0;
    const percent = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;
    const timeHours = Math.floor((progress.totalTimeSpent || 0) / 3600);
    const timeMins = Math.floor(((progress.totalTimeSpent || 0) % 3600) / 60);
    const totalXP = progress.totalXPEarned || 0;
    const totalMinutes = course.totalMinutes || modules.reduce((s, m) => s + (m.estimatedMinutes || 30), 0);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalMins = totalMinutes % 60;

    // Ring circumference for progress
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - percent / 100);

    // Build module cards
    const moduleCardsHtml = modules.map(m => {
      const status = progress.modules.find(p => p.moduleId === m.moduleId) || {};
      const isCompleted = status.completed;
      const isUnlocked = status.unlocked;
      const isBookmarked = status.bookmarked;
      const score = status.quizScore;


      const iconState = isCompleted ? 'fa-circle-check text-emerald-400' :
                        isUnlocked ? 'fa-circle-play text-cyan-400' :
                        'fa-lock text-gray-500';


      const clickable = isUnlocked ? `onclick="window.openAdaBoard(${m.moduleId})"` : '';
      const cursor = isUnlocked ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-not-allowed';

      return `
        <div class="glass rounded-2xl p-5 min-h- flex flex-col justify-between ${cursor} transition-all duration-200 relative overflow-hidden group" data-module="${m.moduleId}" data-status="${isCompleted ? 'done' : isUnlocked ? 'todo' : 'locked'}" data-bookmarked="${isBookmarked}" ${clickable}>
          ${isBookmarked ? '<i class="fa-solid fa-bookmark absolute top-3 right-3 text-amber-400 text-xs"></i>' : ''}
          <div class="flex items-start gap-3">
            <i class="fa-solid ${iconState} text-xl mt-0.5"></i>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs text-gray-400 font-mono">M${m.moduleId}</span>
              </div>
              <h4 class="font-bold text-sm leading-tight mb-1">${escapeHtml(m.name)}</h4>
              <div class="flex items-center gap-3 text-xs text-gray-400 mt-2 flex-wrap">
                <span><i class="fa-regular fa-clock mr-1"></i>${m.estimatedMinutes || 30} min</span>
                
                ${isCompleted && score !== null ? `<span class="text-emerald-400"><i class="fa-solid fa-trophy mr-1"></i>${score}%</span>` : ''}
              </div>
              ${!isUnlocked ? '<p class="text-xs text-gray-500 mt-2 italic">Complete previous module to unlock</p>' : ''}
              ${isCompleted ? '<p class="text-xs text-emerald-400 mt-2"><i class="fa-solid fa-check mr-1"></i>Completed</p>' : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 py-6">

        <!-- BACK + HEADER -->
        <button onclick="window.renderPage('dashboard')" class="text-gray-400 hover:text-white mb-4 text-sm">
          <i class="fa-solid fa-arrow-left mr-1"></i> Back to Dashboard
        </button>

        <div class="glass rounded-3xl p-6 mb-6 overflow-hidden relative">
          <div class="absolute inset-0 opacity-10" style="background-image: url('${course.bannerImage || ''}'); background-size: cover; background-position: center;"></div>
          <div class="relative flex flex-col md:flex-row items-center gap-6">
            <!-- Progress ring -->
            <div class="relative flex-shrink-0">
              <svg width="120" height="120" viewBox="0 0 120 120" class="transform -rotate-90">
                <circle cx="60" cy="60" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
                <circle cx="60" cy="60" r="${radius}" fill="none" stroke="url(#ringGradient)" stroke-width="8" stroke-linecap="round"
                        stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}" style="transition: stroke-dashoffset 1s ease;"/>
                <defs>
                  <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#a855f7"/>
                    <stop offset="100%" stop-color="#06b6d4"/>
                  </linearGradient>
                </defs>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-2xl font-black gradient-text">${percent}%</span>
                <span class="text-xs text-gray-400">${completedCount}/${totalModules}</span>
              </div>
            </div>

            <!-- Course info -->
            <div class="flex-1 text-center md:text-left">
              <div class="flex items-center gap-2 justify-center md:justify-start mb-2">
                <i class="fa-solid ${course.icon || 'fa-certificate'} text-2xl text-purple-400"></i>
                <span class="text-xs px-3 py-1 glass rounded-full">${course.level || 'Professional'}</span>
              </div>
              <h1 class="text-2xl md:text-3xl font-black mb-2">${escapeHtml(course.name)}</h1>
              <p class="text-gray-400 text-sm mb-4">${escapeHtml(course.description || '')}</p>
              <div class="flex flex-wrap gap-4 justify-center md:justify-start text-sm">
                <span class="text-gray-300"><i class="fa-solid fa-layer-group text-cyan-400 mr-1"></i>${totalModules} modules</span>
                <span class="text-gray-300"><i class="fa-regular fa-clock text-purple-400 mr-1"></i>${totalHours}h ${totalMins}m total</span>
                
                ${progress.totalTimeSpent > 0 ? `<span class="text-gray-300"><i class="fa-solid fa-hourglass-half text-emerald-400 mr-1"></i>${timeHours}h ${timeMins}m studied</span>` : ''}
              </div>
            </div>

            <!-- CTA -->
            <div class="flex-shrink-0 w-full md:w-auto">
              ${progress.examUnlocked
                ? `<button onclick="window.startExamCheck('${courseId}')" class="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold glow"><i class="fa-solid fa-trophy mr-2"></i>Take Final Exam</button>`
                : progress.nextModuleId
                  ? `<button onclick="window.openAdaBoard(${progress.nextModuleId})" class="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold glow"><i class="fa-solid fa-play mr-2"></i>Resume Module ${progress.nextModuleId}</button>`
                  : '<p class="text-gray-400 text-sm">All modules complete!</p>'}
            </div>
          </div>
        </div>

        <!-- MAIN GRID -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <!-- MODULES SIDEBAR -->
          <div class="lg:col-span-2">
            <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 class="text-xl font-black"><i class="fa-solid fa-list-check text-cyan-400 mr-2"></i>Modules</h2>
              <div class="flex gap-1 glass rounded-xl p-1">
                <button onclick="window.filterModules('all')" data-filter="all" class="filter-btn px-3 py-1 text-xs rounded-lg font-semibold bg-purple-600">All</button>
                <button onclick="window.filterModules('todo')" data-filter="todo" class="filter-btn px-3 py-1 text-xs rounded-lg font-semibold text-gray-400 hover:text-white">To Do</button>
                <button onclick="window.filterModules('done')" data-filter="done" class="filter-btn px-3 py-1 text-xs rounded-lg font-semibold text-gray-400 hover:text-white">Done</button>
                <button onclick="window.filterModules('bookmark')" data-filter="bookmark" class="filter-btn px-3 py-1 text-xs rounded-lg font-semibold text-gray-400 hover:text-white">⭐</button>
              </div>
            </div>
            <div class="space-y-3" id="moduleListContainer">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">${moduleCardsHtml}</div>
            </div>

            <!-- __renderExamCard call -->
            ${__renderExamCard(courseId, progress)}
          </div>

          <!-- SIDE PANEL -->
          <div class="lg:col-span-1 space-y-6">

            <!-- WHAT YOU'LL LEARN -->
            ${course.learningOutcomes && course.learningOutcomes.length ? `
            <div class="glass rounded-2xl p-5">
              <h3 class="font-black text-lg mb-3"><i class="fa-solid fa-graduation-cap text-cyan-400 mr-2"></i>What You'll Learn</h3>
              <ul class="space-y-2">
                ${course.learningOutcomes.map(o => `<li class="text-sm text-gray-300 flex gap-2"><i class="fa-solid fa-check text-emerald-400 mt-0.5 flex-shrink-0"></i><span>${escapeHtml(o)}</span></li>`).join('')}
              </ul>
            </div>` : ''}

            <!-- CAREER PATHS -->
            ${course.careerPaths && course.careerPaths.length ? `
            <div class="glass rounded-2xl p-5">
              <h3 class="font-black text-lg mb-3"><i class="fa-solid fa-briefcase text-purple-400 mr-2"></i>Career Paths</h3>
              <div class="flex flex-wrap gap-2">
                ${course.careerPaths.map(c => `<span class="text-xs px-3 py-1.5 bg-purple-500/20 border border-purple-500/40 rounded-full">${escapeHtml(c)}</span>`).join('')}
              </div>
            </div>` : ''}

            <!-- YOUR STATS -->
            <div class="glass rounded-2xl p-5">
              <h3 class="font-black text-lg mb-3"><i class="fa-solid fa-chart-line text-emerald-400 mr-2"></i>Your Progress</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between"><span class="text-gray-400">Modules done</span><span class="font-bold">${completedCount}/${totalModules}</span></div>
                <div class="flex justify-between"><span class="text-gray-400">Time studied</span><span class="font-bold">${timeHours}h ${timeMins}m</span></div>
                
                <div class="flex justify-between"><span class="text-gray-400">Exam status</span><span class="font-bold ${progress.examUnlocked ? 'text-emerald-400' : 'text-gray-500'}">${progress.examUnlocked ? 'Unlocked' : 'Locked'}</span></div>
              </div>
            </div>

            <!-- NEXT UP -->
            ${progress.nextModuleId ? `
            <div class="glass rounded-2xl p-5 border-l-4 border-cyan-500/60">
              <p class="text-xs uppercase tracking-widest text-cyan-400 font-bold mb-1">Next Up</p>
              <h3 class="font-black text-base mb-1">${escapeHtml(progress.nextModuleName || '')}</h3>
              <button onclick="window.openAdaBoard(${progress.nextModuleId})" class="mt-3 w-full py-2 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-sm">
                <i class="fa-solid fa-play mr-1"></i>Continue
              </button>
            </div>` : ''}

          </div>
        </div>
      </div>
    `;

    if (typeof AOS !== 'undefined') AOS.refresh();
  } catch (error) {
    console.error('Dashboard error:', error);
    root.innerHTML = `<div class="glass rounded-3xl p-12 text-center max-w-lg mx-auto mt-10"><p class="text-red-400 mb-4">Failed to load course: ${error.message}</p><button onclick="window.renderPage('dashboard')" class="bg-purple-600 px-6 py-2 rounded-xl">← Dashboard</button></div>`;
  }
}

// ==================== RETRY QUIZ ====================
window.retryQuiz = async function (courseId, moduleId, moduleName) {
  try {
    showToast('Reloading quiz with shuffled questions...', 'info');
    await renderModulePage(courseId, moduleId);
  } catch (e) {
    console.error('[Quiz] Retry error:', e);
    showToast('Failed to reload quiz', 'error');
  }
};

window.__moduleExamGate = function(courseId, moduleId) {
  if (typeof showToast === "function") {
    showToast("📋 Please pass this module exam (70%+) before moving to the next module", "warning");
  }
  var allBtns = document.querySelectorAll("button[onclick]");
  for (var i = 0; i < allBtns.length; i++) {
    var oc = allBtns[i].getAttribute("onclick") || "";
    if (oc.indexOf("startModuleQuiz") !== -1 && oc.indexOf("false") !== -1) {
      allBtns[i].scrollIntoView({ behavior: "smooth", block: "center" });
      allBtns[i].classList.add("ring-2", "ring-yellow-400");
      setTimeout(function() { allBtns[i].classList.remove("ring-2", "ring-yellow-400"); }, 2500);
      break;
    }
  }
};

// ==================== START MODULE QUIZ (v2) ====================
window.startModuleQuiz = async function (courseId, moduleId, isPractice) {
  if (!isPractice && typeof window.startAntiCheat === "function") {
    window.startAntiCheat();
  }
  try {
    const token = localStorage.getItem('auth_token');
    const url = `/api/courses/${courseId}/modules/${moduleId}/quiz` + (isPractice ? '?practice=1' : '');
    const res = await fetch(url, {
      headers: token ? { Authorization: 'Bearer ' + token } : {}
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Failed to load quiz');
    if (data.cooldown) {
      // __cooldownUI — module exam cooldown active
      const mins = Math.ceil((data.secondsRemaining || 0) / 60);
      const retryAt = data.retryAt ? new Date(data.retryAt) : null;
      const timeStr = retryAt ? retryAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
      const overlay = document.createElement("div");
      overlay.id = "quizOverlay";
      overlay.className = "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4";
      overlay.innerHTML = '<div class="glass rounded-3xl p-8 max-w-md text-center"><div class="text-6xl mb-4">⏳</div><h2 class="text-2xl font-black mb-2">Cooldown Active</h2><p class="text-gray-300 mb-4">' + (data.message || "Please wait before retrying this module exam.") + '</p><p class="text-sm text-gray-400 mb-6">Retake available at <strong class="text-white">' + timeStr + '</strong> (~' + mins + ' min from now)</p><p class="text-xs text-gray-500 mb-6">Use the time to re-read the module content. Failing twice quickly triggers a 2-hour cooldown.</p><button onclick="document.getElementById(\'quizOverlay\').remove()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold">Got it</button></div>';
      document.body.appendChild(overlay);
      if (typeof window.stopAntiCheat === "function") window.stopAntiCheat();
      return;
    }

    if (!data.questions || !data.questions.length) {
      showToast('No quiz questions available for this module yet.', 'info');
      return;
    }

    renderModuleQuizOverlay(courseId, moduleId, data.questions, isPractice, 300); // 5 min
  } catch (e) {
    console.error('[Quiz] Error:', e);
    showToast('Failed to start quiz: ' + e.message, 'error');
  }
};

// ============= NEW QUIZ OVERLAY (uses new endpoints) =============

// __renderQuizResult — score-only on fail, no correct answers revealed
window.__renderQuizResult = function(score, passed, correct, total) {
  var pct = Math.round(score);
  var color = passed ? 'text-emerald-400' : 'text-red-400';
  var html = '<div class="text-center p-6">';
  html += '<div class="text-6xl mb-4">' + (passed ? '🎉' : '📖') + '</div>';
  html += '<h2 class="text-3xl font-black mb-2">' + (passed ? 'Passed!' : 'Not Yet') + '</h2>';
  html += '<p class="text-4xl font-black ' + color + ' mb-2">' + pct + '%</p>';
  html += '<p class="text-sm text-gray-400 mb-6">' + correct + ' of ' + total + ' correct</p>';
  if (!passed) {
    html += '<p class="text-sm text-gray-300 mb-6">Review the module content and try again. Correct answers are hidden on failed attempts — this helps you actually learn the material.</p>';
  }
  html += '<button onclick="window.__closeQuizResult()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold">Close</button>';
  html += '</div>';
  return html;
};

window.__closeQuizResult = function() {
  var el = document.getElementById('quizOverlay');
  if (el) el.remove();
  if (typeof window.stopAntiCheat === 'function') window.stopAntiCheat();
};

function renderModuleQuizOverlay(courseId, moduleId, questions, isPractice, timeLimitSeconds) {
  // ---- Bomb timer sound (Web Audio API) ----
  var _audioCtx = null;
  function _getAudioCtx() {
    if (!_audioCtx) {
      try { _audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {}
    }
    return _audioCtx;
  }
  function _playTick(intensity) {
    // intensity: 1 = normal, 2 = urgent, 3 = critical
    var ctx = _getAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = intensity === 3 ? 1200 : (intensity === 2 ? 900 : 700);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }
  function _playBombBoom() {
    var ctx = _getAudioCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    // Low-frequency boom
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

const overlay = document.createElement('div');
  overlay.id = 'quizOverlay';
  // ---- 10-minute module exam timer ----
  var _examSecondsLeft = (typeof timeLimitSeconds === "number" && timeLimitSeconds > 0) ? timeLimitSeconds : 300;
  var _examTimerId = null;
  var _isPracticeMode = isPractice === true;
  function _startExamTimer() {
    if (_isPracticeMode) return;
    if (_examTimerId) clearInterval(_examTimerId);
    _examTimerId = setInterval(function() {
      _examSecondsLeft--;
      // Sound: tick every second during last 60s, boom on last 10s
      if (_examSecondsLeft <= 60 && _examSecondsLeft > 0) {
        var _intensity = _examSecondsLeft <= 10 ? 3 : (_examSecondsLeft <= 30 ? 2 : 1);
        _playTick(_intensity);
      }
      var el = document.getElementById("moduleExamTimer");
      if (el) {
        var m = Math.floor(_examSecondsLeft / 60);
        var s = _examSecondsLeft % 60;
        el.innerText = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
        if (_examSecondsLeft <= 60) el.style.color = "#f87171";
      }
      if (_examSecondsLeft <= 0) {
        _playBombBoom();
        clearInterval(_examTimerId);
        _examTimerId = null;
        if (typeof window.__quizSubmit === "function") {
          if (typeof showToast === "function") showToast("⏰ Time is up! Submitting your answers...", "warning");
          setTimeout(function() { window.__quizSubmit(); }, 800);
        }
      }
    }, 1000);
  }
  function _stopExamTimer() { if (_examTimerId) { clearInterval(_examTimerId); _examTimerId = null; } }
  // Cleanup on close
  var _origQuizClose = window.__quizClose;
  window.__quizClose = function() { _stopExamTimer(); if (typeof _origQuizClose === "function") return _origQuizClose.apply(this, arguments); };
  // Cleanup on submit
  var _origQuizSubmit = window.__quizSubmit;
  window.__quizSubmit = function() { _stopExamTimer(); if (typeof _origQuizSubmit === "function") return _origQuizSubmit.apply(this, arguments); };
  _startExamTimer();

  overlay.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto';
  document.body.appendChild(overlay);

  const answers = {};
  let currentIdx = 0;

  function render() {
    const q = questions[currentIdx];
    const selected = answers[q.id];
    const progress = Math.round(((currentIdx + 1) / questions.length) * 100);

    overlay.innerHTML = `
      <div class="glass rounded-3xl p-6 md:p-8 max-w-2xl w-full my-8">
        <div class="flex items-center justify-between mb-6">
          <span class="text-xs px-3 py-1 ${isPractice ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'} rounded-full">
            ${isPractice ? '📝 Practice' : 'Module Exam'}
          </span>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400">${currentIdx + 1} / ${questions.length}</span>
          ${!isPractice ? '<span id="moduleExamTimer" class="text-sm font-mono font-bold text-cyan-400 ml-3">05:00</span>' : ''}
            <button onclick="window.__quizClose(${Object.keys(answers).length}, ${questions.length}, ${isPractice})" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-red-500/30 text-white flex items-center justify-center transition" title="Close quiz">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div class="w-full h-1 bg-white/10 rounded-full mb-6 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-purple-600 to-cyan-500 transition-all" style="width: ${progress}%"></div>
        </div>

        <h3 class="text-lg font-bold mb-6">${escapeHtml(q.text)}</h3>

        <div class="space-y-3 mb-6">
          ${q.options.map((opt, i) => `
            <button onclick="window.__quizPick('${q.id}', ${i})"
              class="quiz-opt w-full text-left p-4 rounded-2xl border transition ${selected === i ? 'border-purple-500 bg-purple-500/20' : 'border-white/10 bg-white/5 hover:bg-white/10'}">
              <span class="inline-block w-6 h-6 text-center text-xs leading-6 rounded-full bg-white/10 mr-2">${String.fromCharCode(65 + i)}</span>
              ${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>

        <div class="flex justify-between gap-3">
          <button onclick="window.__quizPrev()" class="glass px-6 py-3 rounded-2xl font-bold text-sm" ${currentIdx === 0 ? 'disabled style="opacity:.4"' : ''}>← Prev</button>
          ${currentIdx === questions.length - 1
            ? `<button onclick="window.__quizSubmit()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow">Submit ✓</button>`
            : `<button onclick="window.__quizNext()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow" ${selected === null || selected === undefined ? 'disabled style="opacity:.4;cursor:not-allowed"': ''}>Next →</button>`}
        </div>
      </div>
    `;
  }

  window.__quizPick = (qid, i) => { answers[qid] = i; render(); };
  window.__quizNext = () => { var q = questions[currentIdx]; var sel = q ? answers[q.id] : undefined; if (sel === null || sel === undefined) { if (typeof showToast === "function") showToast("Please select an answer before continuing", "warning"); return; } if (currentIdx < questions.length - 1) { currentIdx++; render(); } };
  window.__quizPrev = () => { if (currentIdx > 0) { currentIdx--; render(); } };

  window.__quizSubmit = async () => {
  // submitAntiCheatWired
  if (typeof window.stopAntiCheat === "function") window.stopAntiCheat();
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch(`/api/courses/${courseId}/modules/${moduleId}/quiz/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {})
        },
        body: JSON.stringify({ answers, isPractice })
      });
      const data = await res.json();
    // __renderQuizResultHook — score-only on fail
    if (!isPractice && !data.passed) {
      var _ovEl = document.getElementById("quizOverlay");
      if (_ovEl) {
        _ovEl.innerHTML = window.__renderQuizResult(data.score || 0, false, data.correct || 0, data.total || 0);
      }
      return;
    }

      if (!res.ok) throw new Error(data.error || 'Submit failed');

      const passed = data.passed;
      overlay.innerHTML = `
        <div class="glass rounded-3xl p-10 max-w-lg w-full text-center my-8">
          <div class="w-24 h-24 mx-auto mb-6 rounded-full ${passed ? 'bg-gradient-to-r from-emerald-400 to-cyan-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'} flex items-center justify-center">
            <i class="fa-solid ${passed ? 'fa-trophy' : 'fa-redo'} text-4xl text-white"></i>
          </div>
          <h2 class="text-3xl font-black mb-2">${data.score}%</h2>
          <p class="text-gray-400 mb-4">${data.correct} of ${data.total} correct</p>
          <p class="text-lg font-bold mb-2 ${passed ? 'text-emerald-400' : 'text-amber-400'}">
            ${passed ? '🎉 ' + (isPractice ? 'Great practice!' : 'Module Passed!') : '😅 Need ' + data.passScore + '% to pass'}
          </p>
          
          <button onclick="document.getElementById('quizOverlay').remove(); window.renderModulePage('${courseId}', ${moduleId});" class="w-full bg-gradient-to-r from-purple-600 to-cyan-500 py-3 rounded-2xl font-bold">
            ${passed ? 'Continue →' : 'Back to Module'}
          </button>
        </div>
      `;
    } catch (e) {
      console.error('[Quiz] Submit error:', e);
      showToast('Submit failed: ' + e.message, 'error');
    }
  };


  window.__quizClose = (answeredCount, totalQuestions, wasPractice) => {
  // closeAntiCheatWired
  if (typeof window.stopAntiCheat === "function") window.stopAntiCheat();
    const hasProgress = answeredCount > 0 && answeredCount < totalQuestions;
    if (hasProgress) {
      if (!confirm('You have unanswered questions. Exit anyway? Progress will not be saved.')) return;
    }
    const el = document.getElementById('quizOverlay');
    if (el) el.remove();
    showToast(wasPractice ? 'Practice quiz closed' : 'Quiz closed — no score saved', 'info');
  };
  render();
}// Fallback: fetch and run quiz inline
async function runInlineModuleQuiz(courseId, moduleId, isPractice) {
  showToast('Loading quiz...', 'info');
  const root = document.getElementById('app-root');
  const overlay = document.createElement('div');
  overlay.id = 'quizOverlay';
  overlay.className = 'fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto';
  overlay.innerHTML = '<div class="glass rounded-3xl p-10 max-w-lg w-full text-center"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading quiz...</p></div>';
  document.body.appendChild(overlay);

  try {
    // Fetch questions for this module
    const token = localStorage.getItem('auth_token');
    const res = await fetch(`/api/exams/questions/${courseId}/${moduleId}`, {
      headers: token ? { Authorization: 'Bearer ' + token } : {}
    });

    let data;
    if (res.ok) {
      data = await res.json();
    } else {
      // Try alternate endpoint
      const res2 = await fetch(`/api/exams/${courseId}/module/${moduleId}`, {
        headers: token ? { Authorization: 'Bearer ' + token } : {}
      });
      if (!res2.ok) throw new Error('Could not load quiz questions');
      data = await res2.json();
    }

    const questions = data.questions || data || [];
    if (!questions.length) throw new Error('No questions available');

    renderQuizUI(overlay, questions, courseId, moduleId, isPractice);
  } catch (e) {
    overlay.innerHTML = `<div class="glass rounded-3xl p-10 max-w-lg w-full text-center">
      <i class="fa-solid fa-triangle-exclamation text-4xl text-amber-400 mb-4"></i>
      <h2 class="text-xl font-black mb-2">Quiz Unavailable</h2>
      <p class="text-gray-400 text-sm mb-6">${e.message}</p>
      <button onclick="document.getElementById('quizOverlay').remove()" class="bg-purple-600 px-6 py-2 rounded-xl">Close</button>
    </div>`;
  }
}

function renderQuizUI(overlay, questions, courseId, moduleId, isPractice) {
  // Shuffle questions
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  const answers = new Array(shuffled.length).fill(null);
  let currentIdx = 0;

  function render() {
    const q = shuffled[currentIdx];
    const selected = answers[currentIdx];
    const progress = Math.round(((currentIdx + 1) / shuffled.length) * 100);

    overlay.innerHTML = `
      <div class="glass rounded-3xl p-6 md:p-8 max-w-2xl w-full">
        <div class="flex items-center justify-between mb-6">
          <span class="text-xs px-3 py-1 bg-purple-500/20 rounded-full">${isPractice ? '📝 Practice' : 'Module Exam'}</span>
          <span class="text-sm text-gray-400">${currentIdx + 1} / ${shuffled.length}</span>
        </div>

        <div class="w-full h-1 bg-white/10 rounded-full mb-6 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-purple-600 to-cyan-500" style="width: ${progress}%"></div>
        </div>

        <h3 class="text-lg font-bold mb-6">${escapeHtml(q.text)}</h3>

        <div class="space-y-3 mb-6" id="answersContainer">
          ${q.options.map((opt, i) => `
            <button onclick="window.__quizSelect(${i})" data-idx="${i}"
              class="quiz-option w-full text-left p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition ${selected === i ? 'border-purple-500 bg-purple-500/20' : ''}">
              <span class="inline-block w-6 h-6 text-center text-xs leading-6 rounded-full bg-white/10 mr-2">${String.fromCharCode(65 + i)}</span>
              ${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>

        <div class="flex justify-between gap-3">
          <button onclick="window.__quizPrev()" class="glass px-6 py-3 rounded-2xl font-bold text-sm" ${currentIdx === 0 ? 'disabled style="opacity:.4"' : ''}>← Prev</button>
          ${currentIdx === shuffled.length - 1
            ? `<button onclick="window.__quizSubmit()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow">Submit ✓</button>`
            : `<button onclick="window.__quizNext()" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow" ${selected === null ? 'disabled style="opacity:.4"' : ''}>Next →</button>`}
        </div>
      </div>
    `;
  }

  window.__quizSelect = (i) => { answers[currentIdx] = i; render(); };
  window.__quizNext = () => { if (answers[currentIdx] !== null && currentIdx < shuffled.length - 1) { currentIdx++; render(); } };
  window.__quizPrev = () => { if (currentIdx > 0) { currentIdx--; render(); } };

  window.__quizSubmit = async () => {
    // Calculate score
    let correct = 0;
    shuffled.forEach((q, i) => { if (answers[i] === q.correct) correct++; });
    const score = Math.round((correct / shuffled.length) * 100);
    const passed = score >= 70;

    // Save result
    try {
      const token = localStorage.getItem('auth_token');
      await fetch(`/api/courses/${courseId}/modules/${moduleId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {})
        },
        body: JSON.stringify({ quizScore: score, isPractice })
      });
    } catch (e) { console.warn('[Quiz] Save failed:', e); }

    overlay.innerHTML = `
      <div class="glass rounded-3xl p-10 max-w-lg w-full text-center">
        <div class="w-24 h-24 mx-auto mb-6 rounded-full ${passed ? 'bg-gradient-to-r from-emerald-400 to-cyan-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'} flex items-center justify-center">
          <i class="fa-solid ${passed ? 'fa-trophy' : 'fa-redo'} text-4xl text-white"></i>
        </div>
        <h2 class="text-3xl font-black mb-2">${score}%</h2>
        <p class="text-gray-400 mb-6">${correct} of ${shuffled.length} correct</p>
        <p class="text-lg font-bold mb-6 ${passed ? 'text-emerald-400' : 'text-amber-400'}">
          ${passed ? '🎉 ' + (isPractice ? 'Great practice!' : 'Module Passed!') : '😅 Need 70% to pass'}
        </p>
        <div class="flex gap-3">
          <button onclick="document.getElementById('quizOverlay').remove(); window.renderModulePage('${courseId}', ${moduleId});" class="flex-1 glass px-6 py-3 rounded-2xl font-bold">
            ${passed ? 'Continue' : 'Try Again'}
          </button>
        </div>
      </div>
    `;

    if (passed && !isPractice) {
      showToast('Module passed!', 'success');
    }
  };


  window.__quizClose = (answeredCount, totalQuestions, wasPractice) => {
    const hasProgress = answeredCount > 0 && answeredCount < totalQuestions;
    if (hasProgress) {
      if (!confirm('You have unanswered questions. Exit anyway? Progress will not be saved.')) return;
    }
    const el = document.getElementById('quizOverlay');
    if (el) el.remove();
    showToast(wasPractice ? 'Practice quiz closed' : 'Quiz closed — no score saved', 'info');
  };
  render();
}

// ==================== LESSON DRAWER ====================
window.openLessonDrawer = function () {
  if (typeof showAIWidget === 'function') showAIWidget();

  // Mount Prof. Kelvin for this module (lazy — only while studying)
  var _drawer = document.getElementById('lessonDrawer');
  if (_drawer && typeof window.kelvinMount === 'function') {
    var _cid = _drawer.dataset.course;
    var _mid = parseInt(_drawer.dataset.module, 10);
    var _mname = (_drawer.querySelector('.lesson-drawer-header h2') || {}).textContent || 'Module';
    window.kelvinMount(_cid, _mid, _mname.replace(/^📖s*/, ''));
  }
  const backdrop = document.getElementById('lessonDrawerBackdrop');
  const drawer = document.getElementById('lessonDrawer');
  if (!drawer) { console.warn('[Drawer] Not found'); return; }

  backdrop.classList.add('active');
  drawer.classList.add('active');
  document.body.style.overflow = 'hidden';

  const body = document.getElementById('lessonDrawerBody');
  const key = 'lesson_scroll_' + drawer.dataset.course + '_' + drawer.dataset.module;
  const saved = sessionStorage.getItem(key);
  if (saved && body) {
    setTimeout(() => { body.scrollTop = parseInt(saved, 10); }, 100);
  }

  setTimeout(() => {
    if (body) {
      body.addEventListener('scroll', handleDrawerScroll);
      handleDrawerScroll();
    }
  }, 50);
};

window.closeLessonDrawer = function () {
  if (typeof hideAIWidget === 'function') hideAIWidget();
  if (typeof window.kelvinUnmount === 'function') window.kelvinUnmount();
  const backdrop = document.getElementById('lessonDrawerBackdrop');
  const drawer = document.getElementById('lessonDrawer');
  if (!drawer) return;

  const body = document.getElementById('lessonDrawerBody');
  const key = 'lesson_scroll_' + drawer.dataset.course + '_' + drawer.dataset.module;
  if (body) {
    sessionStorage.setItem(key, String(body.scrollTop));
    body.removeEventListener('scroll', handleDrawerScroll);
  }

  backdrop.classList.remove('active');
  drawer.classList.remove('active');
  document.body.style.overflow = '';

  const progressFill = document.getElementById('drawerProgress');
  if (progressFill && parseInt(progressFill.style.width, 10) >= 95) {
    markLessonAsRead(drawer.dataset.course, drawer.dataset.module);
  }
};

function handleDrawerScroll() {
  const body = document.getElementById('lessonDrawerBody');
  const fill = document.getElementById('drawerProgress');
  if (!body || !fill) return;
  const total = body.scrollHeight - body.clientHeight;
  const percent = total > 0 ? Math.min(100, (body.scrollTop / total) * 100) : 0;
  fill.style.width = percent + '%';
}

async function markLessonAsRead(courseId, moduleId) {
  try {
    await apiRequest(`/courses/${courseId}/modules/${moduleId}/read`, { method: 'POST' });
  } catch (e) { /* ignore */ }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const drawer = document.getElementById('lessonDrawer');
    if (drawer && drawer.classList.contains('active')) {
      window.closeLessonDrawer();
    }
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'lessonDrawerBackdrop') {
    window.closeLessonDrawer();
  }
});

// ==================== PROF. KELVIN — AI TEACHER ====================
window.kelvinState = { courseId: null, moduleId: null, history: [], busy: false, mounted: false };

window.kelvinMount = function (courseId, moduleId, moduleName) {
  // Remove old widget
  document.querySelectorAll('.kelvin-fab, .kelvin-panel').forEach(el => el.remove());

  window.kelvinState.courseId = courseId;
  window.kelvinState.moduleId = moduleId;
  window.kelvinState.history = [];
  window.kelvinState.busy = false;

  // Load saved history for this module
  try {
    const saved = sessionStorage.getItem(`kelvin_${courseId}_${moduleId}`);
    if (saved) window.kelvinState.history = JSON.parse(saved);
  } catch (e) {}

  // FAB
  const fab = document.createElement('button');
  fab.className = 'kelvin-fab';
  fab.id = 'kelvinFab';
  fab.innerHTML = `<span class="avatar">👨‍🏫</span><span>Ask Prof. Kelvin</span>`;
  fab.onclick = window.kelvinOpen;
  document.body.appendChild(fab);

  // Panel
  const panel = document.createElement('div');
  panel.className = 'kelvin-panel';
  panel.id = 'kelvinPanel';
  panel.innerHTML = `
    <div class="kelvin-header" onclick="if(event.target.closest('button'))return; window.kelvinToggleMin()">
      <div class="avatar">👨‍🏫</div>
      <div class="info">
        <div class="name">Prof. Kelvin</div>
        <div class="sub">${escapeHtml(moduleName || 'AI Tutor')} · Online</div>
      </div>
      <div class="actions">
        <button class="btn-icon" onclick="event.stopPropagation(); window.kelvinToggleMin()" title="Minimize">−</button>
        <button class="btn-icon" onclick="event.stopPropagation(); window.kelvinClose()" title="Close">✕</button>
      </div>
    </div>
    <div class="kelvin-body" id="kelvinBody"></div>
    <div class="kelvin-footer">
      <div class="kelvin-input-row">
        <textarea class="kelvin-input" id="kelvinInput" rows="1" placeholder="Ask anything about this module..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();window.kelvinSend();}"></textarea>
        <button class="kelvin-send" id="kelvinSend" onclick="window.kelvinSend()"><i class="fa-solid fa-arrow-up"></i></button>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  window.kelvinRender();
};

window.kelvinRender = function () {
  const body = document.getElementById('kelvinBody');
  if (!body) return;

  if (window.kelvinState.history.length === 0) {
    body.innerHTML = `
      <div class="kelvin-msg ai">
        <div class="avatar-sm">👨‍🏫</div>
        <div class="bubble">Hi, I'm <strong>Prof. Kelvin</strong> — your AI tutor. I've read this module and I'm here to help. Ask me anything about it.
          <div class="kelvin-quick">
            <button onclick="window.kelvinQuick('Explain the key concept like I\\'m 5')">🧠 Explain like I\\'m 5</button>
            <button onclick="window.kelvinQuick('Quiz me on this module')">📝 Quiz me</button>
            <button onclick="window.kelvinQuick('Summarize this module in 5 bullets')">📋 Summarize</button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  body.innerHTML = window.kelvinState.history.map(msg => {
    const cls = msg.role === 'user' ? 'user' : 'ai';
    const avatar = msg.role === 'user' ? '' : '<div class="avatar-sm">👨‍🏫</div>';
    const content = msg.role === 'user'
      ? escapeHtml(msg.content)
      : escapeHtml(msg.content).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return `<div class="kelvin-msg ${cls}">${avatar}<div class="bubble">${content}</div></div>`;
  }).join('');

  if (window.kelvinState.busy) {
    body.innerHTML += `<div class="kelvin-msg ai"><div class="avatar-sm">👨‍🏫</div><div class="kelvin-typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div></div>`;
  }

  body.scrollTop = body.scrollHeight;
};

window.kelvinSave = function () {
  try {
    sessionStorage.setItem(
      `kelvin_${window.kelvinState.courseId}_${window.kelvinState.moduleId}`,
      JSON.stringify(window.kelvinState.history)
    );
  } catch (e) {}
};

window.kelvinOpen = function () {
  document.getElementById('kelvinFab')?.classList.add('hidden');
  document.getElementById('kelvinPanel')?.classList.add('active');
  setTimeout(() => document.getElementById('kelvinInput')?.focus(), 200);
};

window.kelvinClose = function () {
  document.getElementById('kelvinPanel')?.classList.remove('active');
  document.getElementById('kelvinFab')?.classList.remove('hidden');
};

window.kelvinToggleMin = function () {
  const panel = document.getElementById('kelvinPanel');
  if (!panel) return;
  panel.classList.toggle('minimized');
};

window.kelvinQuick = function (text) {
  const input = document.getElementById('kelvinInput');
  if (input) input.value = text;
  window.kelvinSend();
};

window.kelvinSend = async function () {
  if (window.kelvinState.busy) return;

  const input = document.getElementById('kelvinInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  window.kelvinState.history.push({ role: 'user', content: text });
  window.kelvinState.busy = true;
  window.kelvinRender();
  window.kelvinSave();

  try {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/ai/module-tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      body: JSON.stringify({
        courseId: window.kelvinState.courseId,
        moduleId: window.kelvinState.moduleId,
        messages: window.kelvinState.history
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Prof. Kelvin is unavailable');

    window.kelvinState.history.push({ role: 'assistant', content: data.reply });
  } catch (e) {
    console.error('[Kelvin] Error:', e);
    window.kelvinState.history.push({
      role: 'assistant',
      content: 'Sorry, I had trouble responding. Please try again. (' + e.message + ')'
    });
  } finally {
    window.kelvinState.busy = false;
    window.kelvinRender();
    window.kelvinSave();
  }
};

// Unmount when leaving module page
window.kelvinUnmount = function () {
  document.querySelectorAll('.kelvin-fab, .kelvin-panel').forEach(el => el.remove());
  window.kelvinState.courseId = null;
  window.kelvinState.moduleId = null;
};

// ESC closes
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const panel = document.getElementById('kelvinPanel');
    if (panel && panel.classList.contains('active') && !panel.classList.contains('minimized')) {
      window.kelvinClose();
    }
  }
});

// ==================== VIDEO FALLBACK ====================
// If a YouTube video fails to load (deleted, private, region-locked),
// hide the entire "Watch the Lesson" section so the student isn't left
// staring at "Video unavailable".

function hideVideoIfBroken() {
  const section = document.getElementById('videoSection');
  if (!section) return;

  const iframe = section.querySelector('iframe');
  if (!iframe) {
    section.style.display = 'none';
    return;
  }

  // Listen for YouTube's "video unavailable" message
  const handler = (event) => {
    if (!event.origin || !event.origin.includes('youtube.com')) return;
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      // YouTube sends { event: 'onError', info: 100 } for "video not found"
      // info: 150, 101 = embedding disabled
      if (data && data.event === 'onError') {
        console.warn('[Video] YouTube error', data.info, '- hiding section');
        section.style.display = 'none';
      }
    } catch (e) { /* ignore non-JSON messages */ }
  };

  window.addEventListener('message', handler);

  // Also — as a safety net — check the iframe contents after 3 seconds.
  // If the iframe has been redirected to a "watch" URL (from embed), it's broken.
  setTimeout(() => {
    try {
      // Can't read cross-origin iframe content, but we can detect YouTube's
      // redirect to /watch when the video is unavailable
      if (iframe.contentWindow && iframe.contentWindow.location.href && iframe.contentWindow.location.href.includes('/watch')) {
        section.style.display = 'none';
      }
    } catch (e) { /* cross-origin — ignore */ }
  }, 3000);
}

// Auto-run whenever module page is rendered
document.addEventListener('DOMContentLoaded', hideVideoIfBroken);
window.renderCourseDashboard = renderCourseDashboard;

// ==================== MODULE FILTER ====================
window.filterModules = function (filter) {
  document.querySelectorAll('.filter-btn').forEach(b => {
    const active = b.dataset.filter === filter;
    b.classList.toggle('bg-purple-600', active);
    b.classList.toggle('text-gray-400', !active);
  });
  document.querySelectorAll('[data-module]').forEach(el => {
    const status = el.dataset.status;
    const bookmarked = el.dataset.bookmarked === 'true';
    let show = true;
    if (filter === 'todo') show = (status === 'todo');
    else if (filter === 'done') show = (status === 'done');
    else if (filter === 'bookmark') show = bookmarked;
    el.style.display = show ? '' : 'none';
  });
};

// ==================== NEW MODULE PAGE (v2) ====================
let currentStudyTimer = null;
let currentStudySeconds = 0;
let currentModuleInfo = null;

async function renderModulePage(courseId, moduleId) {
  hideAIWidget();
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading module...</p></div>';

  if (currentStudyTimer) { clearInterval(currentStudyTimer); currentStudyTimer = null; currentStudySeconds = 0; }

  try {
    const data = await apiRequest('/courses/' + courseId + '/modules/' + moduleId + '/progress');
    const m = data.module;
    const prog = data.progress;
    currentModuleInfo = { courseId, moduleId, module: m };

    // ---- Study timer ----
    currentStudySeconds = 0;
    currentStudyTimer = setInterval(() => {
      currentStudySeconds++;
      const el = document.getElementById('studyTimer');
      if (el) {
        const mins = Math.floor(currentStudySeconds / 60);
        const secs = currentStudySeconds % 60;
        el.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      }
    }, 1000);

    const timeSaveInterval = setInterval(async () => {
      if (currentStudySeconds >= 30) {
        const toSave = currentStudySeconds;
        currentStudySeconds = 0;
        try {
          await apiRequest(`/courses/${courseId}/modules/${moduleId}/time`, {
            method: 'POST',
            body: JSON.stringify({ seconds: toSave })
          });
        } catch (e) {}
      }
    }, 30000);

    const saveOnLeave = () => {
      if (currentStudySeconds > 5) {
        const toSave = currentStudySeconds;
        currentStudySeconds = 0;
        const token = localStorage.getItem('auth_token');
        try {
          fetch(`/api/courses/${courseId}/modules/${moduleId}/time`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
            body: JSON.stringify({ seconds: toSave }),
            keepalive: true
          });
        } catch (e) {}
      }
    };
    window.addEventListener('beforeunload', saveOnLeave);
    window.__cleanupModule = () => {
      window.removeEventListener('beforeunload', saveOnLeave);
      clearInterval(timeSaveInterval);
      if (currentStudyTimer) clearInterval(currentStudyTimer);
      saveOnLeave();
    };

    // ---- Prereq check ----
    const prereqs = m.prerequisites || [];
    if (prereqs.length > 0) {
      const progressData = await apiRequest('/courses/' + courseId + '/progress');
      const doneIds = progressData.progress.modules.filter(p => p.completed).map(p => p.moduleId);
      const missing = prereqs.filter(p => !doneIds.includes(p));
      if (missing.length > 0) {
        root.innerHTML = `<div class="glass rounded-3xl p-10 text-center max-w-lg mx-auto mt-10 module-header-bg">
          <div class="module-bg-img" style="background-image:url('${__getModuleHeaderBg(courseId)}')"></div>
          <div class="module-bg-overlay"></div>
          <i class="fa-solid fa-lock text-4xl text-amber-400 mb-4"></i>
          <h2 class="text-xl font-black mb-2">Module Locked</h2>
          <p class="text-gray-400 text-sm mb-6">Complete prerequisite modules: <strong>${missing.map(x => 'M' + x).join(', ')}</strong></p>
          <button onclick="window.renderCourseDashboard('${courseId}')" class="bg-purple-600 px-6 py-2 rounded-xl">← Back to Course</button>
        </div>`;
        return;
      }
    }

    // ---- Video embed (supports multiple videos) ----
    let videoEmbed = '';
    let videoGridEmbed = '';

    // Build list of videos from m.videos array OR m.videoUrl (legacy)
    var videoList = [];
    if (Array.isArray(m.videos) && m.videos.length > 0) {
      videoList = m.videos.map(function(v, i) {
        var ytId = v.youtubeId || '';
        if (!ytId && v.url) {
          var mm = String(v.url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]+)/);
          ytId = mm ? mm[1] : '';
        }
        return { youtubeId: ytId, title: v.title || ('Video ' + (i + 1)), channel: v.channel || '' };
      }).filter(function(v) { return v.youtubeId; });
    } else if (m.videoUrl) {
      var mm2 = String(m.videoUrl).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]+)/);
      if (mm2) videoList.push({ youtubeId: mm2[1], title: 'Lesson Video', channel: '' });
    }

    if (videoList.length > 0) {
      // Primary video = first one (large embed)
      var first = videoList[0];
      videoEmbed = '<iframe class="w-full aspect-video rounded-2xl" src="https://www.youtube.com/embed/' + first.youtubeId + '" frameborder="0" allowfullscreen loading="lazy"></iframe>';

      // Grid of all videos (thumbnails) — clickable
      if (videoList.length > 1) {
        var cards = videoList.map(function(v, i) {
          var active = i === 0 ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-white/10 hover:border-cyan-400/50';
          return '<button type="button" onclick="window.__swapModuleVideo(\'' + v.youtubeId + '\', this)" ' +
            'class="video-swap-card text-left glass rounded-2xl overflow-hidden border-2 ' + active + ' transition">' +
              '<div style="position:relative;">' +
                '<img src="https://img.youtube.com/vi/' + v.youtubeId + '/mqdefault.jpg" alt="" style="width:100%;display:block;aspect-ratio:16/9;object-fit:cover;">' +
                '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.3);">' +
                  '<i class="fa-solid fa-play" style="color:white;font-size:24px;"></i>' +
                '</div>' +
              '</div>' +
              '<div class="p-3">' +
                '<p class="text-xs font-bold text-white truncate">' + (v.title || '').replace(/</g, '&lt;') + '</p>' +
                (v.channel ? '<p class="text-[10px] text-gray-400 mt-0.5">' + v.channel + '</p>' : '') +
              '</div>' +
            '</button>';
        }).join('');
        videoGridEmbed = '<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">' + cards + '</div>';
      }
    }

    // ---- Lesson body (from DB) ----
    const lessonHtml = m.lessonContent || '<p class="text-gray-400 italic">Lesson content coming soon.</p>';

    // ---- Table of contents — extract H2s ----
    const h2Regex = /<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g;
    let match;
    const tocItems = [];
    while ((match = h2Regex.exec(lessonHtml)) !== null) {
      const cleanTitle = match[2].replace(/<[^>]+>/g, '').trim();
      tocItems.push({ id: match[1], title: cleanTitle });
    }

    const tocHtml = tocItems.length > 0 ? `
      <div class="lesson-toc">
        <h3>📑 On this page</h3>
        <ol>
          ${tocItems.map(t => `<li><a href="#${t.id}" onclick="event.preventDefault(); document.getElementById('${t.id}').scrollIntoView({behavior:'smooth', block:'start'});">${escapeHtml(t.title)}</a></li>`).join('')}
        </ol>
      </div>
    ` : '';

    // ---- Key terms ----
    const keyTermsHtml = (m.keyTerms && m.keyTerms.length) ? `
      <div class="lesson-glossary">
        <h2><i class="fa-solid fa-key text-purple-400 mr-2"></i>Key Terms</h2>
        <div class="lesson-glossary-grid">
          ${m.keyTerms.map(kt => `
            <div class="lesson-term">
              <div class="term">${escapeHtml(kt.term)}</div>
              <div class="definition">${escapeHtml(kt.definition)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const readingMin = m.readingTime || m.estimatedMinutes || 25;

    // ---- Render full page ----
    root.innerHTML = `
      <div class="max-w-6xl mx-auto px-4 py-6">

        <!-- Sticky top bar -->
        <div class="glass rounded-2xl p-4 mb-4 sticky top-2 z-20 flex items-center justify-between flex-wrap gap-3">
          <button onclick="window.leaveModule('${courseId}')" class="text-gray-400 hover:text-white text-sm">
            <i class="fa-solid fa-arrow-left mr-1"></i> Back to Course
          </button>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2 text-sm">
              <span class="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
              <span class="text-gray-400">Study time:</span>
              <span id="studyTimer" class="font-mono font-bold text-cyan-400">0:00</span>
            </div>
            <button onclick="window.toggleModuleBookmark('${courseId}', ${moduleId})" id="bookmarkBtn" class="text-lg transition ${prog.bookmarked ? 'text-amber-400' : 'text-gray-500 hover:text-amber-400'}">
              <i class="fa-${prog.bookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
            </button>
          </div>
        </div>

        <!-- Hero -->
        <div class="lesson-hero" style="background-image: url('${m.imageUrl || ''}');">
          <div class="lesson-hero-content">
            <div class="lesson-hero-badges">
              <span class="lesson-badge">Module ${m.moduleId} of ${currentModuleProgress?.totalModules || 15}</span>
              <span class="lesson-badge time">⏱ ${readingMin} min read</span>
              
            </div>
            <h1>${escapeHtml(m.name)}</h1>
            <p>${escapeHtml(m.description || '')}</p>
          </div>
        </div>

        <!-- Reading progress bar -->
        <div class="lesson-progress-bar"><div class="lesson-progress-fill" id="lessonProgress"></div></div>

        <!-- What You'll Learn -->
        ${m.learningObjectives && m.learningObjectives.length ? `
        <div class="glass rounded-3xl p-6 mb-6">
          <h2 class="text-lg font-black mb-4"><i class="fa-solid fa-bullseye text-purple-400 mr-2"></i>What You'll Learn</h2>
          <ul class="space-y-2">
            ${m.learningObjectives.map(o => `<li class="text-sm text-gray-300 flex gap-2"><i class="fa-solid fa-check text-emerald-400 mt-0.5 flex-shrink-0"></i><span>${escapeHtml(o)}</span></li>`).join('')}
          </ul>
        </div>` : ''}

        ${(courseId==='pyt'||courseId==='python'||courseId==='PYT') ? `        <!-- Learn from Tutor Ada - SAME Carlos code -->
        <div class="mb-6">
          <button class="open-lesson-btn" onclick="window.openAITeacherChat('pyt')">
            <div class="left">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" style="width:44px;height:44px;border-radius:12px;object-fit:cover;" alt="Prof. Ada" />
              <div class="label">
                <span class="title">Learn from our Tutor</span>
                <span class="subtitle">Prof. Ada - Python Teacher - Click to learn</span>
              </div>
            </div>
            <span class="arrow">→</span>
          </button>
        </div>
        ` : ''}
        <!-- Open Full Lesson Button -->
        <div class="mb-6">
          <button class="open-lesson-btn" onclick="window.openLessonDrawer('${courseId}', ${moduleId})">
            <div class="left">
              <span class="icon">📖</span>
              <div class="label">
                <span class="title">Open Full Lesson</span>
                <span class="subtitle">${readingMin} min read · ${m.lessonContent ? 'Tap to read' : 'Coming soon'}</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;">
              ${(prog.lessonRead || false) ? '<span class="read-badge">✓ Read</span>' : ''}
              <span class="arrow">→</span>
            </div>
          </button>
        </div>

        <!-- Lesson Drawer (hidden until opened) -->
        <div class="lesson-drawer-backdrop" id="lessonDrawerBackdrop"></div>
        <div class="lesson-drawer" id="lessonDrawer" data-course="${courseId}" data-module="${moduleId}">
          <div class="lesson-drawer-header">
            <h2>📖 ${escapeHtml(m.name)}</h2>
            <button class="lesson-drawer-close" onclick="window.closeLessonDrawer()" title="Close (ESC)">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="lesson-drawer-progress"><div class="lesson-drawer-progress-fill" id="drawerProgress"></div></div>
          <div class="lesson-drawer-body" id="lessonDrawerBody">
            ${tocHtml}
            <div class="lesson-body" id="lessonBody">
              ${lessonHtml}
            </div>
            ${keyTermsHtml}
          </div>
        </div>

        <!-- Video -->
        ${videoEmbed ? `
        <div class="glass rounded-3xl p-6 mb-6" id="videoSection">
          <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 class="text-lg font-black"><i class="fa-solid fa-play text-cyan-400 mr-2"></i>Watch the Lesson</h2>
            ${videoList.length > 1 ? '<span class="text-xs text-gray-400">' + videoList.length + ' videos</span>' : ''}
          </div>
          <div id="primaryVideoPlayer">
            ${videoEmbed}
          </div>
          ${videoGridEmbed}
        </div>` : ''}



        <!-- Quiz -->
        <div class="glass rounded-3xl p-6 mb-6">
          <h2 class="text-lg font-black mb-4"><i class="fa-solid fa-pencil text-cyan-400 mr-2"></i>Module Exam</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button onclick="window.startModuleQuiz('${courseId}', ${moduleId}, true)" class="py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition">
              📝 Practice Quiz<br><span class="text-xs text-gray-400 font-normal">Unlimited tries · no score</span>
            </button>
            <button onclick="window.startModuleQuiz('${courseId}', ${moduleId}, false)" class="py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold text-sm glow">
              📋 Module Exam<br><span class="text-xs opacity-80 font-normal">${prog.moduleCooldownUntil && new Date(prog.moduleCooldownUntil) > new Date() ? '🔒 Cooldown — retake in ' + Math.ceil((new Date(prog.moduleCooldownUntil) - new Date()) / 60000) + ' min' : (prog.moduleExamAttempts >= 1 ? '⚠️ ' + prog.moduleExamAttempts + ' fail' + (prog.moduleExamAttempts > 1 ? 's' : '') + ' — one more = 2h cooldown' : 'Pass with 70% to unlock · 5 min exam')}</span>
            </button>
          </div>
          ${prog.quizScore !== null ? `<p class="text-xs text-gray-400 mt-3 text-center">Best score: <span class="text-emerald-400 font-bold">${prog.bestScore || prog.quizScore}%</span></p>` : ''}
        </div>

        <!-- Final Exam CTA (only on last module) -->
        ${m.moduleId === 15 ? `
        <div class="glass rounded-3xl p-6 mb-6 border-2" style="margin-left:2px;margin-right:2px;" ${prog.completed ? 'border-purple-500/50 glow' : 'border-dashed border-white/20'}">
          <div class="flex items-center gap-4 flex-wrap">
            <div class="w-16 h-16 rounded-2xl ${prog.completed ? 'bg-gradient-to-r from-purple-600 to-cyan-500' : 'bg-white/10'} flex items-center justify-center flex-shrink-0">
              <i class="fa-solid fa-trophy text-2xl ${prog.completed ? 'text-white' : 'text-gray-500'}"></i>
            </div>
            <div class="flex-1 min-w-[200px]">
              <h3 class="text-xl font-black mb-1">
                ${prog.completed ? '🎓 Final Exam Ready!' : '🔒 Final Exam — Complete all modules first'}
              </h3>
              <p class="text-sm text-gray-400">
                ${prog.completed
                  ? '25 questions · 60 minutes · 70% to pass · 7-day cooldown if you fail'
                  : 'Finish all 15 modules to unlock your certification exam.'}
              </p>
            </div>
            ${prog.completed
              ? `<button onclick="window.startExamCheck('${courseId}')" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow whitespace-nowrap">
                   Take Final Exam
                 </button>`
              : ''}
          </div>
        </div>` : ''}

        <!-- Nav - lifted above bottom nav on mobile -->
        <div style="display:flex;gap:12px;flex-wrap:nowrap;align-items:stretch;margin-bottom:110px;padding:0 16px;box-sizing:border-box;">
          ${m.moduleId > 1 ? `<button onclick="window.leaveModule('${courseId}', ${m.moduleId - 1})" class="glass px-3 py-3 rounded-2xl" style="flex:1;min-width:0;height:52px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-size:13px;box-sizing:border-box; font-bold text-sm">← Previous</button>` : '<span></span>'}
          <button onclick="window.leaveModule('${courseId}')" class="glass px-3 py-3 rounded-2xl" style="flex:1;min-width:0;height:52px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-size:13px;box-sizing:border-box; font-bold text-sm">All Modules</button>
          ${m.moduleId === 15 && prog.completed
            ? `<button onclick="window.startExamCheck('${courseId}')" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow">Take Final Exam</button>`
            : (m.moduleId < 15 ? `${m.moduleId < 15 ? (prog.completed ? `<button onclick="window.leaveModule('${courseId}', ${m.moduleId + 1})" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-2xl font-bold text-sm glow">Next →</button>` : `<button onclick="window.__moduleExamGate('${courseId}', ${m.moduleId})" class="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl font-bold text-sm text-gray-400 cursor-not-allowed">🔒 Pass exam to continue</button>`) : '<span></span>'}` : '<span></span>')}
        </div>
      </div>
    `;

    // ---- Reading progress tracking ----
    const lessonBody = document.getElementById('lessonBody');
    const progressFill = document.getElementById('lessonProgress');
    if (lessonBody && progressFill) {
      const updateProgress = () => {
        const rect = lessonBody.getBoundingClientRect();
        const total = lessonBody.offsetHeight;
        const scrolled = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.3));
        const percent = Math.min(100, (scrolled / total) * 100);
        progressFill.style.width = percent + '%';
      };
      window.addEventListener('scroll', updateProgress);
      window.__cleanupModuleProgress = () => window.removeEventListener('scroll', updateProgress);
    }

    // Prof. Kelvin mounted lazily when lesson drawer opens

    // Check if video is broken — hide section if so
    if (typeof hideVideoIfBroken === 'function') {
      setTimeout(hideVideoIfBroken, 500);
    }

    if (typeof AOS !== 'undefined') AOS.refresh();
  } catch (error) {
    console.error('Module error:', error);
    root.innerHTML = `<div class="glass rounded-3xl p-12 text-center max-w-lg mx-auto mt-10"><p class="text-red-400 mb-4">Failed to load module: ${error.message}</p><button onclick="window.renderCourseDashboard('${courseId}')" class="bg-purple-600 px-6 py-2 rounded-xl">← Back</button></div>`;
  }
}
window.__swapModuleVideo = function(youtubeId, btn) {
  var player = document.getElementById('primaryVideoPlayer');
  if (player) {
    player.innerHTML = '<iframe class="w-full aspect-video rounded-2xl" src="https://www.youtube.com/embed/' + youtubeId + '?autoplay=1" frameborder="0" allowfullscreen></iframe>';
    player.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  // Update active border on cards
  document.querySelectorAll('.video-swap-card').forEach(function(c) {
    c.classList.remove('border-cyan-400', 'ring-2', 'ring-cyan-400/40');
    c.classList.add('border-white/10');
  });
  if (btn) {
    btn.classList.remove('border-white/10');
    btn.classList.add('border-cyan-400', 'ring-2', 'ring-cyan-400/40');
  }
};

window.leaveModule = function (courseId, nextModuleId) {
  if (typeof window.kelvinUnmount === 'function') window.kelvinUnmount();
  if (window.__cleanupModule) { window.__cleanupModule(); window.__cleanupModule = null; }
  if (nextModuleId) renderModulePage(courseId, nextModuleId);
  else renderCourseDashboard(courseId);
};

// ==================== BOOKMARK TOGGLE ====================
window.toggleModuleBookmark = async function (courseId, moduleId) {
  try {
    const res = await apiRequest(`/courses/${courseId}/modules/${moduleId}/bookmark`, { method: 'POST' });
    const btn = document.getElementById('bookmarkBtn');
    if (btn) {
      btn.className = `text-lg transition ${res.bookmarked ? 'text-amber-400' : 'text-gray-500 hover:text-amber-400'}`;
      btn.innerHTML = `<i class="fa-${res.bookmarked ? 'solid' : 'regular'} fa-bookmark"></i>`;
    }
    showToast(res.bookmarked ? 'Bookmarked!' : 'Bookmark removed', 'success');
  } catch (e) { showToast('Failed to bookmark', 'error'); }
};
window.completeModuleAndReturn = async (courseId, moduleId, score) => {
  try {
    const result = await completeModule(courseId, moduleId, score);
    showToast(`Module completed! Score: ${score}%`, 'success');
    try {
      const enrollmentData = await getMyEnrollments();
      userEnrollmentsCache = enrollmentData.enrollments || [];
    } catch (e) {}
    if (result.examUnlocked) {
      showToast('🎉 All modules completed! Final Exam unlocked!', 'success');
    }
    renderCourseDashboard(courseId);
  } catch (error) {
    showToast('Failed to save progress', 'error');
    renderCourseDashboard(courseId);
  }
};

// ==================== FINAL EXAM PAGE ====================
// ==================== ANTI-CHEAT ====================
let _antiCheatActive = false;
let _tabSwitchCount = 0;
let _antiCheatHandlers = null;
const TAB_SWITCH_LIMIT = 3;

function _blockCopy(e) {
  e.preventDefault();
  if (e.clipboardData) { try { e.clipboardData.setData('text/plain', ''); } catch (_) {} }
  if (typeof showToast === 'function') showToast('Copying is disabled during the exam', 'warning');
  return false;
}
function _blockSelect(e) { e.preventDefault(); return false; }
function _blockContext(e) {
  e.preventDefault();
  if (typeof showToast === 'function') showToast('Right-click is disabled during the exam', 'warning');
  return false;
}
function _blockDrag(e) { e.preventDefault(); return false; }
function _blockKeys(e) {
  const k = (e.key || '').toLowerCase();
  if ((e.ctrlKey || e.metaKey) && ['c','x','a','s','p','u'].includes(k)) {
    e.preventDefault();
    if (typeof showToast === 'function') showToast('Keyboard shortcut disabled during exam', 'warning');
    return false;
  }
  if (k === 'printscreen') { try { navigator.clipboard.writeText(''); } catch (_) {} }
  return true;
}
let _tabSwitchPause = false;
let _pausedAt = null;
let _pauseOffsetMs = 0;

function _onVisibilityChange() {
  if (!_antiCheatActive) return;
  if (document.hidden) {
    _tabSwitchCount++;
    _logCheat('tab-switch', '#' + _tabSwitchCount + '/' + TAB_SWITCH_LIMIT);

    if (_tabSwitchCount >= TAB_SWITCH_LIMIT) {
      // 3rd strike — void the session and stop exam
      _voidSessionForCheating('Left the exam tab ' + _tabSwitchCount + ' times');
      return;
    }

    // Pause the exam (freeze timer, blur content, show overlay)
    _pauseExam();
  }
}

function _pauseExam() {
  if (_tabSwitchPause) return;
  _tabSwitchPause = true;
  _pausedAt = Date.now();
  _logCheat('exam-paused', 'switch #' + _tabSwitchCount);

  // Blur the exam content
  const root = document.getElementById('app-root');
  if (root) root.style.filter = 'blur(14px)';
  document.body.style.filter = 'none';

  // Show overlay
  let ov = document.getElementById('exam-pause-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'exam-pause-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(10,10,20,0.85);backdrop-filter:blur(6px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;';
    ov.innerHTML = '<div style="max-width:480px;background:rgba(30,30,50,0.95);border:2px solid rgba(239,68,68,0.6);border-radius:24px;padding:32px;text-align:center;color:#fff;">' +
      '<div style="font-size:64px;margin-bottom:16px;">⚠️</div>' +
      '<h2 style="font-size:22px;font-weight:900;margin-bottom:8px;">Exam Paused</h2>' +
      '<p style="font-size:14px;color:#cbd5e1;margin-bottom:8px;">Tab switch detected.</p>' +
      '<p id="exam-pause-warning" style="font-size:13px;color:#fbbf24;margin-bottom:20px;"></p>' +
      '<p style="font-size:12px;color:#94a3b8;margin-bottom:24px;">Time is frozen. Click below to continue.<br>On the 3rd switch, your attempt will be voided.</p>' +
      '<button id="exam-pause-resume" style="background:linear-gradient(90deg,#7c3aed,#06b6d4);color:#fff;padding:14px 28px;border-radius:14px;font-weight:800;font-size:15px;border:none;cursor:pointer;">Resume Exam</button>' +
      '</div>';
    document.body.appendChild(ov);
  }

  const warningEl = document.getElementById('exam-pause-warning');
  const left = TAB_SWITCH_LIMIT - _tabSwitchCount;
  if (warningEl) warningEl.textContent = 'Warning ' + _tabSwitchCount + ' of ' + TAB_SWITCH_LIMIT + ' — ' + left + ' left before void.';

  const btn = document.getElementById('exam-pause-resume');
  if (btn && !btn._wired) {
    btn._wired = true;
    btn.onclick = _resumeExam;
  }
}

function _resumeExam() {
  if (!_tabSwitchPause) return;
  _tabSwitchPause = false;
  if (_pausedAt) { _pauseOffsetMs += (Date.now() - _pausedAt); _pausedAt = null; }
  _logCheat('exam-resumed', 'after switch #' + _tabSwitchCount);
  const ov = document.getElementById('exam-pause-overlay');
  if (ov) ov.remove();
  const root = document.getElementById('app-root');
  if (root) root.style.filter = 'none';
}

function _voidSessionForCheating(reason) {
  console.warn('[ANTI-CHEAT] Voiding session: ' + reason);
  _logCheat('exam-voided', reason);
  stopAntiCheat();

  // Show a big blocking overlay
  const ov = document.createElement('div');
  ov.id = 'exam-void-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(10,10,20,0.95);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;';
  ov.innerHTML = '<div style="max-width:480px;background:rgba(40,20,30,0.95);border:2px solid rgba(239,68,68,0.8);border-radius:24px;padding:32px;text-align:center;color:#fff;">' +
    '<div style="font-size:64px;margin-bottom:16px;">🚫</div>' +
    '<h2 style="font-size:22px;font-weight:900;margin-bottom:8px;color:#fca5a5;">Exam Voided</h2>' +
    '<p style="font-size:14px;color:#cbd5e1;margin-bottom:16px;">' + reason + '</p>' +
    '<p style="font-size:12px;color:#94a3b8;margin-bottom:24px;">This attempt has been marked void. A cooldown applies before your next attempt, and you will receive a fresh set of questions.</p>' +
    '<button id="exam-void-back" style="background:linear-gradient(90deg,#7c3aed,#06b6d4);color:#fff;padding:14px 28px;border-radius:14px;font-weight:800;font-size:15px;border:none;cursor:pointer;">Back to Course</button>' +
    '</div>';
  document.body.appendChild(ov);

  // Tell the backend to mark the session voided
  try {
    const token = localStorage.getItem('auth_token');
    if (token && window._currentExamSessionId) {
      fetch('/api/exams/void-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ sessionId: window._currentExamSessionId, reason: reason })
      }).catch(() => {});
    }
  } catch (_) {}

  const btn = document.getElementById('exam-void-back');
  if (btn) {
    btn.onclick = () => {
      ov.remove();
      const root = document.getElementById('app-root');
      if (root) root.style.filter = 'none';
      if (typeof window.leaveModule === 'function') window.leaveModule('ccp');
      else window.location.reload();
    };
  }
}

window._voidSessionForCheating = _voidSessionForCheating;
window._pauseExam = _pauseExam;
window._resumeExam = _resumeExam;
function _onWindowBlur() {}
function startAntiCheat() {
  if (_antiCheatActive) return;
  _antiCheatActive = true;
  _tabSwitchCount = 0;
  _antiCheatHandlers = { copy: _blockCopy, cut: _blockCopy, selectstart: _blockSelect, contextmenu: _blockContext, dragstart: _blockDrag, keydown: _blockKeys, visibilitychange: _onVisibilityChange, blur: _onWindowBlur };
  document.addEventListener('copy', _antiCheatHandlers.copy, true);
  document.addEventListener('cut', _antiCheatHandlers.cut, true);
  document.addEventListener('selectstart', _antiCheatHandlers.selectstart, true);
  document.addEventListener('contextmenu', _antiCheatHandlers.contextmenu, true);
  document.addEventListener('dragstart', _antiCheatHandlers.dragstart, true);
  document.addEventListener('keydown', _antiCheatHandlers.keydown, true);
  document.addEventListener('visibilitychange', _antiCheatHandlers.visibilitychange);
  window.addEventListener('blur', _antiCheatHandlers.blur);
  console.log('[ANTI-CHEAT] Active. Tab-switch limit: ' + TAB_SWITCH_LIMIT);
}
function stopAntiCheat() {
  if (!_antiCheatActive) return;
  _antiCheatActive = false;
  if (_antiCheatHandlers) {
    document.removeEventListener('copy', _antiCheatHandlers.copy, true);
    document.removeEventListener('cut', _antiCheatHandlers.cut, true);
    document.removeEventListener('selectstart', _antiCheatHandlers.selectstart, true);
    document.removeEventListener('contextmenu', _antiCheatHandlers.contextmenu, true);
    document.removeEventListener('dragstart', _antiCheatHandlers.dragstart, true);
    document.removeEventListener('keydown', _antiCheatHandlers.keydown, true);
    document.removeEventListener('visibilitychange', _antiCheatHandlers.visibilitychange);
    window.removeEventListener('blur', _antiCheatHandlers.blur);
    _antiCheatHandlers = null;
  }
  console.log('[ANTI-CHEAT] Deactivated.');
}
function _autoSubmitForCheating(reason) {
  console.warn('[ANTI-CHEAT] Auto-submit: ' + reason);
  stopAntiCheat();
  if (typeof showToast === 'function') showToast('Exam ended: ' + reason, 'error');
  setTimeout(() => {
    const submitBtn = document.getElementById('nextBtn');
    if (submitBtn && submitBtn.textContent && submitBtn.textContent.toLowerCase().includes('submit')) submitBtn.click();
    else {
      const btns = Array.from(document.querySelectorAll('button'));
      const sb = btns.find(b => b.textContent && b.textContent.toLowerCase().includes('submit'));
      if (sb) sb.click();
    }
  }, 1500);
}
window.startAntiCheat = startAntiCheat;

// ==================== PHASE 2 ANTI-CHEAT EXTENSIONS ====================
let _phase2AntiCheat = true;

// --- Fullscreen enforcement ---
let _fullscreenExits = 0;
const FULLSCREEN_EXIT_LIMIT = 2;

async function _enterFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen();
      console.log('[ANTI-CHEAT] Fullscreen entered');
    }
  } catch (e) {
    console.warn('[ANTI-CHEAT] Fullscreen denied:', e.message);
  }
}

function _onFullscreenChange() {
  if (!_antiCheatActive) return;
  if (!document.fullscreenElement) {
    _fullscreenExits++;
    if (typeof showToast === 'function') showToast('Fullscreen exited (' + _fullscreenExits + '/' + FULLSCREEN_EXIT_LIMIT + '). Stay in fullscreen.', 'error');
    _logCheat('fullscreen-exit', 'exit #' + _fullscreenExits);
    if (_fullscreenExits >= FULLSCREEN_EXIT_LIMIT) {
      _autoSubmitForCheating('Exited fullscreen ' + _fullscreenExits + ' times');
    }
  }
}

// --- Clipboard nuke on PrintScreen / blur ---
function _nukeClipboard() {
  try { navigator.clipboard.writeText(''); } catch (_) {}
}

function _onKeyupForPrintScreen(e) {
  if (!_antiCheatActive) return;
  if ((e.key || '').toLowerCase() === 'printscreen') {
    _nukeClipboard();
    if (typeof showToast === 'function') showToast('Screenshots are discouraged', 'warning');
    _logCheat('printscreen', 'key pressed');
  }
}

function _onBlurForClipboard() {
  if (!_antiCheatActive) return;
  _nukeClipboard();
}

// --- Server-side audit log ---
function _logCheat(event, detail) {
  try {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    fetch('/api/exams/cheat-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({
        courseId: (window._currentExamCourseId || 'ccp'),
        sessionId: (window._currentExamSessionId || ''),
        event: event,
        detail: detail || ''
      })
    }).catch(() => {});
  } catch (_) {}
}

// --- Watermark overlay ---
function _installWatermark() {
  if (document.getElementById('exam-watermark')) return;
  const email = (window.currentUser && (window.currentUser.email || window.currentUser.name)) || 'student';
  const wm = document.createElement('div');
  wm.id = 'exam-watermark';
  wm.style.cssText = 'position:fixed;pointer-events:none;z-index:9998;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-25deg);font-size:72px;font-weight:900;color:rgba(255,255,255,0.045);white-space:nowrap;user-select:none;letter-spacing:4px;';
  wm.textContent = email + ' · ' + new Date().toISOString().slice(0,10);
  document.body.appendChild(wm);
}

function _removeWatermark() {
  const wm = document.getElementById('exam-watermark');
  if (wm) wm.remove();
}

// Patch startAntiCheat to also add phase2 listeners
const _origStart = window.startAntiCheat;
window.startAntiCheat = function() {
  if (typeof _origStart === 'function') _origStart();
  _enterFullscreen();
  document.addEventListener('fullscreenchange', _onFullscreenChange);
  document.addEventListener('keyup', _onKeyupForPrintScreen, true);
  window.addEventListener('blur', _onBlurForClipboard);
  _installWatermark();
  _logCheat('exam-start', 'anti-cheat v2 active');
  console.log('[ANTI-CHEAT] Phase 2 active: fullscreen + clipboard + watermark + audit log');
};

// Patch stopAntiCheat to remove phase2 listeners
const _origStop = window.stopAntiCheat;
window.stopAntiCheat = function() {
  if (typeof _origStop === 'function') _origStop();
  document.removeEventListener('fullscreenchange', _onFullscreenChange);
  document.removeEventListener('keyup', _onKeyupForPrintScreen, true);
  window.removeEventListener('blur', _onBlurForClipboard);
  _removeWatermark();
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  _logCheat('exam-end', 'anti-cheat v2 stopped');
  console.log('[ANTI-CHEAT] Phase 2 stopped');
};



window.stopAntiCheat = stopAntiCheat;

function renderExamPage(courseId, examData) {
  window._currentExamCourseId = courseId;
  window._currentExamSessionId = (examData && examData.sessionId) ? examData.sessionId : '';

  hideAIWidget();
  const questions = examData.questions;
  let userAnswers = new Array(questions.length).fill(null);
  let currentIndex = 0;
  let timeLeft = examData.timeLimit || 3600;
  let timerInterval;
  const root = document.getElementById('app-root');
  if (typeof window.startAntiCheat === 'function') window.startAntiCheat();
  function renderQuestion() {
    if (currentIndex >= questions.length) { submitFinalExam(); return; }
    const q = questions[currentIndex];
    if (!q || !q.text || !q.options) { currentIndex++; if (currentIndex < questions.length) { renderQuestion(); } else { submitFinalExam(); } return; }
    const percent = ((currentIndex + 1) / questions.length) * 100;
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    root.innerHTML = `
      <div class="max-w-4xl mx-auto p-4 fade-in">
        <div class="glass rounded-3xl p-6">
          <div class="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h1 class="text-xl font-bold">Final Certification Exam</h1>
            <div class="exam-timer">${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}</div>
          </div>
          <div class="w-full bg-gray-700 h-1 rounded-full mb-6"><div class="bg-purple-600 h-1 rounded-full" style="width: ${percent}%"></div></div>
          <p class="text-lg font-semibold mb-6">${escapeHtml(q.text)}</p>
          <div class="space-y-3 mb-8">
            ${q.options.map((opt, i) => `
              <label class="flex items-center gap-3 glass p-3 rounded-xl cursor-pointer ${userAnswers[currentIndex] === i ? 'border border-cyan-400' : ''}">
                <input type="radio" name="examOption" value="${i}" ${userAnswers[currentIndex] === i ? 'checked' : ''}>
                <span>${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}</span>
              </label>
            `).join('')}
          </div>
          <div class="flex justify-between">
            <button id="prevBtn" class="glass px-6 py-2 rounded-xl" ${currentIndex === 0 ? 'disabled style="opacity:0.5"' : ''}>← Previous</button>
            <button id="nextBtn" class="bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-2 rounded-xl font-bold">${currentIndex === questions.length - 1 ? 'Submit Final Exam' : 'Next →'}</button>
          </div>
          <p class="text-xs text-gray-500 mt-4 text-center">⚠️ Do not refresh the page.</p>
        </div>
      </div>
    `;
    document.querySelectorAll('input[name="examOption"]').forEach(function(radio) { radio.addEventListener('change', function(e) { userAnswers[currentIndex] = parseInt(e.target.value); }); });
    document.getElementById('prevBtn')?.addEventListener('click', function() { if (currentIndex > 0) { currentIndex--; renderQuestion(); } });
    document.getElementById('nextBtn')?.addEventListener('click', function() { if (currentIndex === questions.length - 1) { clearInterval(timerInterval); submitFinalExam(); } else { currentIndex++; renderQuestion(); } });
  }
  function startTimer() {
    timerInterval = setInterval(function() {
      if (timeLeft <= 0) { clearInterval(timerInterval); submitFinalExam(); return; }
      timeLeft--;
      const timerSpan = document.querySelector('.exam-timer');
      if (timerSpan) { const mins = Math.floor(timeLeft / 60); const secs = timeLeft % 60; timerSpan.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; }
    }, 1000);
  }
  async function submitFinalExam() {
  const _ovp = document.getElementById('exam-pause-overlay'); if (_ovp) _ovp.remove();
  const _ovv = document.getElementById('exam-void-overlay'); if (_ovv) _ovv.remove();
  const _rt = document.getElementById('app-root'); if (_rt) _rt.style.filter = 'none';
  if (typeof window.stopAntiCheat === 'function') window.stopAntiCheat();
    clearInterval(timerInterval);
    const timeSpent = (examData.timeLimit || 3600) - timeLeft;
    root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4 text-lg">Submitting your exam...</p></div>';
    try {
      const result = await submitExam(examData.sessionId, courseId, userAnswers, timeSpent);
      const studentName = result.studentName || currentUser?.fullName || currentUser?.name || 'Student';
      if (result.passed) {
        root.innerHTML = `
          <div class="max-w-2xl mx-auto fade-in">
            <div class="glass rounded-3xl p-8 text-center">
              <div class="text-6xl mb-4">🎉</div>
              <h2 class="text-2xl font-bold mb-2">Congratulations ${escapeHtml(studentName)}!</h2>
              <p class="text-4xl font-black gradient-text mb-2">${result.score}% - PASSED</p>
              <p class="text-gray-300 mb-4">${result.correctCount}/${result.totalQuestions} correct</p>
              <div class="bg-green-600/20 rounded-2xl p-6 mb-6 border border-green-500/30">
                <p class="text-sm text-gray-300 mb-2">🏅 Your Certificate is Ready!</p>
                <p class="text-sm text-gray-400">Issued to: ${escapeHtml(studentName)}</p>
                <div class="certificate-code-display text-2xl mb-1">${result.certificateCode}</div>
                <p class="text-xs text-green-400 mt-2">✅ Auto-issued — Download now!</p>
              </div>
              <div class="flex gap-3 flex-wrap">
                <button onclick="window.location.href='/certificate-generator.html?id=${result.certificateCode}'" class="flex-1 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 rounded-xl font-bold">📥 Download Certificate</button>
              </div>
              <button onclick="window.renderPage('certificates')" class="glass px-6 py-3 rounded-xl font-bold mt-3 w-full">🏅 View All Certificates →</button>
            </div>
          </div>
        `;
        showToast('🎉 PASSED! Certificate auto-issued!', 'success');
      } else {
        var retakeLocalTime = result.retakeTime ? new Date(result.retakeTime) : null;
        var retakeTimeFormatted = retakeLocalTime ? retakeLocalTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Soon';
        var retakeDateFormatted = retakeLocalTime ? retakeLocalTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
        var hoursLeft = result.hoursLeft || 0;
        var minutesLeft = result.minutesLeft ? Math.round(result.minutesLeft % 60) : 0;
        const failPercent = result.score || 0;
        const failBarWidth = failPercent;
        const reviewTopics = result.reviewTopics || [];
        let reviewTopicsHTML = '';
        if (reviewTopics.length > 0) {
          reviewTopicsHTML = '<div class="text-left mb-6"><h3 class="font-bold mb-2">📝 Topics to review:</h3>' + reviewTopics.map(function(t) { return '<div class="glass rounded-lg p-2 mb-1 text-sm">• ' + escapeHtml(t) + '</div>'; }).join('') + '</div>';
        }
        let wrongAnswersHTML = '';
        if (result.wrongAnswers && result.wrongAnswers.length > 0) {
          wrongAnswersHTML = '<div class="text-left mb-6 max-h-40 overflow-y-auto"><h3 class="font-bold mb-2">❌ Questions missed:</h3>' + result.wrongAnswers.map(function(wa) { return '<div class="glass rounded-xl p-3 mb-2"><p class="text-sm font-medium">' + escapeHtml(wa.question) + '</p><p class="text-xs text-green-400">✅ Correct: ' + escapeHtml(wa.correctAnswer) + '</p><p class="text-xs text-red-400">❌ Your answer: ' + escapeHtml(wa.yourAnswer) + '</p></div>'; }).join('') + '</div>';
        }
        root.innerHTML = `
          <div class="max-w-2xl mx-auto fade-in">
            <div class="glass rounded-3xl p-8 text-center">
              <div class="text-6xl mb-4">😔</div>
              <h2 class="text-2xl font-bold mb-2">Not Passed</h2>
              <p class="text-4xl font-black text-red-400 mb-2">${failPercent}%</p>
              <p class="text-gray-400 mb-2">${result.correctCount}/${result.totalQuestions} correct • Need 70% to pass</p>
              <div class="w-full bg-gray-700 h-3 rounded-full mb-6"><div class="bg-red-500 h-3 rounded-full transition-all" style="width: ${failBarWidth}%"></div></div>
              <div class="glass rounded-xl p-4 mb-6">
                <p class="text-sm text-gray-400">⏰ Retake available at:</p>
                <p class="text-lg text-yellow-400 font-bold">${retakeTimeFormatted}</p>
                <p class="text-sm text-gray-400">${retakeDateFormatted}</p>
                <p class="text-xs text-gray-500 mt-1">in ${hoursLeft} hour(s) ${minutesLeft} min(s)</p>
              </div>
              ${reviewTopicsHTML}
              ${wrongAnswersHTML}
              <div class="flex gap-3 flex-wrap">
                <button onclick="window.renderCourseDashboard('${courseId}')" class="flex-1 bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-bold transition">📖 Review Course Material</button>
              </div>
              <button onclick="window.renderPage('dashboard')" class="glass px-6 py-3 rounded-xl font-bold mt-3 w-full">← Back to Dashboard</button>
            </div>
          </div>
        `;
        showToast('❌ ' + failPercent + '%. Retake in ' + hoursLeft + 'h ' + minutesLeft + 'm.', 'error');
      }
    } catch (error) {
      showToast('Failed to submit exam', 'error');
      renderPage('dashboard');
    }
  }
  renderQuestion();
  startTimer();
}

// ==================== CHECKOUT WITH LEGAL NAME CAPTURE ====================
window.openCheckout = async (courseId) => {
  hideAIWidget();
  if (!currentUser) { renderPage('login'); return; }
  if (isAlreadyEnrolled(courseId)) { showToast('Already enrolled! Redirecting...', 'info'); setTimeout(() => renderCourseDashboard(courseId), 500); return; }
  const course = coursesData.find(c => c.id === courseId);
  if (!course) { showToast('Course not found', 'error'); return; }
  const coursePrice = course.price || course.examPrice || 0;
  const root = document.getElementById('app-root');
  
  root.innerHTML = `
    <div style="max-width:600px;margin:40px auto;padding:0 16px;">
      <button onclick="window.renderPage('courses')" style="background:none;border:none;color:#6B7280;font-size:14px;cursor:pointer;margin-bottom:20px;display:flex;align-items:center;gap:6px;">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"></path></svg>
        Back to Courses
      </button>
      
      <div style="background:#FFFFFF;border-radius:16px;padding:32px;box-shadow:0 10px 25px -5px rgba(0,0,0,0.1);">
        <h1 style="font-size:24px;font-weight:800;color:#111827;margin:0 0 24px 0;">Checkout</h1>
        
        <div style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:12px;padding:20px;margin-bottom:24px;">
          <div style="font-size:13px;font-weight:700;color:#6B7280;text-transform:uppercase;margin-bottom:16px;">Order Summary</div>
          <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
            <span style="font-size:15px;color:#374151;">${escapeHtml(course.name)}</span>
            <span style="font-size:15px;font-weight:700;color:#111827;">$${coursePrice}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
            <span style="font-size:15px;color:#374151;">Discount</span>
            <span id="discountAmount" style="font-size:15px;color:#10B981;">$0.00</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid #E5E7EB;">
            <span style="font-size:16px;font-weight:700;color:#111827;">Total</span>
            <span id="totalAmount" style="font-size:20px;font-weight:800;color:#007AFF;">$${coursePrice}</span>
          </div>
        </div>

        <div style="margin-bottom:24px;">
          <label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:8px;">🎟️ Have a voucher code?</label>
          <div style="display:flex;gap:8px;">
            <input id="voucherInput" placeholder="Enter voucher code" style="flex:1;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;outline:none;text-transform:uppercase;">
            <button id="applyVoucherBtn" style="padding:10px 20px;background:#F3F4F6;border:1px solid #E5E7EB;border-radius:8px;font-size:14px;font-weight:600;color:#374151;cursor:pointer;">Apply</button>
          </div>
          <div id="voucherMessage" style="font-size:12px;color:#EF4444;margin-top:8px;"></div>
        </div>

        <div style="margin-bottom:24px;">
          <label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:8px;">💳 Pay With</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="pay-method-btn" data-method="ecocash" onclick="window.selectPayMethod(this)" style="padding:12px;border:1px solid #007AFF;border-radius:8px;text-align:center;cursor:pointer;background:#F0F7FF;">
              <div style="font-size:18px;">📱</div><div style="font-size:12px;font-weight:600;color:#007AFF;">EcoCash</div>
            </div>
            <div class="pay-method-btn" data-method="innbucks" onclick="window.selectPayMethod(this)" style="padding:12px;border:1px solid #E5E7EB;border-radius:8px;text-align:center;cursor:pointer;background:#FFFFFF;">
              <div style="font-size:18px;">🏦</div><div style="font-size:12px;font-weight:600;color:#4B5563;">InnBucks</div>
            </div>
            <div class="pay-method-btn" data-method="visa" onclick="window.selectPayMethod(this)" style="padding:12px;border:1px solid #E5E7EB;border-radius:8px;text-align:center;cursor:pointer;background:#FFFFFF;">
              <div style="font-size:18px;">💳</div><div style="font-size:12px;font-weight:600;color:#4B5563;">Visa/MC</div>
            </div>
            <div class="pay-method-btn" data-method="onemoney" onclick="window.selectPayMethod(this)" style="padding:12px;border:1px solid #E5E7EB;border-radius:8px;text-align:center;cursor:pointer;background:#FFFFFF;">
              <div style="font-size:18px;">📱</div><div style="font-size:12px;font-weight:600;color:#4B5563;">OneMoney</div>
            </div>
          </div>
        </div>

        <button id="enrollPayBtn" style="width:100%;padding:16px;background:#007AFF;color:#FFFFFF;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer;">🔒 Pay $${coursePrice.toFixed(2)} Securely</button>

        <div id="autoEnrollStatus" class="hidden" style="margin-top:16px;padding:16px;background:#ECFDF5;border-radius:8px;text-align:center;">
          <p style="color:#10B981;font-weight:700;margin:0;">🎉 Enrolled Successfully!</p>
          <p style="font-size:14px;color:#6B7280;margin:4px 0 0 0;">Redirecting to legal name form...</p>
        </div>

        <div style="text-align:center;margin-top:16px;font-size:12px;color:#9CA3AF;">
          🛡️ 256-bit SSL Encryption • Powered by Linkwa
        </div>
      </div>
    </div>
  `;

  // Wire up voucher logic
  document.getElementById('applyVoucherBtn')?.addEventListener('click', async () => {
    const code = document.getElementById('voucherInput').value.trim();
    if (!code) { showToast('Please enter a voucher code', 'warning'); return; }
    const voucherMessage = document.getElementById('voucherMessage');
    voucherMessage.innerHTML = '<span style="color:#3B82F6;">Validating...</span>';
    try {
      const validationResult = await validateVoucher(code, courseId);
      if (!validationResult.valid) { voucherMessage.innerHTML = '❌ ' + validationResult.message; return; }
      
      const checkoutResult = await createCheckout(courseId, 'exam_only', code, { 
        firstName: currentUser.name?.split(' ')[0] || 'Student', 
        lastName: currentUser.name?.split(' ')[1] || '', 
        email: currentUser.email, 
        phone: '', 
        country: 'Zimbabwe' 
      });
      
      if (checkoutResult.autoEnrolled) {
        voucherMessage.innerHTML = '✅ Voucher applied!';
        document.getElementById('discountAmount').innerText = '-$' + formatMoney(checkoutResult.discount || 0);
        document.getElementById('totalAmount').innerHTML = '<strong>$' + formatMoney(checkoutResult.amount || 0) + '</strong>';
        document.getElementById('voucherInput').disabled = true;
        document.getElementById('applyVoucherBtn').disabled = true;
        document.getElementById('autoEnrollStatus')?.classList.remove('hidden');
        try { const enrollmentData = await getMyEnrollments(); userEnrollmentsCache = enrollmentData.enrollments || []; } catch (e) {}
        showToast('🎉 Enrolled successfully!', 'success');
        setTimeout(() => {
          if (!currentUser.hasProvidedLegalName) { window.showLegalNameModal(); } else { renderCourseDashboard(courseId); }
        }, 1500);
      }
    } catch (error) {
      voucherMessage.innerHTML = '❌ ' + (error.message || 'Failed');
    }
  });

  // Wire up payment button
  document.getElementById('enrollPayBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('enrollPayBtn');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = 'Processing...';
    try {
      const selectedMethod = document.querySelector('.pay-method-btn[style*="#007AFF"]');
      const method = selectedMethod ? selectedMethod.getAttribute('data-method') : 'ecocash';
      
      const checkoutResult = await createCheckout(courseId, 'full_course', null, {
        firstName: currentUser.name?.split(' ')[0] || 'Student',
        lastName: currentUser.name?.split(' ')[1] || '',
        email: currentUser.email,
        phone: '',
        country: 'Zimbabwe',
        paymentMethod: method
      });
      
      if (checkoutResult.paymentUrl || checkoutResult.checkoutUrl) {
        window.location.href = checkoutResult.paymentUrl || checkoutResult.checkoutUrl;
      } else if (checkoutResult.error) {
        throw new Error(checkoutResult.error);
      } else {
        showToast('Payment initiated. Check your phone.', 'info');
      }
    } catch (err) {
      btn.disabled = false;
      btn.innerHTML = originalText;
      showToast(err.message || 'Payment failed', 'error');
    }
  });
};

// ==================== DOWNLOAD CERTIFICATE ====================
window.downloadCertificate = function(certificateId) { window.location.href = '/certificate-generator.html?id=' + certificateId; };
// __downloadCertPDF — render certificate as PDF (or fallback to PNG)
window.downloadCertificatePDF = async function(certificateId) {
  try {
    if (typeof showToast === "function") showToast("Preparing your certificate...", "info");

    const token = localStorage.getItem("auth_token");
    const res = await fetch("/api/certificates/" + certificateId + "/download", {
      headers: token ? { Authorization: "Bearer " + token } : {}
    });
    if (!res.ok) throw new Error("Failed to load certificate");
    const data = await res.json();

    const cert = data.certificate;
    const tpl = data.template || {};
    const pos = tpl.positions || {};
    const sty = tpl.styles || {};

    // Build a hidden container at exact canvas size for consistent rendering
    const wrap = document.createElement("div");
    wrap.id = "certExportWrap";
    wrap.style.cssText = "position:fixed;left:-99999px;top:0;width:1600px;height:1132px;background:#fff;font-family:Georgia,serif;";

    const inner = document.createElement("div");
    inner.style.cssText = "position:relative;width:1600px;height:1132px;background:#ffffff;" +
      (tpl.imageUrl ? "background-image:url('" + tpl.imageUrl + "');background-size:100% 100%;background-repeat:no-repeat;" : "");

    function addText(text, x, y, size, color, weight) {
      if (!text) return;
      const el = document.createElement("div");
      el.style.cssText = "position:absolute;left:" + (x / 1600 * 100) + "%;top:" + (y / 1132 * 100) + "%;" +
        "transform:translate(-50%,-50%);font-size:" + (size || 32) + "px;color:" + (color || "#1a1a1a") + ";" +
        "font-weight:" + (weight || "normal") + ";font-family:" + (sty.fontFamily || "Georgia") + ";white-space:nowrap;";
      el.textContent = text;
      inner.appendChild(el);
    }

    addText(cert.studentName, pos.nameX || 800, pos.nameY || 455, sty.nameFontSize || 52, sty.nameFontColor || "#1a1a1a", "700");
    addText(cert.courseName, pos.courseX || 800, pos.courseY || 620, sty.courseFontSize || 36, sty.courseFontColor || "#1a1a1a", "normal");
    addText(cert.issueDate, pos.dateX || 470, pos.dateY || 885, sty.dateFontSize || 28, sty.dateFontColor || "#1a1a1a", "normal");
    if (cert.expiryDate) addText(cert.expiryDate, pos.expiryDateX || 470, pos.expiryDateY || 920, sty.expiryDateFontSize || 24, sty.expiryDateFontColor || "#1a1a1a", "normal");
    addText(cert.certificateId, pos.certIdX || 1180, pos.certIdY || 885, sty.certIdFontSize || 28, sty.certIdFontColor || "#1a1a1a", "normal");
    if (cert.verifyUrl) addText(cert.verifyUrl, pos.verifyUrlX || 1180, pos.verifyUrlY || 920, sty.verifyUrlFontSize || 20, sty.verifyUrlFontColor || "#1a1a1a", "normal");

    // Signature
    if (tpl.signatureImage) {
      const sig = document.createElement("img");
      sig.src = tpl.signatureImage;
      const scale = pos.signatureScale || 1.0;
      sig.style.cssText = "position:absolute;left:" + ((pos.signatureX || 800) / 1600 * 100) + "%;top:" + ((pos.signatureY || 980) / 1132 * 100) + "%;" +
        "transform:translate(-50%,-50%) scale(" + scale + ");max-width:300px;max-height:120px;";
      inner.appendChild(sig);
    }

    // Custom texts
    if (Array.isArray(tpl.customTexts)) {
      tpl.customTexts.forEach(function(ct) {
        if (!ct.text) return;
        addText(ct.text, ct.x, ct.y, ct.fontSize || 24, ct.fontColor || "#1a1a1a", "normal");
      });
    }

    wrap.appendChild(inner);
    document.body.appendChild(wrap);

    // Wait for images to load
    await new Promise(function(r) { setTimeout(r, 400); });

    // Filename (safe)
    const safeName = (cert.studentName || "Certificate").replace(/[^a-zA-Z0-9]/g, "-");
    const safeCourse = (cert.courseName || "Course").replace(/[^a-zA-Z0-9]/g, "-");
    const baseName = safeCourse + "-" + safeName + "-" + certificateId;

    // Try PDF generation
    if (window.html2canvas && window.jspdf) {
      const canvas = await window.html2canvas(inner, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const { jsPDF } = window.jspdf;
      // A4 landscape: 297 x 210 mm
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      pdf.addImage(imgData, "JPEG", 0, 0, 297, 210);
      pdf.save(baseName + ".pdf");
      if (typeof showToast === "function") showToast("📄 PDF downloaded!", "success");
    } else {
      // Fallback: PNG
      const canvas = await window.html2canvas(inner, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
      const link = document.createElement("a");
      link.download = baseName + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      if (typeof showToast === "function") showToast("📄 Downloaded as image (PDF unavailable)", "info");
    }

    wrap.remove();
  } catch (err) {
    console.error("[PDF] Error:", err);
    if (typeof showToast === "function") showToast("Failed to generate PDF: " + err.message, "error");
  }
};



// ==================== HANDLE CERTIFICATE FILE UPLOAD FROM GALLERY ====================
async function handleCertFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const preview = document.getElementById('certTemplatePreview');
    if (preview) { preview.src = e.target.result; preview.style.display = 'block'; }
    const nameEl = document.getElementById('certTemplateName');
    if (nameEl) nameEl.textContent = file.name;
  };
  reader.readAsDataURL(file);
  const statusEl = document.getElementById('certUploadStatus');
  if (statusEl) { statusEl.classList.remove('hidden'); statusEl.className = 'text-xs mt-2 p-2 rounded-lg bg-yellow-500/10 text-yellow-400'; statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Uploading...'; }
  const formData = new FormData();
  formData.append('template', file);
  try {
    const token = localStorage.getItem('auth_token');
    const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:5001/api' : '/api';
    const response = await fetch(API_BASE + '/admin/certificate-template/upload', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token }, body: formData });
    const data = await response.json();
    if (!response.ok) { throw new Error(data.error || 'Upload failed'); }
    const urlInput = document.getElementById('certTemplateImage');
    if (urlInput) urlInput.value = data.imageUrl;
    if (statusEl) { statusEl.className = 'text-xs mt-2 p-2 rounded-lg bg-green-500/10 text-green-400'; statusEl.innerHTML = '<i class="fa-solid fa-circle-check mr-1"></i> Template uploaded! Click Save Settings.'; }
    showToast('Template uploaded successfully!', 'success');
    if (window._certTemplate) { window._certTemplate.templateImage = data.imageUrl; }
    redrawCertPreviewCanvas();
  } catch (error) {
    console.error('Upload error:', error);
    if (statusEl) { statusEl.className = 'text-xs mt-2 p-2 rounded-lg bg-red-500/10 text-red-400'; statusEl.innerHTML = '<i class="fa-solid fa-circle-exclamation mr-1"></i> Upload failed: ' + error.message; }
    showToast('Upload failed: ' + error.message, 'error');
  }
}
window.handleCertFileSelect = handleCertFileSelect;

// ==================== DELETE CERTIFICATE TEMPLATE ====================
async function deleteCertificateTemplate() {
  if (!confirm('Remove the current certificate template and reset to default?')) return;
  try {
    const response = await apiRequest('/admin/certificate-template', { method: 'DELETE' });
    if (response.success) {
      const preview = document.getElementById('certTemplatePreview');
      const urlInput = document.getElementById('certTemplateImage');
      const nameEl = document.getElementById('certTemplateName');
      if (preview) { preview.src = '/images/certificate-template.png'; preview.style.display = 'block'; }
      if (urlInput) urlInput.value = '/images/certificate-template.png';
      if (nameEl) nameEl.textContent = '/images/certificate-template.png (default)';
      const statusEl = document.getElementById('certUploadStatus');
      if (statusEl) { statusEl.className = 'text-xs mt-2 p-2 rounded-lg bg-green-500/10 text-green-400'; statusEl.innerHTML = '<i class="fa-solid fa-circle-check mr-1"></i> Template removed. Using default.'; statusEl.classList.remove('hidden'); }
      if (window._certTemplate) { window._certTemplate.templateImage = '/images/certificate-template.png'; window._certTemplate.signatureImage = ''; }
      redrawCertPreviewCanvas();
      showToast('Template removed! Using default.', 'success');
    }
  } catch (error) { showToast('Failed: ' + error.message, 'error'); }
}
window.deleteCertificateTemplate = deleteCertificateTemplate;

// ==================== SIGNATURE PAD MODAL ====================
function openSignaturePadModal() {
  const existingSig = window._certTemplate?.signatureImage || '';
  
  const modal = document.createElement('div');
  modal.id = 'signaturePadModal';
  modal.className = 'fixed inset-0 bg-black/95 z-[1400] flex items-center justify-center p-4';
  modal.style.backdropFilter = 'blur(8px)';
  modal.innerHTML = `
    <div class="glass rounded-3xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
      <div class="sticky top-0 bg-gradient-to-r from-amber-500 to-yellow-500 px-6 py-4 flex justify-between items-center rounded-t-3xl">
        <h2 class="text-xl font-bold text-gray-900"><i class="fa-solid fa-signature mr-2"></i> Draw Your Signature</h2>
        <button onclick="closeSignaturePadModal()" class="text-gray-900/80 hover:text-gray-900 text-2xl">&times;</button>
      </div>
      <div class="p-6">
        <p class="text-sm text-gray-400 mb-4">Draw your official signature below. This will appear on all certificates issued to students.</p>
        
        <div style="background: #ffffff; border-radius: 16px; padding: 4px; margin-bottom: 16px;">
          <canvas id="signaturePadCanvas" width="700" height="300" style="width: 100%; height: auto; border-radius: 12px; cursor: crosshair; background: #ffffff; display: block;"></canvas>
        </div>
        
        <div class="flex flex-wrap gap-3 mb-4 items-center">
          <span class="text-sm text-gray-400">Pen Color:</span>
          <button onclick="setSignaturePenColor('#1a1a1a')" class="w-8 h-8 rounded-full border-2 border-white/30" style="background: #1a1a1a;" title="Black"></button>
          <button onclick="setSignaturePenColor('#D4AF37')" class="w-8 h-8 rounded-full border-2 border-white/30" style="background: #D4AF37;" title="Gold"></button>
          <button onclick="setSignaturePenColor('#1B2A4A')" class="w-8 h-8 rounded-full border-2 border-white/30" style="background: #1B2A4A;" title="Navy"></button>
          <button onclick="setSignaturePenColor('#8B0000')" class="w-8 h-8 rounded-full border-2 border-white/30" style="background: #8B0000;" title="Red"></button>
          <button onclick="setSignaturePenColor('#006400')" class="w-8 h-8 rounded-full border-2 border-white/30" style="background: #006400;" title="Green"></button>
          <span class="ml-4 text-sm text-gray-400">Width:</span>
          <input type="range" id="sigPenWidth" min="1" max="10" value="3" class="w-32" oninput="updateSigPenWidth(this.value)">
          <span id="sigPenWidthVal" class="text-xs text-gray-400">3px</span>
        </div>
        
        <div class="flex gap-3">
          <button onclick="clearSignaturePad()" class="flex-1 bg-red-600/30 hover:bg-red-600/50 py-3 rounded-xl font-bold transition border border-red-500/30">
            <i class="fa-solid fa-eraser mr-1"></i> Clear Signature
          </button>
          <button onclick="saveSignatureFromPad()" class="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 py-3 rounded-xl font-bold text-gray-900 transition">
            <i class="fa-solid fa-floppy-disk mr-1"></i> Save & Apply to Template
          </button>
        </div>
        
        ${existingSig ? `
          <div class="mt-4 p-4 bg-amber-500/10 rounded-xl border border-amber-500/20">
            <p class="text-sm text-amber-400 mb-2"><i class="fa-solid fa-circle-check mr-1"></i> Current Signature:</p>
            <img src="${existingSig}" alt="Current Signature" style="max-height: 60px; background: white; padding: 8px; border-radius: 8px;">
            <button onclick="clearSavedSignature()" class="ml-3 text-xs text-red-400 hover:underline"><i class="fa-solid fa-trash mr-1"></i> Remove</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  
  setTimeout(() => {
    const canvas = document.getElementById('signaturePadCanvas');
    if (!canvas) return;
    
    signaturePadState.canvas = canvas;
    signaturePadState.ctx = canvas.getContext('2d');
    signaturePadState.ctx.fillStyle = '#ffffff';
    signaturePadState.ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (existingSig) {
      const img = new Image();
      img.onload = function() {
        signaturePadState.ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = existingSig;
    }
    
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);
    canvas.addEventListener('touchcancel', stopDrawing);
  }, 200);
}

function startDrawing(e) {
  signaturePadState.isDrawing = true;
  const rect = signaturePadState.canvas.getBoundingClientRect();
  const scaleX = signaturePadState.canvas.width / rect.width;
  const scaleY = signaturePadState.canvas.height / rect.height;
  signaturePadState.lastX = (e.clientX - rect.left) * scaleX;
  signaturePadState.lastY = (e.clientY - rect.top) * scaleY;
  e.preventDefault();
}

function draw(e) {
  if (!signaturePadState.isDrawing) return;
  e.preventDefault();
  const rect = signaturePadState.canvas.getBoundingClientRect();
  const scaleX = signaturePadState.canvas.width / rect.width;
  const scaleY = signaturePadState.canvas.height / rect.height;
  const currentX = (e.clientX - rect.left) * scaleX;
  const currentY = (e.clientY - rect.top) * scaleY;
  
  const ctx = signaturePadState.ctx;
  ctx.beginPath();
  ctx.moveTo(signaturePadState.lastX, signaturePadState.lastY);
  ctx.lineTo(currentX, currentY);
  ctx.strokeStyle = signaturePadState.penColor;
  ctx.lineWidth = signaturePadState.penWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  
  signaturePadState.lastX = currentX;
  signaturePadState.lastY = currentY;
}

function handleTouchStart(e) {
  e.preventDefault();
  const touch = e.touches[0];
  signaturePadState.isDrawing = true;
  const rect = signaturePadState.canvas.getBoundingClientRect();
  const scaleX = signaturePadState.canvas.width / rect.width;
  const scaleY = signaturePadState.canvas.height / rect.height;
  signaturePadState.lastX = (touch.clientX - rect.left) * scaleX;
  signaturePadState.lastY = (touch.clientY - rect.top) * scaleY;
}

function handleTouchMove(e) {
  e.preventDefault();
  if (!signaturePadState.isDrawing) return;
  const touch = e.touches[0];
  const rect = signaturePadState.canvas.getBoundingClientRect();
  const scaleX = signaturePadState.canvas.width / rect.width;
  const scaleY = signaturePadState.canvas.height / rect.height;
  const currentX = (touch.clientX - rect.left) * scaleX;
  const currentY = (touch.clientY - rect.top) * scaleY;
  
  const ctx = signaturePadState.ctx;
  ctx.beginPath();
  ctx.moveTo(signaturePadState.lastX, signaturePadState.lastY);
  ctx.lineTo(currentX, currentY);
  ctx.strokeStyle = signaturePadState.penColor;
  ctx.lineWidth = signaturePadState.penWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  
  signaturePadState.lastX = currentX;
  signaturePadState.lastY = currentY;
}

function stopDrawing() {
  signaturePadState.isDrawing = false;
}

function setSignaturePenColor(color) {
  signaturePadState.penColor = color;
}

function updateSigPenWidth(val) {
  signaturePadState.penWidth = parseInt(val);
  const valEl = document.getElementById('sigPenWidthVal');
  if (valEl) valEl.textContent = val + 'px';
}

function clearSignaturePad() {
  if (signaturePadState.ctx && signaturePadState.canvas) {
    signaturePadState.ctx.fillStyle = '#ffffff';
    signaturePadState.ctx.fillRect(0, 0, signaturePadState.canvas.width, signaturePadState.canvas.height);
  }
}

function saveSignatureFromPad() {
  if (!signaturePadState.canvas) return;
  const dataUrl = signaturePadState.canvas.toDataURL('image/png');
  
  if (window._certTemplate) {
    window._certTemplate.signatureImage = dataUrl;
  }
  
  const sigPreview = document.getElementById('signaturePreviewImg');
  if (sigPreview) {
    sigPreview.src = dataUrl;
    sigPreview.style.display = 'block';
  }
  const sigPlaceholder = document.getElementById('signaturePlaceholder');
  if (sigPlaceholder) sigPlaceholder.style.display = 'none';
  
  closeSignaturePadModal();
  redrawCertPreviewCanvas();
  showToast('Signature saved! Drag it on the canvas to position.', 'success');
}

function clearSavedSignature() {
  if (window._certTemplate) {
    window._certTemplate.signatureImage = '';
  }
  const sigPreview = document.getElementById('signaturePreviewImg');
  if (sigPreview) {
    sigPreview.src = '';
    sigPreview.style.display = 'none';
  }
  const sigPlaceholder = document.getElementById('signaturePlaceholder');
  if (sigPlaceholder) sigPlaceholder.style.display = 'block';
  redrawCertPreviewCanvas();
  showToast('Signature removed.', 'info');
}

function closeSignaturePadModal() {
  const modal = document.getElementById('signaturePadModal');
  if (modal) modal.remove();
  signaturePadState.isDrawing = false;
}

window.openSignaturePadModal = openSignaturePadModal;
window.setSignaturePenColor = setSignaturePenColor;
window.updateSigPenWidth = updateSigPenWidth;
window.clearSignaturePad = clearSignaturePad;
window.saveSignatureFromPad = saveSignatureFromPad;
window.clearSavedSignature = clearSavedSignature;
window.closeSignaturePadModal = closeSignaturePadModal;

// ==================== CUSTOM TEXT FIELDS MANAGEMENT ====================
function addCustomTextField() {
  if (!customTextFields) customTextFields = [];
  const newField = {
    id: 'custom_' + Date.now(),
    text: 'New Text',
    x: 800,
    y: 700 + (customTextFields.length * 60),
    fontSize: 28,
    fontColor: '#1a1a1a',
    fontFamily: 'Georgia'
  };
  customTextFields.push(newField);
  renderCustomTextFieldsList();
  redrawCertPreviewCanvas();
  showToast('Custom text field added! Drag it on the canvas.', 'info');
}

function removeCustomTextField(fieldId) {
  if (!customTextFields) return;
  customTextFields = customTextFields.filter(f => f.id !== fieldId);
  renderCustomTextFieldsList();
  redrawCertPreviewCanvas();
  showToast('Custom text field removed.', 'info');
}

function updateCustomTextField(fieldId, property, value) {
  if (!customTextFields) return;
  const field = customTextFields.find(f => f.id === fieldId);
  if (field) {
    if (property === 'fontSize' || property === 'x' || property === 'y') {
      field[property] = parseInt(value) || 0;
    } else {
      field[property] = value;
    }
    redrawCertPreviewCanvas();
  }
}

function renderCustomTextFieldsList() {
  const container = document.getElementById('customTextFieldsContainer');
  if (!container) return;
  if (!customTextFields || customTextFields.length === 0) {
    container.innerHTML = '<p class="text-xs text-gray-500 text-center py-2">No custom text fields. Click "+ Add Custom Text Field" below.</p>';
    return;
  }
  container.innerHTML = customTextFields.map(field => `
    <div class="glass rounded-xl p-3 mb-3 border border-white/5">
      <div class="flex justify-between items-center mb-2">
        <span class="text-xs font-medium text-purple-400">Custom Text</span>
        <button onclick="removeCustomTextField('${field.id}')" class="text-red-400 hover:text-red-300 text-xs">
          <i class="fa-solid fa-trash mr-1"></i> Remove
        </button>
      </div>
      <div class="space-y-2">
        <input type="text" value="${escapeHtml(field.text)}" 
          oninput="updateCustomTextField('${field.id}', 'text', this.value)" 
          class="w-full bg-transparent border border-white/20 rounded-lg px-3 py-1.5 text-sm focus:border-purple-400 transition" 
          placeholder="Type custom text..." autocomplete="off">
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs text-gray-500 mb-1">Size</label>
            <input type="range" min="12" max="80" value="${field.fontSize}" 
              oninput="updateCustomTextField('${field.id}', 'fontSize', this.value); document.getElementById('ctSize_${field.id}').textContent = this.value + 'px';" 
              class="w-full">
            <span id="ctSize_${field.id}" class="text-xs text-gray-400">${field.fontSize}px</span>
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Color</label>
            <input type="color" value="${field.fontColor}" 
              oninput="updateCustomTextField('${field.id}', 'fontColor', this.value)" 
              class="w-full h-8 rounded-lg border-0 cursor-pointer">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs text-gray-500 mb-1">X: ${field.x}</label>
            <input type="range" min="0" max="1600" value="${field.x}" 
              oninput="updateCustomTextField('${field.id}', 'x', this.value); this.previousElementSibling.innerHTML = 'X: ' + this.value;" 
              class="w-full">
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Y: ${field.y}</label>
            <input type="range" min="0" max="1131" value="${field.y}" 
              oninput="updateCustomTextField('${field.id}', 'y', this.value); this.previousElementSibling.innerHTML = 'Y: ' + this.value;" 
              class="w-full">
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

window.addCustomTextField = addCustomTextField;
window.removeCustomTextField = removeCustomTextField;
window.updateCustomTextField = updateCustomTextField;

// ==================== AUTO-CALCULATE EXPIRY DATE (CLEAN - NO PREFIX) ====================
function getAutoCalculatedExpiry() {
  const issueDateStr = document.getElementById('testIssueDate')?.value || '24 June 2026';
  const expiryPeriod = document.getElementById('expiryPeriod')?.value || window._certTemplate?.expiryPeriod || 'never';
  
  if (expiryPeriod === 'never' || !expiryPeriod) return '';
  
  try {
    const issueDate = new Date(issueDateStr);
    if (isNaN(issueDate.getTime())) return '';
    
    const yearsToAdd = parseInt(expiryPeriod.replace('year', '').replace('s', '').trim()) || 0;
    if (yearsToAdd <= 0) return '';
    
    const expiryDate = new Date(issueDate);
    expiryDate.setFullYear(expiryDate.getFullYear() + yearsToAdd);
    
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return expiryDate.toLocaleDateString('en-US', options);
  } catch(e) {
    return '';
  }
}

// ==================== REDRAW CERTIFICATE PREVIEW CANVAS (v13.0 - CLEAN EXPIRY) ====================
function redrawCertPreviewCanvas() {
  const canvas = document.getElementById('certPreviewCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const imageUrl = document.getElementById('certTemplateImage')?.value || window._certTemplate?.templateImage || '/images/certificate-template.png';
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imageUrl;
  img.onload = function() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawAllCertPreviewElements(ctx);
  };
  img.onerror = function() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ef4444';
    ctx.font = '24px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('Failed to load template image', 800, 500);
    ctx.fillText('URL: ' + imageUrl, 800, 540);
    drawAllCertPreviewElements(ctx);
  };
}

function drawAllCertPreviewElements(ctx) {
  const getVal = (id, fallback) => {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  };
  
  const ff = getVal('fontFamily', window._certTemplate?.styles?.fontFamily || 'Georgia');
  
  // Student Name
  const studentName = getVal('testStudentName', 'John Doe');
  const posNameX = parseInt(getVal('posNameX', '800'));
  const posNameY = parseInt(getVal('posNameY', '455'));
  const nameSize = parseInt(getVal('fontNameSize', '52'));
  const nameColor = getVal('fontNameColorText') || getVal('fontNameColor', '#1a1a1a');
  
  ctx.font = 'bold ' + nameSize + 'px ' + ff;
  ctx.fillStyle = nameColor;
  ctx.textAlign = 'center';
  ctx.fillText(studentName, posNameX, posNameY);
  
  // Course Name
  const courseName = getVal('testCourseName', 'Computer Certified Professional (CCP)');
  const posCourseX = parseInt(getVal('posCourseX', '800'));
  const posCourseY = parseInt(getVal('posCourseY', '620'));
  const courseSize = parseInt(getVal('fontCourseSize', '36'));
  const courseColor = getVal('fontCourseColorText') || getVal('fontCourseColor', '#1a1a1a');
  
  ctx.font = courseSize + 'px ' + ff;
  ctx.fillStyle = courseColor;
  ctx.fillText(courseName, posCourseX, posCourseY);
  
  // Issue Date
  const issueDate = getVal('testIssueDate', '24 June 2026');
  const posDateX = parseInt(getVal('posDateX', '470'));
  const posDateY = parseInt(getVal('posDateY', '885'));
  const dateSize = parseInt(getVal('fontDateSize', '28'));
  const dateColor = getVal('fontDateColorText') || getVal('fontDateColor', '#1a1a1a');
  
  ctx.font = dateSize + 'px ' + ff;
  ctx.fillStyle = dateColor;
  ctx.fillText(issueDate, posDateX, posDateY);
  
  // Expiry Date - AUTO-CALCULATED, CLEAN (NO PREFIX)
  const autoExpiryText = getAutoCalculatedExpiry();
  if (autoExpiryText) {
    const posExpiryX = parseInt(getVal('posExpiryDateX', '470'));
    const posExpiryY = parseInt(getVal('posExpiryDateY', '920'));
    const expirySize = parseInt(getVal('fontExpiryDateSize', '24'));
    const expiryColor = getVal('fontExpiryDateColorText') || getVal('fontExpiryDateColor', '#1a1a1a');
    
    ctx.font = expirySize + 'px ' + ff;
    ctx.fillStyle = expiryColor;
    ctx.fillText(autoExpiryText, posExpiryX, posExpiryY);
  }
  
  // Cert ID
  const certId = getVal('testCertId', 'OBX-CCP-TEST123');
  const posCertIdX = parseInt(getVal('posCertIdX', '1180'));
  const posCertIdY = parseInt(getVal('posCertIdY', '885'));
  const certIdSize = parseInt(getVal('fontCertIdSize', '28'));
  const certIdColor = getVal('fontCertIdColorText') || getVal('fontCertIdColor', '#1a1a1a');
  
  ctx.font = certIdSize + 'px ' + ff;
  ctx.fillStyle = certIdColor;
  ctx.fillText(certId, posCertIdX, posCertIdY);
  
  // Verify URL
  const verifyBase = document.getElementById('verifyUrlBase')?.value || window._certTemplate?.verifyUrlBase || '';
  if (verifyBase) {
    const posVerifyX = parseInt(getVal('posVerifyUrlX', '1180'));
    const posVerifyY = parseInt(getVal('posVerifyUrlY', '920'));
    const verifySize = parseInt(getVal('fontVerifyUrlSize', '20'));
    const verifyColor = getVal('fontVerifyUrlColorText') || getVal('fontVerifyUrlColor', '#1a1a1a');
    const fullVerifyUrl = verifyBase + certId;
    
    ctx.font = verifySize + 'px ' + ff;
    ctx.fillStyle = verifyColor;
    ctx.fillText(fullVerifyUrl, posVerifyX, posVerifyY);
  }
  
  // Custom Text Fields
  if (customTextFields && customTextFields.length > 0) {
    customTextFields.forEach(field => {
      if (field.text && field.text.trim()) {
        ctx.font = (field.fontSize || 28) + 'px ' + (field.fontFamily || ff);
        ctx.fillStyle = field.fontColor || '#1a1a1a';
        ctx.fillText(field.text, field.x || 800, field.y || 700);
      }
    });
  }
  
  // Signature
  drawSignatureOnPreview(ctx);
  
  // Update the auto-calculated preview text in the UI
  const expiryPreviewEl = document.getElementById('expiryAutoPreview');
  if (expiryPreviewEl) {
    if (autoExpiryText) {
      expiryPreviewEl.innerHTML = '<i class="fa-solid fa-calculator mr-1"></i> ' + escapeHtml(autoExpiryText);
      expiryPreviewEl.className = 'text-sm text-green-400 font-semibold';
    } else {
      expiryPreviewEl.innerHTML = '<i class="fa-solid fa-circle-info mr-1"></i> No expiry (Never Expires selected)';
      expiryPreviewEl.className = 'text-xs text-gray-500';
    }
  }
}

function drawSignatureOnPreview(ctx) {
  const sigImage = window._certTemplate?.signatureImage || '';
  if (!sigImage) return;
  
  const getVal = (id, fallback) => {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  };
  
  const sigX = parseInt(getVal('posSignatureX', '800'));
  const sigY = parseInt(getVal('posSignatureY', '980'));
  const sigScale = parseFloat(getVal('posSignatureScale', '1.0'));
  
  const img = new Image();
  img.onload = function() {
    const w = img.width * sigScale;
    const h = img.height * sigScale;
    const x = sigX - w / 2;
    const y = sigY - h / 2;
    ctx.drawImage(img, x, y, w, h);
  };
  img.src = sigImage;
}

window.redrawCertPreviewCanvas = redrawCertPreviewCanvas;
window.drawAllCertPreviewElements = drawAllCertPreviewElements;
window.drawSignatureOnPreview = drawSignatureOnPreview;
window.getAutoCalculatedExpiry = getAutoCalculatedExpiry;

// ==================== CERTIFICATE PREVIEW MODAL (v13.0 - CLEAN EXPIRY) ====================
function showCertPreviewModal(imageUrl, positions, styles, testData, signatureImage, expiryPeriod, verifyUrlBase, customTexts) {
  var td = testData || { studentName: 'John Doe', courseName: 'Computer Certified Professional (CCP)', issueDate: '24 June 2026', certId: 'OBX-CCP-TEST123' };
  var sigImg = signatureImage || window._certTemplate?.signatureImage || '';
  var expPeriod = expiryPeriod || window._certTemplate?.expiryPeriod || 'never';
  var vrfBase = verifyUrlBase || window._certTemplate?.verifyUrlBase || '';
  var ct = customTexts || customTextFields || [];
  
  // Auto-calculate expiry for preview - CLEAN, NO PREFIX
  var autoExpiryText = '';
  if (expPeriod !== 'never' && expPeriod) {
    try {
      var issueDate = new Date(td.issueDate);
      if (!isNaN(issueDate.getTime())) {
        var yearsToAdd = parseInt(expPeriod.replace('year', '').replace('s', '').trim()) || 0;
        if (yearsToAdd > 0) {
          var expiryDate = new Date(issueDate);
          expiryDate.setFullYear(expiryDate.getFullYear() + yearsToAdd);
          var options = { year: 'numeric', month: 'long', day: 'numeric' };
          autoExpiryText = expiryDate.toLocaleDateString('en-US', options);
        }
      }
    } catch(e) {}
  }
  
  var m = '<div id="certPreviewModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-3xl max-h-[95vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold"><i class="fa-solid fa-eye mr-2"></i> Certificate Preview</h2><button onclick="closeModal(\'certPreviewModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6 text-center"><div class="canvas-wrapper" style="background: rgba(255,255,255,0.05); border-radius: 16px; padding: 20px; border: 1px solid rgba(255,255,255,0.1);"><canvas id="previewCanvas" width="1600" height="1131" style="max-width: 100%; height: auto;"></canvas></div><p class="text-xs text-gray-500 mt-3">Test preview with: <strong>' + escapeHtml(td.studentName) + '</strong></p><button onclick="closeModal(\'certPreviewModal\')" class="glass px-6 py-3 rounded-xl font-bold mt-4">Close Preview</button></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
  
  setTimeout(function() {
    var canvas = document.getElementById('previewCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = function() {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      var ff = (styles && styles.fontFamily) || 'Georgia';
      
      // Name
      ctx.font = 'bold ' + ((styles && styles.nameFontSize) || 52) + 'px ' + ff;
      ctx.fillStyle = (styles && styles.nameFontColor) || '#1a1a1a';
      ctx.textAlign = 'center';
      ctx.fillText(td.studentName, (positions && positions.nameX) || 800, (positions && positions.nameY) || 455);
      
      // Course
      ctx.font = ((styles && styles.courseFontSize) || 36) + 'px ' + ff;
      ctx.fillStyle = (styles && styles.courseFontColor) || '#1a1a1a';
      ctx.fillText(td.courseName, (positions && positions.courseX) || 800, (positions && positions.courseY) || 620);
      
      // Date
      ctx.font = ((styles && styles.dateFontSize) || 28) + 'px ' + ff;
      ctx.fillStyle = (styles && styles.dateFontColor) || '#1a1a1a';
      ctx.fillText(td.issueDate, (positions && positions.dateX) || 470, (positions && positions.dateY) || 885);
      
      // Expiry - AUTO-CALCULATED, CLEAN
      if (autoExpiryText) {
        ctx.font = ((styles && styles.expiryDateFontSize) || 24) + 'px ' + ff;
        ctx.fillStyle = (styles && styles.expiryDateFontColor) || '#1a1a1a';
        ctx.fillText(autoExpiryText, (positions && positions.expiryDateX) || 470, (positions && positions.expiryDateY) || 920);
      }
      
      // Cert ID
      ctx.font = ((styles && styles.certIdFontSize) || 28) + 'px ' + ff;
      ctx.fillStyle = (styles && styles.certIdFontColor) || '#1a1a1a';
      ctx.fillText(td.certId, (positions && positions.certIdX) || 1180, (positions && positions.certIdY) || 885);
      
      // Verify URL
      if (vrfBase) {
        ctx.font = ((styles && styles.verifyUrlFontSize) || 20) + 'px ' + ff;
        ctx.fillStyle = (styles && styles.verifyUrlFontColor) || '#1a1a1a';
        ctx.fillText(vrfBase + td.certId, (positions && positions.verifyUrlX) || 1180, (positions && positions.verifyUrlY) || 920);
      }
      
      // Custom texts
      if (ct && ct.length > 0) {
        ct.forEach(function(ctField) {
          if (ctField.text && ctField.text.trim()) {
            ctx.font = (ctField.fontSize || 28) + 'px ' + (ctField.fontFamily || ff);
            ctx.fillStyle = ctField.fontColor || '#1a1a1a';
            ctx.fillText(ctField.text, ctField.x || 800, ctField.y || 700);
          }
        });
      }
      
      // Signature
      if (sigImg) {
        var sigImgObj = new Image();
        sigImgObj.onload = function() {
          var sigScale = (positions && positions.signatureScale) || 1.0;
          var w = sigImgObj.width * sigScale;
          var h = sigImgObj.height * sigScale;
          var sx = ((positions && positions.signatureX) || 800) - w / 2;
          var sy = ((positions && positions.signatureY) || 980) - h / 2;
          ctx.drawImage(sigImgObj, sx, sy, w, h);
        };
        sigImgObj.src = sigImg;
      }
    };
  }, 200);
}
window.showCertPreviewModal = showCertPreviewModal;

// ==================== DRAG ENGINE FOR CERTIFICATE EDITOR (v13.0 - WITH ALL ELEMENTS) ====================
function initCertDragEngine() {
  const canvas = document.getElementById('certPreviewCanvas');
  if (!canvas) return;
  
  const getPosVal = (id, fallback) => {
    const el = document.getElementById(id);
    return el ? parseInt(el.value) : fallback;
  };
  
  function getElementAtPosition(mx, my) {
    const threshold = 40;
    const elements = [
      { name: 'name', x: getPosVal('posNameX', 800), y: getPosVal('posNameY', 455), inputX: 'posNameX', inputY: 'posNameY', type: 'text' },
      { name: 'course', x: getPosVal('posCourseX', 800), y: getPosVal('posCourseY', 620), inputX: 'posCourseX', inputY: 'posCourseY', type: 'text' },
      { name: 'date', x: getPosVal('posDateX', 470), y: getPosVal('posDateY', 885), inputX: 'posDateX', inputY: 'posDateY', type: 'text' },
      { name: 'expiry', x: getPosVal('posExpiryDateX', 470), y: getPosVal('posExpiryDateY', 920), inputX: 'posExpiryDateX', inputY: 'posExpiryDateY', type: 'text' },
      { name: 'certId', x: getPosVal('posCertIdX', 1180), y: getPosVal('posCertIdY', 885), inputX: 'posCertIdX', inputY: 'posCertIdY', type: 'text' },
      { name: 'verifyUrl', x: getPosVal('posVerifyUrlX', 1180), y: getPosVal('posVerifyUrlY', 920), inputX: 'posVerifyUrlX', inputY: 'posVerifyUrlY', type: 'text' },
      { name: 'signature', x: getPosVal('posSignatureX', 800), y: getPosVal('posSignatureY', 980), inputX: 'posSignatureX', inputY: 'posSignatureY', type: 'image' }
    ];
    
    if (customTextFields && customTextFields.length > 0) {
      customTextFields.forEach(field => {
        elements.push({
          name: 'custom_' + field.id,
          x: field.x || 800,
          y: field.y || 700,
          inputX: null,
          inputY: null,
          type: 'custom',
          customId: field.id
        });
      });
    }
    
    for (const el of elements) {
      const dx = Math.abs(mx - el.x);
      const dy = Math.abs(my - el.y);
      if (dx < threshold && dy < threshold) {
        return el;
      }
    }
    return null;
  }
  
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }
  
  function onDragStart(e) {
    const coords = getCanvasCoords(e);
    const element = getElementAtPosition(coords.x, coords.y);
    if (element) {
      certDragState.isDragging = true;
      certDragState.draggedElement = element;
      certDragState.dragStartX = coords.x;
      certDragState.dragStartY = coords.y;
      certDragState.elementStartX = element.x;
      certDragState.elementStartY = element.y;
      canvas.style.cursor = 'grabbing';
      e.preventDefault();
    }
  }
  
  function onDragMove(e) {
    if (!certDragState.isDragging || !certDragState.draggedElement) {
      const coords = getCanvasCoords(e);
      const hovered = getElementAtPosition(coords.x, coords.y);
      canvas.style.cursor = hovered ? 'grab' : 'default';
      return;
    }
    e.preventDefault();
    const coords = getCanvasCoords(e);
    const dx = coords.x - certDragState.dragStartX;
    const dy = coords.y - certDragState.dragStartY;
    const newX = Math.round(certDragState.elementStartX + dx);
    const newY = Math.round(certDragState.elementStartY + dy);
    const clampedX = Math.max(0, Math.min(canvas.width, newX));
    const clampedY = Math.max(0, Math.min(canvas.height, newY));
    
    if (certDragState.draggedElement.type === 'custom') {
      updateCustomTextField(certDragState.draggedElement.customId, 'x', clampedX);
      updateCustomTextField(certDragState.draggedElement.customId, 'y', clampedY);
      renderCustomTextFieldsList();
    } else {
      const inputX = document.getElementById(certDragState.draggedElement.inputX);
      const inputY = document.getElementById(certDragState.draggedElement.inputY);
      if (inputX) inputX.value = clampedX;
      if (inputY) inputY.value = clampedY;
      if (inputX) inputX.dispatchEvent(new Event('input', { bubbles: true }));
      if (inputY) inputY.dispatchEvent(new Event('input', { bubbles: true }));
    }
    
    redrawCertPreviewCanvas();
  }
  
  function onDragEnd(e) {
    if (certDragState.isDragging) {
      certDragState.isDragging = false;
      certDragState.draggedElement = null;
      canvas.style.cursor = 'default';
    }
  }
  
  canvas.addEventListener('mousedown', onDragStart);
  canvas.addEventListener('mousemove', onDragMove);
  canvas.addEventListener('mouseup', onDragEnd);
  canvas.addEventListener('mouseleave', onDragEnd);
  canvas.addEventListener('touchstart', onDragStart, { passive: false });
  canvas.addEventListener('touchmove', onDragMove, { passive: false });
  canvas.addEventListener('touchend', onDragEnd);
  canvas.addEventListener('touchcancel', onDragEnd);
}
window.initCertDragEngine = initCertDragEngine;

// ==================== APPLY COLOR PRESET (v13.0 - ALL FIELDS) ====================
window.applyColorPreset = function(color) {
  var focusedEl = document.activeElement;
  if (focusedEl && focusedEl.id === 'fontNameColorText') {
    document.getElementById('fontNameColorText').value = color;
    document.getElementById('fontNameColor').value = color;
  } else if (focusedEl && focusedEl.id === 'fontCourseColorText') {
    document.getElementById('fontCourseColorText').value = color;
    document.getElementById('fontCourseColor').value = color;
  } else if (focusedEl && focusedEl.id === 'fontDateColorText') {
    document.getElementById('fontDateColorText').value = color;
    document.getElementById('fontDateColor').value = color;
  } else if (focusedEl && focusedEl.id === 'fontExpiryDateColorText') {
    document.getElementById('fontExpiryDateColorText').value = color;
    document.getElementById('fontExpiryDateColor').value = color;
  } else if (focusedEl && focusedEl.id === 'fontCertIdColorText') {
    document.getElementById('fontCertIdColorText').value = color;
    document.getElementById('fontCertIdColor').value = color;
  } else if (focusedEl && focusedEl.id === 'fontVerifyUrlColorText') {
    document.getElementById('fontVerifyUrlColorText').value = color;
    document.getElementById('fontVerifyUrlColor').value = color;
  } else {
    document.getElementById('fontNameColorText').value = color;
    document.getElementById('fontNameColor').value = color;
  }
  redrawCertPreviewCanvas();
  showToast('Color applied: ' + color, 'info');
};

// ==================== ADMIN CONSOLE (v13.0 - BUG FIX: expiryPeriod & verifyUrlBase SAVE CORRECTLY) ====================
// ==================== ADMIN CONSOLE v14 (Sidebar + Tabs) ====================
// Shell loads data once, tabs render independently. Reuses existing modals.
let _adminState = {
  stats: null,
  vouchers: [],
  pending: [],
  users: [],
  courses: [],
  finance: null,
  certTemplate: null,
  activeTab: 'overview',
  charts: {}, // Chart.js instances by id
  userFilter: 'all',
  userSearch: '',
};

async function renderAdmin() {
  document.body.classList.remove('landing-mode');
  hideAIWidget();
  if (!currentUser || currentUser.role !== 'admin') { renderPage('dashboard'); showToast('Admin access required', 'error'); return; }
  const root = document.getElementById('app-root');
  root.innerHTML = '<div class="text-center py-20"><div class="thinking-dots"><span></span><span></span><span></span></div><p class="mt-4">Loading admin panel...</p></div>';

  // Reset state
  _adminState = {
    stats: { totalStudents: 0, totalCourses: 0, totalRevenue: 0, pendingCertificates: 0, activeVouchers: 0, totalEnrollments: 0, totalPayments: 0 },
    vouchers: [], pending: [], users: [], courses: [],
    finance: { thisMonth: 0, lastMonth: 0, total: 0 },
    certTemplate: null,
    activeTab: 'overview',
    charts: {},
    userFilter: 'all',
    userSearch: '',
  };

  // Load privileges
  try {
    const privData = await getMyAdminPrivileges();
    myAdminPrivileges = privData;
    if (currentUser) {
      currentUser.isMainAdmin = privData.isMainAdmin;
      currentUser.adminPrivileges = privData.privileges;
    }
  } catch (e) {}

  // Load all data in parallel
  try { _adminState.stats = await getAdminStats(); } catch (e) { console.error('Stats error:', e); }
  try { const vd = await getVouchers(); _adminState.vouchers = vd.vouchers || []; } catch (e) { console.error('Vouchers error:', e); }
  try { const pd = await getPendingCertificates(); _adminState.pending = pd.pending || []; } catch (e) { console.error('Pending error:', e); }
  try { const ud = await getAllUsers(); _adminState.users = (ud.users || []).map(u => Object.assign({}, u, { id: u.id || (u._id ? String(u._id) : '') })); console.log('[ADMIN] Loaded ' + _adminState.users.length + ' users, sample id:', _adminState.users[0] && _adminState.users[0].id); } catch (e) { console.error('Users error:', e); }
  try { _adminState.courses = await getCourses(); } catch (e) { console.error('Courses error:', e); }
  try { _adminState.finance = await getFinanceData(); } catch (e) { console.error('Finance error:', e); }

  // Load certificate template
  try {
    const t = await getCertificateTemplate();
    _adminState.certTemplate = t.template;
    if (_adminState.certTemplate && _adminState.certTemplate.customTexts && _adminState.certTemplate.customTexts.length > 0) {
      customTextFields = [..._adminState.certTemplate.customTexts];
    } else {
      customTextFields = [];
    }
  } catch (e) {
    _adminState.certTemplate = {
      templateImage: '/images/certificate-template.png', signatureImage: '',
      expiryPeriod: 'never', verifyUrlBase: '',
      customTexts: [],
      positions: { nameX: 800, nameY: 455, courseX: 800, courseY: 620, dateX: 470, dateY: 885, expiryDateX: 470, expiryDateY: 920, certIdX: 1180, certIdY: 885, verifyUrlX: 1180, verifyUrlY: 920, signatureX: 800, signatureY: 980, signatureScale: 1.0 },
      styles: { nameFontSize: 52, nameFontColor: '#1a1a1a', courseFontSize: 36, courseFontColor: '#1a1a1a', dateFontSize: 28, dateFontColor: '#1a1a1a', expiryDateFontSize: 24, expiryDateFontColor: '#1a1a1a', certIdFontSize: 28, certIdFontColor: '#1a1a1a', verifyUrlFontSize: 20, verifyUrlFontColor: '#1a1a1a', fontFamily: 'Georgia' }
    };
    customTextFields = [];
  }

  window._adminCoursesData = _adminState.courses;
  window._certTemplate = _adminState.certTemplate;

  // Privilege flags
  const isMain = !!(currentUser.isMainAdmin === true);
  const priv = currentUser.adminPrivileges || {};
  window._adminIsMain = isMain;
  window._adminPriv = {
    canManageCourses: isMain || priv.manageCourses === true,
    canManageVouchers: isMain || priv.manageVouchers === true,
    canManageUsers: isMain || priv.manageUsers === true,
    canManageAdmins: isMain || priv.manageAdmins === true,
    canApproveCerts: isMain || priv.approveCertificates === true,
    canViewFinance: isMain || priv.viewFinance === true,
  };

  renderAdminShell();
}

function renderAdminShell() {
  const root = document.getElementById('app-root');
  const isMain = window._adminIsMain;
  const st = _adminState.stats || {};
  const fin = _adminState.finance || {};

  const tabs = [
    { id: 'overview',    icon: 'fa-house',            label: 'Overview' },
    { id: 'users',       icon: 'fa-users',            label: 'Users' },
    { id: 'courses',     icon: 'fa-book-open',        label: 'Courses' },
    { id: 'vouchers',    icon: 'fa-ticket',           label: 'Vouchers' },
    { id: 'certificates',icon: 'fa-certificate',      label: 'Certificates' },
    { id: 'library',     icon: 'fa-book',             label: 'Library Vault' },
    { id: 'analytics',   icon: 'fa-chart-line',       label: 'Analytics' },
    { id: 'settings',    icon: 'fa-gear',             label: 'Settings' },
  ];

  let html = '<div class="admin-shell">';

  // SIDEBAR (desktop)
  html += '<aside class="admin-sidebar">';
  html += '<div class="admin-sidebar-brand">';
  html += '<div class="admin-sidebar-brand-title">obliXel Admin</div>';
  html += '<div class="admin-sidebar-brand-sub">' + (isMain ? '👑 Main Admin' : 'Admin') + '</div>';
  html += '</div>';
  html += '<div class="admin-nav-section">Menu</div>';
  for (const t of tabs) {
    html += '<div class="admin-nav-item' + (t.id === _adminState.activeTab ? ' active' : '') + '" data-admin-nav="' + t.id + '">';
    html += '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + '</span>';
    html += '</div>';
  }
  html += '<div style="flex:1"></div>';
  html += '<div class="admin-nav-section">Quick</div>';
  html += '<div class="admin-nav-item" data-admin-nav="back-to-app"><i class="fa-solid fa-arrow-left"></i><span>Back to App</span></div>';
  html += '</aside>';

  // MAIN
  html += '<main style="min-width:0">';

  // TOP BAR
  html += '<div class="admin-topbar">';
  html += '<div class="admin-topbar-crumb"><i class="fa-solid fa-shield-halved" style="color:var(--a-accent)"></i> Admin <span style="opacity:.4">/</span> <strong id="adminCrumbCurrent">Overview</strong></div>';
  html += '<div class="admin-topbar-actions">';
  html += '<button class="admin-icon-btn" onclick="window.renderAdmin()" title="Refresh"><i class="fa-solid fa-rotate"></i></button>';
  html += '<button class="admin-icon-btn" onclick="window.renderPage(\'dashboard\')" title="Exit admin"><i class="fa-solid fa-right-from-bracket"></i></button>';
  html += '</div>';
  html += '</div>';

  // CONTENT
  html += '<div class="admin-content">';

  // Overview tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'overview' ? ' active' : '') + '" data-admin-tab="overview">';
  html += renderAdminOverviewTab();
  html += '</div>';

  // Users tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'users' ? ' active' : '') + '" data-admin-tab="users">';
  html += renderAdminUsersTab();
  html += '</div>';

  // Courses tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'courses' ? ' active' : '') + '" data-admin-tab="courses">';
  html += renderAdminCoursesTab();
  html += '</div>';

  // Vouchers tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'vouchers' ? ' active' : '') + '" data-admin-tab="vouchers">';
  html += renderAdminVouchersTab();
  html += '</div>';

  // Certificates tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'certificates' ? ' active' : '') + '" data-admin-tab="certificates">';
  html += renderAdminCertificatesTab();
  html += '</div>';

  // Library Vault tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'library' ? ' active' : '') + '" data-admin-tab="library">';
  html += renderAdminLibraryTab();
  html += '</div>';

  // Analytics tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'analytics' ? ' active' : '') + '" data-admin-tab="analytics">';
  html += renderAdminAnalyticsTab();
  html += '</div>';

  // Settings tab
  html += '<div class="admin-tab' + (_adminState.activeTab === 'settings' ? ' active' : '') + '" data-admin-tab="settings">';
  html += renderAdminSettingsTab();
  html += '</div>';

  html += '</div>'; // end admin-content
  html += '</main>';
  html += '</div>'; // end admin-shell

  // MOBILE BOTTOM NAV
  html += '<nav class="admin-mobile-nav">';
  for (const t of tabs) {
    html += '<button class="admin-mobile-nav-item' + (t.id === _adminState.activeTab ? ' active' : '') + '" data-admin-nav="' + t.id + '">';
    html += '<i class="fa-solid ' + t.icon + '"></i><span>' + t.label + '</span>';
    html += '</button>';
  }
  html += '</nav>';

  root.innerHTML = html;

  // Wire up navigation
  document.querySelectorAll('[data-admin-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-admin-nav');
      if (id === 'back-to-app') { window.renderPage('dashboard'); return; }
      switchAdminTab(id);
    });
  });

  // Wire tab-specific actions
  wireAdminTabActions();
}

function switchAdminTab(tabId) {
  _adminState.activeTab = tabId;
  document.querySelectorAll('[data-admin-tab]').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-admin-tab') === tabId);
  });
  document.querySelectorAll('[data-admin-nav]').forEach(el => {
    const isActive = el.getAttribute('data-admin-nav') === tabId;
    el.classList.toggle('active', isActive);
  });
  const crumb = document.getElementById('adminCrumbCurrent');
  if (crumb) {
    const label = tabId.charAt(0).toUpperCase() + tabId.slice(1);
    crumb.textContent = label;
  }
  // Redraw charts for analytics/overview on tab switch (charts need visible canvas)
  if (tabId === 'overview' || tabId === 'analytics') {
    setTimeout(() => { if (typeof window.__drawAdminCharts === 'function') window.__drawAdminCharts(tabId); }, 60);
  }
}

// ==================== TAB RENDERERS ====================

function renderAdminOverviewTab() {
  const st = _adminState.stats || {};
  const fin = _adminState.finance || {};

  let h = '';
  h += '<div class="admin-kpi-grid">';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Students</div><div class="admin-kpi-value">' + (st.totalStudents || 0) + '</div><div class="admin-kpi-delta" id="kpiDeltaStudents">—</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Courses</div><div class="admin-kpi-value">' + (st.totalCourses || _adminState.courses.length) + '</div><div class="admin-kpi-delta">' + _adminState.courses.length + ' active</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Revenue</div><div class="admin-kpi-value">$' + formatMoney(fin.total || st.totalRevenue || 0) + '</div><div class="admin-kpi-delta" id="kpiDeltaRevenue">—</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Pending</div><div class="admin-kpi-value">' + _adminState.pending.length + '</div><div class="admin-kpi-delta">certificates</div></div>';
  h += '</div>';

  h += '<div class="admin-grid-2">';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-chart-line"></i> Students Growth (30 days)</div><div class="admin-chart-wrap"><canvas id="chartStudentsGrowth"></canvas></div></div>';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-dollar-sign"></i> Revenue Growth (30 days)</div><div class="admin-chart-wrap"><canvas id="chartRevenueGrowth"></canvas></div></div>';
  h += '</div>';

  h += '<div class="admin-grid-2">';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-globe"></i> Top Countries</div><div class="admin-chart-wrap"><canvas id="chartCountries"></canvas></div></div>';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-book"></i> Revenue by Course</div><div class="admin-chart-wrap"><canvas id="chartRevenueByCourse"></canvas></div></div>';
  h += '</div>';

  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-bell"></i> Recent Activity</div><div id="adminActivityFeed" style="color:var(--a-meta);font-size:13px;">Loading...</div></div>';

  return h;
}

function renderAdminUsersTab() {
  let h = '';
  h += '<div class="admin-panel">';
  h += '<div class="admin-toolbar">';
  h += '<div class="admin-search-wrap"><i class="fa-solid fa-magnifying-glass"></i><input type="text" class="admin-search" id="adminUserSearch" placeholder="Search by name or email..." value="' + escapeHtml(_adminState.userSearch || '') + '"></div>';
  h += '<button class="admin-pill-btn active" data-user-filter="all">All</button>';
  h += '<button class="admin-pill-btn" data-user-filter="student">Students</button>';
  h += '<button class="admin-pill-btn" data-user-filter="admin">Admins</button>';
  h += '<button class="admin-pill-btn" data-user-filter="locked">Locked Legal Name</button>';
  h += '</div>';
  h += '<div id="adminUsersTableWrap"></div>';
  h += '</div>';
  return h;
}

function renderAdminCoursesTab() {
  let h = '';
  h += '<div class="admin-panel">';
  h += '<div class="admin-toolbar" style="justify-content:space-between;">';
  h += '<div class="admin-panel-title" style="margin:0"><i class="fa-solid fa-book"></i> Course Management</div>';
  h += '<div style="display:flex;gap:8px;">';
  h += '<button class="admin-btn admin-btn-ghost" id="adminSaveCourseOrder"><i class="fa-solid fa-floppy-disk"></i> Save Order</button>';
  h += '<button class="admin-btn" id="adminAddCourseBtn"><i class="fa-solid fa-plus"></i> Add Course</button>';
  h += '</div>';
  h += '</div>';
  h += '<div id="adminCoursesTableWrap"></div>';
  h += '</div>';
  return h;
}

function renderAdminVouchersTab() {
  const isMain = window._adminIsMain;
  let h = '';
  h += '<div class="admin-panel">';
  h += '<div class="admin-toolbar" style="justify-content:space-between;">';
  h += '<div class="admin-panel-title" style="margin:0"><i class="fa-solid fa-ticket"></i> Vouchers (' + _adminState.vouchers.length + ')</div>';
  h += '<div style="display:flex;gap:8px;">';
  if (isMain) {
    h += '<button class="admin-btn admin-btn-danger" id="adminResetVouchersBtn"><i class="fa-solid fa-trash"></i> Reset All</button>';
  }
  h += '<button class="admin-btn admin-btn-ghost" id="adminBatchVoucherBtn"><i class="fa-solid fa-box"></i> Batch</button>';
  h += '<button class="admin-btn" id="adminCreateVoucherBtn"><i class="fa-solid fa-plus"></i> Create</button>';
  h += '</div>';
  h += '</div>';
  h += '<div id="adminVouchersTableWrap"></div>';
  h += '</div>';
  return h;
}

function renderAdminCertificatesTab() {
  let h = '';
  // Sub-tab pills
  h += '<div class="admin-toolbar">';
  h += '<button class="admin-pill-btn active" data-cert-sub="approvals">Approvals (' + _adminState.pending.length + ')</button>';
  h += '<button class="admin-pill-btn" data-cert-sub="template">Template Settings</button>';
  h += '</div>';

  h += '<div data-cert-pane="approvals">';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-clock"></i> Pending Certificates</div><div id="adminPendingCertsWrap"></div></div>';
  h += '</div>';

  h += '<div data-cert-pane="template" style="display:none;">';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-palette"></i> Certificate Template & Design</div>';
  h += '<p style="color:var(--a-muted);font-size:12.5px;margin-bottom:14px;">Drag elements, adjust sliders, and save. All existing certificate features are preserved.</p>';
  h += '<div id="adminCertTemplateWrap"></div>';
  h += '</div>';
  h += '</div>';
  return h;
}

function renderAdminLibraryTab() {
  let h = '';
  h += '<div class="admin-panel">';
  h += '<div class="admin-toolbar" style="justify-content:space-between;">';
  h += '<div class="admin-panel-title" style="margin:0"><i class="fa-solid fa-book"></i> Library Vault</div>';
  h += '<button class="admin-btn" id="adminAddLibraryBtn" style="background:linear-gradient(90deg,#7c3aed,#06b6d4);border:none;"><i class="fa-solid fa-plus"></i> Upload New Resource</button>';
  h += '</div>';

  h += '<div class="admin-kpi-grid" style="margin-bottom:16px;">';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Total Resources</div><div class="admin-kpi-value" id="adminLibTotal">—</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Books</div><div class="admin-kpi-value" id="adminLibBooks">—</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Templates</div><div class="admin-kpi-value" id="adminLibTemplates">—</div></div>';
  h += '<div class="admin-kpi"><div class="admin-kpi-label">Legal Forms</div><div class="admin-kpi-value" id="adminLibLegal">—</div></div>';
  h += '</div>';

  h += '<div id="adminLibTableWrap"><p style="color:var(--a-muted);padding:20px;text-align:center;">Loading resources...</p></div>';
  h += '</div>';

  setTimeout(() => {
    loadAdminLibraryTable();
    const btn = document.getElementById('adminAddLibraryBtn');
    if (btn) btn.addEventListener('click', function() { if (typeof showAdminLibraryUploadModal === 'function') showAdminLibraryUploadModal(); });
  }, 100);

  return h;
}

async function loadAdminLibraryTable() {
  try {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/library/admin/list', { headers: { Authorization: 'Bearer ' + token } });
    const data = await res.json();
    const books = data.books || [];
    const wrap = document.getElementById('adminLibTableWrap');
    if (!wrap) return;

    document.getElementById('adminLibTotal').textContent = books.length;
    document.getElementById('adminLibBooks').textContent = books.filter(b => (b.fileType || 'book') === 'book').length;
    document.getElementById('adminLibTemplates').textContent = books.filter(b => b.fileType === 'template').length;
    document.getElementById('adminLibLegal').textContent = books.filter(b => b.fileType === 'legal').length;

    if (!books.length) {
      wrap.innerHTML = '<p style="color:var(--a-muted);padding:20px;text-align:center;">No resources yet. Click "Upload New Resource" to add your first book or template.</p>';
      return;
    }

    const icons = { book: '📚', template: '📁', legal: '⚖️', pdf: '📄' };
    const labels = { book: 'Book', template: 'Template', legal: 'Legal', pdf: 'PDF' };

    let html = '<div style="padding:10px 12px;background:rgba(139,92,246,0.08);border-radius:8px;margin-bottom:12px;font-size:13px;color:var(--a-meta);"><i class="fa-solid fa-grip-vertical" style="margin-right:6px;"></i>Drag the ⋮⋮ handle to reorder. Changes save automatically.</div>';
    html += '<div id="adminLibSortable" style="display:flex;flex-direction:column;gap:8px;">';

    for (const b of books) {
      const type = b.fileType || 'book';
      const isFeatured = b.featured === true;
      const isHidden = b.hidden === true;
      const isPinned = b.pinned === true;

      html += '<div class="lib-sort-row" data-id="' + b._id + '" style="display:flex;align-items:center;gap:10px;padding:12px;background:' + (isHidden ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.03)') + ';border:1px solid ' + (isPinned ? 'rgba(251,191,36,0.4)' : 'rgba(255,255,255,0.08)') + ';border-radius:10px;cursor:move;">';
      html += '<div class="drag-handle" style="cursor:grab;color:var(--a-muted);font-size:16px;user-select:none;">⋮⋮</div>';
      html += '<div style="font-size:24px;">' + (icons[type] || '📄') + '</div>';
      html += '<div style="flex:1;min-width:0;">';
      html += '<div style="font-weight:700;color:var(--a-text);font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(b.title || 'Untitled') + (isPinned ? ' <span style="color:#fbbf24;font-size:11px;">📌 PINNED</span>' : '') + '</div>';
      html += '<div style="font-size:11px;color:var(--a-muted);">' + escapeHtml(b.author || 'obliXel') + ' · ' + (b.fileSize || '—') + ' · ' + (labels[type] || 'File') + '</div>';
      html += '</div>';
      html += '<div style="font-weight:700;color:' + (b.price === 0 ? '#10b981' : '#007AFF') + ';font-size:13px;min-width:60px;text-align:right;">' + (b.price === 0 ? 'FREE' : '$' + b.price.toFixed(2)) + '</div>';
      html += '<div style="display:flex;gap:4px;">';
      html += '<button class="admin-icon-btn" onclick="window.toggleLibFlag(\'' + b._id + '\', \'featured\')" title="Featured" style="color:' + (isFeatured ? '#10b981' : 'var(--a-muted)') + ';"><i class="fa-solid fa-star"></i></button>';
      html += '<button class="admin-icon-btn" onclick="window.toggleLibFlag(\'' + b._id + '\', \'pinned\')" title="Pin to top" style="color:' + (isPinned ? '#fbbf24' : 'var(--a-muted)') + ';"><i class="fa-solid fa-thumbtack"></i></button>';
      html += '<button class="admin-icon-btn" onclick="window.toggleLibFlag(\'' + b._id + '\', \'hidden\')" title="' + (isHidden ? 'Show' : 'Hide') + '" style="color:' + (isHidden ? '#ef4444' : 'var(--a-muted)') + ';"><i class="fa-solid fa-' + (isHidden ? 'eye-slash' : 'eye') + '"></i></button>';
      html += '<button class="admin-icon-btn" onclick="editAdminLibraryItem(\'' + b._id + '\')" title="Edit"><i class="fa-solid fa-pen"></i></button>';
      html += '<button class="admin-icon-btn" onclick="deleteAdminLibraryItem(\'' + b._id + '\', \'' + escapeHtml(b.title || 'Untitled').replace(/'/g, "\\'") + '\')" title="Delete" style="color:#ef4444;"><i class="fa-solid fa-trash"></i></button>';
      html += '</div>';
      html += '</div>';
    }
    html += '</div>';
    wrap.innerHTML = html;

    // Initialize Sortable
    if (window.Sortable) {
      new Sortable(document.getElementById('adminLibSortable'), {
        handle: '.drag-handle',
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: async function() {
          const rows = document.querySelectorAll('#adminLibSortable .lib-sort-row');
          const orders = Array.from(rows).map((row, idx) => ({
            id: row.getAttribute('data-id'),
            order: idx
          }));
          try {
            const res = await fetch('/api/library/admin/reorder', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
              body: JSON.stringify({ orders })
            });
            if (res.ok) {
              showToast('✅ Order saved', 'success');
            } else {
              showToast('Failed to save order', 'error');
            }
          } catch (e) {
            showToast('Failed to save order', 'error');
          }
        }
      });
    }

  } catch (e) {
    const wrap = document.getElementById('adminLibTableWrap');
    if (wrap) wrap.innerHTML = '<p style="color:#ef4444;padding:20px;text-align:center;">Failed to load: ' + e.message + '</p>';
  }
}

window.toggleLibFlag = async function(id, field) {
  try {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/library/admin/' + id + '/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ field: field })
    });
    if (res.ok) {
      showToast(field.charAt(0).toUpperCase() + field.slice(1) + ' updated', 'success');
      loadAdminLibraryTable();
    } else {
      showToast('Failed to toggle', 'error');
    }
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};
window.deleteAdminLibraryItem = function(id, title) {
  const modal = document.createElement('div');
  modal.id = 'deleteLibModal';
  modal.className = 'fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4';
  modal.style.backdropFilter = 'blur(4px)';
  modal.innerHTML = '<div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white">🗑️ Delete Resource</h2><button onclick="document.getElementById(\'deleteLibModal\').remove()" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-book text-5xl text-red-400 mb-3"></i><p>Delete <strong class="text-red-400">"' + title + '"</strong>?</p><p class="text-sm text-gray-400 mt-2">This removes the file permanently.</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">DELETE</span>:</label><input type="text" id="deleteLibConfirm" placeholder="DELETE" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2" autocomplete="off"></div><div class="flex gap-3"><button onclick="confirmDeleteLibraryItem(\'' + id + '\')" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Delete</button><button onclick="document.getElementById(\'deleteLibModal\').remove()" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div>';
  document.body.appendChild(modal);
};

window.confirmDeleteLibraryItem = async function(id) {
  const input = document.getElementById('deleteLibConfirm').value;
  if (input !== 'DELETE') { showToast('Type DELETE to confirm', 'error'); return; }
  try {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/library/admin/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');
    document.getElementById('deleteLibModal').remove();
    showToast('Resource deleted', 'success');
    loadAdminLibraryTable();
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

window.editAdminLibraryItem = function(id) {
  if (typeof showAdminLibraryUploadModal === 'function') showAdminLibraryUploadModal(id);
};

window.showAdminLibraryUploadModal = function(editId) {
  const isEdit = !!editId;
  const fetchAndShow = async () => {
    let existing = null;
    if (isEdit) {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch('/api/library/' + editId);
        const data = await res.json();
        existing = data.book;
      } catch (e) {}
    }
    const b = existing || {};
    const modal = document.createElement('div');
    modal.id = 'adminLibUploadModal';
    modal.className = 'fixed inset-0 bg-black/70 z-[1300] flex items-center justify-center p-4';
    modal.style.backdropFilter = 'blur(6px)';
    modal.style.overflowY = 'auto';

    let m = '<div style="background:#FFFFFF;border-radius:16px;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 40px -10px rgba(0,0,0,0.2);font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;">';
    // Header
    m += '<div style="padding:24px 24px 16px 24px;border-bottom:1px solid #E5E7EB;display:flex;justify-content:space-between;align-items:center;">';
    m += '<div><h2 style="font-size:20px;font-weight:800;color:#111827;margin:0;">' + (isEdit ? '✏️ Edit Resource' : '📚 Upload New Resource') + '</h2>';
    m += '<p style="font-size:13px;color:#6B7280;margin:4px 0 0 0;">' + (isEdit ? 'Update details or files' : 'Add to the Library Vault') + '</p></div>';
    m += '<button onclick="document.getElementById(\'adminLibUploadModal\').remove()" style="background:#F3F4F6;border:1px solid #E5E7EB;width:36px;height:36px;border-radius:8px;cursor:pointer;color:#6B7280;font-size:16px;">✕</button>';
    m += '</div>';

    m += '<div style="padding:20px 24px;">';

    // Title
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Title *</label>';
    m += '<input id="libTitle" value="' + (b.title || '') + '" placeholder="Investor Pitch Deck" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;margin-bottom:14px;outline:none;">';

    // Type pills
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Resource Type *</label>';
    m += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">';
    const types = [
      { id: 'book', icon: '📚', label: 'Book' },
      { id: 'template', icon: '📁', label: 'Template' },
      { id: 'legal', icon: '⚖️', label: 'Legal' },
      { id: 'pdf', icon: '📄', label: 'PDF' }
    ];
    types.forEach(t => {
      const isActive = (b.fileType || 'book') === t.id;
      m += '<div class="lib-type-pill" data-type="' + t.id + '" data-active="' + (isActive ? 'true' : 'false') + '" onclick="window.selectLibType(this)" style="padding:10px 6px;border:1px solid ' + (isActive ? '#007AFF' : '#E5E7EB') + ';border-radius:8px;text-align:center;cursor:pointer;background:' + (isActive ? '#F0F7FF' : '#FFFFFF') + ';">';
      m += '<div style="font-size:18px;">' + t.icon + '</div>';
      m += '<div style="font-size:11px;font-weight:600;color:' + (isActive ? '#007AFF' : '#4B5563') + ';margin-top:2px;">' + t.label + '</div>';
      m += '</div>';
    });
    m += '</div>';

    // Author / Category
    m += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">';
    m += '<div><label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Author</label><input id="libAuthor" value="' + (b.author || 'obliXel Faculty') + '" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;outline:none;"></div>';
    m += '<div><label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Category</label><input id="libCategory" value="' + (b.category || 'General') + '" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;outline:none;"></div>';
    m += '</div>';

    // Price
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Price ($) — 0 for free</label>';
    m += '<input id="libPrice" type="number" step="0.01" value="' + (b.price || 0) + '" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;margin-bottom:14px;outline:none;">';

    // Description
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">Description</label>';
    m += '<textarea id="libDescription" rows="3" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #D1D5DB;border-radius:8px;font-size:14px;color:#111827;margin-bottom:14px;outline:none;resize:vertical;">' + (b.description || '') + '</textarea>';

    // Files
    // Thumbnail section (ALWAYS renders the file input)
    m += '<div style="border-top:1px solid #E5E7EB;padding-top:14px;margin-bottom:14px;">';
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">📸 Thumbnail Image (optional)</label>';
    if (b.thumbnail || b.coverImage) {
      var thumbUrl = b.thumbnail || b.coverImage;
      m += '<div style="display:flex;align-items:center;gap:12px;padding:10px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;margin-bottom:8px;">';
      m += '<div style="width:60px;height:60px;border-radius:6px;background-image:url(' + String.fromCharCode(39) + thumbUrl + String.fromCharCode(39) + ');background-size:cover;background-position:center;border:1px solid #E5E7EB;flex-shrink:0;"></div>';
      m += '<div style="flex:1;"><div style="font-size:13px;font-weight:600;color:#111827;">Current thumbnail</div>';
      m += '<div style="font-size:11px;color:#6B7280;">Upload a new file to replace it</div></div>';
      m += '</div>';
    }
    m += '<input type="file" id="libThumbnail" accept="image/*" style="width:100%;padding:8px;border:1px dashed #D1D5DB;border-radius:8px;font-size:13px;color:#6B7280;box-sizing:border-box;">';
    m += '</div>';

    // Resource file section (ALWAYS renders the file input)
    m += '<div style="margin-bottom:18px;">';
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px;">📄 Resource File * (PDF, DOCX, XLSX, PPTX — Max 50MB)</label>';
    if (b.pdfUrl) {
      m += '<div style="display:flex;align-items:center;gap:12px;padding:10px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;margin-bottom:8px;">';
      m += '<div style="width:40px;height:40px;border-radius:6px;background:#E0F2FE;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">📄</div>';
      m += '<div style="flex:1;"><div style="font-size:13px;font-weight:600;color:#111827;">Current file: ' + (b.fileSize || 'Uploaded') + '</div>';
      m += '<a href="' + b.pdfUrl + '" target="_blank" style="font-size:11px;color:#007AFF;text-decoration:underline;">View / download current file</a></div>';
      m += '</div>';
    }
    m += '<input type="file" id="libResourceFile" accept=".pdf,.docx,.xlsx,.pptx,.doc,.xls,.ppt" style="width:100%;padding:8px;border:1px dashed #D1D5DB;border-radius:8px;font-size:13px;color:#6B7280;box-sizing:border-box;">';
    m += '<div style="font-size:11px;color:#9CA3AF;margin-top:4px;">' + (b.pdfUrl ? 'Leave empty to keep current file' : 'A file is required') + '</div>';
    m += '</div>';
    m += '<button id="libSubmitBtn" onclick="window.submitAdminLibraryResource(' + (isEdit ? '\'' + editId + '\'' : 'null') + ')" style="width:100%;padding:14px;background:#007AFF;color:#FFFFFF;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;">' + (isEdit ? '💾 Save Changes' : '💾 Save & Publish') + '</button>';
    m += '<div style="text-align:center;margin-top:12px;font-size:12px;color:#9CA3AF;">🛡️ ' + (isEdit ? 'Changes take effect immediately' : 'This resource will be immediately visible in the Library') + '</div>';
    m += '</div></div>';

    modal.innerHTML = m;
    document.body.appendChild(modal);
  };
  fetchAndShow();
};

window.selectLibType = function(el) {
  document.querySelectorAll('.lib-type-pill').forEach(function(p) {
    p.setAttribute('data-active', 'false');
    p.style.borderColor = '#E5E7EB';
    p.style.background = '#FFFFFF';
    p.querySelector('div:last-child').style.color = '#4B5563';
  });
  el.setAttribute('data-active', 'true');
  el.style.borderColor = '#007AFF';
  el.style.background = '#F0F7FF';
  el.querySelector('div:last-child').style.color = '#007AFF';
};

window.submitAdminLibraryResource = async function(editId) {
  const title = document.getElementById('libTitle').value.trim();
  if (!title) { showToast('Title is required', 'warning'); return; }

  const activeType = document.querySelector('.lib-type-pill[data-active="true"]');
  const fileType = activeType ? activeType.getAttribute('data-type') : 'book';
  console.log('[SUBMIT] Active pill found:', !!activeType, '| File type:', fileType);
  console.log('[SUBMIT] All pills:', Array.from(document.querySelectorAll('.lib-type-pill')).map(function(p) { return { type: p.getAttribute('data-type'), active: p.getAttribute('data-active') }; }));

  const formData = new FormData();
  formData.append('title', title);
  formData.append('author', document.getElementById('libAuthor').value);
  formData.append('category', document.getElementById('libCategory').value);
  formData.append('price', document.getElementById('libPrice').value);
  formData.append('description', document.getElementById('libDescription').value);
  formData.append('fileType', fileType);

  const thumb = document.getElementById('libThumbnail').files[0];
  if (thumb) formData.append('thumbnail', thumb);

  const resource = document.getElementById('libResourceFile').files[0];
  if (resource) formData.append('resourceFile', resource);
  else if (!editId) { showToast('Resource file is required', 'warning'); return; }

  const btn = document.getElementById('libSubmitBtn');
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '⏳ Uploading...';

  try {
    const token = localStorage.getItem('auth_token');
    const url = editId ? '/api/library/admin/' + editId : '/api/library/admin';
    const method = editId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { Authorization: 'Bearer ' + token }, body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    document.getElementById('adminLibUploadModal').remove();
    showToast(editId ? '✅ Resource updated' : '✅ Resource published', 'success');
    loadAdminLibraryTable();
  } catch (e) {
    showToast('Failed: ' + e.message, 'error');
    btn.disabled = false;
    btn.innerHTML = orig;
  }
};

function renderAdminAnalyticsTab() {
  let h = '';
  h += '<div class="admin-toolbar">';
  h += '<button class="admin-pill-btn active" data-analytics-range="30">30 days</button>';
  h += '<button class="admin-pill-btn" data-analytics-range="60">60 days</button>';
  h += '<button class="admin-pill-btn" data-analytics-range="90">90 days</button>';
  h += '</div>';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-users"></i> Students Growth</div><div class="admin-chart-wrap"><canvas id="chartAnalyticsStudents"></canvas></div></div>';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-dollar-sign"></i> Revenue Growth</div><div class="admin-chart-wrap"><canvas id="chartAnalyticsRevenue"></canvas></div></div>';
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-book"></i> Revenue by Course</div><div id="adminRevenueByCourseTable" style="color:var(--a-meta);font-size:13px;">Loading...</div></div>';
  return h;
}

function renderAdminSettingsTab() {
  const isMain = window._adminIsMain;
  const priv = window._adminPriv || {};
  let h = '';

  h += '<div class="admin-grid-2">';

  // System Info
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-circle-info"></i> System Info</div>';
  h += '<div style="font-size:13px;color:var(--a-meta);line-height:2;">';
  h += '<div>Students: <strong style="color:var(--a-text)">' + (_adminState.stats.totalStudents || 0) + '</strong></div>';
  h += '<div>Courses: <strong style="color:var(--a-text)">' + _adminState.courses.length + '</strong></div>';
  h += '<div>Vouchers: <strong style="color:var(--a-text)">' + _adminState.vouchers.length + '</strong></div>';
  h += '<div>Total payments: <strong style="color:var(--a-text)">' + (_adminState.stats.totalPayments || 0) + '</strong></div>';
  h += '<div>Pending certs: <strong style="color:var(--a-text)">' + _adminState.pending.length + '</strong></div>';
  h += '</div></div>';

  // Your account
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-user"></i> Your Account</div>';
  h += '<div style="font-size:13px;color:var(--a-meta);line-height:2;">';
  h += '<div>Name: <strong style="color:var(--a-text)">' + escapeHtml(currentUser.name || '') + '</strong></div>';
  h += '<div>Email: <strong style="color:var(--a-text)">' + escapeHtml(currentUser.email || '') + '</strong></div>';
  h += '<div>Role: <strong style="color:var(--a-text)">' + (isMain ? '👑 Main Admin' : 'Admin') + '</strong></div>';
  h += '</div></div>';

  h += '</div>'; // end grid

  // Privileges
  h += '<div class="admin-panel"><div class="admin-panel-title"><i class="fa-solid fa-key"></i> Your Admin Privileges</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">';
  const privList = [
    ['manageCourses','Manage Courses'],
    ['manageVouchers','Manage Vouchers'],
    ['manageUsers','Manage Users'],
    ['manageAdmins','Manage Admins'],
    ['approveCertificates','Approve Certificates'],
    ['resetRevenue','Reset Revenue'],
    ['systemSettings','System Settings'],
    ['viewFinance','View Finance'],
  ];
  for (const [key, label] of privList) {
    const has = isMain || priv[key];
    h += '<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--a-elevated);border-radius:8px;font-size:12.5px;">';
    h += '<i class="fa-solid ' + (has ? 'fa-circle-check' : 'fa-circle-xmark') + '" style="color:' + (has ? 'var(--a-success)' : 'var(--a-muted)') + ';"></i>';
    h += '<span style="color:' + (has ? 'var(--a-text)' : 'var(--a-muted)') + ';">' + label + '</span>';
    h += '</div>';
  }
  h += '</div></div>';

  // Danger zone
  if (isMain) {
    h += '<div class="admin-panel" style="border-color:rgba(239,68,68,0.3)"><div class="admin-panel-title" style="color:var(--a-danger)"><i class="fa-solid fa-triangle-exclamation" style="color:var(--a-danger)"></i> Danger Zone</div>';
    h += '<p style="font-size:12.5px;color:var(--a-muted);margin-bottom:14px;">These actions cannot be undone. Use with care.</p>';
    h += '<div style="display:flex;flex-direction:column;gap:8px;max-width:420px;">';
    h += '<button class="admin-btn admin-btn-danger" onclick="window.showResetRevenueModal()"><i class="fa-solid fa-dollar-sign"></i> Reset All Revenue</button>';
    h += '<button class="admin-btn admin-btn-danger" onclick="window.showResetEnrollmentsModal()"><i class="fa-solid fa-users-slash"></i> Reset All Enrollments</button>';
    h += '<button class="admin-btn admin-btn-danger" onclick="window.showResetCertificatesModal()"><i class="fa-solid fa-certificate"></i> Reset All Certificates</button>';
    h += '</div></div>';
  }

  return h;
}

// ==================== WIRE TAB ACTIONS ====================

function wireAdminTabActions() {
  // Populate users table
  renderAdminUsersTableContent();
  // Populate courses table
  renderAdminCoursesTableContent();
  // Populate vouchers table
  renderAdminVouchersTableContent();
  // Populate pending certs
  renderAdminPendingCertsContent();

  // User search
  const searchInput = document.getElementById('adminUserSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      _adminState.userSearch = e.target.value;
      renderAdminUsersTableContent();
    });
  }

  // User filter pills
  document.querySelectorAll('[data-user-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-user-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      _adminState.userFilter = btn.getAttribute('data-user-filter');
      renderAdminUsersTableContent();
    });
  });

  // Course buttons
  const addCourseBtn = document.getElementById('adminAddCourseBtn');
  if (addCourseBtn) addCourseBtn.addEventListener('click', () => showAddCourseModal());
  const saveOrderBtn = document.getElementById('adminSaveCourseOrder');
  if (saveOrderBtn) saveOrderBtn.addEventListener('click', saveAdminCourseOrder);

  // Voucher buttons
  const createVoucherBtn = document.getElementById('adminCreateVoucherBtn');
  if (createVoucherBtn) createVoucherBtn.addEventListener('click', () => showCreateVoucherModal());
  const batchVoucherBtn = document.getElementById('adminBatchVoucherBtn');
  if (batchVoucherBtn) batchVoucherBtn.addEventListener('click', () => showBatchVoucherModal());
  const resetVouchersBtn = document.getElementById('adminResetVouchersBtn');
  if (resetVouchersBtn) resetVouchersBtn.addEventListener('click', showResetVouchersModal);

  // Cert sub-tabs
  document.querySelectorAll('[data-cert-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sub = btn.getAttribute('data-cert-sub');
      document.querySelectorAll('[data-cert-sub]').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-cert-pane]').forEach(p => {
        p.style.display = p.getAttribute('data-cert-pane') === sub ? 'block' : 'none';
      });
      if (sub === 'template') {
        setTimeout(renderAdminCertTemplateContent, 30);
      }
    });
  });

  // Analytics range pills
  document.querySelectorAll('[data-analytics-range]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-analytics-range]').forEach(b => b.classList.toggle('active', b === btn));
      const days = parseInt(btn.getAttribute('data-analytics-range'));
      drawAdminAnalyticsCharts(days);
    });
  });

  // Kick off chart draws + activity feed
  setTimeout(() => {
    drawAdminOverviewCharts();
    loadAdminActivityFeed();
    const initialTab = _adminState.activeTab;
    if (initialTab === 'analytics') drawAdminAnalyticsCharts(30);
  }, 80);
}

function renderAdminUsersTableContent() {
  const wrap = document.getElementById('adminUsersTableWrap');
  if (!wrap) return;
  const canManageUsers = window._adminPriv.canManageUsers;

  let users = _adminState.users.slice();
  // Filter
  if (_adminState.userFilter === 'student') users = users.filter(u => u.role === 'student');
  else if (_adminState.userFilter === 'admin') users = users.filter(u => u.role === 'admin');
  else if (_adminState.userFilter === 'locked') users = users.filter(u => u.hasProvidedLegalName);

  // Search
  const q = (_adminState.userSearch || '').toLowerCase().trim();
  if (q) users = users.filter(u => (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));

  if (!users.length) {
    wrap.innerHTML = '<p style="padding:24px;text-align:center;color:var(--a-muted);font-size:13px;">No users match your filter.</p>';
    return;
  }

  let h = '<table class="admin-table-pro"><thead><tr>';
  h += '<th>User</th><th>Role</th><th>Courses</th><th>Spent</th><th style="text-align:right">Actions</th>';
  h += '</tr></thead><tbody>';

  for (const u of users) {
    const initial = (u.name || u.email || '?').trim().charAt(0).toUpperCase();
    let roleBadge = '';
    if (u.isMainAdmin) roleBadge = '<span class="admin-pill main">👑 Main</span>';
    else if (u.role === 'admin') roleBadge = '<span class="admin-pill admin">Admin</span>';
    else roleBadge = '<span class="admin-pill student">Student</span>';

    h += '<tr data-user-id="' + u.id + '">';
    h += '<td data-label="User"><div style="display:flex;align-items:center;gap:10px;"><div class="admin-avatar-sm">' + escapeHtml(initial) + '</div><div><strong>' + escapeHtml(u.name || '') + '</strong><div style="font-size:12px;color:var(--a-muted);">' + escapeHtml(u.email || '') + '</div></div></div></td>';
    h += '<td data-label="Role">' + roleBadge + '</td>';
    h += '<td data-label="Courses">' + (u.enrolledCourses || 0) + '</td>';
    h += '<td data-label="Spent">$' + formatMoney(u.totalSpent || 0) + '</td>';
    h += '<td data-label="Actions" style="text-align:right;"><button class="admin-row-menu-btn" data-user-menu="' + u.id + '"><i class="fa-solid fa-ellipsis"></i></button></td>';
    h += '</tr>';
  }
  h += '</tbody></table>';
  wrap.innerHTML = h;

  // Wire menu buttons
  wrap.querySelectorAll('[data-user-menu]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const userId = btn.getAttribute('data-user-menu');
      const user = _adminState.users.find(x => x.id === userId);
      if (user) openAdminUserMenu(btn, user);
    });
  });
}

function renderAdminCoursesTableContent() {
  const wrap = document.getElementById('adminCoursesTableWrap');
  if (!wrap) return;
  const courses = _adminState.courses;

  if (!courses.length) {
    wrap.innerHTML = '<p style="padding:24px;text-align:center;color:var(--a-muted);font-size:13px;">No courses.</p>';
    return;
  }

  let h = '<table class="admin-table-pro"><thead><tr>';
  h += '<th style="width:32px"></th><th>Course</th><th>Fee</th><th>Students</th><th>Revenue</th><th style="text-align:right">Actions</th>';
  h += '</tr></thead><tbody id="adminCourseTableBody">';

  for (let i = 0; i < courses.length; i++) {
    const c = courses[i];
    const cp = c.enrollPrice || c.price || c.examPrice || 0;
    h += '<tr class="course-drag-row" draggable="true" data-course-id="' + c.id + '" data-display-order="' + i + '">';
    h += '<td data-label=""><span class="drag-handle" style="cursor:grab;color:var(--a-muted);"><i class="fa-solid fa-grip-vertical"></i></span></td>';
    h += '<td data-label="Course"><div style="display:flex;align-items:center;gap:8px;"><i class="fa-solid ' + (c.icon || 'fa-certificate') + '" style="color:var(--a-accent)"></i><strong>' + escapeHtml(c.name) + '</strong></div></td>';
    h += '<td data-label="Fee"><div style="font-weight:600">$' + (c.enrollPrice || cp) + ' enroll</div><div style="font-size:11px;color:var(--a-muted);">$' + (c.examPrice || cp) + ' exam</div></td>';
    h += '<td data-label="Students">' + (c.enrolledCount || 0) + '</td>';
    h += '<td data-label="Revenue" data-course-revenue="' + c.id + '">—</td>';
    h += '<td data-label="Actions" style="text-align:right;">';
    h += '<button class="admin-row-menu-btn" data-course-menu="' + c.id + '"><i class="fa-solid fa-ellipsis"></i></button>';
    h += '</td>';
    h += '</tr>';
  }
  h += '</tbody></table>';
  wrap.innerHTML = h;

  // Wire drag and drop (reuse existing function)
  if (typeof initDragAndDrop === 'function') initDragAndDrop();

  // Wire menu buttons
  wrap.querySelectorAll('[data-course-menu]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const courseId = btn.getAttribute('data-course-menu');
      const course = courses.find(x => x.id === courseId);
      if (course) openAdminCourseMenu(btn, course);
    });
  });

  // Load revenues in background
  loadCourseRevenues();
}

async function loadCourseRevenues() {
  try {
    const resp = await apiRequest('/admin/analytics/revenue-by-course');
    const map = new Map((resp.courses || []).map(c => [c.courseId, c]));
    document.querySelectorAll('[data-course-revenue]').forEach(el => {
      const id = el.getAttribute('data-course-revenue');
      const data = map.get(id);
      if (data) el.innerHTML = '<strong style="color:var(--a-text)">$' + formatMoney(data.revenue) + '</strong><div style="font-size:11px;color:var(--a-muted)">' + data.payments + ' payments</div>';
      else el.innerHTML = '$0<div style="font-size:11px;color:var(--a-muted)">0 payments</div>';
    });
  } catch (e) { console.error('Course revenues error:', e); }
}

function renderAdminVouchersTableContent() {
  const wrap = document.getElementById('adminVouchersTableWrap');
  if (!wrap) return;
  const vouchers = _adminState.vouchers;

  if (!vouchers.length) {
    wrap.innerHTML = '<p style="padding:24px;text-align:center;color:var(--a-muted);font-size:13px;">No vouchers yet.</p>';
    return;
  }

  let h = '<table class="admin-table-pro"><thead><tr>';
  h += '<th>Code</th><th>Discount</th><th>Course</th><th>Usage</th><th>Status</th><th>Expires</th><th style="text-align:right">Actions</th>';
  h += '</tr></thead><tbody>';

  for (const v of vouchers) {
    const disc = v.discountType === 'free' ? '🎁 FREE' : (v.discountValue + (v.discountType === 'percentage' ? '%' : ' USD'));
    const courseName = v.courseId === 'all' ? 'All Courses' : ((_adminState.courses.find(c => c.id === v.courseId) || {}).name || v.courseId);
    const used = v.usedCount || 0;
    const max = v.maxUses || 1;

    // Usage display — bar + count
    const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;
    const barColor = used >= max ? 'var(--a-danger)' : used > 0 ? 'var(--a-warning)' : 'var(--a-success)';

    // Status badge
    let statusBadge = '';
    if (!v.active) statusBadge = '<span class="admin-pill warn">Inactive</span>';
    else if (used >= max) statusBadge = '<span class="admin-pill warn">USED</span>';
    else if (used > 0) statusBadge = '<span class="admin-pill warn">Partial</span>';
    else statusBadge = '<span class="admin-pill ok">Available</span>';

    // Expired?
    if (v.expiresAt && new Date(v.expiresAt) < new Date()) {
      statusBadge = '<span class="admin-pill warn">Expired</span>';
    }

    h += '<tr>';
    h += '<td data-label="Code"><span style="font-family:monospace;color:var(--a-accent-hi);font-weight:600;">' + escapeHtml(v.code) + '</span></td>';
    h += '<td data-label="Discount">' + disc + '</td>';
    h += '<td data-label="Course">' + escapeHtml(courseName) + '</td>';
    h += '<td data-label="Usage"><div style="display:flex;align-items:center;gap:8px;min-width:100px;"><div style="flex:1;height:6px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + barColor + ';transition:width 0.3s;"></div></div><span style="font-size:12px;color:var(--a-text);font-weight:600;white-space:nowrap;">' + used + '/' + max + '</span></div></td>';
    h += '<td data-label="Status">' + statusBadge + '</td>';
    h += '<td data-label="Expires">' + (v.expiresAt ? new Date(v.expiresAt).toLocaleDateString() : 'Never') + '</td>';
    h += '<td data-label="Actions" style="text-align:right;"><button class="admin-row-menu-btn" data-voucher-menu="' + v._id + '"><i class="fa-solid fa-ellipsis"></i></button></td>';
    h += '</tr>';
  }
  h += '</tbody></table>';
  wrap.innerHTML = h;

  wrap.querySelectorAll('[data-voucher-menu]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const vId = btn.getAttribute('data-voucher-menu');
      openAdminVoucherMenu(btn, vId);
    });
  });
}

function renderAdminPendingCertsContent() {
  const wrap = document.getElementById('adminPendingCertsWrap');
  if (!wrap) return;
  const pending = _adminState.pending;

  if (!pending.length) {
    wrap.innerHTML = '<p style="padding:24px;text-align:center;color:var(--a-muted);font-size:13px;">✅ No pending certificates</p>';
    return;
  }

  let h = '<div style="display:flex;flex-direction:column;gap:10px;">';
  for (const p of pending) {
    h += '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px;background:var(--a-elevated);border-radius:10px;flex-wrap:wrap;gap:10px;">';
    h += '<div><strong style="color:var(--a-text)">' + escapeHtml(p.userName || p.userEmail) + '</strong><div style="font-size:12px;color:var(--a-muted);margin-top:2px;">' + escapeHtml(p.courseName) + ' · ' + p.score + '% · ' + (p.certificateId || 'N/A') + '</div></div>';
    h += '<div style="display:flex;gap:8px;">';
        h += '<button class="admin-btn" style="background:#f59e0b;color:#000;" onclick="window.manageCertStatus(\'' + (p.certificateId || p.id) + '\', \'active\')">Manage Status</button>';
    h += '<button class="admin-btn" onclick="window.approveCertificateItem(\'' + p.id + '\')">Approve</button>';
    h += '<button class="admin-btn admin-btn-danger" onclick="window.rejectCertificateItem(\'' + p.id + '\')">Reject</button>';
    h += '</div></div>';
  }
  h += '</div>';
  wrap.innerHTML = h;
}

// Certificate template editor — inline embed using existing IDs from old admin
function renderAdminCertTemplateContent() {
  const wrap = document.getElementById('adminCertTemplateWrap');
  if (!wrap) return;

  const ct = _adminState.certTemplate || {};
  const pos = ct.positions || {};
  const sty = ct.styles || {};
  const sigImg = ct.signatureImage || '';
  const hasSignature = !!(sigImg && sigImg.length > 10);
  const expPeriod = ct.expiryPeriod || 'never';
  const vrfBase = ct.verifyUrlBase || 'oblixelacademy.com/verify/';

  let h = '';

  h += '<div class="admin-grid-2">';

  // LEFT — Template image + canvas + signature + test data
  h += '<div>';
  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;">🖼️ Template Image</div>';
  h += '<div style="padding:12px;background:rgba(139,92,246,0.05);border:1px solid rgba(139,92,246,0.2);border-radius:10px;text-align:center;margin-bottom:10px;">';
  h += '<img id="certTemplatePreview" src="' + escapeHtml(ct.templateImage || '/images/certificate-template.png') + '" alt="Template" style="max-width:100%;max-height:180px;border-radius:6px;margin:0 auto;" onerror="this.style.display=\'none\'">';
  h += '<p id="certTemplateName" style="font-size:11px;color:var(--a-muted);margin-top:8px;">' + escapeHtml(ct.templateImage || 'No template') + '</p></div>';
  h += '<div style="display:flex;gap:8px;margin-bottom:12px;">';
  h += '<label for="certFileInput" class="admin-btn admin-btn-ghost" style="flex:1;cursor:pointer;justify-content:center;"><i class="fa-solid fa-folder-open"></i> Gallery</label>';
  h += '<input type="file" id="certFileInput" accept="image/*" style="display:none;" onchange="window.handleCertFileSelect(event)">';
  h += '<button class="admin-btn admin-btn-danger" onclick="window.deleteCertificateTemplate()"><i class="fa-solid fa-trash"></i> Remove</button>';
  h += '</div>';
  h += '<input type="text" id="certTemplateImage" value="' + escapeHtml(ct.templateImage || '/images/certificate-template.png') + '" class="admin-search" style="padding-left:12px;width:100%;" placeholder="or paste URL">';

  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin:18px 0 8px;">Live Preview</div>';
  h += '<div style="padding:10px;background:rgba(255,255,255,0.03);border:1px solid var(--a-border);border-radius:10px;">';
  h += '<canvas id="certPreviewCanvas" width="1600" height="1131" style="max-width:100%;height:auto;border-radius:6px;cursor:default;"></canvas></div>';
  h += '<p style="font-size:11px;color:var(--a-muted);margin-top:6px;"><i class="fa-solid fa-hand-pointer"></i> Drag elements on canvas. Sliders update live.</p>';

  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin:18px 0 8px;">✍️ Signature</div>';
  h += '<div style="padding:12px;background:rgba(245,158,11,0.05);border:1px solid rgba(245,158,11,0.2);border-radius:10px;">';
  h += '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">';
  h += '<div style="width:64px;height:64px;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;">';
  h += '<img id="signaturePreviewImg" src="' + escapeHtml(sigImg) + '" alt="Signature" style="' + (hasSignature ? '' : 'display:none;') + 'max-width:100%;max-height:100%;object-fit:contain;">';
  if (!hasSignature) h += '<i class="fa-solid fa-signature" style="color:#6b7280;font-size:22px;"></i>';
  h += '</div>';
  h += '<div><strong style="font-size:13px;">' + (hasSignature ? 'Signature Ready' : 'No Signature') + '</strong><div style="font-size:11px;color:var(--a-muted);">' + (hasSignature ? 'Drag to position' : 'Draw below') + '</div></div>';
  h += '</div>';
  h += '<div style="display:flex;gap:8px;">';
  h += '<button class="admin-btn" style="background:var(--a-warning);color:#000;flex:1;" onclick="window.openSignaturePadModal()"><i class="fa-solid fa-pen"></i> ' + (hasSignature ? 'Redraw' : 'Draw Signature') + '</button>';
  if (hasSignature) h += '<button class="admin-btn admin-btn-danger" onclick="window.clearSavedSignature()"><i class="fa-solid fa-trash"></i></button>';
  h += '</div></div>';

  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin:18px 0 8px;">📝 Test Data</div>';
  h += '<div style="display:grid;gap:8px;">';
  h += '<input type="text" id="testStudentName" value="John Doe" placeholder="Student name" class="admin-search" style="padding-left:12px;width:100%;">';
  h += '<input type="text" id="testCourseName" value="Computer Certified Professional (CCP)" placeholder="Course name" class="admin-search" style="padding-left:12px;width:100%;">';
  h += '<input type="text" id="testIssueDate" value="24 June 2026" placeholder="Issue date" class="admin-search" style="padding-left:12px;width:100%;">';
  h += '<input type="text" id="testCertId" value="OBX-CCP-TEST123" placeholder="Certificate ID" class="admin-search" style="padding-left:12px;width:100%;">';
  h += '</div>';

  h += '</div>'; // end LEFT

  // RIGHT — Position sliders + font settings + presets + expiry + verify URL + custom text
  h += '<div>';

  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;">📍 Positions</div>';
  h += '<div style="display:grid;gap:8px;max-height:340px;overflow-y:auto;padding-right:4px;">';

  function posBlock(label, xId, yId, xVal, yVal, color) {
    let b = '<div style="padding:10px;background:var(--a-elevated);border-radius:8px;">';
    b += '<div style="font-size:11px;font-weight:700;color:' + (color || 'var(--a-accent)') + ';margin-bottom:6px;">' + label + '</div>';
    b += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    b += '<div><label style="font-size:10px;color:var(--a-muted);">X: <span id="' + xId + 'Val">' + xVal + '</span></label><input type="range" id="' + xId + '" min="0" max="1600" value="' + xVal + '" style="width:100%" oninput="document.getElementById(\'' + xId + 'Val\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
    b += '<div><label style="font-size:10px;color:var(--a-muted);">Y: <span id="' + yId + 'Val">' + yVal + '</span></label><input type="range" id="' + yId + '" min="0" max="1131" value="' + yVal + '" style="width:100%" oninput="document.getElementById(\'' + yId + 'Val\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
    b += '</div></div>';
    return b;
  }

  h += posBlock('Student Name', 'posNameX', 'posNameY', pos.nameX || 800, pos.nameY || 455, '#8b5cf6');
  h += posBlock('Course Name', 'posCourseX', 'posCourseY', pos.courseX || 800, pos.courseY || 620, '#06b6d4');
  h += posBlock('Issue Date', 'posDateX', 'posDateY', pos.dateX || 470, pos.dateY || 885, '#10b981');
  h += posBlock('Certificate ID', 'posCertIdX', 'posCertIdY', pos.certIdX || 1180, pos.certIdY || 885, '#f59e0b');
  h += posBlock('✍️ Signature', 'posSignatureX', 'posSignatureY', pos.signatureX || 800, pos.signatureY || 980, '#fbbf24');
  h += '<div style="padding:10px;background:var(--a-elevated);border-radius:8px;"><label style="font-size:10px;color:var(--a-muted);">Signature Scale: <span id="posSignatureScaleVal">' + (pos.signatureScale || 1.0) + '</span></label><input type="range" id="posSignatureScale" min="0.1" max="3.0" step="0.1" value="' + (pos.signatureScale || 1.0) + '" style="width:100%" oninput="document.getElementById(\'posSignatureScaleVal\').textContent=this.value;redrawCertPreviewCanvas();"></div>';

  h += '</div>'; // end positions scroll

  h += '<div style="font-size:12px;font-weight:700;color:var(--a-muted);text-transform:uppercase;letter-spacing:.5px;margin:18px 0 8px;">🎨 Font Settings</div>';
  h += '<div style="display:grid;gap:8px;max-height:340px;overflow-y:auto;padding-right:4px;">';

  h += '<div style="padding:10px;background:var(--a-elevated);border-radius:8px;"><label style="font-size:10px;color:var(--a-muted);">Font Family</label><select id="fontFamily" class="admin-search" style="padding-left:12px;width:100%;margin-top:4px;">';
  ['Georgia','Times New Roman','Arial','Playfair Display','Montserrat'].forEach(f => {
    h += '<option value="' + f + '"' + (sty.fontFamily === f ? ' selected' : '') + '>' + f + '</option>';
  });
  h += '</select></div>';

  function fontBlock(label, sizeId, colorId, colorTextId, sizeVal, colorVal, accent) {
    let b = '<div style="padding:10px;background:var(--a-elevated);border-radius:8px;">';
    b += '<div style="font-size:11px;font-weight:700;color:' + accent + ';margin-bottom:6px;">' + label + '</div>';
    b += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    b += '<div><label style="font-size:10px;color:var(--a-muted);">Size: <span id="' + sizeId + 'Val">' + sizeVal + 'px</span></label><input type="range" id="' + sizeId + '" min="10" max="100" value="' + sizeVal + '" style="width:100%" oninput="document.getElementById(\'' + sizeId + 'Val\').textContent=this.value+\'px\';redrawCertPreviewCanvas();"></div>';
    b += '<div><label style="font-size:10px;color:var(--a-muted);">Color</label><div style="display:flex;gap:4px;"><input type="color" id="' + colorId + '" value="' + colorVal + '" style="width:28px;height:28px;border:0;border-radius:6px;cursor:pointer;" oninput="document.getElementById(\'' + colorTextId + '\').value=this.value;redrawCertPreviewCanvas();"><input type="text" id="' + colorTextId + '" value="' + colorVal + '" class="admin-search" style="padding-left:8px;flex:1;height:28px;font-size:11px;" oninput="document.getElementById(\'' + colorId + '\').value=this.value;redrawCertPreviewCanvas();"></div></div>';
    b += '</div></div>';
    return b;
  }

  h += fontBlock('📛 Student Name', 'fontNameSize', 'fontNameColor', 'fontNameColorText', sty.nameFontSize || 52, sty.nameFontColor || '#1a1a1a', '#8b5cf6');
  h += fontBlock('📚 Course Name', 'fontCourseSize', 'fontCourseColor', 'fontCourseColorText', sty.courseFontSize || 36, sty.courseFontColor || '#1a1a1a', '#06b6d4');
  h += fontBlock('📅 Issue Date', 'fontDateSize', 'fontDateColor', 'fontDateColorText', sty.dateFontSize || 28, sty.dateFontColor || '#1a1a1a', '#10b981');
  h += fontBlock('🏷️ Certificate ID', 'fontCertIdSize', 'fontCertIdColor', 'fontCertIdColorText', sty.certIdFontSize || 28, sty.certIdFontColor || '#1a1a1a', '#f59e0b');
  h += '</div>';

  h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">';
  [['GOLD','#D4AF37'],['SILVER','#C0C0C0'],['NAVY','#1B2A4A'],['BLACK','#1A1A1A']].forEach(p => {
    h += '<button class="admin-pill-btn" onclick="window.applyColorPreset(\'' + p[1] + '\')" style="background:' + p[1] + ';color:' + (p[1] === '#C0C0C0' ? '#000' : '#fff') + ';border:none;">' + p[0] + '</button>';
  });
  h += '</div>';

  // Expiry date
  h += '<div style="padding:12px;background:rgba(245,158,11,0.05);border:1px solid rgba(245,158,11,0.2);border-radius:10px;margin-top:14px;">';
  h += '<div style="font-size:12px;font-weight:700;color:var(--a-warning);margin-bottom:8px;">📅 Expiry Date (Auto-calculated)</div>';
  h += '<select id="expiryPeriod" class="admin-search" style="padding-left:12px;width:100%;" onchange="redrawCertPreviewCanvas();">';
  ['never','1year','2years','3years'].forEach(v => {
    const label = { never: 'Never Expires', '1year': '1 Year', '2years': '2 Years', '3years': '3 Years' }[v];
    h += '<option value="' + v + '"' + (expPeriod === v ? ' selected' : '') + '>' + label + '</option>';
  });
  h += '</select>';
  h += '<p style="font-size:11px;color:var(--a-muted);margin-top:8px;">Preview: <strong id="expiryAutoPreview" style="color:var(--a-success);"></strong></p>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">X: <span id="posExpiryDateXVal">' + (pos.expiryDateX || 470) + '</span></label><input type="range" id="posExpiryDateX" min="0" max="1600" value="' + (pos.expiryDateX || 470) + '" style="width:100%" oninput="document.getElementById(\'posExpiryDateXVal\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">Y: <span id="posExpiryDateYVal">' + (pos.expiryDateY || 920) + '</span></label><input type="range" id="posExpiryDateY" min="0" max="1131" value="' + (pos.expiryDateY || 920) + '" style="width:100%" oninput="document.getElementById(\'posExpiryDateYVal\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
  h += '</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">Size: <span id="fontExpiryDateSizeVal">' + (sty.expiryDateFontSize || 24) + 'px</span></label><input type="range" id="fontExpiryDateSize" min="10" max="60" value="' + (sty.expiryDateFontSize || 24) + '" style="width:100%" oninput="document.getElementById(\'fontExpiryDateSizeVal\').textContent=this.value+\'px\';redrawCertPreviewCanvas();"></div>';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">Color</label><div style="display:flex;gap:4px;"><input type="color" id="fontExpiryDateColor" value="' + (sty.expiryDateFontColor || '#1a1a1a') + '" style="width:28px;height:28px;border:0;border-radius:6px;cursor:pointer;" oninput="document.getElementById(\'fontExpiryDateColorText\').value=this.value;redrawCertPreviewCanvas();"><input type="text" id="fontExpiryDateColorText" value="' + (sty.expiryDateFontColor || '#1a1a1a') + '" class="admin-search" style="padding-left:8px;flex:1;height:28px;font-size:11px;"></div></div>';
  h += '</div></div>';

  // Verify URL
  h += '<div style="padding:12px;background:rgba(6,182,212,0.05);border:1px solid rgba(6,182,212,0.2);border-radius:10px;margin-top:14px;">';
  h += '<div style="font-size:12px;font-weight:700;color:#22d3ee;margin-bottom:8px;">🔗 Verify URL</div>';
  h += '<input type="text" id="verifyUrlBase" value="' + escapeHtml(vrfBase) + '" class="admin-search" style="padding-left:12px;width:100%;" placeholder="e.g., oblixelacademy.com/verify/">';
  h += '<p style="font-size:11px;color:var(--a-muted);margin-top:6px;">Certificate ID auto-appends → <strong style="color:#22d3ee;">' + escapeHtml(vrfBase) + 'OBX-CCP-TEST123</strong></p>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">X: <span id="posVerifyUrlXVal">' + (pos.verifyUrlX || 1180) + '</span></label><input type="range" id="posVerifyUrlX" min="0" max="1600" value="' + (pos.verifyUrlX || 1180) + '" style="width:100%" oninput="document.getElementById(\'posVerifyUrlXVal\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
  h += '<div><label style="font-size:10px;color:var(--a-muted);">Y: <span id="posVerifyUrlYVal">' + (pos.verifyUrlY || 920) + '</span></label><input type="range" id="posVerifyUrlY" min="0" max="1131" value="' + (pos.verifyUrlY || 920) + '" style="width:100%" oninput="document.getElementById(\'posVerifyUrlYVal\').textContent=this.value;redrawCertPreviewCanvas();"></div>';
  h += '</div></div>';

  // Custom text fields
  h += '<div style="padding:12px;background:rgba(16,185,129,0.05);border:1px solid rgba(16,185,129,0.2);border-radius:10px;margin-top:14px;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">';
  h += '<div style="font-size:12px;font-weight:700;color:var(--a-success);">📝 Custom Text Fields</div>';
  h += '<button class="admin-btn admin-btn-ghost" style="height:28px;font-size:11px;" onclick="window.addCustomTextField()"><i class="fa-solid fa-plus"></i> Add</button>';
  h += '</div>';
  h += '<div id="customTextFieldsContainer"></div>';
  h += '</div>';

  h += '</div>'; // end RIGHT

  h += '</div>'; // end grid

  // Bottom save buttons
  h += '<div style="display:flex;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid var(--a-border);">';
  h += '<button class="admin-btn" id="adminSaveCertBtn" style="flex:1;justify-content:center;"><i class="fa-solid fa-floppy-disk"></i> Save All Settings</button>';
  h += '<button class="admin-btn admin-btn-ghost" id="adminTestCertBtn" style="flex:1;justify-content:center;"><i class="fa-solid fa-eye"></i> Test Full Preview</button>';
  h += '</div>';

  wrap.innerHTML = h;

  // Wire up after render
  setTimeout(() => {
    if (typeof initCertDragEngine === 'function') initCertDragEngine();
    if (typeof renderCustomTextFieldsList === 'function') renderCustomTextFieldsList();
    if (typeof redrawCertPreviewCanvas === 'function') redrawCertPreviewCanvas();

    // Save button
    const saveBtn = document.getElementById('adminSaveCertBtn');
    if (saveBtn) saveBtn.addEventListener('click', async () => {
      await saveAdminCertSettings();
    });

    // Test preview
    const testBtn = document.getElementById('adminTestCertBtn');
    if (testBtn) testBtn.addEventListener('click', () => {
      if (typeof window.showCertPreviewModal !== 'function') return;
      const imageUrl = document.getElementById('certTemplateImage')?.value || '';
      const positions = collectAdminCertPositions();
      const styles = collectAdminCertStyles();
      const testData = {
        studentName: document.getElementById('testStudentName')?.value || 'John Doe',
        courseName: document.getElementById('testCourseName')?.value || '',
        issueDate: document.getElementById('testIssueDate')?.value || '',
        certId: document.getElementById('testCertId')?.value || ''
      };
      const sig = window._certTemplate?.signatureImage || '';
      const expP = document.getElementById('expiryPeriod')?.value || 'never';
      const vBase = document.getElementById('verifyUrlBase')?.value || '';
      showCertPreviewModal(imageUrl, positions, styles, testData, sig, expP, vBase, customTextFields);
    });

    // Live input wiring (image URL, test data)
    ['certTemplateImage','testStudentName','testCourseName','testIssueDate','testCertId','verifyUrlBase'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        if (id === 'certTemplateImage') {
          const p = document.getElementById('certTemplatePreview');
          if (p) p.src = el.value;
          const n = document.getElementById('certTemplateName');
          if (n) n.textContent = el.value;
        }
        if (typeof redrawCertPreviewCanvas === 'function') redrawCertPreviewCanvas();
      });
    });
  }, 80);
}

function collectAdminCertPositions() {
  function v(id, fb) { const el = document.getElementById(id); return el ? parseInt(el.value) : fb; }
  function vf(id, fb) { const el = document.getElementById(id); return el ? parseFloat(el.value) : fb; }
  return {
    nameX: v('posNameX', 800), nameY: v('posNameY', 455),
    courseX: v('posCourseX', 800), courseY: v('posCourseY', 620),
    dateX: v('posDateX', 470), dateY: v('posDateY', 885),
    expiryDateX: v('posExpiryDateX', 470), expiryDateY: v('posExpiryDateY', 920),
    certIdX: v('posCertIdX', 1180), certIdY: v('posCertIdY', 885),
    verifyUrlX: v('posVerifyUrlX', 1180), verifyUrlY: v('posVerifyUrlY', 920),
    signatureX: v('posSignatureX', 800), signatureY: v('posSignatureY', 980),
    signatureScale: vf('posSignatureScale', 1.0)
  };
}

function collectAdminCertStyles() {
  function val(id, fb) { const el = document.getElementById(id); return el ? el.value : fb; }
  return {
    fontFamily: val('fontFamily', 'Georgia'),
    nameFontSize: parseInt(val('fontNameSize', 52)),
    nameFontColor: val('fontNameColorText', '#1a1a1a'),
    courseFontSize: parseInt(val('fontCourseSize', 36)),
    courseFontColor: val('fontCourseColorText', '#1a1a1a'),
    dateFontSize: parseInt(val('fontDateSize', 28)),
    dateFontColor: val('fontDateColorText', '#1a1a1a'),
    expiryDateFontSize: parseInt(val('fontExpiryDateSize', 24)),
    expiryDateFontColor: val('fontExpiryDateColorText', '#1a1a1a'),
    certIdFontSize: parseInt(val('fontCertIdSize', 28)),
    certIdFontColor: val('fontCertIdColorText', '#1a1a1a'),
    verifyUrlFontSize: parseInt(val('fontVerifyUrlSize', 20)),
    verifyUrlFontColor: val('fontVerifyUrlColorText', '#1a1a1a')
  };
}

async function saveAdminCertSettings() {
  try {
    const imageUrl = document.getElementById('certTemplateImage')?.value || '';
    const positions = collectAdminCertPositions();
    const styles = collectAdminCertStyles();
    const sig = window._certTemplate?.signatureImage || '';
    const expP = document.getElementById('expiryPeriod')?.value || 'never';
    const vBase = document.getElementById('verifyUrlBase')?.value || '';

    if (typeof updateCertificateTemplateImage === 'function') await updateCertificateTemplateImage(imageUrl);
    if (typeof updateCertificateTemplateSettings === 'function') await updateCertificateTemplateSettings(positions, styles, sig, expP, vBase, customTextFields);

    if (window._certTemplate) {
      window._certTemplate.expiryPeriod = expP;
      window._certTemplate.verifyUrlBase = vBase;
    }
    showToast('Certificate settings saved!', 'success');
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
}

// ==================== CHART DRAWING ====================

async function drawAdminOverviewCharts() {
  try {
    const [growth, revenue, countries, revenueByCourse] = await Promise.all([
      apiRequest('/admin/analytics/students-growth?days=30'),
      apiRequest('/admin/analytics/revenue-growth?days=30'),
      apiRequest('/admin/analytics/countries'),
      apiRequest('/admin/analytics/revenue-by-course')
    ]);

    // KPI deltas
    const dStudents = document.getElementById('kpiDeltaStudents');
    if (dStudents && growth) {
      const delta = (growth.thisWeek || 0) - (growth.lastWeek || 0);
      const cls = delta >= 0 ? 'up' : 'down';
      dStudents.className = 'admin-kpi-delta ' + cls;
      dStudents.innerHTML = (delta >= 0 ? '▲ +' : '▼ ') + delta + ' this week';
    }
    const dRev = document.getElementById('kpiDeltaRevenue');
    if (dRev && revenue) {
      const delta = (revenue.thisWeek || 0) - (revenue.lastWeek || 0);
      const cls = delta >= 0 ? 'up' : 'down';
      dRev.className = 'admin-kpi-delta ' + cls;
      dRev.innerHTML = (delta >= 0 ? '▲ +$' : '▼ -$') + Math.abs(delta).toFixed(2) + ' this week';
    }

    const chartOpts = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#71717a', font: { size: 10 }, maxTicksLimit: 6 } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#71717a', font: { size: 10 } } }
      }
    };

    // Students growth
    const c1 = document.getElementById('chartStudentsGrowth');
    if (c1 && window.Chart) {
      if (_adminState.charts.c1) _adminState.charts.c1.destroy();
      _adminState.charts.c1 = new Chart(c1, {
        type: 'line',
        data: {
          labels: growth.series.map(d => d.date.slice(5)),
          datasets: [{ data: growth.series.map(d => d.count), borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.15)', fill: true, tension: 0.35, pointRadius: 0 }]
        },
        options: chartOpts
      });
    }

    // Revenue growth
    const c2 = document.getElementById('chartRevenueGrowth');
    if (c2 && window.Chart) {
      if (_adminState.charts.c2) _adminState.charts.c2.destroy();
      _adminState.charts.c2 = new Chart(c2, {
        type: 'bar',
        data: {
          labels: revenue.series.map(d => d.date.slice(5)),
          datasets: [{ data: revenue.series.map(d => d.total), backgroundColor: 'rgba(139,92,246,0.5)', borderRadius: 4 }]
        },
        options: chartOpts
      });
    }

    // Countries
    const c3 = document.getElementById('chartCountries');
    if (c3 && window.Chart && countries.countries) {
      if (_adminState.charts.c3) _adminState.charts.c3.destroy();
      _adminState.charts.c3 = new Chart(c3, {
        type: 'bar',
        data: {
          labels: countries.countries.map(c => c.country),
          datasets: [{ data: countries.countries.map(c => c.count), backgroundColor: 'rgba(139,92,246,0.6)', borderRadius: 4 }]
        },
        options: { ...chartOpts, indexAxis: 'y' }
      });
    }

    // Revenue by course
    const c4 = document.getElementById('chartRevenueByCourse');
    if (c4 && window.Chart && revenueByCourse.courses) {
      if (_adminState.charts.c4) _adminState.charts.c4.destroy();
      _adminState.charts.c4 = new Chart(c4, {
        type: 'bar',
        data: {
          labels: revenueByCourse.courses.slice(0, 6).map(c => c.courseId.toUpperCase()),
          datasets: [{ data: revenueByCourse.courses.slice(0, 6).map(c => c.revenue), backgroundColor: 'rgba(139,92,246,0.6)', borderRadius: 4 }]
        },
        options: chartOpts
      });
    }
  } catch (e) { console.error('Overview charts error:', e); }
}

async function drawAdminAnalyticsCharts(days) {
  try {
    const [growth, revenue, revenueByCourse] = await Promise.all([
      apiRequest('/admin/analytics/students-growth?days=' + days),
      apiRequest('/admin/analytics/revenue-growth?days=' + days),
      apiRequest('/admin/analytics/revenue-by-course')
    ]);

    const chartOpts = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#71717a', font: { size: 10 }, maxTicksLimit: 8 } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#71717a', font: { size: 10 } } }
      }
    };

    const c1 = document.getElementById('chartAnalyticsStudents');
    if (c1 && window.Chart) {
      if (_adminState.charts.a1) _adminState.charts.a1.destroy();
      _adminState.charts.a1 = new Chart(c1, {
        type: 'line',
        data: { labels: growth.series.map(d => d.date.slice(5)), datasets: [{ data: growth.series.map(d => d.count), borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.15)', fill: true, tension: 0.35, pointRadius: 0 }] },
        options: chartOpts
      });
    }

    const c2 = document.getElementById('chartAnalyticsRevenue');
    if (c2 && window.Chart) {
      if (_adminState.charts.a2) _adminState.charts.a2.destroy();
      _adminState.charts.a2 = new Chart(c2, {
        type: 'bar',
        data: { labels: revenue.series.map(d => d.date.slice(5)), datasets: [{ data: revenue.series.map(d => d.total), backgroundColor: 'rgba(139,92,246,0.5)', borderRadius: 4 }] },
        options: chartOpts
      });
    }

    // Revenue by course table
    const wrap = document.getElementById('adminRevenueByCourseTable');
    if (wrap && revenueByCourse.courses) {
      if (!revenueByCourse.courses.length) {
        wrap.innerHTML = '<p style="padding:16px;color:var(--a-muted);font-size:13px;">No revenue yet.</p>';
      } else {
        let h = '<table class="admin-table-pro"><thead><tr><th>Course</th><th>Payments</th><th>Revenue</th></tr></thead><tbody>';
        for (const c of revenueByCourse.courses) {
          h += '<tr><td data-label="Course"><strong>' + escapeHtml(c.courseName) + '</strong></td><td data-label="Payments">' + c.payments + '</td><td data-label="Revenue"><strong style="color:var(--a-accent-hi)">$' + formatMoney(c.revenue) + '</strong></td></tr>';
        }
        h += '</tbody></table>';
        wrap.innerHTML = h;
      }
    }
  } catch (e) { console.error('Analytics charts error:', e); }
}

// Expose for tab-switch redraw
window.__drawAdminCharts = function(tabId) {
  if (tabId === 'overview') drawAdminOverviewCharts();
  if (tabId === 'analytics') drawAdminAnalyticsCharts(30);
};

async function loadAdminActivityFeed() {
  try {
    const data = await apiRequest('/admin/analytics/activity?limit=20');
    const wrap = document.getElementById('adminActivityFeed');
    if (!wrap || !data.events) return;
    if (!data.events.length) {
      wrap.innerHTML = '<p style="padding:12px;color:var(--a-muted);font-size:13px;">No recent activity.</p>';
      return;
    }
    let h = '';
    for (const ev of data.events) {
      const icon = ev.type === 'payment' ? 'fa-dollar-sign' : ev.type === 'signup' ? 'fa-user-plus' : 'fa-graduation-cap';
      const color = ev.type === 'payment' ? 'var(--a-success)' : ev.type === 'signup' ? 'var(--a-accent-hi)' : 'var(--a-warning)';
      const ago = timeAgo(ev.at);
      h += '<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--a-border);">';
      h += '<div style="width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;"><i class="fa-solid ' + icon + '" style="color:' + color + ';font-size:12px;"></i></div>';
      h += '<div style="flex:1;font-size:13px;">' + escapeHtml(ev.label) + '</div>';
      h += '<div style="font-size:11px;color:var(--a-muted);">' + ago + '</div>';
      h += '</div>';
    }
    wrap.innerHTML = h;
  } catch (e) { console.error('Activity feed error:', e); }
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h ago';
  const d = Math.floor(h / 24);
  if (d < 7) return d + 'd ago';
  return new Date(dateStr).toLocaleDateString();
}

// ==================== ROW MENUS ====================

function openAdminUserMenu(btnEl, user) {
  closeAllAdminMenus();
  const rect = btnEl.getBoundingClientRect();
  const canManageAdmins = window._adminPriv.canManageAdmins;
  const isMain = window._adminIsMain;

  let h = '<div class="admin-menu-popover" style="top:' + Math.min(rect.bottom + 4, window.innerHeight - 320) + 'px;left:' + Math.min(rect.right - 240, window.innerWidth - 250) + 'px;">';
  h += '<button class="admin-menu-item" data-action="view-user"><i class="fa-solid fa-eye"></i>View details</button>';
  h += '<div class="admin-menu-divider"></div>';
  h += '<button class="admin-menu-item" data-action="edit-legal-name"><i class="fa-solid fa-pen"></i>Edit legal name</button>';
  h += '<button class="admin-menu-item" data-action="reset-avatar"><i class="fa-solid fa-rotate"></i>Reset avatar</button>';
  h += '<button class="admin-menu-item" data-action="reset-password"><i class="fa-solid fa-key"></i>Reset password</button>';
  h += '<button class="admin-menu-item" data-action="grant-exam"><i class="fa-solid fa-unlock-keyhole"></i>Grant exam access</button>';
  h += '<button class="admin-menu-item" data-action="exam-history"><i class="fa-solid fa-list-check"></i>View exam history</button>';
  h += '<button class="admin-menu-item" data-action="clear-retake"><i class="fa-solid fa-broom"></i>Clear retake fee</button>';
  h += '<button class="admin-menu-item" data-action="force-pass"><i class="fa-solid fa-medal"></i>Force pass exam</button>';
  if (user.role !== 'admin' && !user.isMainAdmin && (isMain || canManageAdmins)) {
    h += '<div class="admin-menu-divider"></div>';
    h += '<button class="admin-menu-item" data-action="make-admin"><i class="fa-solid fa-crown"></i>Make admin</button>';
  }
  if (user.role === 'admin' && !user.isMainAdmin && (isMain || canManageAdmins)) {
    h += '<div class="admin-menu-divider"></div>';
    if (isMain) h += '<button class="admin-menu-item" data-action="edit-privileges"><i class="fa-solid fa-gear"></i>Edit privileges</button>';
    if (isMain) h += '<button class="admin-menu-item danger" data-action="remove-admin"><i class="fa-solid fa-user-slash"></i>Remove admin</button>';
  }
  if (user.email !== currentUser.email && !user.isMainAdmin) {
    h += '<div class="admin-menu-divider"></div>';
    h += '<button class="admin-menu-item danger" data-action="delete-user"><i class="fa-solid fa-trash"></i>Delete user</button>';
  }
  h += '</div>';

  document.body.insertAdjacentHTML('beforeend', h);
  const menu = document.querySelector('.admin-menu-popover:last-child');
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.admin-menu-item');
    if (!item) return;
    handleAdminUserAction(item.getAttribute('data-action'), user);
    closeAllAdminMenus();
  });
}


// ==================== ADMIN: FORCE PASS MODAL ====================
window.showForcePassModal = async function(user) {
  var uid = user.id || (user._id ? String(user._id) : '');
  
  // Show a loading state while we fetch the user's enrollments
  var existing = document.getElementById('forcePassModal');
  if (existing) existing.remove();
  
  var h = '<div id="forcePassModal" class="fixed inset-0 bg-black/85 z-[1400] flex items-center justify-center p-4" style="backdrop-filter:blur(6px);">';
  h += '<div class="admin-panel" style="max-width:520px;width:100%;margin:0;max-height:85vh;overflow-y:auto;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">';
  h += '<div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-medal"></i> Force Pass Exam</div>';
  h += '<button class="admin-icon-btn" onclick="document.getElementById(\'forcePassModal\').remove()"><i class="fa-solid fa-xmark"></i></button>';
  h += '</div>';
  h += '<p style="font-size:12.5px;color:var(--a-meta);margin-bottom:14px;">This will mark the student as PASSED and generate their certificate immediately. Use this for cash payments, support tickets, or manual overrides.</p>';
  h += '<div id="forcePassContent" style="font-size:13px;color:var(--a-meta);">Loading enrollments...</div>';
  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  try {
    var token = localStorage.getItem('auth_token');
    var res = await fetch('/api/admin/users/' + uid + '/enrollments', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    var data = await res.json();
    var enrollments = data.enrollments || [];
    var content = document.getElementById('forcePassContent');

    if (enrollments.length === 0) {
      content.innerHTML = '<p style="padding:20px;text-align:center;">User has no enrollments.</p>';
      return;
    }

    var inner = '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">Select course to pass</label><select id="forcePassCourse" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;height:40px;">';
    enrollments.forEach(function(e) {
      var status = e.status === 'certified' ? ' (Already Passed)' : '';
      inner += '<option value="' + e.courseId + '" data-course="' + e.courseId + '">' + (e.courseName || e.courseId) + status + '</option>';
    });
    inner += '</select></div>';

    inner += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">Reason (audit log)</label><input id="forcePassReason" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;height:40px;" placeholder="e.g., Cash payment received" autocomplete="off"></div>';

    inner += '<div style="display:flex;gap:8px;justify-content:flex-end;">';
    inner += '<button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'forcePassModal\').remove()">Cancel</button>';
    inner += '<button class="admin-btn" id="forcePassBtn" style="background:linear-gradient(90deg,#7c3aed,#06b6d4);border:none;"><i class="fa-solid fa-medal"></i> Force Pass</button>';
    inner += '</div>';

    content.innerHTML = inner;

    document.getElementById('forcePassBtn').addEventListener('click', async function() {
      var courseId = document.getElementById('forcePassCourse').value;
      var reason = document.getElementById('forcePassReason').value.trim();
      
      if (!reason) {
        showToast('Reason is required for audit', 'warning');
        return;
      }
      
      var btn = this;
      var orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

      try {
        var r = await fetch('/api/admin/users/' + uid + '/force-pass', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ courseId: courseId, reason: reason })
        });
        var result = await r.json();
        if (!r.ok) throw new Error(result.error || 'Failed');
        
        showToast(result.message || 'Student force-passed', 'success');
        document.getElementById('forcePassModal').remove();
        renderAdmin();
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = orig;
        showToast('Failed: ' + err.message, 'error');
      }
    });
  } catch (e) {
    console.error(e);
    var content = document.getElementById('forcePassContent');
    if (content) content.innerHTML = '<p style="color:red;">Error: ' + e.message + '</p>';
  }
};
function handleAdminUserAction(action, user) {
  if (!user.id && user._id) user.id = String(user._id);
  switch (action) {
    case 'view-user': showAdminUserDetails(user); break;
    case 'edit-legal-name': showAdminEditLegalNameModal(user); break;
    case 'reset-avatar': confirmAndResetAvatar(user); break;
    case 'reset-password': confirmAndResetPassword(user); break;
    case 'grant-exam': showGrantExamAccessModal(user); break;
    case 'exam-history': showExamHistoryModal(user); break;
    case 'clear-retake': showClearRetakeModal(user); break;
    case 'force-pass': showForcePassModal(user); break;
    case 'make-admin': if (window.showMakeAdminModal) showMakeAdminModal(user.id, user.name); break;
    case 'edit-privileges': if (window.showEditAdminPrivilegesModal) showEditAdminPrivilegesModal(user.id, user.name, user.email); break;
    case 'remove-admin': if (window.showRemoveAdminModal) showRemoveAdminModal(user.id, user.name); break;
    case 'delete-user': if (window.showDeleteUserModal) showDeleteUserModal(user.id, user.name); break;
  }
}

function openAdminCourseMenu(btnEl, course) {
  closeAllAdminMenus();
  const rect = btnEl.getBoundingClientRect();

  let h = '<div class="admin-menu-popover" style="top:' + Math.min(rect.bottom + 4, window.innerHeight - 260) + 'px;left:' + Math.min(rect.right - 240, window.innerWidth - 250) + 'px;">';
  h += '<button class="admin-menu-item" data-action="edit-course"><i class="fa-solid fa-pen"></i>Edit course</button>';
  h += '<button class="admin-menu-item" data-action="videos"><i class="fa-solid fa-video"></i>Manage videos</button>';
  h += '<button class="admin-menu-item" data-action="payments"><i class="fa-solid fa-chart-line"></i>View payments</button>';
  h += '<div class="admin-menu-divider"></div>';
  h += '<button class="admin-menu-item danger" data-action="delete-course"><i class="fa-solid fa-trash"></i>Delete course</button>';
  h += '</div>';

  document.body.insertAdjacentHTML('beforeend', h);
  const menu = document.querySelector('.admin-menu-popover:last-child');
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.admin-menu-item');
    if (!item) return;
    handleAdminCourseAction(item.getAttribute('data-action'), course);
    closeAllAdminMenus();
  });
}

function handleAdminCourseAction(action, course) {
  switch (action) {
    case 'edit-course': if (window.showEditCourseModal) showEditCourseModal(course.id); break;
    case 'videos': if (window.showManageVideosModal) showManageVideosModal(course.id); break;
    case 'delete-course': if (window.showDeleteCourseModal) showDeleteCourseModal(course.id, course.name); break;
    case 'payments': showAdminCoursePaymentsModal(course); break;
  }
}

function openAdminVoucherMenu(btnEl, voucherId) {
  closeAllAdminMenus();
  const rect = btnEl.getBoundingClientRect();
  const voucher = _adminState.vouchers.find(v => v._id === voucherId);
  if (!voucher) return;
  const used = voucher.usedCount || 0;

  let h = '<div class="admin-menu-popover" style="top:' + Math.min(rect.bottom + 4, window.innerHeight - 220) + 'px;left:' + Math.min(rect.right - 240, window.innerWidth - 250) + 'px;">';
  h += '<button class="admin-menu-item" data-action="copy-code"><i class="fa-solid fa-copy"></i>Copy code</button>';
  h += '<button class="admin-menu-item" data-action="view-usage"><i class="fa-solid fa-list-check"></i>View usage' + (used > 0 ? ' (' + used + ')' : '') + '</button>';
  h += '<div class="admin-menu-divider"></div>';
  h += '<button class="admin-menu-item danger" data-action="delete-voucher"><i class="fa-solid fa-trash"></i>Delete voucher</button>';
  h += '</div>';
  document.body.insertAdjacentHTML('beforeend', h);
  const menu = document.querySelector('.admin-menu-popover:last-child');
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.admin-menu-item');
    if (!item) return;
    const action = item.getAttribute('data-action');
    if (action === 'copy-code') {
      if (window.copyToClipboard) copyToClipboard(voucher.code);
      else { navigator.clipboard.writeText(voucher.code); showToast('Copied: ' + voucher.code, 'success'); }
    } else if (action === 'view-usage') {
      showAdminVoucherUsageModal(voucher);
    } else if (action === 'delete-voucher') {
      if (window.deleteVoucherItem) deleteVoucherItem(voucherId);
    }
    closeAllAdminMenus();
  });
}

async function showAdminVoucherUsageModal(voucher) {
  let h = '<div id="adminVoucherUsageModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);">';
  h += '<div class="admin-panel" style="max-width:640px;width:100%;max-height:85vh;overflow-y:auto;margin:0;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">';
  h += '<div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-ticket"></i> Voucher Usage — <span style="font-family:monospace;color:var(--a-accent-hi);">' + escapeHtml(voucher.code) + '</span></div>';
  h += '<button class="admin-icon-btn" onclick="document.getElementById(\'adminVoucherUsageModal\').remove()"><i class="fa-solid fa-xmark"></i></button>';
  h += '</div>';
  h += '<div id="adminVoucherUsageContent" style="font-size:13px;color:var(--a-meta);">Loading usage...</div>';
  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  try {
    const data = await apiRequest('/admin/vouchers/' + encodeURIComponent(voucher.code) + '/usage');
    const wrap = document.getElementById('adminVoucherUsageContent');
    const v = data.voucher || {};
    const usage = data.usage || [];

    let inner = '';
    // Info cards
    inner += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px;">';
    inner += '<div class="admin-kpi"><div class="admin-kpi-label">Used</div><div class="admin-kpi-value">' + (v.usedCount || 0) + '/' + (v.maxUses || 1) + '</div></div>';
    inner += '<div class="admin-kpi"><div class="admin-kpi-label">Redeemed</div><div class="admin-kpi-value">' + (data.usageCount || 0) + '</div></div>';
    inner += '<div class="admin-kpi"><div class="admin-kpi-label">Course</div><div class="admin-kpi-value" style="font-size:14px;">' + escapeHtml(v.courseId === 'all' ? 'All' : (v.courseId || '—')) + '</div></div>';
    inner += '</div>';

    if (!usage.length) {
      inner += '<div style="padding:32px;text-align:center;background:var(--a-elevated);border-radius:10px;">';
      inner += '<i class="fa-solid fa-inbox" style="font-size:32px;color:var(--a-muted);margin-bottom:10px;display:block;"></i>';
      inner += '<p style="color:var(--a-muted);">No redemptions yet for this voucher.</p>';
      inner += '<p style="color:var(--a-muted);font-size:11px;margin-top:6px;">Redemptions are tracked from now on. Past usages before this update won\'t appear.</p>';
      inner += '</div>';
    } else {
      inner += '<table class="admin-table-pro"><thead><tr><th>Student</th><th>Course</th><th>Discount</th><th>When</th></tr></thead><tbody>';
      for (const u of usage) {
        inner += '<tr>';
        inner += '<td data-label="Student"><strong style="color:var(--a-text)">' + escapeHtml(u.userName) + '</strong><div style="font-size:11px;color:var(--a-muted);">' + escapeHtml(u.userEmail) + '</div></td>';
        inner += '<td data-label="Course">' + escapeHtml(u.courseId || '—') + '</td>';
        inner += '<td data-label="Discount"><strong style="color:var(--a-success)">-$' + formatMoney(u.discountAmount || 0) + '</strong></td>';
        inner += '<td data-label="When">' + (u.completedAt ? new Date(u.completedAt).toLocaleString() : '—') + '</td>';
        inner += '</tr>';
      }
      inner += '</tbody></table>';
    }
    wrap.innerHTML = inner;
  } catch (e) {
    document.getElementById('adminVoucherUsageContent').innerHTML = '<p style="color:var(--a-danger)">Failed to load: ' + e.message + '</p>';
  }
}

function closeAllAdminMenus() {
  document.querySelectorAll('.admin-menu-popover').forEach(m => m.remove());
}
document.addEventListener('click', closeAllAdminMenus);
document.addEventListener('scroll', closeAllAdminMenus, true);

// ==================== ADMIN MODALS (NEW POWERS) ====================

function showAdminUserDetails(user) {
  let h = '<div id="adminUserDetailsModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);">';
  h += '<div class="admin-panel" style="max-width:560px;width:100%;max-height:80vh;overflow-y:auto;margin:0;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-user"></i> ' + escapeHtml(user.name || '') + '</div><button class="admin-icon-btn" onclick="document.getElementById(\'adminUserDetailsModal\').remove()"><i class="fa-solid fa-xmark"></i></button></div>';
  h += '<div style="font-size:13.5px;color:var(--a-meta);line-height:2;">';
  h += '<div><strong style="color:var(--a-text)">Email:</strong> ' + escapeHtml(user.email || '') + '</div>';
  h += '<div><strong style="color:var(--a-text)">Role:</strong> ' + (user.isMainAdmin ? '👑 Main Admin' : (user.role === 'admin' ? 'Admin' : 'Student')) + '</div>';
  h += '<div><strong style="color:var(--a-text)">Enrolled:</strong> ' + (user.enrolledCourses || 0) + ' course(s)</div>';
  h += '<div><strong style="color:var(--a-text)">Total spent:</strong> $' + formatMoney(user.totalSpent || 0) + '</div>';
  h += '<div><strong style="color:var(--a-text)">Joined:</strong> ' + (user.createdAt ? new Date(user.createdAt).toLocaleString() : '—') + '</div>';
  h += '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', h);
}

function showAdminEditLegalNameModal(user) {
  // Load full user details first for debug visibility
  let currentUserData = {
    id: user.id,
    email: user.email,
    name: user.name,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    fullName: user.fullName || '',
    hasProvidedLegalName: user.hasProvidedLegalName || false
  };

  let h = '<div id="adminEditLegalNameModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);">';
  h += '<div class="admin-panel" style="max-width:520px;width:100%;margin:0;max-height:90vh;overflow-y:auto;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-pen"></i> Edit Legal Name</div><button class="admin-icon-btn" onclick="document.getElementById(\'adminEditLegalNameModal\').remove()"><i class="fa-solid fa-xmark"></i></button></div>';

  // Info banner
  h += '<div style="padding:10px 12px;background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.25);border-radius:8px;margin-bottom:14px;font-size:12px;color:var(--a-meta);">';
  h += '<div><strong style="color:var(--a-text);">' + escapeHtml(currentUserData.name || '') + '</strong></div>';
  h += '<div>' + escapeHtml(currentUserData.email || '') + '</div>';
  h += '<div style="margin-top:4px;">Current: <strong style="color:var(--a-text);">' + (currentUserData.hasProvidedLegalName ? escapeHtml(currentUserData.firstName + ' ' + currentUserData.lastName) : '<span style="color:var(--a-warning);">Not set</span>') + '</strong></div>';
  h += '</div>';

  h += '<div style="margin-bottom:10px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">First Name</label><input id="adminLegalFirstName" class="admin-search" style="padding-left:12px;width:100%;margin-top:4px;" value="' + escapeHtml(currentUserData.firstName) + '" placeholder="First name"></div>';
  h += '<div style="margin-bottom:10px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">Last Name</label><input id="adminLegalLastName" class="admin-search" style="padding-left:12px;width:100%;margin-top:4px;" value="' + escapeHtml(currentUserData.lastName) + '" placeholder="Last name"></div>';
  h += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">Reason (audit log)</label><input id="adminLegalReason" class="admin-search" style="padding-left:12px;width:100%;margin-top:4px;" placeholder="e.g., User requested correction"></div>';

  // Debug output area
  h += '<div id="adminLegalDebug" style="display:none;padding:10px 12px;background:#000;border:1px solid #333;border-radius:8px;font-family:monospace;font-size:11px;color:#0f0;margin-bottom:14px;max-height:180px;overflow-y:auto;white-space:pre-wrap;"></div>';

  h += '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">';
  h += '<button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'adminEditLegalNameModal\').remove()">Cancel</button>';
  h += '<button class="admin-btn admin-btn-danger" id="adminClearLegalBtn" title="Clear legal name so user can re-set it">Clear Legal Name</button>';
  h += '<button class="admin-btn" id="adminLegalSaveBtn">Save</button>';
  h += '</div>';

  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  const debugEl = document.getElementById('adminLegalDebug');
  function debug(msg) {
    debugEl.style.display = 'block';
    debugEl.textContent += '[' + new Date().toLocaleTimeString() + '] ' + msg + '\n';
    debugEl.scrollTop = debugEl.scrollHeight;
    console.log('[LegalNameDebug]', msg);
  }

  // Load full user data in background
  (async () => {
    try {
      debug('Loading user data from server...');
      const r = await apiRequest('/admin/users/' + user.id + '/full');
      if (r && r.user) {
        currentUserData = r.user;
        debug('Loaded: ' + JSON.stringify(r.user, null, 2));
        // Update inputs with fresh data
        const fn = document.getElementById('adminLegalFirstName');
        const ln = document.getElementById('adminLegalLastName');
        if (fn && !fn.value) fn.value = r.user.firstName || '';
        if (ln && !ln.value) ln.value = r.user.lastName || '';
      } else {
        debug('No user data returned');
      }
    } catch (e) {
      debug('Load error: ' + e.message);
    }
  })();

  // Save handler with verbose debug
  document.getElementById('adminLegalSaveBtn').addEventListener('click', async () => {
    const firstName = document.getElementById('adminLegalFirstName').value.trim();
    const lastName = document.getElementById('adminLegalLastName').value.trim();
    const reason = document.getElementById('adminLegalReason').value.trim();

    debug('--- SAVE CLICKED ---');
    debug('firstName=' + JSON.stringify(firstName));
    debug('lastName=' + JSON.stringify(lastName));
    debug('userId=' + user.id);
    debug('reason=' + JSON.stringify(reason));

    if (!firstName || !lastName) {
      debug('✗ ABORT: names required');
      showToast('Both first and last name required', 'error');
      return;
    }

    const saveBtn = document.getElementById('adminLegalSaveBtn');
    saveBtn.disabled = true;
    saveBtn.innerHTML = 'Saving...';

    try {
      const apiUrl = (window.API_BASE_URL || '/api') + '/admin/users/' + user.id + '/override-legal-name';
      debug('POST → ' + apiUrl);

      const token = localStorage.getItem('auth_token');
      debug('Token present: ' + !!token);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ firstName, lastName, reason })
      });

      debug('HTTP ' + response.status + ' ' + response.statusText);

      const text = await response.text();
      debug('Response body: ' + text);

      let data;
      try { data = JSON.parse(text); } catch (e) { data = { raw: text }; }

      if (!response.ok) {
        debug('✗ FAILED: ' + (data.error || response.statusText));
        showToast('Failed (' + response.status + '): ' + (data.error || 'Unknown error'), 'error');
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Save';
        return;
      }

      debug('✓ SUCCESS: ' + JSON.stringify(data));
      showToast('Legal name updated: ' + (data.newName || firstName + ' ' + lastName), 'success');

      // Close modal
      document.getElementById('adminEditLegalNameModal').remove();

      // Force full admin refresh
      setTimeout(() => {
        if (typeof renderAdmin === 'function') renderAdmin();
      }, 400);

    } catch (e) {
      debug('✗ EXCEPTION: ' + e.message);
      showToast('Network error: ' + e.message, 'error');
      saveBtn.disabled = false;
      saveBtn.innerHTML = 'Save';
    }
  });

  // Clear legal name handler
  document.getElementById('adminClearLegalBtn').addEventListener('click', async () => {
    if (!confirm('Clear legal name for ' + (currentUserData.name || currentUserData.email) + '?\n\nUser will be able to set it again.')) return;
    try {
      debug('DELETE legal name...');
      await apiRequest('/admin/users/' + user.id + '/legal-name', { method: 'DELETE', body: JSON.stringify({}) });
      debug('✓ Cleared');
      showToast('Legal name cleared', 'success');
      document.getElementById('adminEditLegalNameModal').remove();
      setTimeout(() => { if (typeof renderAdmin === 'function') renderAdmin(); }, 400);
    } catch (e) {
      debug('✗ Clear failed: ' + e.message);
      showToast('Failed: ' + e.message, 'error');
    }
  });
}

async function confirmAndResetAvatar(user) {
  if (!confirm('Reset avatar for ' + (user.name || user.email) + '?')) return;
  try {
    await apiRequest('/admin/users/' + user.id + '/reset-avatar', { method: 'POST', body: JSON.stringify({}) });
    showToast('Avatar reset', 'success');
    renderAdmin();
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
}

async function confirmAndResetPassword(user) {
  if (!confirm('Generate a password reset code for ' + (user.name || user.email) + '?')) return;
  try {
    const r = await apiRequest('/admin/users/' + user.id + '/reset-password', { method: 'POST', body: JSON.stringify({}) });
    alert('Reset code generated:\n\n' + (r.code || 'Error') + '\n\nShare this with the user manually.');
    showToast('Reset code generated', 'success');
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
}

async function showAdminCoursePaymentsModal(course) {
  let h = '<div id="adminCoursePaymentsModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);">';
  h += '<div class="admin-panel" style="max-width:720px;width:100%;max-height:85vh;overflow-y:auto;margin:0;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-chart-line"></i> ' + escapeHtml(course.name) + ' — Payments</div><button class="admin-icon-btn" onclick="document.getElementById(\'adminCoursePaymentsModal\').remove()"><i class="fa-solid fa-xmark"></i></button></div>';
  h += '<div id="adminCoursePaymentsContent" style="font-size:13px;color:var(--a-meta);">Loading...</div>';
  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  try {
    const data = await apiRequest('/admin/courses/' + course.id + '/payments');
    const wrap = document.getElementById('adminCoursePaymentsContent');
    let inner = '<div style="display:flex;gap:16px;margin-bottom:14px;flex-wrap:wrap;">';
    inner += '<div class="admin-kpi" style="flex:1;min-width:140px;"><div class="admin-kpi-label">Total</div><div class="admin-kpi-value">$' + formatMoney(data.total) + '</div></div>';
    inner += '<div class="admin-kpi" style="flex:1;min-width:140px;"><div class="admin-kpi-label">Payments</div><div class="admin-kpi-value">' + data.count + '</div></div>';
    inner += '</div>';

    if (!data.payments.length) {
      inner += '<p style="padding:20px;text-align:center;color:var(--a-muted);">No payments yet.</p>';
    } else {
      inner += '<table class="admin-table-pro"><thead><tr><th>Student</th><th>Amount</th><th>Method</th><th>When</th></tr></thead><tbody>';
      for (const p of data.payments) {
        inner += '<tr><td data-label="Student"><strong>' + escapeHtml(p.userName) + '</strong><div style="font-size:11px;color:var(--a-muted);">' + escapeHtml(p.userEmail) + '</div></td>';
        inner += '<td data-label="Amount"><strong style="color:var(--a-success)">$' + formatMoney(p.amount) + '</strong></td>';
        inner += '<td data-label="Method">' + escapeHtml(p.paymentMethod || '—') + '</td>';
        inner += '<td data-label="When">' + (p.completedAt ? new Date(p.completedAt).toLocaleString() : '—') + '</td></tr>';
      }
      inner += '</tbody></table>';
    }
    wrap.innerHTML = inner;
  } catch (e) {
    document.getElementById('adminCoursePaymentsContent').innerHTML = '<p style="color:var(--a-danger)">Failed to load: ' + e.message + '</p>';
  }
}

async function saveAdminCourseOrder() {
  const rows = document.querySelectorAll('#adminCourseTableBody .course-drag-row');
  const orderData = [];
  rows.forEach((row, index) => { orderData.push({ courseId: row.dataset.courseId, displayOrder: index }); });
  try {
    await apiRequest('/admin/courses/reorder', { method: 'PUT', body: JSON.stringify({ courses: orderData }) });
    showToast('Course order saved', 'success');
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
}
console.log('✅ Part 2 (Course Dashboard + Admin Console v13.0 with SAVE BUG FIXED) loaded');

// ==================== obliXel Academy v13.0 - COMPLETE APP.JS PART 3 ====================
// v13.0 FINAL: All Admin Modals, Reset Modals, Edit Privileges, Make/Remove Admin,
//              AI Teacher Chat, AI Widget Chat, Global Exports, Initialization,
//              FULL Font Controls for ALL Certificate Elements
console.log('🚀 Loading Part 3 (Admin Modals, AI Chats, Initialization)');

// ==================== DRAG AND DROP FOR COURSE TABLE ====================
function initDragAndDrop() {
  // v16 — drag-and-drop for admin course table (reorder on landing page)
  var rows = document.querySelectorAll('#adminCourseTableBody .course-drag-row');
  if (rows.length === 0) {
    console.log('[DragDrop] No course rows found');
    return;
  }
  console.log('[DragDrop] Wiring', rows.length, 'rows for drag');

  var draggedRow = null;

  rows.forEach(function(row) {
    row.setAttribute('draggable', 'true');

    row.addEventListener('dragstart', function(e) {
      draggedRow = this;
      this.classList.add('course-row-dragging');
      this.style.opacity = '0.4';
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', this.dataset.courseId || '');
    });

    row.addEventListener('dragend', function() {
      this.classList.remove('course-row-dragging');
      this.style.opacity = '';
      document.querySelectorAll('.course-drag-row').forEach(function(r) {
        r.classList.remove('course-row-drag-over');
        r.style.borderTop = '';
        r.style.borderBottom = '';
      });
      draggedRow = null;
    });

    row.addEventListener('dragover', function(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (this === draggedRow) return;
      // Visual drop indicator
      var rect = this.getBoundingClientRect();
      var midY = rect.top + rect.height / 2;
      if (e.clientY < midY) {
        this.style.borderTop = '2px solid #8b5cf6';
        this.style.borderBottom = '';
      } else {
        this.style.borderBottom = '2px solid #8b5cf6';
        this.style.borderTop = '';
      }
    });

    row.addEventListener('dragleave', function() {
      this.style.borderTop = '';
      this.style.borderBottom = '';
    });

    row.addEventListener('drop', function(e) {
      e.preventDefault();
      this.style.borderTop = '';
      this.style.borderBottom = '';
      if (this === draggedRow || !draggedRow) return;

      var tbody = document.getElementById('adminCourseTableBody');
      if (!tbody) return;

      var rect = this.getBoundingClientRect();
      var midY = rect.top + rect.height / 2;
      var dropBefore = e.clientY < midY;

      if (dropBefore) {
        tbody.insertBefore(draggedRow, this);
      } else {
        tbody.insertBefore(draggedRow, this.nextSibling);
      }

      // Auto-save order after a short delay
      if (typeof saveAdminCourseOrder === 'function') {
        setTimeout(saveAdminCourseOrder, 300);
      }
    });
  });

  // Touch support (mobile)
  rows.forEach(function(row) {
    row.addEventListener('touchstart', function(e) {
      draggedRow = this;
    }, { passive: true });
  });
}


// ==================== ADMIN MODALS ====================
function showAddAdminModal() {
  var m = '<div id="addAdminModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-yellow-600 to-amber-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white"><i class="fa-solid fa-crown mr-2"></i> Add Admin</h2><button onclick="closeModal(\'addAdminModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><p class="text-sm text-gray-400 mb-4">Create a new admin account or promote an existing user.</p><div class="mb-6"><h3 class="font-semibold mb-3 text-yellow-400">Option 1: Create New Admin</h3><div class="space-y-3"><input type="text" id="newAdminName" placeholder="Full name" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 text-sm focus:border-cyan-400 transition" autocomplete="off"><input type="email" id="newAdminEmail" placeholder="Email address" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 text-sm focus:border-cyan-400 transition" autocomplete="off"><input type="password" id="newAdminPassword" placeholder="Password (min 5 chars)" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 text-sm focus:border-cyan-400 transition" autocomplete="off"><button onclick="createNewAdminAccount()" class="w-full bg-yellow-600 hover:bg-yellow-500 py-2 rounded-xl font-bold text-sm transition">➕ Create Admin Account</button></div></div><div class="border-t border-white/10 pt-4"><h3 class="font-semibold mb-3 text-cyan-400">Option 2: Promote Existing User</h3><div class="space-y-3"><input type="text" id="promoteUserEmail" placeholder="Enter user email to promote" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 text-sm focus:border-cyan-400 transition" autocomplete="off"><button onclick="promoteExistingUser()" class="w-full bg-cyan-600 hover:bg-cyan-500 py-2 rounded-xl font-bold text-sm transition">👑 Promote to Admin</button></div></div><button onclick="closeModal(\'addAdminModal\')" class="w-full glass py-3 rounded-xl font-bold mt-4">Cancel</button></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
}

async function createNewAdminAccount() {
  var n = document.getElementById('newAdminName')?.value;
  var e = document.getElementById('newAdminEmail')?.value;
  var p = document.getElementById('newAdminPassword')?.value;
  if (!n || !e || !p) { showToast('Please fill all fields', 'error'); return; }
  if (p.length < 5) { showToast('Password must be at least 5 characters', 'error'); return; }
  try {
    var r = await apiRequest('/admin/add-admin', { method: 'POST', body: JSON.stringify({ name: n, email: e, password: p }) });
    showToast(r.message, 'success');
    closeModal('addAdminModal');
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
}

async function promoteExistingUser() {
  var e = document.getElementById('promoteUserEmail')?.value;
  if (!e) { showToast('Please enter a user email', 'error'); return; }
  try {
    var ud = await getAllUsers();
    var u = ud.users?.find(function(u2) { return u2.email.toLowerCase() === e.toLowerCase(); });
    if (!u) { showToast('User not found', 'error'); return; }
    if (u.role === 'admin') { showToast('Already an admin', 'info'); return; }
    var r = await apiRequest('/admin/add-admin', { method: 'POST', body: JSON.stringify({ userId: u.id }) });
    showToast(r.message, 'success');
    closeModal('addAdminModal');
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
}

window.createNewAdminAccount = createNewAdminAccount;
window.promoteExistingUser = promoteExistingUser;

function showAddCourseModal() {
  var m = '<div id="addCourseModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold"><i class="fa-solid fa-plus-circle mr-2"></i> Add New Course</h2><button onclick="closeModal(\'addCourseModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="space-y-4"><div><label class="block text-sm font-medium mb-1" style="color:#fff">Course Name *</label><input type="text" id="courseName" placeholder="Course name" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition"></div><div><label class="block text-sm font-medium mb-1" style="color:#fff">Description</label><textarea id="courseDesc" rows="3" placeholder="Course description..." class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition"></textarea></div><div><label class="block text-sm font-medium mb-1" style="color:#fff">Course Fee *</label><input type="number" step="0.01" min="0" id="coursePrice" placeholder="199" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition"></div><div class="grid grid-cols-2 gap-4"><div><label class="block text-sm font-medium mb-1" style="color:#fff">Icon</label><input type="text" id="courseIcon" placeholder="fa-certificate" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition"></div><div><label class="block text-sm font-medium mb-1" style="color:#fff">Category</label><select id="courseCategory" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2"><option>Networking</option><option>Cybersecurity</option><option>Cloud Computing</option><option>Development</option><option>AI</option><option>Business</option><option>Professional Skills</option></select></div></div><div class="pt-4 flex gap-3"><button onclick="createNewCourse()" class="flex-1 bg-gradient-to-r from-purple-600 to-cyan-500 py-3 rounded-xl font-bold">➕ Create Course</button><button onclick="closeModal(\'addCourseModal\')" class="flex-1 glass py-3 rounded-xl font-bold text-white">Cancel</button></div></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
}

async function createNewCourse() {
  var n = document.getElementById('courseName')?.value;
  var d = document.getElementById('courseDesc')?.value;
  var p = document.getElementById('coursePrice')?.value;
  var i = document.getElementById('courseIcon')?.value || 'fa-certificate';
  var c = document.getElementById('courseCategory')?.value;
  if (!n || !p) { showToast('Name and course fee required', 'error'); return; }
  try {
    await createCourse({ name: n, description: d, price: parseFloat(p), icon: i, category: c });
    showToast('Course created!', 'success');
    closeModal('addCourseModal');
    await loadCourses();
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
}

window.showEditCourseModal = function(courseId) {
  var c = coursesData.find(function(x) { return x.id === courseId; });
  if (!c) { showToast('Course not found', 'error'); return; }
  var cp = c.price || c.examPrice || 0;
  var m = '<div id="editCourseModal" style="color:#fff" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-cyan-600 to-blue-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">✏️ Edit: ' + escapeHtml(c.name) + '</h2><button onclick="closeModal(\'editCourseModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="space-y-4"><div><label class="block text-sm font-medium mb-1" style="color:#fff">Course Name *</label><input type="text" id="editCourseName" style="color:#fff" value="' + escapeHtml(c.name) + '" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition"><div><label class="block text-sm font-medium mb-1 mt-2" style="color:#fff">Duration</label><input type="text" id="editCourseDuration" style="color:#fff" value="' + (c.duration || '' ) + '" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition" placeholder="e.g. 12 weeks"></div></div><div><label class="block text-sm font-medium mb-1" style="color:#fff">Thumbnail Image URL</label><input type="text" id="editCourseImage" style="color:#fff" value="' + escapeHtml(c.bannerImage || '') + '" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition" placeholder="https://images.unsplash.com/..."></div><div><label class="block text-sm font-medium mb-1" style="color:#fff">Description</label><textarea id="editCourseDesc" style="color:#fff" rows="3" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-4 py-2 focus:border-cyan-400 transition">' + escapeHtml(c.description || '') + '</textarea></div><div style="padding:14px;background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.3);border-radius:12px;margin-bottom:8px;"><p class="text-xs font-bold uppercase tracking-widest text-purple-300 mb-3">💰 Pricing</p><div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-medium mb-1" style="color:#fff">Enroll fee (modules only)</label><input type="number" step="0.01" min="0" id="editCourseEnrollPrice" style="color:#fff" value="' + (c.enrollPrice || c.examPrice || c.price || 0) + '" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-3 py-2 focus:border-purple-400 transition" placeholder="10"><p class="text-[10px] text-slate-300 mt-1">Learner pays this to access all modules.</p></div><div><label class="block text-xs font-medium mb-1" style="color:#fff">Exam fee (final exam)</label><input type="number" step="0.01" min="0" id="editCourseExamPrice" style="color:#fff" value="' + (c.examPrice || c.price || 0) + '" class="w-full bg-transparent border border-white/20 text-white rounded-xl px-3 py-2 focus:border-purple-400 transition" placeholder="40"><p class="text-[10px] text-slate-300 mt-1">Charged before the certificate exam.</p></div></div><p class="text-[11px] text-slate-300 mt-3">Full course = enroll + exam. Students who enroll see the exam wall when they click Take Final Exam.</p></div><div class="pt-4 flex gap-3"><button onclick="saveEditCourse(\'' + courseId + '\')" class="flex-1 bg-cyan-600 py-3 rounded-xl font-bold text-white">💾 Save Changes</button><button onclick="closeModal(\'editCourseModal\')" class="flex-1 glass py-3 rounded-xl font-bold">Cancel</button></div></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.saveEditCourse = async function(courseId) {
  var n = document.getElementById('editCourseName')?.value?.trim();
  var d = document.getElementById('editCourseDesc')?.value?.trim();
  var enrollPrice = document.getElementById('editCourseEnrollPrice')?.value;
  var examPrice = document.getElementById('editCourseExamPrice')?.value;

  // Fallback: try the legacy price field if present
  var legacyPrice = document.getElementById('editCoursePrice')?.value;

  var enroll = enrollPrice !== undefined && enrollPrice !== '' ? parseFloat(enrollPrice) : (legacyPrice ? parseFloat(legacyPrice) : null);
  var exam = examPrice !== undefined && examPrice !== '' ? parseFloat(examPrice) : (legacyPrice ? parseFloat(legacyPrice) : null);

  if (!n) { showToast('Course name required', 'error'); return; }
  if (enroll === null && exam === null) { showToast('At least one price required', 'error'); return; }
  if (isNaN(enroll) && isNaN(exam)) { showToast('Invalid prices', 'error'); return; }

  var body = { name: n, description: d || '' };
  if (enroll !== null && !isNaN(enroll)) body.enrollPrice = enroll;
  if (exam !== null && !isNaN(exam)) body.examPrice = exam;

  try {
    const token = localStorage.getItem('auth_token');
    const res = await fetch('/api/admin/courses/' + courseId, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Save failed');
    showToast('Course updated', 'success');
    closeModal('editCourseModal');
    if (typeof renderAdmin === 'function') renderAdmin();
  } catch (e) {
    showToast('Failed: ' + e.message, 'error');
  }
};

window.showDeleteCourseModal = function(courseId, courseName) {
  var m = '<div id="deleteCourseModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">⚠️ Delete Course</h2><button onclick="closeModal(\'deleteCourseModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-book text-5xl text-red-400 mb-3"></i><p>Delete <strong class="text-red-400">"' + escapeHtml(courseName) + '"</strong>?</p><p class="text-sm text-gray-400 mt-2">This cannot be undone.</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">DELETE</span>:</label><input type="text" id="deleteConfirmInput" placeholder="DELETE" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2 focus:border-red-400 transition" autocomplete="off"></div><div class="flex gap-3"><button onclick="confirmDeleteCourse(\'' + courseId + '\')" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Delete</button><button onclick="closeModal(\'deleteCourseModal\')" class="flex-1 glass py-3 rounded-xl font-bold">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmDeleteCourse = async function(courseId) {
  var c = document.getElementById('deleteConfirmInput')?.value;
  if (c !== 'DELETE') { showToast('Type DELETE to confirm', 'error'); return; }
  try {
    await deleteCourse(courseId);
    showToast('Course deleted!', 'success');
    closeModal('deleteCourseModal');
    await loadCourses();
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
};

window.showManageVideosModal = function(courseId) {
  var c = coursesData.find(function(x) { return x.id === courseId; });
  if (!c) return;
  var tm = c.modules ? c.modules.length : (c.totalModules || 8);
  var mi = '';
  for (var i2 = 1; i2 <= tm; i2++) {
    mi += '<div><label class="block text-sm mb-1">Module ' + i2 + '</label><input type="text" id="videoUrl' + i2 + '" value="' + escapeHtml(c['module' + i2 + 'VideoUrl'] || '') + '" placeholder="YouTube URL" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 focus:border-yellow-400 transition mb-2" autocomplete="off"></div>';
  }
  var m = '<div id="manageVideosModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-yellow-600 to-orange-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">📹 Videos: ' + escapeHtml(c.name) + '</h2><button onclick="closeModal(\'manageVideosModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="space-y-3">' + mi + '</div><div class="pt-4 flex gap-3"><button onclick="saveCourseVideos(\'' + courseId + '\', ' + tm + ')" class="flex-1 bg-yellow-600 py-3 rounded-xl font-bold">💾 Save All</button><button onclick="closeModal(\'manageVideosModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.saveCourseVideos = async function(courseId, count) {
  var u = {};
  for (var i3 = 1; i3 <= count; i3++) {
    u['module' + i3 + 'VideoUrl'] = document.getElementById('videoUrl' + i3)?.value || '';
  }
  try {
    await updateCourse(courseId, u);
    showToast('Videos saved!', 'success');
    closeModal('manageVideosModal');
    await loadCourses();
  } catch (err) { showToast('Failed to save videos', 'error'); }
};

function showCreateVoucherModal() {
  var m = '<div id="createVoucherModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">🎟️ Create Voucher</h2><button onclick="closeModal(\'createVoucherModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="space-y-4"><div><label class="block text-sm mb-1">Code *</label><input type="text" id="voucherCode" placeholder="SUMMER2026" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 uppercase focus:border-cyan-400 transition" autocomplete="off"><button id="genRandomCode" class="mt-1 text-xs text-cyan-400 hover:underline">🎲 Random</button></div><div><label class="block text-sm mb-1">Discount Type *</label><select id="discountType" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"><option value="percentage">Percentage (%)</option><option value="fixed">Fixed ($)</option><option value="free">Free (100%)</option></select></div><div><label class="block text-sm mb-1">Discount Value</label><input type="number" id="discountValue" placeholder="20" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"></div><div><label class="block text-sm mb-1">Course</label><select id="voucherCourse" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"><option value="all">All Courses</option>' + coursesData.map(function(c2) { return '<option value="' + c2.id + '">' + escapeHtml(c2.name) + '</option>'; }).join('') + '</select></div><div><label class="block text-sm mb-1">Max Uses</label><input type="number" id="maxUses" value="100" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"></div><div class="pt-4 flex gap-3"><button onclick="createNewVoucher()" class="flex-1 bg-purple-600 py-3 rounded-xl font-bold">🎟️ Create</button><button onclick="closeModal(\'createVoucherModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
  document.getElementById('genRandomCode')?.addEventListener('click', function() {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    var code = '';
    for (var i4 = 0; i4 < 8; i4++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('voucherCode').value = code;
  });
}

async function createNewVoucher() {
  var code = document.getElementById('voucherCode')?.value;
  var dt = document.getElementById('discountType')?.value;
  var dv = parseFloat(document.getElementById('discountValue')?.value) || 0;
  var ci = document.getElementById('voucherCourse')?.value;
  var mu = parseInt(document.getElementById('maxUses')?.value) || 1;
  if (!code) { showToast('Code required', 'error'); return; }
  try {
    await createVoucher({ code: code.toUpperCase(), discountType: dt, discountValue: dv, courseId: ci, maxUses: mu });
    showToast('Voucher created!', 'success');
    closeModal('createVoucherModal');
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
}

function showBatchVoucherModal() {
  var m = '<div id="batchVoucherModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4"><div class="glass rounded-3xl w-full max-w-lg"><div class="sticky top-0 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">📦 Batch Vouchers</h2><button onclick="closeModal(\'batchVoucherModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="space-y-4"><div><label class="block text-sm mb-1">Prefix *</label><input type="text" id="batchPrefix" placeholder="SUMMER" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2 uppercase"></div><div><label class="block text-sm mb-1">Count *</label><input type="number" id="batchCount" value="10" min="1" max="500" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"></div><div><label class="block text-sm mb-1">Discount Type</label><select id="batchDiscountType" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"><option value="percentage">Percentage</option><option value="fixed">Fixed</option><option value="free">Free</option></select></div><div><label class="block text-sm mb-1">Discount Value</label><input type="number" id="batchDiscountValue" placeholder="20" class="w-full bg-transparent border border-white/20 rounded-xl px-4 py-2"></div><div class="pt-4 flex gap-3"><button onclick="createBatchVouchers()" class="flex-1 bg-purple-600 py-3 rounded-xl font-bold">📦 Create</button><button onclick="closeModal(\'batchVoucherModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
}

async function createBatchVouchers() {
  var p = document.getElementById('batchPrefix')?.value;
  var c = parseInt(document.getElementById('batchCount')?.value);
  if (!p || c < 1) { showToast('Prefix and count required', 'error'); return; }
  try {
    var r = await createBatchVouchers({ prefix: p.toUpperCase(), count: c, discountType: document.getElementById('batchDiscountType')?.value, discountValue: parseFloat(document.getElementById('batchDiscountValue')?.value) || 0, courseId: 'all', maxUses: 1 });
    showToast('Created ' + r.vouchers.length + ' vouchers!', 'success');
    closeModal('batchVoucherModal');
    renderAdmin();
  } catch (err) { showToast('Failed: ' + err.message, 'error'); }
}

window.copyToClipboard = function(text) { navigator.clipboard.writeText(text); showToast('Copied!', 'success'); };
window.approveCertificateItem = async function(id) { try { await approveCertificate(id); showToast('Approved!', 'success'); renderAdmin(); } catch(e) { showToast('Failed', 'error'); } };
window.rejectCertificateItem = async function(id) { try { await rejectCertificate(id); showToast('Rejected', 'info'); renderAdmin(); } catch(e) { showToast('Failed', 'error'); } };

window.deleteVoucherItem = function(id) {
  var m = '<div id="deleteVoucherModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">🗑️ Delete Voucher</h2><button onclick="closeModal(\'deleteVoucherModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-ticket text-5xl text-red-400 mb-3"></i><p>Delete this voucher?</p><p class="text-sm text-gray-400 mt-2">This cannot be undone.</p></div><div class="flex gap-3"><button onclick="confirmDeleteVoucher(\'' + id + '\')" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Delete</button><button onclick="closeModal(\'deleteVoucherModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmDeleteVoucher = async function(id) { closeModal('deleteVoucherModal'); try { await deleteVoucher(id); showToast('Voucher deleted', 'success'); renderAdmin(); } catch(e) { showToast('Failed: ' + e.message, 'error'); } };

window.showDeleteUserModal = function(userId, userName) {
  var m = '<div id="deleteUserModal" class="fixed inset-0 bg-black/90 z-[1200] flex items-center justify-center p-4"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">🗑️ Delete User</h2><button onclick="closeModal(\'deleteUserModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-user text-5xl text-red-400 mb-3"></i><p>Delete <strong class="text-red-400">"' + escapeHtml(userName) + '"</strong>?</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">DELETE</span>:</label><input type="text" id="deleteUserConfirmInput" placeholder="DELETE" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2" autocomplete="off"></div><div class="flex gap-3"><button onclick="confirmDeleteUser(\'' + userId + '\')" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Delete</button><button onclick="closeModal(\'deleteUserModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmDeleteUser = async function(userId) {
  var i = document.getElementById('deleteUserConfirmInput')?.value;
  if (i !== 'DELETE') { showToast('Type DELETE to confirm', 'error'); return; }
  try { await deleteUserByAdmin(userId); showToast('User deleted', 'success'); closeModal('deleteUserModal'); renderAdmin(); } catch(e) { showToast('Failed: ' + e.message, 'error'); }
};

function closeModal(modalId) { var modal = document.getElementById(modalId); if (modal) modal.remove(); }
window.closeModal = closeModal;

// ==================== SYSTEM RESET MODALS ====================
window.showResetRevenueModal = function() {
  var m = '<div id="resetRevenueModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white">⚠️ Reset Revenue</h2><button onclick="closeModal(\'resetRevenueModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-dollar-sign text-5xl text-red-400 mb-3"></i><p>This will <strong class="text-red-400">permanently delete</strong> all payment records and reset revenue to $0.</p><p class="text-sm text-gray-400 mt-2">This cannot be undone!</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">RESET</span> to confirm:</label><input type="text" id="resetRevenueInput" placeholder="RESET" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2 focus:border-red-400 transition" autocomplete="off"></div><div class="flex gap-3"><button onclick="window.confirmResetRevenue()" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Reset Revenue</button><button onclick="closeModal(\'resetRevenueModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmResetRevenue = async function() {
  var input = document.getElementById('resetRevenueInput')?.value;
  if (input !== 'RESET') { showToast('Type RESET to confirm', 'error'); return; }
  try { var result = await resetRevenue('RESET'); showToast(result.message, 'success'); closeModal('resetRevenueModal'); renderAdmin(); } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

window.showResetEnrollmentsModal = function() {
  var m = '<div id="resetEnrollmentsModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white">⚠️ Reset Enrollments</h2><button onclick="closeModal(\'resetEnrollmentsModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-users-slash text-5xl text-red-400 mb-3"></i><p>This will <strong class="text-red-400">delete all enrollments</strong> and progress for all users.</p><p class="text-sm text-gray-400 mt-2">This cannot be undone!</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">RESET</span> to confirm:</label><input type="text" id="resetEnrollmentsInput" placeholder="RESET" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2 focus:border-red-400 transition" autocomplete="off"></div><div class="flex gap-3"><button onclick="window.confirmResetEnrollments()" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Reset Enrollments</button><button onclick="closeModal(\'resetEnrollmentsModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmResetEnrollments = async function() {
  var input = document.getElementById('resetEnrollmentsInput')?.value;
  if (input !== 'RESET') { showToast('Type RESET to confirm', 'error'); return; }
  try { var result = await resetEnrollments('RESET'); showToast(result.message, 'success'); closeModal('resetEnrollmentsModal'); renderAdmin(); } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

window.showResetCertificatesModal = function() {
  var m = '<div id="resetCertificatesModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white">⚠️ Reset Certificates</h2><button onclick="closeModal(\'resetCertificatesModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-certificate text-5xl text-red-400 mb-3"></i><p>This will <strong class="text-red-400">delete all certificates</strong> issued to students.</p><p class="text-sm text-gray-400 mt-2">This cannot be undone!</p></div><div class="mb-4"><label class="block text-sm mb-2">Type <span class="text-red-400 font-bold">RESET</span> to confirm:</label><input type="text" id="resetCertificatesInput" placeholder="RESET" class="w-full bg-transparent border border-red-500/50 rounded-xl px-4 py-2 focus:border-red-400 transition" autocomplete="off"></div><div class="flex gap-3"><button onclick="window.confirmResetCertificates()" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Reset Certificates</button><button onclick="closeModal(\'resetCertificatesModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmResetCertificates = async function() {
  var input = document.getElementById('resetCertificatesInput')?.value;
  if (input !== 'RESET') { showToast('Type RESET to confirm', 'error'); return; }
  try { var result = await resetCertificates('RESET'); showToast(result.message, 'success'); closeModal('resetCertificatesModal'); renderAdmin(); } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

// ==================== EDIT ADMIN PRIVILEGES MODAL ====================
window.showEditAdminPrivilegesModal = function(userId, userName, userEmail) {
  var m = '<div id="editPrivilegesModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold">⚙️ Edit Admin Privileges</h2><button onclick="closeModal(\'editPrivilegesModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><p class="text-sm text-gray-400 mb-2">Admin: <strong>' + escapeHtml(userName) + '</strong> (' + escapeHtml(userEmail) + ')</p><p class="text-xs text-gray-500 mb-4">Select which permissions this admin has.</p><div class="space-y-3">';
  
  var privList = [
    { key: 'manageCourses', label: 'Manage Courses', desc: 'Add, edit, delete courses' },
    { key: 'manageVouchers', label: 'Manage Vouchers', desc: 'Create and delete vouchers' },
    { key: 'manageUsers', label: 'Manage Users', desc: 'View and delete users' },
    { key: 'manageAdmins', label: 'Manage Admins', desc: 'Add and remove other admins' },
    { key: 'approveCertificates', label: 'Approve Certificates', desc: 'Approve or reject pending certs' },
    { key: 'resetRevenue', label: 'Reset Revenue', desc: 'Delete all payment records' },
    { key: 'systemSettings', label: 'System Settings', desc: 'Change platform settings' },
    { key: 'viewFinance', label: 'View Finance', desc: 'See revenue and financial data' }
  ];
  
  for (var pi = 0; pi < privList.length; pi++) {
    var p = privList[pi];
    m += '<label class="flex items-center gap-3 glass p-3 rounded-xl cursor-pointer hover:bg-white/5 transition"><input type="checkbox" id="priv_' + p.key + '" checked class="w-4 h-4"><div><p class="text-sm font-medium">' + p.label + '</p><p class="text-xs text-gray-400">' + p.desc + '</p></div></label>';
  }
  
  m += '</div><div class="pt-4 flex gap-3"><button onclick="window.saveAdminPrivileges(\'' + userId + '\')" class="flex-1 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold transition">💾 Save Privileges</button><button onclick="closeModal(\'editPrivilegesModal\')" class="flex-1 glass py-3 rounded-xl font-bold">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.saveAdminPrivileges = async function(userId) {
  var privileges = {
    manageCourses: document.getElementById('priv_manageCourses')?.checked || false,
    manageVouchers: document.getElementById('priv_manageVouchers')?.checked || false,
    manageUsers: document.getElementById('priv_manageUsers')?.checked || false,
    manageAdmins: document.getElementById('priv_manageAdmins')?.checked || false,
    approveCertificates: document.getElementById('priv_approveCertificates')?.checked || false,
    resetRevenue: document.getElementById('priv_resetRevenue')?.checked || false,
    systemSettings: document.getElementById('priv_systemSettings')?.checked || false,
    viewFinance: document.getElementById('priv_viewFinance')?.checked || false
  };
  
  try {
    await updateAdminPrivileges(userId, privileges);
    showToast('Admin privileges updated!', 'success');
    closeModal('editPrivilegesModal');
    renderAdmin();
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

// ==================== REMOVE ADMIN MODAL ====================
window.showRemoveAdminModal = function(userId, userName) {
  var m = '<div id="removeAdminModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-md"><div class="bg-gradient-to-r from-red-600 to-red-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-white">⚠️ Remove Admin</h2><button onclick="closeModal(\'removeAdminModal\')" class="text-white/80 hover:text-white text-2xl">&times;</button></div><div class="p-6"><div class="text-center mb-4"><i class="fa-solid fa-user-slash text-5xl text-red-400 mb-3"></i><p>Remove admin status from <strong class="text-red-400">' + escapeHtml(userName) + '</strong>?</p><p class="text-sm text-gray-400 mt-2">They will become a regular student.</p></div><div class="flex gap-3"><button onclick="window.confirmRemoveAdmin(\'' + userId + '\')" class="flex-1 bg-red-600 py-3 rounded-xl font-bold">🗑️ Remove Admin</button><button onclick="closeModal(\'removeAdminModal\')" class="flex-1 glass py-3 rounded-xl">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmRemoveAdmin = async function(userId) {
  try {
    await removeAdminUser(userId);
    showToast('Admin removed successfully', 'success');
    closeModal('removeAdminModal');
    renderAdmin();
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

// ==================== MAKE ADMIN MODAL (WITH PRIVILEGES) ====================
window.showMakeAdminModal = function(userId, userName) {
  var m = '<div id="makeAdminPrivModal" class="fixed inset-0 bg-black/90 z-[1300] flex items-center justify-center p-4" style="backdrop-filter: blur(4px);"><div class="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="sticky top-0 bg-gradient-to-r from-yellow-600 to-amber-500 px-6 py-4 flex justify-between items-center rounded-t-3xl"><h2 class="text-xl font-bold text-gray-900">👑 Make Admin: ' + escapeHtml(userName) + '</h2><button onclick="closeModal(\'makeAdminPrivModal\')" class="text-gray-900/80 hover:text-gray-900 text-2xl">&times;</button></div><div class="p-6"><p class="text-sm text-gray-400 mb-4">Select which privileges this admin should have.</p><div class="space-y-3">';
  
  var privList2 = [
    { key: 'manageCourses', label: 'Manage Courses', desc: 'Add, edit, delete courses' },
    { key: 'manageVouchers', label: 'Manage Vouchers', desc: 'Create and delete vouchers' },
    { key: 'manageUsers', label: 'Manage Users', desc: 'View and delete users' },
    { key: 'manageAdmins', label: 'Manage Admins', desc: 'Add and remove other admins' },
    { key: 'approveCertificates', label: 'Approve Certificates', desc: 'Approve or reject pending certs' },
    { key: 'resetRevenue', label: 'Reset Revenue', desc: 'Delete all payment records' },
    { key: 'systemSettings', label: 'System Settings', desc: 'Change platform settings' },
    { key: 'viewFinance', label: 'View Finance', desc: 'See revenue and financial data' }
  ];
  
  for (var pj = 0; pj < privList2.length; pj++) {
    var p2 = privList2[pj];
    var defaultChecked = (p2.key === 'manageAdmins' || p2.key === 'resetRevenue' || p2.key === 'systemSettings') ? '' : ' checked';
    m += '<label class="flex items-center gap-3 glass p-3 rounded-xl cursor-pointer hover:bg-white/5 transition"><input type="checkbox" id="makePriv_' + p2.key + '"' + defaultChecked + ' class="w-4 h-4"><div><p class="text-sm font-medium">' + p2.label + '</p><p class="text-xs text-gray-400">' + p2.desc + '</p></div></label>';
  }
  
  m += '</div><div class="pt-4 flex gap-3"><button onclick="window.confirmMakeAdminWithPrivileges(\'' + userId + '\')" class="flex-1 bg-yellow-600 hover:bg-yellow-500 py-3 rounded-xl font-bold text-gray-900 transition">👑 Make Admin</button><button onclick="closeModal(\'makeAdminPrivModal\')" class="flex-1 glass py-3 rounded-xl font-bold">Cancel</button></div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.confirmMakeAdminWithPrivileges = async function(userId) {
  var privileges = {
    manageCourses: document.getElementById('makePriv_manageCourses')?.checked || false,
    manageVouchers: document.getElementById('makePriv_manageVouchers')?.checked || false,
    manageUsers: document.getElementById('makePriv_manageUsers')?.checked || false,
    manageAdmins: document.getElementById('makePriv_manageAdmins')?.checked || false,
    approveCertificates: document.getElementById('makePriv_approveCertificates')?.checked || false,
    resetRevenue: document.getElementById('makePriv_resetRevenue')?.checked || false,
    systemSettings: document.getElementById('makePriv_systemSettings')?.checked || false,
    viewFinance: document.getElementById('makePriv_viewFinance')?.checked || false
  };
  
  try {
    await makeAdmin(userId, privileges);
    showToast('Admin created with selected privileges!', 'success');
    closeModal('makeAdminPrivModal');
    renderAdmin();
  } catch (e) { showToast('Failed: ' + e.message, 'error'); }
};

// ==================== AI TEACHER CHAT ====================
var teacherChatHistory = {};
var currentTeacherCourseId = null;

function getTeacherConfig(courseId) {
  var t = {
    ncp: { name: 'Professor Carlos', title: 'Network Certified Instructor • 12 Years', avatar: '📡', theme: 'ncp', greeting: 'Hello! I\'m Professor Carlos. I specialize in networking certifications. How can I help you master NCP today? 📡\n\nFeel free to ask me about:\n• Subnetting and IP addressing\n• Routing protocols\n• Network security\n• Exam preparation tips' },
    ccp: { name: 'Professor Sarah Chen', title: 'Computer Science Professor • 15 Years', avatar: '📚', theme: 'ccp', greeting: 'Welcome! I\'m Professor Sarah Chen. Ready to dive into computer science fundamentals? Let\'s learn together! 📚\n\nI can help you with:\n• Computer hardware and architecture\n• Operating systems\n• Programming basics\n• Database concepts' },
    clp: { name: 'Professor Mike Ross', title: 'Cloud Architect • AWS Certified', avatar: '☁️', theme: 'clp', greeting: 'Hey there! I\'m Professor Mike Ross. The cloud is infinite — let me show you how to master it! ☁️' },
    aip: { name: 'Professor Nova Turing', title: 'AI Research Scientist', avatar: '🧠', theme: 'aip', greeting: 'Greetings! I\'m Professor Nova Turing. Neural networks, deep learning — let\'s explore AI together! 🧠' },
    default: { name: 'Professor Sarah Chen', title: 'Senior Instructor', avatar: '📚', theme: 'default', greeting: 'Hello! I\'m here to help you learn.' }
  };
  return t[courseId] || t.default;
}

window.openAITeacherChat = function(courseId) {
  currentTeacherCourseId = courseId;
  var teacher = getTeacherConfig(courseId);
  var modal = document.getElementById('aiTeacherModal');
  if (!modal) return;
  var header = document.getElementById('aiTeacherHeader');
  header.className = 'px-5 py-4 flex justify-between items-center shrink-0';
  header.classList.add('teacher-header-' + teacher.theme);
  document.getElementById('aiTeacherAvatar').textContent = teacher.avatar;
  document.getElementById('aiTeacherName').textContent = teacher.name;
  document.getElementById('aiTeacherTitle').textContent = teacher.title;
  var sendBtn = document.getElementById('sendTeacherChat');
  sendBtn.className = 'w-10 h-10 rounded-xl flex items-center justify-center transition hover:scale-105';
  sendBtn.classList.add('teacher-send-btn-' + teacher.theme);
  if (!teacherChatHistory[courseId]) { teacherChatHistory[courseId] = [{ role: 'assistant', content: teacher.greeting }]; }
  restoreTeacherChatHistory(courseId, teacher);
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

function restoreTeacherChatHistory(courseId, teacher) {
  var chatDiv = document.getElementById('teacherChatMessages');
  if (!chatDiv) return;
  chatDiv.innerHTML = '';
  var history = teacherChatHistory[courseId] || [];
  history.forEach(function(msg) {
    if (msg.role === 'user') {
      var d = document.createElement('div');
      d.className = 'flex justify-end mb-3';
      d.innerHTML = '<div class="bg-purple-600/30 rounded-2xl p-3 max-w-[80%]"><p class="text-sm whitespace-pre-wrap">' + escapeHtml(msg.content) + '</p></div>';
      chatDiv.appendChild(d);
    } else if (msg.role === 'assistant') {
      var d2 = document.createElement('div');
      d2.className = 'flex gap-2 mb-3';
      var content = msg.content;
      var wa = '+263714587259';
      if (content.indexOf(wa) !== -1) content = content.replace(new RegExp(escapeRegex(wa), 'g'), '<a href="https://wa.me/' + wa.replace(/\+/g, '') + '" target="_blank" class="whatsapp-link">' + wa + '</a>');
      d2.innerHTML = '<div class="w-8 h-8 rounded-full teacher-avatar-bg-' + teacher.theme + ' flex items-center justify-center text-xs text-white shrink-0">' + teacher.avatar + '</div><div class="glass rounded-2xl p-3 max-w-[80%]"><div class="text-sm whitespace-pre-wrap">' + content + '</div><div class="ai-action-buttons mt-2 pt-2 border-t border-white/10 flex gap-2"><button class="ai-copy-btn text-xs text-gray-400 hover:text-cyan-400 transition"><i class="fa-regular fa-copy"></i></button><button class="ai-like-btn text-xs text-gray-400 hover:text-green-400 transition"><i class="fa-regular fa-thumbs-up"></i></button><button class="ai-dislike-btn text-xs text-gray-400 hover:text-red-400 transition"><i class="fa-regular fa-thumbs-down"></i></button><button class="ai-regenerate-btn text-xs text-gray-400 hover:text-yellow-400 transition"><i class="fa-solid fa-rotate"></i></button></div></div>';
      var cb = d2.querySelector('.ai-copy-btn');
      if (cb) cb.addEventListener('click', function() { navigator.clipboard.writeText(msg.content); showToast('Copied!', 'success'); });
      var lb = d2.querySelector('.ai-like-btn');
      var db = d2.querySelector('.ai-dislike-btn');
      if (lb) lb.addEventListener('click', function() { lb.classList.add('ai-liked'); if (db) db.classList.remove('ai-disliked'); showToast('Thanks for your feedback! 👍', 'success'); });
      if (db) db.addEventListener('click', function() { db.classList.add('ai-disliked'); if (lb) lb.classList.remove('ai-liked'); showToast('Thanks for your feedback. We\'ll improve.', 'info'); });
      chatDiv.appendChild(d2);
    }
  });
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

async function sendTeacherChatMessage() {
  var input = document.getElementById('teacherChatInput');
  var message = input.value.trim();
  if (!message || !currentTeacherCourseId) return;
  var courseId = currentTeacherCourseId;
  var teacher = getTeacherConfig(courseId);
  var chatDiv = document.getElementById('teacherChatMessages');
  var ud = document.createElement('div');
  ud.className = 'flex justify-end mb-3';
  ud.innerHTML = '<div class="bg-purple-600/30 rounded-2xl p-3 max-w-[80%]"><p class="text-sm whitespace-pre-wrap">' + escapeHtml(message) + '</p></div>';
  chatDiv.appendChild(ud);
  var ad = document.createElement('div');
  ad.className = 'flex gap-2 mb-3';
  ad.innerHTML = '<div class="w-8 h-8 rounded-full teacher-avatar-bg-' + teacher.theme + ' flex items-center justify-center text-xs text-white shrink-0">' + teacher.avatar + '</div><div class="glass rounded-2xl p-3 max-w-[80%]"><div class="thinking-dots"><span></span><span></span><span></span></div></div>';
  chatDiv.appendChild(ad);
  var rd = ad.querySelector('.glass');
  var dots = ad.querySelector('.thinking-dots');
  input.value = '';
  chatDiv.scrollTop = chatDiv.scrollHeight;
  if (!teacherChatHistory[courseId]) teacherChatHistory[courseId] = [];
  teacherChatHistory[courseId].push({ role: 'user', content: message });
  try {
    var response = await apiRequest('/ai/teacher/' + courseId, { method: 'POST', body: JSON.stringify({ message: message, moduleContext: teacher.title }) });
    var aiResponse = response.response || 'Let me help you with that!';
    if (dots) dots.remove();
    var fr = aiResponse;
    var wa = '+263714587259';
    if (fr.indexOf(wa) !== -1) fr = fr.replace(new RegExp(escapeRegex(wa), 'g'), '<a href="https://wa.me/' + wa.replace(/\+/g, '') + '" target="_blank" class="whatsapp-link">' + wa + '</a>');
    rd.innerHTML = '<div class="text-sm whitespace-pre-wrap">' + fr + '</div><div class="ai-action-buttons mt-2 pt-2 border-t border-white/10 flex gap-2"><button class="ai-copy-btn text-xs text-gray-400 hover:text-cyan-400 transition"><i class="fa-regular fa-copy"></i></button><button class="ai-like-btn text-xs text-gray-400 hover:text-green-400 transition"><i class="fa-regular fa-thumbs-up"></i></button><button class="ai-dislike-btn text-xs text-gray-400 hover:text-red-400 transition"><i class="fa-regular fa-thumbs-down"></i></button><button class="ai-regenerate-btn text-xs text-gray-400 hover:text-yellow-400 transition"><i class="fa-solid fa-rotate"></i></button></div>';
    var cb2 = rd.querySelector('.ai-copy-btn');
    if (cb2) cb2.addEventListener('click', function() { navigator.clipboard.writeText(aiResponse); showToast('Copied!', 'success'); });
    var lb2 = rd.querySelector('.ai-like-btn');
    var db2 = rd.querySelector('.ai-dislike-btn');
    if (lb2) lb2.addEventListener('click', function() { lb2.classList.add('ai-liked'); if (db2) db2.classList.remove('ai-disliked'); showToast('Thanks for your feedback! 👍', 'success'); });
    if (db2) db2.addEventListener('click', function() { db2.classList.add('ai-disliked'); if (lb2) lb2.classList.remove('ai-liked'); showToast('Thanks for your feedback. We\'ll improve.', 'info'); });
    teacherChatHistory[courseId].push({ role: 'assistant', content: aiResponse });
  } catch (e) { if (dots) dots.remove(); rd.innerHTML = '<p class="text-red-400 text-sm">Sorry, I\'m having trouble responding.</p>'; teacherChatHistory[courseId].push({ role: 'assistant', content: 'Sorry.' }); }
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

function closeTeacherChatModal() { var modal = document.getElementById('aiTeacherModal'); if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); } currentTeacherCourseId = null; }
function clearTeacherChat() { if (currentTeacherCourseId) { var teacher = getTeacherConfig(currentTeacherCourseId); teacherChatHistory[currentTeacherCourseId] = [{ role: 'assistant', content: teacher.greeting }]; restoreTeacherChatHistory(currentTeacherCourseId, teacher); showToast('Chat cleared', 'info'); } }
function expandTeacherChat() { var modal = document.getElementById('aiTeacherModal'); if (modal) { modal.classList.toggle('expanded'); var icon = document.querySelector('#expandTeacherChat i'); if (icon) icon.className = modal.classList.contains('expanded') ? 'fa-solid fa-compress' : 'fa-solid fa-expand'; } }

// ==================== AI WIDGET CHAT ====================
window.openAIChatModal = function(courseId) {
  window.currentAIChatCourseId = courseId || null;
  aiWidgetActive = true;
  var modal = document.getElementById('aiChatModal');
  if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); restoreChatHistory(); }
};

function restoreChatHistory() {
  var chatDiv = document.getElementById('chatMessages');
  if (!chatDiv) return;
  chatDiv.innerHTML = '';
  aiChatHistory.forEach(function(msg) {
    if (msg.role === 'user') {
      var d = document.createElement('div');
      d.className = 'flex justify-end mb-3';
      d.innerHTML = '<div class="bg-purple-600/30 rounded-2xl p-3 max-w-[80%]"><p class="text-sm whitespace-pre-wrap">' + escapeHtml(msg.content) + '</p></div>';
      chatDiv.appendChild(d);
    } else if (msg.role === 'assistant') {
      var d2 = document.createElement('div');
      d2.className = 'flex gap-2 mb-3';
      var content = msg.content;
      var wa = '+263714587259';
      if (content.indexOf(wa) !== -1) content = content.replace(new RegExp(escapeRegex(wa), 'g'), '<a href="https://wa.me/' + wa.replace(/\+/g, '') + '" target="_blank" class="whatsapp-link">' + wa + '</a>');
      d2.innerHTML = '<div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs text-white shrink-0">AI</div><div class="glass rounded-2xl p-3 max-w-[80%]"><div class="text-sm whitespace-pre-wrap">' + content + '</div><div class="ai-action-buttons mt-2 pt-2 border-t border-white/10 flex gap-2"><button class="ai-copy-btn text-xs text-gray-400 hover:text-cyan-400 transition"><i class="fa-regular fa-copy"></i></button><button class="ai-like-btn text-xs text-gray-400 hover:text-green-400 transition"><i class="fa-regular fa-thumbs-up"></i></button><button class="ai-dislike-btn text-xs text-gray-400 hover:text-red-400 transition"><i class="fa-regular fa-thumbs-down"></i></button><button class="ai-regenerate-btn text-xs text-gray-400 hover:text-yellow-400 transition"><i class="fa-solid fa-rotate"></i></button></div></div>';
      var cb3 = d2.querySelector('.ai-copy-btn');
      if (cb3) cb3.addEventListener('click', function() { navigator.clipboard.writeText(msg.content); showToast('Copied!', 'success'); });
      var lb3 = d2.querySelector('.ai-like-btn');
      var db3 = d2.querySelector('.ai-dislike-btn');
      if (lb3) lb3.addEventListener('click', function() { lb3.classList.add('ai-liked'); if (db3) db3.classList.remove('ai-disliked'); showToast('Thanks for your feedback! 👍', 'success'); });
      if (db3) db3.addEventListener('click', function() { db3.classList.add('ai-disliked'); if (lb3) lb3.classList.remove('ai-liked'); showToast('Thanks for your feedback. We\'ll improve.', 'info'); });
      chatDiv.appendChild(d2);
    }
  });
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

window.openAIChatModal = openAIChatModal;
window.openAITeacherChat = openAITeacherChat;

function closeAIChatModal() { var modal = document.getElementById('aiChatModal'); if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); } aiWidgetActive = false; aiChatHistory = [{ role: 'assistant', content: 'Hi! I\'m ObliXel AI, your study assistant.' }]; }

async function sendAIChatMessage() {
  var input = document.getElementById('chatInput');
  var message = input.value.trim();
  if (!message) return;
  var chatDiv = document.getElementById('chatMessages');
  var ud = document.createElement('div');
  ud.className = 'flex justify-end mb-3';
  ud.innerHTML = '<div class="bg-purple-600/30 rounded-2xl p-3 max-w-[80%]"><p class="text-sm whitespace-pre-wrap">' + escapeHtml(message) + '</p></div>';
  chatDiv.appendChild(ud);
  var ad = document.createElement('div');
  ad.className = 'flex gap-2 mb-3';
  ad.innerHTML = '<div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs text-white shrink-0">AI</div><div class="glass rounded-2xl p-3 max-w-[80%]"><div class="thinking-dots"><span></span><span></span><span></span></div></div>';
  chatDiv.appendChild(ad);
  var rd = ad.querySelector('.glass');
  var dots = ad.querySelector('.thinking-dots');
  input.value = '';
  chatDiv.scrollTop = chatDiv.scrollHeight;
  try {
    var result = await sendAIMessage(message);
    if (dots) dots.remove();
    var finalResponse = result.response;
    // Auto-linkify
    finalResponse = finalResponse.replace(/(https?:\/\/[^\s<>"]+)/g, function(url) {
      if (finalResponse.indexOf('<a href="' + url) !== -1) return url;
      return '<a href="' + url + '" target="_blank" style="color:#7c3aed;text-decoration:underline;">' + url + '</a>';
    });
    finalResponse = finalResponse.replace(/([a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, function(email) {
      if (finalResponse.indexOf('mailto:' + email) !== -1) return email;
      return '<a href="mailto:' + email + '" style="color:#7c3aed;text-decoration:underline;">' + email + '</a>';
    });
    
    rd.innerHTML = '<div class="text-sm whitespace-pre-wrap">' + finalResponse + '</div><div class="ai-action-buttons mt-2 pt-2 border-t border-white/10 flex gap-2"><button class="ai-copy-btn text-xs text-gray-400 hover:text-cyan-400 transition"><i class="fa-regular fa-copy"></i></button><button class="ai-like-btn text-xs text-gray-400 hover:text-green-400 transition"><i class="fa-regular fa-thumbs-up"></i></button><button class="ai-dislike-btn text-xs text-gray-400 hover:text-red-400 transition"><i class="fa-regular fa-thumbs-down"></i></button><button class="ai-regenerate-btn text-xs text-gray-400 hover:text-yellow-400 transition"><i class="fa-solid fa-rotate"></i></button></div>';
    var cb4 = rd.querySelector('.ai-copy-btn');
    if (cb4) cb4.addEventListener('click', function() { navigator.clipboard.writeText(result.response); showToast('Copied!', 'success'); });
    var lb4 = rd.querySelector('.ai-like-btn');
    var db4 = rd.querySelector('.ai-dislike-btn');
    if (lb4) lb4.addEventListener('click', function() { lb4.classList.add('ai-liked'); if (db4) db4.classList.remove('ai-disliked'); showToast('Thanks for your feedback! 👍', 'success'); });
    if (db4) db4.addEventListener('click', function() { db4.classList.add('ai-disliked'); if (lb4) lb4.classList.remove('ai-liked'); showToast('Thanks for your feedback. We\'ll improve.', 'info'); });
  } catch (e) { if (dots) dots.remove(); rd.innerHTML = '<p class="text-red-400 text-sm">AI unavailable.</p>'; }
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

function clearAIChat() { aiChatHistory = [{ role: 'assistant', content: 'Hi! I\'m ObliXel AI, your study assistant.' }]; var chatDiv = document.getElementById('chatMessages'); if (chatDiv) restoreChatHistory(); showToast('Chat cleared', 'info'); }
function expandAIChat() { var modal = document.getElementById('aiChatModal'); if (modal) { modal.classList.toggle('expanded'); var icon = document.querySelector('#expandAIChat i'); if (icon) icon.className = modal.classList.contains('expanded') ? 'fa-solid fa-compress' : 'fa-solid fa-expand'; } }

// ==================== GLOBAL WINDOW EXPORTS ====================
window.renderPage = renderPage;
window.renderCourseDashboard = renderCourseDashboard;
window.renderModulePage = renderModulePage;
window.startExam = startExam;
window.startExamCheck = startExamCheck;
window.completeModuleAndReturn = completeModuleAndReturn;
window.retryQuiz = retryQuiz;
window.handleEnrollClick = handleEnrollClick;
window.openCheckout = openCheckout;
window.openAIChatModal = openAIChatModal;
window.openAITeacherChat = openAITeacherChat;
window.showLegalNameModal = showLegalNameModal;
window.saveLegalName = saveLegalName;
window.showEditCourseModal = showEditCourseModal;
window.saveEditCourse = saveEditCourse;
window.showDeleteCourseModal = showDeleteCourseModal;
window.confirmDeleteCourse = confirmDeleteCourse;
window.showManageVideosModal = showManageVideosModal;
window.saveCourseVideos = saveCourseVideos;
window.showDeleteUserModal = showDeleteUserModal;
window.confirmDeleteUser = confirmDeleteUser;
window.approveCertificateItem = approveCertificateItem;
window.rejectCertificateItem = rejectCertificateItem;
window.deleteVoucherItem = deleteVoucherItem;
window.confirmDeleteVoucher = confirmDeleteVoucher;
window.copyToClipboard = copyToClipboard;
window.downloadCertificate = downloadCertificate;
window.handleCertFileSelect = handleCertFileSelect;
window.deleteCertificateTemplate = deleteCertificateTemplate;
window.showCertPreviewModal = showCertPreviewModal;
window.redrawCertPreviewCanvas = redrawCertPreviewCanvas;
window.initCertDragEngine = initCertDragEngine;
window.openSignaturePadModal = openSignaturePadModal;
window.setSignaturePenColor = setSignaturePenColor;
window.updateSigPenWidth = updateSigPenWidth;
window.clearSignaturePad = clearSignaturePad;
window.saveSignatureFromPad = saveSignatureFromPad;
window.clearSavedSignature = clearSavedSignature;
window.closeSignaturePadModal = closeSignaturePadModal;
window.applyColorPreset = applyColorPreset;
window.addCustomTextField = addCustomTextField;
window.removeCustomTextField = removeCustomTextField;
window.updateCustomTextField = updateCustomTextField;
window.showResetRevenueModal = showResetRevenueModal;
window.confirmResetRevenue = confirmResetRevenue;
window.showResetEnrollmentsModal = showResetEnrollmentsModal;
window.confirmResetEnrollments = confirmResetEnrollments;
window.showResetCertificatesModal = showResetCertificatesModal;
window.confirmResetCertificates = confirmResetCertificates;
window.showEditAdminPrivilegesModal = showEditAdminPrivilegesModal;
window.saveAdminPrivileges = saveAdminPrivileges;
window.showRemoveAdminModal = showRemoveAdminModal;
window.confirmRemoveAdmin = confirmRemoveAdmin;
window.showMakeAdminModal = showMakeAdminModal;
window.confirmMakeAdminWithPrivileges = confirmMakeAdminWithPrivileges;
window.closeModal = closeModal;
window.shareToLinkedIn = function(id) { window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(window.location.origin + '/verify/' + id), '_blank'); };
window.verifyCertificate = function(id) { window.open('/verify/' + id, '_blank'); };

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async function() {
  console.log('🚀 obliXel Academy v13.0 - DOM loaded');
  
  initNavbarAutoHide();
  
  // Mobile menu
  var mmb = document.getElementById('mobileMenuBtn');
  var mm = document.getElementById('mobileMenu');
  if (mmb) mmb.addEventListener('click', function(e) { e.stopPropagation(); mm.classList.toggle('hidden'); });
  document.addEventListener('click', function(e) { if (mm && !mm.classList.contains('hidden') && !mm.contains(e.target) && e.target !== mmb && !mmb?.contains(e.target)) { mm.classList.add('hidden'); } });
  window.addEventListener('scroll', function() { if (mm && !mm.classList.contains('hidden')) mm.classList.add('hidden'); });
  document.querySelectorAll('.nav-link-mobile').forEach(function(link) { link.addEventListener('click', function() { mm.classList.add('hidden'); }); });
  
  // Nav buttons
  var lib = document.getElementById('login-nav-btn');
  if (lib) lib.addEventListener('click', function(e) { e.preventDefault(); renderPage('login'); });
  var rib = document.getElementById('register-nav-btn');
  if (rib) rib.addEventListener('click', function(e) { e.preventDefault(); renderPage('register'); });
  var lob = document.getElementById('logout-btn');
  if (lob) lob.addEventListener('click', function() { logout(); });
  var mlb = document.getElementById('mobileLogoutBtn');
  if (mlb) mlb.addEventListener('click', function() { logout(); if (mm) mm.classList.add('hidden'); });
  var logo = document.getElementById('navbarLogo');
  if (logo) logo.addEventListener('click', function() { window.__allowLeaveLibrary=true;renderPage(currentUser ? 'dashboard' : 'landing'); });
  document.querySelectorAll('[data-nav]').forEach(function(btn) { btn.addEventListener('click', function(e) { e.preventDefault(); renderPage(btn.dataset.nav); if (mm) mm.classList.add('hidden'); }); });
  
  // AI Widget buttons
  var aiBtn = document.getElementById('aiChatButton');
  if (aiBtn) aiBtn.addEventListener('click', function() { openAIChatModal(); });
  var cab = document.getElementById('closeAiChat');
  if (cab) cab.addEventListener('click', closeAIChatModal);
  var scb = document.getElementById('sendChat');
  if (scb) scb.addEventListener('click', sendAIChatMessage);
  var clb = document.getElementById('clearAIChat');
  if (clb) clb.addEventListener('click', clearAIChat);
  var exb = document.getElementById('expandAIChat');
  if (exb) exb.addEventListener('click', expandAIChat);
  var cib = document.getElementById('chatInput');
  if (cib) cib.addEventListener('keypress', function(e) { if (e.key === 'Enter') sendAIChatMessage(); });
  
  // AI Teacher buttons
  var ctb = document.getElementById('closeTeacherChat');
  if (ctb) ctb.addEventListener('click', closeTeacherChatModal);
  var stb = document.getElementById('sendTeacherChat');
  if (stb) stb.addEventListener('click', sendTeacherChatMessage);
  var cltb = document.getElementById('clearTeacherChat');
  if (cltb) cltb.addEventListener('click', clearTeacherChat);
  var etb = document.getElementById('expandTeacherChat');
  if (etb) etb.addEventListener('click', expandTeacherChat);
  var tci = document.getElementById('teacherChatInput');
  if (tci) tci.addEventListener('keypress', function(e) { if (e.key === 'Enter') sendTeacherChatMessage(); });
  
  // Modal backdrop clicks
  var wm = document.getElementById('aiChatModal');
  if (wm) wm.addEventListener('click', function(e) { if (e.target === wm) closeAIChatModal(); });
  var tm2 = document.getElementById('aiTeacherModal');
  if (tm2) tm2.addEventListener('click', function(e) { if (e.target === tm2) closeTeacherChatModal(); });
  
  // Loader
  var loader = document.getElementById('loader');
  var pb = document.getElementById('loaderProgress');
  if (pb) { var width = 0; var interval = setInterval(function() { width += (100 / (6000 / 50)); if (width >= 100) { width = 100; pb.style.width = '100%'; clearInterval(interval); } else pb.style.width = width + '%'; }, 50); }
  
  // Initialize app - UDEMY STYLE: show landing INSTANTLY, load data in background, NO blank moment
  setTimeout(function() {
    // 1. Kill loader INSTANTLY - no 6s progress, no fade
    if (loader) loader.style.display = 'none';
    // 2. Show landing INSTANTLY - don't wait for API
    if (window.location.pathname === '/library') {
      renderPage('library');
    } else {
      renderPage('landing');
    }
    // 3. Load data in BACKGROUND - FILL IN PLACE, NEVER re-render whole page (no flash)
    loadCourses().then(function() {
      // Courses loaded - update grid in place if landing is showing, do NOT call renderPage again
      var grid = document.getElementById('instant-courses');
      if (grid && typeof renderCourseCard === 'function' && typeof coursesData !== 'undefined' && coursesData.length) {
        try { grid.innerHTML = coursesData.slice(0,6).map(renderCourseCard).join(''); } catch(e) {}
      }
      var msg = document.getElementById('instant-loading-msg');
      if (msg) msg.textContent = 'Showing ' + (coursesData ? coursesData.length : 0) + ' courses';
    }).catch(function(e){ console.warn('bg loadCourses failed', e); });
    checkAuth().then(function() {
      updateAuthUI();
      updateNavbarStyle();
      // Do NOT re-render to dashboard here - that causes 3rd flash.
      // User stays on landing they already see. Dashboard only when they click Dashboard / Login.
    }).catch(function(e){ console.warn('bg checkAuth failed', e); });
    console.log('✅ obliXel Academy v13.0 fully initialized - INSTANT');
    console.log('🎉 ALL FEATURES READY');
  }, 0);
});

console.log('🎉 obliXel Academy v13.0 - COMPLETE - All 3 Parts Loaded');
console.log('✅ Main Admin: mutaurijoe@gmail.com');
console.log('✅ Two-Column Certificate Settings with Sliders');
console.log('✅ FULL Font Controls for ALL Elements (Name, Course, Date, Cert ID, Expiry, Verify)');
console.log('✅ Expiry Date with text + period dropdown');
console.log('✅ Verify URL with auto-appended cert ID');
console.log('✅ Unlimited Custom Text Fields - add/remove/edit');
console.log('✅ Position Sliders for ALL elements (X and Y)');
console.log('✅ Drag-to-Position on Live Canvas');
console.log('✅ Signature Pad with color/width controls');
console.log('✅ Gold/Silver/Navy/Black Color Presets');
console.log('✅ Color presets apply to ALL font color fields');
console.log('✅ Privilege-based UI rendering');
console.log('✅ Sub-admin restricted access');
console.log('✅ System reset controls (Revenue, Enrollments, Certificates)');
console.log('✅ Edit Admin Privileges');
console.log('✅ Remove Admin (demote to student)');
console.log('✅ Make Admin with privilege selection');
console.log('✅ Legal name banner auto-hide');
console.log('✅ Blurred professor when certified');
console.log('✅ Quick action panels with dropdown info');

// ESC closes quiz
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const el = document.getElementById('quizOverlay');
    if (el) {
      el.remove();
      showToast('Quiz closed', 'info');
    }
  }
});

// ==================== LINKWA RETRY HANDLER (appended) ====================
// When buyer lands here with ?retry=1, auto-open the enroll modal for the
// saved pending course, and show a retry banner.
(function() {
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('retry') !== '1') return;

    var pendingRaw = sessionStorage.getItem('linkwa_pending_course');
    if (!pendingRaw) return;
    var pending = JSON.parse(pendingRaw);
    if (!pending || !pending.courseId) return;

    // Show a banner
    function showBanner() {
      if (document.getElementById('linkwaRetryBanner')) return;
      var b = document.createElement('div');
      b.id = 'linkwaRetryBanner';
      b.style.cssText = 'position:fixed;top:80px;left:50%;transform:translateX(-50%);z-index:9000;background:rgba(251,191,36,0.15);border:1px solid rgba(251,191,36,0.5);color:#fbbf24;padding:12px 20px;border-radius:14px;font-size:14px;font-weight:600;backdrop-filter:blur(10px);max-width:92vw;text-align:center;';
      b.innerHTML = '<i class="fa-solid fa-triangle-exclamation mr-2"></i> Your previous payment didn\'t complete. Try again below.';
      document.body.appendChild(b);
      setTimeout(function() {
        b.style.transition = 'opacity 0.5s';
        b.style.opacity = '0';
        setTimeout(function() { if (b.parentNode) b.parentNode.removeChild(b); }, 600);
      }, 8000);
    }

    // Wait until app.js has loaded courses + modal exists
    function tryOpen() {
      var modal = document.getElementById('enrollModalBackdrop');
      if (!modal || typeof window.openEnrollModal !== 'function') {
        setTimeout(tryOpen, 400);
        return;
      }
      showBanner();
      window.openEnrollModal({
        courseId: pending.courseId,
        name: pending.name || 'Course',
        examPrice: pending.examPrice || 0,
        pathPrice: pending.pathPrice || pending.examPrice || 0,
        icon: pending.icon || 'fa-certificate'
      });
      // Clean URL so refresh doesn't re-trigger
      try {
        var clean = window.location.pathname;
        window.history.replaceState({}, '', clean);
      } catch (e) {}
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() { setTimeout(tryOpen, 800); });
    } else {
      setTimeout(tryOpen, 800);
    }
  } catch (e) { console.warn('[Retry handler] error', e); }
})();

// ==================== RESET VOUCHERS MODAL ====================
function showResetVouchersModal() {
  let h = '<div id="resetVouchersModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);">';
  h += '<div class="admin-panel" style="max-width:440px;width:100%;margin:0;border-color:rgba(239,68,68,0.4);">';
  h += '<div class="admin-panel-title" style="color:var(--a-danger);"><i class="fa-solid fa-triangle-exclamation" style="color:var(--a-danger);"></i> Reset ALL Vouchers?</div>';
  h += '<p style="font-size:13px;color:var(--a-meta);margin-bottom:14px;">This will permanently delete <strong style="color:var(--a-danger);">all ' + _adminState.vouchers.length + ' vouchers</strong>. This cannot be undone.</p>';
  h += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">Type RESET to confirm</label><input id="resetVouchersInput" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;" placeholder="RESET" autocomplete="off"></div>';
  h += '<div style="display:flex;gap:8px;justify-content:flex-end;">';
  h += '<button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'resetVouchersModal\').remove()">Cancel</button>';
  h += '<button class="admin-btn admin-btn-danger" id="resetVouchersConfirmBtn"><i class="fa-solid fa-trash"></i> Delete All</button>';
  h += '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  document.getElementById('resetVouchersConfirmBtn').addEventListener('click', async () => {
    const val = document.getElementById('resetVouchersInput').value.trim();
    if (val !== 'RESET') { showToast('Type RESET exactly', 'error'); return; }
    try {
      const r = await apiRequest('/admin/vouchers/reset-all', { method: 'POST', body: JSON.stringify({ confirm: 'RESET' }) });
      showToast(r.message || 'All vouchers deleted', 'success');
      document.getElementById('resetVouchersModal').remove();
      renderAdmin();
    } catch (e) { showToast('Failed: ' + e.message, 'error'); }
  });
}
window.showResetVouchersModal = showResetVouchersModal;
// ==================== COMMUNITY TAB v15 ====================
async function renderCommunity() {
  if (typeof renderMobileBottomNav === 'function') renderMobileBottomNav('community');
  if (!currentUser) { renderPage('login'); return; }
  hideAIWidget();
  const root = document.getElementById('app-root');

  let h = '<div class="user-shell">';
  h += renderUserSidebar('community');
  h += '<main style="min-width:0"><div class="user-content">';

  h += '<div style="margin-bottom:20px;"><div class="u-hero-greeting">Community</div><div class="u-hero-stats"><span class="u-hero-stat"><i class="fa-solid fa-users"></i> Learn together with other students</span></div></div>';

  // WhatsApp channel
  h += '<div class="u-panel" style="margin-bottom:14px;">';
  h += '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">';
  h += '<div style="width:48px;height:48px;border-radius:12px;background:rgba(37,211,102,0.15);color:#25D366;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;"><i class="fa-brands fa-whatsapp"></i></div>';
  h += '<div style="flex:1;min-width:180px;">';
  h += '<div style="font-size:15px;font-weight:700;color:var(--u-text);">WhatsApp Community</div>';
  h += '<div style="font-size:13px;color:var(--u-meta);margin-top:2px;">Join 3,000+ students · exam tips, study groups, updates</div>';
  h += '</div>';
  h += '<a href="https://whatsapp.com/channel/0029Vb8ApfmC6Zvo5QJ5LO3R" target="_blank" class="u-btn"><i class="fa-solid fa-arrow-right"></i> Join</a>';
  h += '</div>';
  h += '</div>';

  // AI tutor
  h += '<div class="u-panel" style="margin-bottom:14px;">';
  h += '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">';
  h += '<div style="width:48px;height:48px;border-radius:12px;background:rgba(139,92,246,0.15);color:var(--u-accent-hi);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;"><i class="fa-solid fa-comments"></i></div>';
  h += '<div style="flex:1;min-width:180px;">';
  h += '<div style="font-size:15px;font-weight:700;color:var(--u-text);">AI Study Tutor</div>';
  h += '<div style="font-size:13px;color:var(--u-meta);margin-top:2px;">Get instant help with any course, quiz, or exam topic</div>';
  h += '</div>';
  h += '<button class="u-btn" onclick="window.showAIWidget && window.showAIWidget()"><i class="fa-solid fa-comment"></i> Ask AI</button>';
  h += '</div>';
  h += '</div>';

  // Support
  h += '<div class="u-panel" style="margin-bottom:14px;">';
  h += '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">';
  h += '<div style="width:48px;height:48px;border-radius:12px;background:rgba(245,158,11,0.15);color:#fbbf24;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;"><i class="fa-solid fa-headset"></i></div>';
  h += '<div style="flex:1;min-width:180px;">';
  h += '<div style="font-size:15px;font-weight:700;color:var(--u-text);">Support</div>';
  h += '<div style="font-size:13px;color:var(--u-meta);margin-top:2px;">Questions about payments, vouchers, or certificates?</div>';
  h += '</div>';
  h += '<a href="https://wa.me/263714587259" target="_blank" class="u-btn u-btn-ghost"><i class="fa-brands fa-whatsapp"></i> Chat</a>';
  h += '</div>';
  h += '</div>';

  // Coming soon
  h += '<div class="u-panel">';
  h += '<div class="u-panel-title"><div class="u-panel-title-left"><i class="fa-solid fa-sparkles"></i> Coming Soon</div></div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;">';
  h += '<div style="padding:14px;background:var(--u-elevated);border-radius:10px;font-size:13px;color:var(--u-meta);"><i class="fa-solid fa-user-group" style="color:var(--u-accent-hi);margin-right:6px;"></i> Study Groups</div>';
  h += '<div style="padding:14px;background:var(--u-elevated);border-radius:10px;font-size:13px;color:var(--u-meta);"><i class="fa-solid fa-ranking-star" style="color:var(--u-accent-hi);margin-right:6px;"></i> Leaderboards</div>';
  h += '<div style="padding:14px;background:var(--u-elevated);border-radius:10px;font-size:13px;color:var(--u-meta);"><i class="fa-solid fa-trophy" style="color:var(--u-accent-hi);margin-right:6px;"></i> Challenges</div>';
  h += '</div>';
  h += '</div>';

  h += '</div></main>';
  h += '</div>';
  h += renderUserMobileTabs('community');

  root.innerHTML = h;
  wireUserNav();
}
window.renderCommunity = renderCommunity;
// ==================== CHANGE PASSWORD FLOW (v15) ====================
// Uses the existing forgot-password modal but pre-fills the user's email
// and auto-triggers sending the reset code.
window.openChangePasswordFlow = function () {
  if (!currentUser || !currentUser.email) {
    showToast('Please log in first', 'error');
    return;
  }

  // Open the forgot-password modal (existing function in forgot-password.js)
  if (typeof window.openForgotPassword !== 'function') {
    showToast('Password reset not available right now', 'error');
    return;
  }
  window.openForgotPassword();

  // Pre-fill email in the modal
  setTimeout(() => {
    const emailInput = document.getElementById('fpEmailInput');
    if (emailInput) emailInput.value = currentUser.email || '';

    // Auto-send the reset code (skips manual "Send Code" step)
    if (typeof window.fpSendCode === 'function') {
      try {
        window.fpSendCode();
        showToast('Reset code sent to ' + currentUser.email, 'success');
      } catch (e) {
        console.warn('[openChangePasswordFlow] fpSendCode failed:', e);
      }
    }
  }, 250);
};

// Allow triggering from anywhere
window.showChangePasswordModal = window.openChangePasswordFlow;
// ==================== COURSE DEEPLINK HANDLER (v15) ====================
// Detects /course/:slug on load. Shows landing, scrolls to card, highlights.
(function() {
  function getSlugFromPath() {
    const m = window.location.pathname.match(/^\/course\/([a-z0-9\-]+)/i);
    return m ? m[1].toLowerCase() : null;
  }

  async function handleDeeplink() {
    const slug = getSlugFromPath();
    if (!slug) return;

    console.log('[Deeplink] course slug:', slug);

    // Wait until app is ready
    if (typeof window.renderLandingPage !== 'function') {
      setTimeout(handleDeeplink, 300);
      return;
    }

    try {
      // Fetch course
      const r = await fetch('/api/courses/by-slug/' + slug);
      if (!r.ok) {
        console.warn('[Deeplink] course not found, rendering landing');
        renderLandingPage();
        return;
      }
      const course = await r.json();
      console.log('[Deeplink] found course:', course.name);

      // Save for the share flow / enroll modal
      window.__deeplinkCourse = course;

      // Render landing
      renderLandingPage();

      // After render, scroll + highlight + show banner
      setTimeout(() => {
        showDeeplinkBanner(course);
        robustScroll(course.courseId);
      }, 600);
    } catch (e) {
      console.error('[Deeplink] error:', e);
      if (typeof renderLandingPage === 'function') renderLandingPage();
    }
  }

  function showDeeplinkBanner(course) {
    if (document.getElementById('deeplinkBanner')) return;

    const price = course.price || course.examPrice || 0;
    const banner = document.createElement('div');
    banner.id = 'deeplinkBanner';
    banner.style.cssText = `
      position: fixed; top: 76px; left: 50%; transform: translateX(-50%);
      z-index: 200; background: linear-gradient(135deg, #8b5cf6, #6d28d9);
      color: #fff; padding: 14px 18px; border-radius: 14px;
      box-shadow: 0 20px 60px rgba(139,92,246,0.5), 0 0 0 1px rgba(255,255,255,0.1);
      max-width: 92vw; width: 480px; display: flex; align-items: center; gap: 14px;
      font-size: 13.5px; font-weight: 600; animation: dlIn 0.5s ease;
    `;
    banner.innerHTML = `
      <div style="width:40px;height:40px;border-radius:10px;background:rgba(255,255,255,0.18);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <i class="fa-solid fa-share-nodes" style="font-size:16px;"></i>
      </div>
      <div style="flex:1;min-width:0;">
        <div style="opacity:.8;font-size:10.5px;text-transform:uppercase;letter-spacing:.6px;margin-bottom:2px;font-weight:700;">Someone shared this with you</div>
        <div style="font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${course.name}</div>
        <div style="font-size:11.5px;opacity:.85;margin-top:1px;">From $${price} · Tap to jump</div>
      </div>
      <button id="deeplinkJump" style="background:rgba(255,255,255,0.22);border:none;color:#fff;padding:8px 14px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;font-family:inherit;"><i class="fa-solid fa-arrow-down"></i>Jump</button>
      <button id="deeplinkClose" style="background:transparent;border:none;color:#fff;width:26px;height:26px;cursor:pointer;font-size:16px;opacity:.7;">✕</button>
    `;
    document.body.appendChild(banner);

    const style = document.createElement('style');
    style.textContent = '@keyframes dlIn{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}';
    document.head.appendChild(style);
// Loading spinner for success screen
(function(){
  var s = document.createElement('style');
  s.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
})();
// Library pay button hover
(function(){
  var s = document.createElement('style');
  s.textContent = '.lib-pay-btn:hover { background: #0062CC !important; }';
  document.head.appendChild(s);
})();

    // Make the whole banner clickable (except close button)
    banner.style.cursor = 'pointer';
    banner.onclick = (e) => {
      if (e.target.id === 'deeplinkClose' || e.target.closest('#deeplinkClose')) return;
      scrollToAndHighlight(course.courseId);
    };

    document.getElementById('deeplinkClose').onclick = (e) => {
      e.stopPropagation();
      banner.style.transition = 'opacity .3s, transform .3s';
      banner.style.opacity = '0';
      banner.style.transform = 'translateX(-50%) translateY(-20px)';
      setTimeout(() => banner.remove(), 400);
    };

    // Auto-dismiss after 25s
    setTimeout(() => { if (document.body.contains(banner)) banner.remove(); }, 25000);
  }

  // Robust scroll - retries up to 5s if card not rendered yet
  function robustScroll(courseId, attempt) {
    attempt = attempt || 0;
    var card = document.querySelector('[data-course-id="' + courseId + '"]');
    if (!card) {
      var btn = document.querySelector('button[onclick*="handleEnrollClick(' + String.fromCharCode(39) + courseId + String.fromCharCode(39) + ')"]');
      if (btn) card = btn.closest('div[class*="rounded"], [data-aos]');
    }
    if (card) {
      scrollToAndHighlight(courseId);
      return;
    }
    if (attempt < 15) {
      setTimeout(function() { robustScroll(courseId, attempt + 1); }, 300);
    } else {
      console.warn('[Deeplink] Gave up scrolling to', courseId);
    }
  }
  function scrollToAndHighlight(courseId) {
    // Try precise match first
    let card = document.querySelector('[data-course-id="' + courseId + '"]');

    // Fallback 1: match by button onclick
    if (!card) {
      const btn = document.querySelector('button[onclick*="handleEnrollClick(' + "'" + courseId + "'" + ')"]');
      if (btn) {
        card = btn.closest('.glass, [data-aos], div[class*="rounded"]');
      }
    }

    // Fallback 2: try case variants
    if (!card) {
      const variants = [courseId, courseId.toLowerCase(), courseId.toUpperCase()];
      for (const v of variants) {
        card = document.querySelector('[data-course-id="' + v + '"]');
        if (card) break;
      }
    }

    if (!card) {
      // Last resort: scroll to certifications section
      const section = document.getElementById('certifications');
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      console.warn('[Deeplink] Could not find card for', courseId);
      return;
    }

    // Scroll to card
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Add glow class (defined in CSS)
    card.classList.add('deeplink-highlight');

    // Auto-remove after 6 seconds
    setTimeout(() => {
      card.classList.remove('deeplink-highlight');
    }, 100);
  }

  // Run after DOM ready + a small delay for app.js to init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(handleDeeplink, 200));
  } else {
    setTimeout(handleDeeplink, 200);
  }

  window.__handleDeeplink = handleDeeplink;
})();

// ==================== COURSE SHARE FLOW (v15) ====================
window.shareCourse = async function(courseId) {
  try {
    // Ensure course is loaded
    if (!coursesData || coursesData.length === 0) {
      if (typeof loadCourses === 'function') await loadCourses();
    }
    const course = (coursesData || []).find(c => c.id === courseId || c.courseId === courseId);
    if (!course) { showToast('Course not found', 'error'); return; }

    // Fetch slug from server (or use cached if present)
    let slug = course.slug;
    if (!slug) {
      try {
        const r = await fetch('/api/courses/by-slug/' + courseId);
        if (r.ok) { const full = await r.json(); slug = full.slug; }
      } catch (e) {}
    }
    if (!slug) slug = slugify(course.name);

    const url = window.location.origin + '/course/' + slug;

    showShareModal(course, url);
  } catch (e) {
    console.error('[Share] error:', e);
    showToast('Could not share this course', 'error');
  }
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\(([^)]+)\)/g, '$1')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
}

function showShareModal(course, url) {
  if (document.getElementById('shareModal')) document.getElementById('shareModal').remove();

  const modal = document.createElement('div');
  modal.id = 'shareModal';
  modal.className = 'fixed inset-0 bg-black/85 z-[1400] flex items-center justify-center p-4';
  modal.style.backdropFilter = 'blur(6px)';

  const shareText = encodeURIComponent(`Check out "${course.name}" on obliXel Academy 🎓`);
  const urlEnc = encodeURIComponent(url);

  modal.innerHTML = `
    <div class="glass rounded-3xl w-full max-w-md overflow-hidden" style="background: #131320; border: 1px solid #35354d;">
      <div class="flex justify-between items-center px-6 py-4" style="border-bottom: 1px solid #26263a;">
        <div>
          <div style="font-size:11px;color:#71717a;text-transform:uppercase;letter-spacing:.6px;font-weight:700;">Share this course</div>
          <div style="font-size:15px;font-weight:600;margin-top:2px;">${escapeHtml(course.name)}</div>
        </div>
        <button onclick="document.getElementById('shareModal').remove()" class="text-gray-400 hover:text-white text-2xl" style="line-height:1;">×</button>
      </div>

      <div class="p-6">
        <div style="padding:12px 14px;background:#1c1c2e;border:1px solid #26263a;border-radius:10px;display:flex;align-items:center;gap:10px;margin-bottom:16px;">
          <i class="fa-solid fa-link" style="color:#a78bfa;font-size:13px;"></i>
          <div style="flex:1;min-width:0;font-family:monospace;font-size:12px;color:#a1a1aa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(url)}</div>
          <button id="shareCopyBtn" style="background:#8b5cf6;border:none;color:#fff;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">
            <i class="fa-solid fa-copy" style="margin-right:4px;"></i>Copy
          </button>
        </div>

        <div style="font-size:11px;color:#71717a;text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin-bottom:10px;">Share to</div>

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
          <button onclick="window.open('https://wa.me/?text=${shareText}%20${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-brands fa-whatsapp" style="font-size:20px;color:#25D366;"></i>WhatsApp
          </button>
          <button onclick="window.open('mailto:?subject=${shareText}&body=${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-solid fa-envelope" style="font-size:20px;color:#a78bfa;"></i>Email
          </button>
          <button onclick="window.open('https://twitter.com/intent/tweet?url=${urlEnc}&text=${shareText}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-brands fa-x-twitter" style="font-size:20px;color:#fff;"></i>Twitter
          </button>
          <button onclick="window.open('https://www.facebook.com/sharer/sharer.php?u=${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-brands fa-facebook" style="font-size:20px;color:#1877F2;"></i>Facebook
          </button>
          <button onclick="window.open('https://www.linkedin.com/sharing/share-offsite/?url=${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-brands fa-linkedin" style="font-size:20px;color:#0A66C2;"></i>LinkedIn
          </button>
          <button onclick="window.open('sms:?body=${shareText}%20${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-solid fa-comment-sms" style="font-size:20px;color:#a78bfa;"></i>SMS
          </button>
          <button id="shareNativeBtn" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-solid fa-share" style="font-size:20px;color:#a78bfa;"></i>More
          </button>
          <button onclick="window.open('https://api.whatsapp.com/send?text=${shareText}%20${urlEnc}','_blank')" style="background:#1c1c2e;border:1px solid #26263a;border-radius:10px;padding:14px 8px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;font-weight:600;font-family:inherit;">
            <i class="fa-solid fa-qrcode" style="font-size:20px;color:#a78bfa;"></i>QR
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Copy button
  document.getElementById('shareCopyBtn').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      const btn = document.getElementById('shareCopyBtn');
      btn.innerHTML = '<i class="fa-solid fa-check" style="margin-right:4px;"></i>Copied';
      btn.style.background = '#10b981';
      setTimeout(() => {
        btn.innerHTML = '<i class="fa-solid fa-copy" style="margin-right:4px;"></i>Copy';
        btn.style.background = '#8b5cf6';
      }, 2000);
      if (typeof showToast === 'function') showToast('Link copied!', 'success');
    } catch (e) {
      showToast('Could not copy', 'error');
    }
  };

  // Native share
  const nativeBtn = document.getElementById('shareNativeBtn');
  if (navigator.share) {
    nativeBtn.onclick = async () => {
      try {
        await navigator.share({
          title: course.name,
          text: 'Check out this course on obliXel Academy',
          url: url
        });
      } catch (e) {}
    };
  } else {
    nativeBtn.style.opacity = '0.5';
    nativeBtn.onclick = () => showToast('Not supported on this device', 'info');
  }

  // Click backdrop to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

window.showShareModal = showShareModal;

// ==================== ADMIN: GRANT / REVOKE EXAM ACCESS (v16) ====================
window.showGrantExamAccessModal = async function(user) {
  // Remove any existing modal
  var existing = document.getElementById('grantExamAccessModal');
  if (existing) existing.remove();

  // Loading placeholder
  var h = '<div id="grantExamAccessModal" class="fixed inset-0 bg-black/85 z-[1400] flex items-center justify-center p-4" style="backdrop-filter:blur(6px);">';
  h += '<div class="admin-panel" style="max-width:560px;width:100%;margin:0;max-height:85vh;overflow-y:auto;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">';
  h += '<div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-key"></i> Grant / Revoke Exam Access</div>';
  h += '<button class="admin-icon-btn" onclick="document.getElementById(\'grantExamAccessModal\').remove()"><i class="fa-solid fa-xmark"></i></button>';
  h += '</div>';
  h += '<p style="font-size:12.5px;color:var(--a-meta);margin-bottom:14px;">Manually unlock or lock the final exam for a user. Use for cash payments, support tickets, or troubleshooting.</p>';
  h += '<div style="padding:12px;background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.3);border-radius:10px;margin-bottom:14px;font-size:13px;">';
  h += '<div><strong style="color:var(--a-text);">' + escapeHtml(user.name || '') + '</strong></div>';
  h += '<div style="color:var(--a-meta);">' + escapeHtml(user.email || '') + '</div>';
  h += '</div>';
  h += '<div id="grantExamContent" style="font-size:13px;color:var(--a-meta);">Loading enrollments...</div>';
  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  // Fetch user's enrollments
  try {
    var token = localStorage.getItem('auth_token');
    var uid = user.id || (user._id ? String(user._id) : '');
    var res = await fetch('/api/admin/users/' + uid + '/enrollments', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    var data = await res.json();
    var enrollments = data.enrollments || [];

    var content = document.getElementById('grantExamContent');

    if (enrollments.length === 0) {
      content.innerHTML = '<div style="padding:20px;text-align:center;background:var(--a-elevated);border-radius:10px;"><i class="fa-solid fa-inbox" style="font-size:24px;color:var(--a-muted);display:block;margin-bottom:8px;"></i><p>User has no enrollments yet.</p></div>';
      return;
    }

    var inner = '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">Select course</label><select id="grantExamCourse" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;height:40px;">';
    enrollments.forEach(function(e, idx) {
      var status = e.examFeePaid ? '✅ Exam Paid' : '❌ Exam Locked';
      inner += '<option value="' + e.courseId + '" data-paid="' + (e.examFeePaid ? 'true' : 'false') + '">' + escapeHtml(e.courseName || e.courseId) + ' — ' + status + '</option>';
    });
    inner += '</select></div>';

    inner += '<div style="padding:12px;background:var(--a-elevated);border-radius:10px;margin-bottom:14px;">';
    inner += '<div style="font-size:12px;color:var(--a-muted);margin-bottom:4px;">Current status</div>';
    inner += '<div id="grantExamStatus" style="font-size:16px;font-weight:700;">—</div>';
    inner += '</div>';

    inner += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">Reason (audit log)</label><input id="grantExamReason" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;height:40px;" placeholder="e.g., Cash payment received" autocomplete="off"></div>';

    inner += '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">';
    inner += '<button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'grantExamAccessModal\').remove()">Cancel</button>';
    inner += '<button class="admin-btn admin-btn-danger" id="revokeExamBtn"><i class="fa-solid fa-lock"></i> Revoke Exam Access</button>';
    inner += '<button class="admin-btn" id="grantExamBtn"><i class="fa-solid fa-key"></i> Grant Exam Access</button>';
    inner += '</div>';

    content.innerHTML = inner;

    function refreshStatus() {
      var sel = document.getElementById('grantExamCourse');
      var opt = sel.options[sel.selectedIndex];
      var paid = opt.getAttribute('data-paid') === 'true';
      var statusEl = document.getElementById('grantExamStatus');
      statusEl.textContent = paid ? '✅ Exam access UNLOCKED' : '❌ Exam access LOCKED';
      statusEl.style.color = paid ? 'var(--a-success)' : 'var(--a-danger)';
    }
    refreshStatus();
    document.getElementById('grantExamCourse').addEventListener('change', refreshStatus);

    document.getElementById('grantExamBtn').addEventListener('click', function() {
      grantOrRevokeExamAccess(user, 'grant');
    });
    document.getElementById('revokeExamBtn').addEventListener('click', function() {
      grantOrRevokeExamAccess(user, 'revoke');
    });

  } catch (e) {
    document.getElementById('grantExamContent').innerHTML = '<p style="color:var(--a-danger)">Failed to load: ' + e.message + '</p>';
  }
};

// ==================== ADMIN: CLEAR RETAKE FEE MODAL ====================
async function showClearRetakeModal(user) {
  try {
    var uid = user.id || user._id;
    var token = localStorage.getItem('auth_token');
    var res = await fetch('/api/admin/users/' + uid + '/enrollments', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    var data = await res.json();
    var enrollments = data.enrollments || data || [];

    // Filter to only enrollments with a retake fee
    var eligible = enrollments.filter(function(e) { return e.retakeFeeRequired || e.status === 'failed'; });

    var h = '<div id="clearRetakeModal" class="fixed inset-0 bg-black/80 z-[1300] flex items-center justify-center p-4" style="backdrop-filter:blur(4px);" onclick="if(event.target===this)this.remove()">';
    h += '<div class="admin-panel" style="max-width:560px;width:100%;margin:0;max-height:90vh;overflow-y:auto;" onclick="event.stopPropagation()">';
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-broom"></i> Clear Retake Fee</div><button class="admin-icon-btn" onclick="document.getElementById(\'clearRetakeModal\').remove()"><i class="fa-solid fa-xmark"></i></button></div>';

    // Info
    h += '<div style="padding:10px 12px;background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.25);border-radius:8px;margin-bottom:14px;font-size:12px;color:var(--a-meta);">';
    h += '<div><strong style="color:var(--a-text);">' + escapeHtml(user.name || '') + '</strong></div>';
    h += '<div>' + escapeHtml(user.email || '') + '</div>';
    h += '</div>';

    if (eligible.length === 0) {
      h += '<p style="padding:16px;color:var(--a-muted);font-size:13px;">No enrollments with retake fees found for this user.</p>';
      h += '<div style="display:flex;justify-content:flex-end;"><button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'clearRetakeModal\').remove()">Close</button></div>';
    } else {
      // Course dropdown
      h += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">Course</label>';
      h += '<select id="clearRetakeCourse" class="admin-search" style="width:100%;margin-top:6px;height:40px;">';
      eligible.forEach(function(e) {
        h += '<option value="' + e.courseId + '">' + escapeHtml(e.courseName || e.courseId) + ' — status: ' + e.status + '</option>';
      });
      h += '</select></div>';

      // Reason
      h += '<div style="margin-bottom:14px;"><label style="font-size:11px;color:var(--a-muted);text-transform:uppercase;font-weight:700;letter-spacing:.5px;">Reason (audit log)</label>';
      h += '<input id="clearRetakeReason" class="admin-search" style="padding-left:12px;width:100%;margin-top:6px;height:40px;" placeholder="e.g., Goodwill retake" autocomplete="off"></div>';

      // Buttons
      h += '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">';
      h += '<button class="admin-btn admin-btn-ghost" onclick="document.getElementById(\'clearRetakeModal\').remove()">Cancel</button>';
      h += '<button class="admin-btn" id="clearRetakeBtn"><i class="fa-solid fa-broom"></i> Clear Retake Fee</button>';
      h += '</div>';
    }

    h += '</div></div>';

    document.body.insertAdjacentHTML('beforeend', h);

    var btn = document.getElementById('clearRetakeBtn');
    if (btn) {
      btn.addEventListener('click', async function() {
        var courseId = document.getElementById('clearRetakeCourse').value;
        var reason = document.getElementById('clearRetakeReason').value.trim();
        btn.disabled = true;
        var orig = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

        try {
          var r = await fetch('/api/admin/users/' + uid + '/clear-retake-fee', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
            body: JSON.stringify({ courseId: courseId, reason: reason })
          });
          var result = await r.json();
          if (!r.ok) throw new Error(result.error || 'Failed');
          showToast(result.message || 'Retake fee cleared', 'success');
          document.getElementById('clearRetakeModal').remove();
          renderAdmin();
        } catch (err) {
          btn.disabled = false;
          btn.innerHTML = orig;
          showToast('Failed: ' + err.message, 'error');
        }
      });
    }
  } catch (e) {
    console.error('showClearRetakeModal error:', e);
    showToast('Failed to open modal: ' + e.message, 'error');
  }
}
window.showClearRetakeModal = showClearRetakeModal;
async function grantOrRevokeExamAccess(user, action) {
  var courseId = document.getElementById('grantExamCourse').value;
  var reason = document.getElementById('grantExamReason').value.trim();

  if (!courseId) { showToast('Select a course', 'error'); return; }

  var btn = document.getElementById(action === 'grant' ? 'grantExamBtn' : 'revokeExamBtn');
  btn.disabled = true;
  var origText = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

  try {
    var token = localStorage.getItem('auth_token');
    var endpoint = action === 'grant' ? 'grant-exam-access' : 'revoke-exam-access';
    var uid = user.id || (user._id ? String(user._id) : '');
    var res = await fetch('/api/admin/users/' + uid + '/' + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ courseId: courseId, reason: reason })
    });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');

    showToast(data.message || (action === 'grant' ? 'Exam access granted' : 'Exam access revoked'), 'success');
    document.getElementById('grantExamAccessModal').remove();
    renderAdmin();
  } catch (e) {
    btn.disabled = false;
    btn.innerHTML = origText;
    showToast('Failed: ' + e.message, 'error');
  }
}
window.grantOrRevokeExamAccess = grantOrRevokeExamAccess;
// ==================== ADMIN: VIEW EXAM HISTORY (v16) ====================
window.showExamHistoryModal = async function(user) {
  var existing = document.getElementById('examHistoryModal');
  if (existing) existing.remove();

  var h = '<div id="examHistoryModal" class="fixed inset-0 bg-black/85 z-[1400] flex items-center justify-center p-4" style="backdrop-filter:blur(6px);">';
  h += '<div class="admin-panel" style="max-width:780px;width:100%;margin:0;max-height:90vh;overflow-y:auto;">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;position:sticky;top:0;background:var(--a-panel);padding-bottom:12px;border-bottom:1px solid var(--a-border);z-index:2;">';
  h += '<div class="admin-panel-title" style="margin:0;"><i class="fa-solid fa-list-check"></i> Exam History — ' + escapeHtml(user.name || user.email) + '</div>';
  h += '<button class="admin-icon-btn" onclick="document.getElementById(\'examHistoryModal\').remove()"><i class="fa-solid fa-xmark"></i></button>';
  h += '</div>';
  h += '<div id="examHistoryContent" style="font-size:13px;color:var(--a-meta);">Loading exam history...</div>';
  h += '</div></div>';
  document.body.insertAdjacentHTML('beforeend', h);

  try {
    var token = localStorage.getItem('auth_token');
    var uid = user.id || (user._id ? String(user._id) : '');
    var res = await fetch('/api/admin/users/' + uid + '/exam-history', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    var data = await res.json();
    var attempts = data.attempts || [];
    var content = document.getElementById('examHistoryContent');

    if (attempts.length === 0) {
      content.innerHTML = '<div style="padding:32px;text-align:center;background:var(--a-elevated);border-radius:10px;"><i class="fa-solid fa-inbox" style="font-size:32px;color:var(--a-muted);display:block;margin-bottom:10px;"></i><p>No exam attempts recorded for this user.</p></div>';
      return;
    }

    var inner = '<div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap;">';
    inner += '<div class="admin-kpi" style="flex:1;min-width:120px;"><div class="admin-kpi-label">Total attempts</div><div class="admin-kpi-value">' + attempts.length + '</div></div>';
    var passedCount = attempts.filter(function(a){return a.passed;}).length;
    var failedCount = attempts.length - passedCount;
    inner += '<div class="admin-kpi" style="flex:1;min-width:120px;"><div class="admin-kpi-label">Passed</div><div class="admin-kpi-value" style="color:var(--a-success);">' + passedCount + '</div></div>';
    inner += '<div class="admin-kpi" style="flex:1;min-width:120px;"><div class="admin-kpi-label">Failed</div><div class="admin-kpi-value" style="color:var(--a-danger);">' + failedCount + '</div></div>';
    inner += '</div>';

    attempts.forEach(function(a, i) {
      var dateStr = a.completedAt ? new Date(a.completedAt).toLocaleString() : '—';
      var statusColor = a.passed ? 'var(--a-success)' : 'var(--a-danger)';
      var statusText = a.passed ? 'PASSED' : 'FAILED';

      inner += '<div style="background:var(--a-panel);border:1px solid var(--a-border);border-radius:10px;padding:14px;margin-bottom:12px;">';

      // Header
      inner += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">';
      inner += '<div><strong style="color:var(--a-text);font-size:14px;">' + escapeHtml(a.courseName) + '</strong>';
      inner += '<div style="font-size:11px;color:var(--a-muted);margin-top:2px;">Attempt #' + (attempts.length - i) + ' · ' + dateStr + '</div></div>';
      inner += '<span style="padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:' + (a.passed ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)') + ';color:' + statusColor + ';">' + statusText + '</span>';
      inner += '</div>';

      // Stats
      inner += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;margin-bottom:12px;">';
      inner += '<div style="padding:8px;background:var(--a-elevated);border-radius:8px;"><div style="font-size:10px;color:var(--a-muted);text-transform:uppercase;font-weight:700;">Score</div><div style="font-size:16px;font-weight:700;color:' + statusColor + ';">' + a.score + '%</div></div>';
      inner += '<div style="padding:8px;background:var(--a-elevated);border-radius:8px;"><div style="font-size:10px;color:var(--a-muted);text-transform:uppercase;font-weight:700;">Correct</div><div style="font-size:16px;font-weight:700;color:var(--a-text);">' + a.correctCount + '/' + a.totalQuestions + '</div></div>';
      inner += '<div style="padding:8px;background:var(--a-elevated);border-radius:8px;"><div style="font-size:10px;color:var(--a-muted);text-transform:uppercase;font-weight:700;">Time</div><div style="font-size:16px;font-weight:700;color:var(--a-text);">' + Math.floor((a.timeSpent || 0) / 60) + 'm ' + ((a.timeSpent || 0) % 60) + 's</div></div>';
      if (a.ipAddress) {
        inner += '<div style="padding:8px;background:var(--a-elevated);border-radius:8px;"><div style="font-size:10px;color:var(--a-muted);text-transform:uppercase;font-weight:700;">IP</div><div style="font-size:11px;font-weight:600;color:var(--a-text);font-family:monospace;">' + escapeHtml(a.ipAddress) + '</div></div>';
      }
      inner += '</div>';

      // Questions toggle
      if (a.questions && a.questions.length > 0) {
        var qid = 'questions-' + i;
        inner += '<button onclick="var el=document.getElementById(\'' + qid + '\'); el.style.display = el.style.display === \'none\' ? \'block\' : \'none\';" style="background:var(--a-elevated);border:1px solid var(--a-border);color:var(--a-text);padding:8px 14px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;margin-bottom:8px;"><i class="fa-solid fa-list"></i> Show all answers (' + a.questions.length + ' questions)</button>';
        inner += '<div id="' + qid + '" style="display:none;max-height:400px;overflow-y:auto;background:var(--a-elevated);border-radius:8px;padding:12px;">';

        a.questions.forEach(function(q, qIdx) {
          var qcolor = q.isCorrect ? 'var(--a-success)' : 'var(--a-danger)';
          var qicon = q.isCorrect ? '✅' : '❌';
          inner += '<div style="padding:10px 0;border-bottom:1px solid var(--a-border);">';
          inner += '<div style="font-size:12.5px;font-weight:600;color:var(--a-text);margin-bottom:6px;">' + qicon + ' Q' + (qIdx + 1) + '. ' + escapeHtml(q.text || 'Question') + '</div>';
          if (q.options && q.options.length > 0) {
            inner += '<div style="font-size:11px;color:var(--a-muted);margin-left:20px;">';
            var correctOpt = q.options[q.correct] || '—';
            var userOpt = (q.userAnswer >= 0 && q.userAnswer < q.options.length) ? q.options[q.userAnswer] : '(not answered)';
            inner += '<div style="color:var(--a-success);margin-bottom:2px;">✓ Correct: ' + escapeHtml(correctOpt) + '</div>';
            inner += '<div style="color:' + qcolor + ';">✗ Chose: ' + escapeHtml(userOpt) + '</div>';
            inner += '</div>';
          }
          inner += '</div>';
        });

        inner += '</div>';
      }

      inner += '</div>';
    });

    content.innerHTML = inner;

  } catch (e) {
    document.getElementById('examHistoryContent').innerHTML = '<p style="color:var(--a-danger)">Failed to load: ' + e.message + '</p>';
  }
};
// ==================== BOOT / INIT (restored) ====================
async function __obliXelBoot__() {
  try {
    console.log('🚀 obliXel Academy v13.0 - Booting...');
    
    // 0. Check Auth Session
    try {
      const token = localStorage.getItem('auth_token');
      if (token) {
        const me = await apiRequest('/auth/me');
        currentUser = me.user;
        console.log('✅ User session restored:', currentUser.email);
      }
    } catch (e) {
      console.log('ℹ️ No active session or token expired');
      currentUser = null;
      localStorage.removeItem('auth_token');
    }
    updateAuthUI();
    // HARD GUARANTEE: Force admin links visible
      // Add admin tab only if user is admin
  var isAdmin = currentUser && (currentUser.role === 'admin' || currentUser.isMainAdmin);
  if (isAdmin) {
      setTimeout(function() {
        var al = document.getElementById('admin-nav-link');
        var alm = document.getElementById('admin-nav-link-mobile');
        if (al) { al.classList.remove('hidden'); al.style.setProperty('display', 'flex', 'important'); }
        if (alm) { alm.classList.remove('hidden'); alm.style.setProperty('display', 'block', 'important'); }
        console.log('✅ Admin links forcibly shown');
      }, 100);
    }

    // 1. Load courses from API
    try {
      await loadCourses();
      console.log('✅ Loaded ' + coursesData.length + ' courses');
    } catch (e) {
      console.warn('⚠️  Course load failed:', e.message);
    }
    
    // Load library books
    try {
      const libRes = await fetch('/api/library');
      const libData = await libRes.json();
      libraryBooksData = libData.books || [];
      console.log('✅ Loaded ' + libraryBooksData.length + ' library books');
    } catch (e) {
      console.warn('⚠️  Library load failed:', e.message);
      libraryBooksData = [];
    }
    
    // 2. Render landing page
    if (typeof renderLandingPage === 'function') {
      renderLandingPage();
      console.log('✅ Landing page rendered');
      
      // Attach library CTA listener
      setTimeout(function() {
        var libBtn = document.getElementById('exploreLibraryBtn');
        if (libBtn && !libBtn._wired) {
          libBtn._wired = true;
          libBtn.addEventListener('click', function() { window.renderPage('library'); });
        }
      }, 100);
    } else {
      console.error('❌ renderLandingPage not defined');
    }
    
    // 3. Init AOS animations if available
    try {
      if (window.AOS && typeof window.AOS.init === 'function') {
        window.AOS.init({ duration: 700, once: true });
      }
    } catch (e) {}
    
    console.log('🎉 ALL FEATURES READY');
  } catch (e) {
    console.error('❌ Boot failed:', e.message);
    console.error('Stack:', e.stack);
  }
}

if (document.readyState === 'loading') {
  
// ==================== FULL PAGE SKELETON BOOT ====================
document.addEventListener('DOMContentLoaded', function() {
  // __fakeHeroDisabled__ - NO fake hero. Real landing renders straight away. Skeleton only inside sections.
  return;
  // --- OLD FAKE HERO CODE DISABLED BELOW ---
  // __skeletonBootGuarded__ - logged in? NEVER inject hero skeleton
  if (localStorage.getItem('auth_token')) {
    var r = document.getElementById('app-root');
    if (r) r.innerHTML = '<div style="position:fixed;inset:0;z-index:100000;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;margin:0;padding:0;padding-bottom:80px;box-sizing:border-box;text-align:center;"><div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.2);border-top-color:#a855f7;border-radius:50%;animation:spin 0.8s linear infinite;"></div><div style="color:#94a3b8;font-size:14px;text-align:center;width:100%;">Loading your dashboard...</div></div>';
    return;
  }
  var root = document.getElementById('app-root');
  if (root && root.innerHTML.trim() === '') {
    // LOGGED IN? Never show hero skeleton - show dark dashboard loader
    if (localStorage.getItem('auth_token') || window.__isLoggedInBoot) {
      root.innerHTML = '';
      document.body.classList.remove('landing-mode');
      document.documentElement.style.setProperty('background', '#0f172a', 'important');
      return;
    }
    if(false) root.innerHTML = "\n<div id=\"initialWhiteSkeleton\" style=\"background:#FFFFFF; width:100vw; min-height:100vh; margin:0; padding:0; overflow-x:hidden;\">\n  <style>\n    #mainNavbar { background: #FFFFFF !important; border-bottom: 1px solid #E5E7EB !important; }\n    #mainNavbar *, #mainNavbar a, #mainNavbar span, #mainNavbar button { color: #1C1D1F !important; }\n    #navbarLogo { display: flex !important; }\n  </style>\n\n  <!-- REAL HERO SECTION -->\n  <div style=\"width:100vw; min-height:80vh; background:linear-gradient(135deg, #0f172a 0%, #1e293b 100%); display:flex; align-items:center; padding-top: 80px;\">\n    <div style=\"max-width:1280px; margin:0 auto; width:100%; padding:0 24px;\">\n      <p style=\"color:#22d3ee; text-transform:uppercase; letter-spacing:6px; font-size:14px; margin-bottom:24px;\">Future Of Professional Certification</p>\n      <h1 style=\"color:#FFFFFF; font-size:64px; font-weight:900; line-height:1.1; margin-bottom:24px;\">Build Your <span style=\"background:linear-gradient(90deg, #7c3aed, #06b6d4); -webkit-background-clip:text; -webkit-text-fill-color:transparent;\">Global Skills</span></h1>\n      <p style=\"color:#e2e8f0; font-size:18px; margin-bottom:40px; max-width:600px;\">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>\n      <div style=\"display:flex; gap:16px; margin-bottom:48px;\">\n        <button style=\"background:linear-gradient(90deg, #7c3aed, #06b6d4); color:#FFFFFF; padding:14px 32px; border-radius:16px; font-weight:700; border:none; cursor:pointer;\">Start Learning</button>\n        <button style=\"background:#FFFFFF; color:#1C1D1F; padding:14px 32px; border-radius:16px; font-weight:700; border:none; cursor:pointer;\">Explore</button>\n      </div>\n      <div style=\"display:grid; grid-template-columns: repeat(4, 1fr); gap:32px; max-width:600px;\">\n        <div><h2 style=\"color:#22d3ee; font-size:32px; margin:0;\">42,000+</h2><p style=\"color:#94a3b8; font-size:14px; margin:0;\">Students</p></div>\n        <div><h2 style=\"color:#22d3ee; font-size:32px; margin:0;\">200+</h2><p style=\"color:#94a3b8; font-size:14px; margin:0;\">Certifications</p></div>\n        <div><h2 style=\"color:#22d3ee; font-size:32px; margin:0;\">98%</h2><p style=\"color:#94a3b8; font-size:14px; margin:0;\">Success</p></div>\n        <div><h2 style=\"color:#22d3ee; font-size:32px; margin:0;\">40+</h2><p style=\"color:#94a3b8; font-size:14px; margin:0;\">Countries</p></div>\n      </div>\n    </div>\n  </div>\n\n  <!-- REAL AI SECTION -->\n  <div style=\"max-width:1280px; margin:0 auto; padding:64px 24px;\">\n    <div style=\"background:#F7F9FA; border:1px solid #E5E7EB; border-radius:24px; padding:40px;\">\n      <h2 style=\"color:#1C1D1F; font-size:36px; font-weight:800; margin-top:0;\">Reimagine your career<br>in the AI era</h2>\n      <p style=\"color:#6A6F73; font-size:16px; margin-bottom:24px;\">Future-proof your skills with obliXel Academy. Get certified in weeks, not months. Learn from industry experts and practice with real-world labs.</p>\n      <div style=\"display:flex; flex-wrap:wrap; gap:16px; margin-bottom:24px;\">\n        <div style=\"color:#1C1D1F; font-size:16px;\">✅ Learn AI and emerging tech</div>\n        <div style=\"color:#1C1D1F; font-size:16px;\">✅ Prep for industry certifications</div>\n        <div style=\"color:#1C1D1F; font-size:16px;\">✅ Practice with hands-on labs</div>\n        <div style=\"color:#1C1D1F; font-size:16px;\">✅ Advance your career</div>\n      </div>\n      <a href=\"#certifications\" style=\"color:#7c3aed; font-weight:700; text-decoration:none; font-size:18px;\">Explore Certifications →</a>\n      <p style=\"color:#6A6F73; font-size:14px; margin-top:12px;\">Starting at $15 per certification</p>\n    </div>\n  </div>\n\n  <!-- SKELETON COURSES SECTION -->\n  <div style=\"max-width:1280px; margin:0 auto; padding: 0 24px 64px 24px;\">\n    <div style=\"text-align:center; margin-bottom:48px;\">\n      <h2 style=\"color:#1C1D1F; font-size:36px; font-weight:800; margin:0;\">Featured <span style=\"color:#7c3aed;\">Certifications</span></h2>\n      <p style=\"color:#6A6F73; font-size:16px; margin-top:8px;\">Industry-recognized credentials</p>\n    </div>\n    <div class=\"skeleton-white-grid\" style=\"display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap:32px;\">\n      <div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:200px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div><div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:200px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div><div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:200px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div>\n    </div>\n  </div>\n\n  <!-- SKELETON LIBRARY SECTION -->\n  <div style=\"max-width:1280px; margin:0 auto; padding: 0 24px 64px 24px;\">\n    <div style=\"text-align:center; margin-bottom:48px;\">\n      <h2 style=\"color:#1C1D1F; font-size:36px; font-weight:800; margin:0;\">📚 The obliXel Library</h2>\n      <p style=\"color:#6A6F73; font-size:16px; margin-top:8px;\">Read exclusive guides, books, and resources.</p>\n    </div>\n    <div class=\"skeleton-white-grid\" style=\"display:grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap:32px;\">\n      <div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:150px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div><div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:150px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div><div class=\"skeleton-white-card\"><div class=\"skeleton-white-card-img\" style=\"height:150px;\"></div><div class=\"skeleton-white-card-body\" style=\"padding:24px;\"><div class=\"skeleton-white-text lg\" style=\"height:24px; margin-bottom:12px;\"></div><div class=\"skeleton-white-text sm\" style=\"height:16px; margin-bottom:16px; width:70%;\"></div><div class=\"skeleton-white\" style=\"height:20px; width:40%; border-radius:4px;\"></div></div></div>\n    </div>\n  </div>\n</div>\n";
  }
});
// ==============================================================

document.addEventListener('DOMContentLoaded', __obliXelBoot__);
} else {
  // DOM already ready — run immediately
  __obliXelBoot__();
}
// ==================== BULLETPROOF ADMIN USER.ID PATCH ====================
(function() {
  // Wait for all functions to be defined
  setTimeout(function() {
    if (typeof window.showExamHistoryModal === 'function') {
      var origExamHistory = window.showExamHistoryModal;
      window.showExamHistoryModal = function(user) {
        if (user && !user.id && user._id) user.id = String(user._id);
        if (user && !user.id) { console.warn('[PATCH] user has no id or _id:', user); }
        return origExamHistory.call(this, user);
      };
    }
    if (typeof window.showGrantExamAccessModal === 'function') {
      var origGrant = window.showGrantExamAccessModal;
      window.showGrantExamAccessModal = function(user) {
        if (user && !user.id && user._id) user.id = String(user._id);
        return origGrant.call(this, user);
      };
    }
    console.log('✅ [PATCH] Admin modals patched with _id fallback');
  }, 100);
})();// ==================== OBLIXEL LIBRARY PAGE ====================
async function showLibrarySuccessScreen(purchaseId) {
  var root = document.getElementById('app-root');
  root.innerHTML = '<div style="text-align:center;padding:80px 20px;color:#94a3b8;"><div style="display:inline-block;width:40px;height:40px;border:3px solid #007AFF;border-top-color:transparent;border-radius:50%;animation:spin 1s linear infinite;"></div><p style="margin-top:16px;">Loading your purchase...</p></div>';

  try {
    var _su = new URLSearchParams(window.location.search);
    var _shortUrl = _su.get('short_url') || '';
    var _payRef = _su.get('payment_reference') || '';
    var _verifyUrl = '/api/library/purchase/' + purchaseId + '/verify';
    if (_shortUrl || _payRef) {
      var _q = [];
      if (_shortUrl) _q.push('short_url=' + encodeURIComponent(_shortUrl));
      if (_payRef) _q.push('payment_reference=' + encodeURIComponent(_payRef));
      _verifyUrl += '?' + _q.join('&');
    }
    var res = await fetch(_verifyUrl);
    if (!res.ok) throw new Error('Purchase not found');
    var data = await res.json();

    var book = data.book;
    var purchase = data.purchase;

    // If payment is still pending, show a verifying message
    if (!data.paid) {
      var root2 = document.getElementById('app-root');
      root2.innerHTML = '<div style="min-height:100vh;background:#050816;padding:40px 20px;display:flex;align-items:flex-start;justify-content:center;"><div style="max-width:560px;width:100%;text-align:center;"><div style="width:80px;height:80px;margin:0 auto 20px;background:linear-gradient(135deg,#f59e0b,#d97706);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(245,158,11,0.4);font-size:40px;">⏳</div><h1 style="font-size:24px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;">Payment Processing</h1><p style="font-size:15px;color:#94a3b8;margin:0 0 24px 0;line-height:1.5;">' + (data.message || 'We are waiting for confirmation from the payment provider. This usually takes 30 seconds.') + '</p><button onclick="window.location.reload()" style="padding:14px 32px;background:#007AFF;color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer;">🔄 Refresh to Check</button><div style="margin-top:20px;"><a href="/library" style="color:#94a3b8;font-size:13px;text-decoration:none;">← Back to Library</a></div></div></div>';
      return;
    }
    
    // Determine icon based on fileType
    var ICONS=[{name:'This PC',icon:PC,act:'explorer'},{name:'Recycle Bin',icon:BIN,act:'explorer'},{name:'Visual Studio Code',icon:VS,act:'vscode'},{name:'Microsoft Edge',icon:EDGE,act:'edge'},{name:'File Explorer',icon:FOLDER,act:'explorer'},{name:'Settings',icon:SET,act:'settings'},{name:'WhatsApp',icon:WHATS,act:'edge'}];
    var typeLabels = { book: 'Book', template: 'Template', legal: 'Legal Form', pdf: 'PDF' };
    var fileIcon = icons[book.fileType] || '📄';
    var typeLabel = typeLabels[book.fileType] || 'File';
    
    // Get file extension from fileType or fallback
    var fileExt = 'PDF';
    if (book.fileType === 'template') fileExt = 'Template';
    else if (book.fileType === 'legal') fileExt = 'PDF';
    else if (book.fileSize) {
      // Try to guess from size context
      fileExt = 'File';
    }
    
    var fileInfo = typeLabel + ' • ' + (book.fileSize || 'Ready to download');
    
    // Format purchase date
    var purchaseDate = new Date(purchase.createdAt);
    var dateStr = purchaseDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    // Download URL
    var downloadUrl = '/api/library/download/' + book._id + '?token=' + purchase.downloadToken;

    var h = '<div style="min-height:100vh;background:#050816;padding:40px 20px;display:flex;align-items:flex-start;justify-content:center;">';
    h += '<div style="max-width:560px;width:100%;">';

    // SUCCESS ICON + HEADER
    h += '<div style="text-align:center;margin-bottom:32px;">';
    h += '<div style="width:80px;height:80px;margin:0 auto 20px;background:linear-gradient(135deg,#10b981,#059669);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(16,185,129,0.4);">';
    h += '<svg width="40" height="40" fill="none" stroke="white" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>';
    h += '</div>';
    h += '<h1 style="font-size:28px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;letter-spacing:-0.02em;">Payment Successful!</h1>';
    h += '<p style="font-size:15px;color:#94a3b8;margin:0;line-height:1.5;">Your purchase is complete and ready to download.</p>';
    h += '</div>';

    // PRODUCT CARD (WHITE)
    h += '<div style="background:#FFFFFF;border-radius:16px;padding:28px;box-shadow:0 20px 40px -10px rgba(0,0,0,0.4);margin-bottom:20px;">';
    
    // Product header
    h += '<div style="display:flex;align-items:center;gap:16px;padding-bottom:20px;border-bottom:1px solid #E5E7EB;margin-bottom:20px;">';
    h += '<div style="width:64px;height:64px;border-radius:12px;background:#F0F7FF;display:flex;align-items:center;justify-content:center;font-size:32px;flex-shrink:0;">' + fileIcon + '</div>';
    h += '<div style="flex:1;min-width:0;">';
    h += '<div style="font-size:18px;font-weight:800;color:#111827;margin-bottom:4px;line-height:1.3;">' + (book.title || 'Resource') + '</div>';
    h += '<div style="font-size:13px;color:#6B7280;margin-bottom:2px;">' + fileInfo + '</div>';
    h += '<div style="font-size:11px;color:#9CA3AF;">Purchased ' + dateStr + '</div>';
    h += '</div>';
    h += '</div>';

    // DOWNLOAD BUTTON
    h += '<a href="' + downloadUrl + '" style="display:block;width:100%;padding:18px;background:#007AFF;color:#FFFFFF;border-radius:10px;font-size:16px;font-weight:700;text-align:center;text-decoration:none;cursor:pointer;box-sizing:border-box;transition:background 0.2s;" onmouseover="this.style.background=\'#0062CC\'" onmouseout="this.style.background=\'#007AFF\'">';
    h += '<span style="font-size:20px;margin-right:8px;">⬇️</span> Download Now';
    h += '</a>';

    // Trust signal
    h += '<div style="text-align:center;margin-top:16px;font-size:11px;color:#9CA3AF;">🛡️ Secure download • 256-bit SSL encryption</div>';

    h += '</div>';

    // SAVED HINT
    h += '<div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:12px;padding:14px 16px;margin-bottom:20px;display:flex;align-items:center;gap:10px;">';
    h += '<span style="font-size:18px;">📌</span>';
    h += '<span style="font-size:13px;color:#6ee7b7;font-weight:600;">Saved to your Dashboard → My Files</span>';
    h += '</div>';

    // CTAs
    h += '<div style="display:flex;gap:12px;margin-bottom:20px;">';
    h += '<a onclick="window.history.replaceState({}, \'\', \'/library\'); window.renderPage(\'library\');" style="flex:1;padding:14px;background:#1C1D1F;border:1px solid #1C1D1F;color:#FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,0.4);border-radius:10px;text-align:center;text-decoration:none;cursor:pointer;font-size:13px;font-weight:600;">← Back to Library</a>';
    h += '<a onclick="window.history.replaceState({}, \'\', \'/dashboard\'); window.renderPage(\'dashboard\');" style="flex:1;padding:14px;background:#1C1D1F;border:1px solid #1C1D1F;color:#FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,0.4);border-radius:10px;text-align:center;text-decoration:none;cursor:pointer;font-size:13px;font-weight:600;">Dashboard →</a>';
    h += '</div>';

    // SUPPORT LINK
    h += '<div style="text-align:center;font-size:12px;color:#6B7280;padding-top:16px;">';
    h += 'Need help? <a href="https://wa.me/263714587259" target="_blank" style="color:#25D366;text-decoration:none;font-weight:600;">Contact support on WhatsApp</a>';
    h += '</div>';

    h += '</div></div>';
    
    root.innerHTML = h;
    window.scrollTo(0, 0);
  } catch (e) {
    console.error('[Success screen error]', e);
    document.getElementById('app-root').innerHTML = '<div style="max-width:500px;margin:60px auto;padding:32px;background:#FFFFFF;border-radius:16px;text-align:center;box-shadow:0 20px 40px -10px rgba(0,0,0,0.4);"><div style="font-size:48px;margin-bottom:16px;">⚠️</div><h2 style="color:#ef4444;margin:0 0 8px 0;">Purchase Not Found</h2><p style="color:#6B7280;font-size:14px;line-height:1.5;">We couldn\'t load your purchase details. If you paid, please contact support.</p><div style="margin-top:20px;"><a href="/library" style="display:inline-block;padding:12px 24px;background:#007AFF;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">← Back to Library</a></div></div>';
  }
}
async function renderLibraryPage() {
  // FORCE dark theme — remove landing-mode and force dark colors
  document.body.classList.remove('landing-mode');
  
  
  document.documentElement.style.setProperty('background', '#FFFFFF', 'important');
  var _rootForDark = document.getElementById('app-root');
  if (_rootForDark) {
    _rootForDark.style.setProperty('background', '#050816', 'important');
    _rootForDark.style.removeProperty('color');
  }
  document.body.style.removeProperty('background');
  document.body.style.color = '#FFFFFF';
  document.documentElement.style.background = '#050816';
  document.documentElement.style.background = '#050816';
  if (document.getElementById('app-root')) {
    document.getElementById('app-root').style.background = '#050816';
    document.getElementById('app-root').style.minHeight = '100vh';
  }

  // Check for success redirect FIRST, before rendering anything
  var _urlParams = new URLSearchParams(window.location.search);
  if (_urlParams.get('success') === 'true' && _urlParams.get('purchase')) {
    await showLibrarySuccessScreen(_urlParams.get('purchase'));
    return;
  }
  // === HANDLE POST-PAYMENT SUCCESS REDIRECT ===
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('success') === 'true' && urlParams.get('purchase')) {
    await showLibrarySuccessScreen(urlParams.get('purchase'));
    return;
  }
  document.body.classList.remove('landing-mode');
  
  // Fetch user's purchases (if logged in)
if (currentUser && !window._userLibraryPurchases) {
  try {
    const token = localStorage.getItem('auth_token');
    const pRes = await fetch('/api/library/my-purchases', { headers: { Authorization: 'Bearer ' + token } });
    const pData = await pRes.json();
    window._userLibraryPurchases = pData.fileIds || [];
  } catch (e) { window._userLibraryPurchases = []; }
}

  // ALWAYS fetch fresh from API with visible errors
  var rootEl = document.getElementById('app-root');
    rootEl.innerHTML = '<div style="max-width:1280px;margin:0 auto;padding:40px 20px;"><div style="text-align:center;margin-bottom:40px;"><div class="skeleton skeleton-text lg" style="width:400px;max-width:100%;margin:0 auto 12px;"></div><div class="skeleton skeleton-text sm" style="margin:0 auto;"></div></div><div class="skeleton-grid">' + Array(8).fill('<div class="skeleton-card"><div class="skeleton-card-img"></div><div class="skeleton-card-body"><div class="skeleton skeleton-text lg"></div><div class="skeleton skeleton-text sm"></div><div class="skeleton skeleton-text" style="width:40%;margin-top:16px;"></div></div></div>').join('') + '</div></div>';
  
  try {
    console.log('[Library] Fetching /api/library...');
    const res = await fetch('/api/library?t=' + Date.now());
    console.log('[Library] Response status:', res.status);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    console.log('[Library] Got data:', data);
    window.libraryBooksData = (data.books || data || []).filter(function(b) { return b.isActive !== false && b.hidden !== true; });
    console.log('[Library] After filter:', window.libraryBooksData.length, 'books');
    if (window.libraryBooksData.length === 0) {
      throw new Error('API returned 0 books after filtering');
    }
  } catch (e) {
    console.error('[Library] FETCH FAILED:', e);
    if (rootEl) rootEl.innerHTML = '<div style="max-width:500px;margin:60px auto;padding:32px;background:#FFFFFF;border-radius:16px;text-align:center;"><div style="font-size:48px;margin-bottom:16px;">⚠️</div><h2 style="color:#ef4444;margin:0 0 8px 0;">Failed to Load Library</h2><p style="color:#6B7280;font-size:14px;">' + e.message + '</p><button onclick="location.reload() " style="margin-top:20px;padding:12px 24px;background:#007AFF;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">🔄 Retry</button></div>';
    return;
  }

  const books = window.libraryBooksData || [];
  window._activeLibraryTab = window._activeLibraryTab || 'all';

  var h = '<div style="max-width:1280px;margin:0 auto;padding:40px 20px 80px;">';
  
  // BACK BUTTON
  h += '<div style="margin-bottom:24px;">';
  h += '<a onclick="window.__allowLeaveLibrary=true;window.renderPage(currentUser ? \'dashboard\' : \'landing\')" style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;background:#1C1D1F;border:1px solid #1C1D1F;color:#FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,0.4);font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;"><i class="fa-solid fa-arrow-left"></i> Back</a>';
  h += '</div>';

  // HEADER
  h += '<div style="text-align:center;margin-bottom:40px;"><h1 style="font-size:42px;font-weight:900;color:#fff;margin-bottom:12px;">📚 The obliXel Library</h1><p style="font-size:16px;color:#94a3b8;max-width:600px;margin:0 auto;">Exclusive guides, business templates, and legal forms. Built for professionals.</p></div>';
  
  // TABS
  h += '<div style="display:flex;justify-content:center;gap:12px;margin-bottom:32px;flex-wrap:wrap;">';
  const tabs = [
    { id: 'all', label: '📖 All Resources' },
    { id: 'book', label: '📚 Books & Guides' },
    { id: 'template', label: '📁 Business Templates' },
    { id: 'legal', label: '⚖️ Legal Forms' }
  ];
  tabs.forEach(t => {
    var isActive = window._activeLibraryTab === t.id;
    h += '<button onclick="window.switchLibraryTab(\'' + t.id + '\')" style="padding:10px 20px;border-radius:12px;background:' + (isActive ? 'linear-gradient(90deg,#7c3aed,#06b6d4)' : 'rgba(255,255,255,0.05)') + ';border:1px solid ' + (isActive ? 'transparent' : 'rgba(255,255,255,0.1)') + ';color:#fff;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;">' + t.label + '</button>';
  });
  h += '</div>';
  
  // SEARCH
  h += '<div style="display:flex;flex-wrap:wrap;gap:16px;margin-bottom:32px;justify-content:center;">';
  h += '<input id="librarySearch" type="text" placeholder="🔍 Search resources..." style="width:100%;max-width:600px;padding:14px 20px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#fff;font-size:15px;outline:none;" oninput="window.filterLibraryBooks()">';
  h += '</div>';
  
  // GRID
  h += '<div id="libraryGrid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:24px;">';
  h += window.renderLibraryBooks(window.filterLibraryData());
  h += '</div></div>';
  
  var root = document.getElementById('app-root');
  if (root) { root.innerHTML = h; window.scrollTo(0, 0); }
}

window.switchLibraryTab = function(tabId) {
  window._activeLibraryTab = tabId;
  window.renderLibraryPage();
};

window.filterLibraryData = function() {
  var search = (document.getElementById('librarySearch')?.value || '').toLowerCase();
  var tab = window._activeLibraryTab || 'all';
  var all = window.libraryBooksData || [];
  return all.filter(function(b) {
    var matchTab = (tab === 'all' || (b.fileType || 'book') === tab);
    var matchSearch = !search || (b.title || '').toLowerCase().includes(search) || (b.description || '').toLowerCase().includes(search);
    return matchTab && matchSearch;
  });
};

function renderLibraryBooks(books) {
  if (books.length === 0) return '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#94a3b8;"><i class="fa-solid fa-book" style="font-size:48px;opacity:0.3;margin-bottom:16px;"></i><p>No books match your search.</p></div>';
  var h = '';
  books.forEach(function(book) {
    var isFree = book.price === 0;
    var priceTag = isFree ? 'FREE' : '$' + book.price.toFixed(2);
    var priceColor = isFree ? '#10b981' : '#a855f7';
    var cover = book.thumbnailFileId ? ('/api/library/file/' + book.thumbnailFileId) : (book.thumbnail || book.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=70&fit=crop');
    
    h += '<div style="background:#0f172a;border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden;">';
    h += '<div style="height:320px;background-image:url(' + String.fromCharCode(39) + cover + String.fromCharCode(39) + ');background-size:cover;background-position:center;position:relative;">';
    h += '<div style="position:absolute;bottom:0;left:0;right:0;height:100px;background:linear-gradient(transparent, #0f172a);"></div></div>';
    h += '<div style="padding:18px;">';
    h += '<div style="font-size:11px;font-weight:700;color:#a855f7;text-transform:uppercase;margin-bottom:6px;">' + ((book.fileType === 'template' ? '📁' : book.fileType === 'legal' ? '⚖️' : book.fileType === 'pdf' ? '📄' : '📚') + ' ' + (book.fileType || 'Book').charAt(0).toUpperCase() + (book.fileType || 'Book').slice(1) + ' · ' + (book.category || 'General')) + '</div>';
    h += '<div style="font-size:17px;font-weight:800;color:#fff;line-height:1.3;margin-bottom:6px;">' + (book.title || 'Untitled') + '</div>';
    h += '<div style="font-size:12px;color:#94a3b8;margin-bottom:12px;">By ' + (book.author || 'obliXel') + (book.fileSize ? ' · ' + book.fileSize : '') + '</div>';
    h += '<button data-lib-id="' + book._id + '" data-lib-id="' + book._id + '" class="lib-book-btn" style="width:100%;padding:12px;border-radius:10px;background:' + priceColor + ';color:#fff;font-weight:700;font-size:13px;border:none;cursor:pointer;">';
    var isPurchased = (window._userLibraryPurchases || []).indexOf(book._id) !== -1;
    if (isPurchased) { h += '⬇️ Download'; } else if (isFree) { h += '📖 Read Free'; } else { h += '🛒 Buy ' + priceTag; }
    h += '</button></div></div>';
  });
  return h;
}

window.filterLibraryByCat = function(cat) {
  document.querySelectorAll('.lib-cat-btn').forEach(function(b) {
    var isActive = b.getAttribute('data-cat') === cat;
    b.style.background = isActive ? 'linear-gradient(90deg,#7c3aed,#06b6d4)' : 'rgba(255,255,255,0.05)';
    b.style.borderColor = isActive ? 'transparent' : 'rgba(255,255,255,0.1)';
  });
  window._activeLibraryCat = cat;
  window.filterLibraryBooks();
};

window.filterLibraryBooks = function() {
  var searchEl = document.getElementById('librarySearch');
  var search = (searchEl ? searchEl.value : '').toLowerCase();
  var cat = window._activeLibraryCat || 'All';
  var all = window.libraryBooksData || [];
  var filtered = all.filter(function(b) {
    var matchCat = (cat === 'All' || b.category === cat);
    var matchSearch = !search || (b.title || '').toLowerCase().indexOf(search) !== -1 || (b.author || '').toLowerCase().indexOf(search) !== -1;
    return matchCat && matchSearch;
  });
  var grid = document.getElementById('libraryGrid');
  if (grid) grid.innerHTML = window.renderLibraryBooks(filtered);
};

window.renderLibraryPage = renderLibraryPage;
window.renderLibraryBooks = renderLibraryBooks;

// GUEST CHECKOUT MODAL
window.openGuestCheckout = async function(fileId) {
  console.log('🎯 openGuestCheckout called:', fileId);
  var book = (window.libraryBooksData || []).find(function(b) { return b._id === fileId; });
  
  // If not in cache, fetch from backend
  if (!book) {
    console.log('Book not in cache, fetching from /api/library/' + fileId);
    try {
      var res = await fetch('/api/library/' + fileId);
      var data = await res.json();
      if (data.book) {
        book = data.book;
        console.log('✅ Fetched book:', book.title);
      } else {
        throw new Error('Book not found');
      }
    } catch (err) {
      console.error('❌ Fetch failed:', err.message);
      if (typeof showToast === 'function') showToast('Could not load book. Try again.', 'error');
      return;
    }
  }
  
  var isFree = !book.price || book.price === 0;
  var price = isFree ? 0 : book.price;

  var m = '<div id="guestCheckoutModal" style="position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);">';
  m += '<div style="background:#FFFFFF;border-radius:16px;width:100%;max-width:440px;overflow:hidden;box-shadow:0 20px 25px -5px rgba(0,0,0,0.1);font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;">';
  m += '<div style="display:flex;justify-content:flex-end;padding:16px 16px 0 16px;">';
  m += '<button onclick="document.getElementById(\'guestCheckoutModal\').remove()" style="background:none;border:none;cursor:pointer;color:#9CA3AF;padding:4px;"><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg></button>';
  m += '</div>';
  m += '<div style="padding:0 24px 20px 24px;">';
  m += '<div style="font-size:20px;font-weight:700;color:#111827;margin-bottom:4px;">' + (book.title || 'Resource') + '</div>';
  m += '<div style="font-size:14px;color:#6B7280;">' + (book.fileType || 'Template') + ' • Secure Download</div>';
  m += '<div style="height:1px;background:#E5E7EB;margin:20px 0;"></div>';
  m += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">';
  m += '<span style="font-size:15px;color:#374151;">Total</span>';
  m += '<span style="font-size:24px;font-weight:800;color:#111827;">' + (isFree ? 'FREE' : '$' + price.toFixed(2)) + '</span>';
  m += '</div>';
  m += '<div style="height:1px;background:#E5E7EB;margin:20px 0;"></div>';
  m += '<div style="margin-bottom:24px;">';
  m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:8px;">Where should we send your download link?</label>';
  m += '<input id="guestContactInput" type="text" placeholder="Email address or Phone number" style="width:100%;box-sizing:border-box;padding:12px 16px;border:1px solid #D1D5DB;border-radius:8px;font-size:15px;color:#111827;outline:none;" onfocus="this.style.borderColor=\'#007AFF\'" onblur="this.style.borderColor=\'#D1D5DB\'">';
  m += '<div style="font-size:12px;color:#6B7280;margin-top:6px;">e.g., john@example.com or +263771234567</div>';
  m += '</div>';
  if (!isFree) {
    m += '<div style="margin-bottom:24px;">';
    m += '<label style="display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:8px;">Pay With</label>';
    m += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">';
    var methods = [
      { id: 'ecocash', label: 'EcoCash', icon: '📱' },
      { id: 'innbucks', label: 'InnBucks', icon: '🏦' },
      { id: 'visa', label: 'Visa/MC', icon: '💳' },
      { id: 'onemoney', label: 'OneMoney', icon: '📱' }
    ];
    methods.forEach(function(method, i) {
      var isActive = i === 0;
      m += '<div class="pay-method-btn" data-method="' + method.id + '" onclick="window.selectPayMethod(this)" style="padding:10px;border:1px solid ' + (isActive ? '#007AFF' : '#E5E7EB') + ';border-radius:8px;text-align:center;cursor:pointer;background:' + (isActive ? '#F0F7FF' : '#FFFFFF') + ';">';
      m += '<div style="font-size:18px;margin-bottom:2px;">' + method.icon + '</div>';
      m += '<div style="font-size:12px;font-weight:600;color:' + (isActive ? '#007AFF' : '#4B5563') + ';">' + method.label + '</div>';
      m += '</div>';
    });
    m += '</div></div>';
  }
  var btnText = isFree ? '📥 Get Free Download' : '🔒 PAY $' + price.toFixed(2);
  m += '<button onclick="window.processGuestCheckout(\'' + fileId + '\', ' + isFree + ')" id="guestCheckoutBtn" style="width:100%;padding:16px;background:#007AFF;color:#FFFFFF;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer;">' + btnText + '</button>';
  m += '<div style="text-align:center;margin-top:16px;font-size:12px;color:#9CA3AF;">🛡️ 256-bit SSL Encryption • Powered by Linkwa</div>';
  m += '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', m);
};

window.selectPayMethod = function(el) {
  document.querySelectorAll('.pay-method-btn').forEach(function(btn) {
    btn.style.borderColor = '#E5E7EB';
    btn.style.background = '#FFFFFF';
    btn.querySelector('div:last-child').style.color = '#4B5563';
  });
  el.style.borderColor = '#007AFF';
  el.style.background = '#F0F7FF';
  el.querySelector('div:last-child').style.color = '#007AFF';
};
window.processGuestCheckout = async function(fileId, isFree) {
  var contact = document.getElementById('guestContactInput').value.trim();
  if (!contact) { if(typeof showToast==='function') showToast('Please enter your email or phone', 'warning'); return; }
  var isEmail = contact.includes('@');
  var email = isEmail ? contact : contact.replace(/[^0-9]/g, '') + '@guest.oblixel.com';
  var phone = isEmail ? '' : contact;
  var btn = document.getElementById('guestCheckoutBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
  
  try {
    var res = await fetch('/api/library/guest-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, email, phone, name: email.split('@')[0] })
    });
    var data = await res.json();
    
    if (data.error) throw new Error(data.error);
    
    if (data.free) {
      window.location.href = '/api/library/download/' + fileId + '?token=' + data.downloadToken;
      document.getElementById('guestCheckoutModal').remove();
      showToast('Download starting!', 'success');
    } else if (data.paymentUrl) {
      window.location.href = data.paymentUrl; // Redirect to Linkwa
    }
  } catch (e) {
    showToast(e.message, 'error');
    btn.disabled = false;
    btn.innerHTML = isFree ? '📥 Get Free Download' : '🔒 Pay via Linkwa';
  }
};
// ==================== GLOBAL LIBRARY BUY BUTTON LISTENER ====================
document.addEventListener('click', function(e) {
  var target = e.target.closest('[data-lib-id]');
  if (target) {
    e.preventDefault();
    var fileId = target.getAttribute('data-lib-id') || target.getAttribute('data-bookid');
    console.log('🔥 BUY CLICKED. File ID:', fileId);
    
    if (typeof window.openGuestCheckout === 'function') {
      console.log('✅ openGuestCheckout exists. Triggering...');
      window.openGuestCheckout(fileId);
    } else {
      console.error('❌ openGuestCheckout is NOT a function!');
      alert('Checkout system is still loading. Please wait a moment and try again.');
    }
  }
});

// ==================== GLOBAL NAV CLICK DELEGATION ====================
document.addEventListener('click', function(e) {
  var target = e.target.closest('[data-nav]');
  if (!target) return;
  e.preventDefault();
  
  var navTarget = target.getAttribute('data-nav');
  if (navTarget) {
    console.log('🔀 Nav clicked:', navTarget);
    if (typeof window.renderPage === 'function') {
      window.renderPage(navTarget);
    }
  }
});

// ==================== GLOBAL NAV CLICK HANDLER ====================
(function() {
  // Wait for DOM to load
  function attachNavHandlers() {
    // Desktop nav links
    document.querySelectorAll('[data-nav]').forEach(function(el) {
      // Skip if already handled
      if (el._navBound) return;
      el._navBound = true;
      
      el.addEventListener('click', function(e) {
        e.preventDefault();
        var target = this.getAttribute('data-nav');
        if (target) {
          console.log('🔀 Nav clicked:', target);
          if (typeof window.renderPage === 'function') {
            window.renderPage(target);
          }
        }
      });
    });
    
    console.log('✅ Nav handlers attached to', document.querySelectorAll('[data-nav]').length, 'elements');
  }
  
  // Attach immediately if DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachNavHandlers);
  } else {
    attachNavHandlers();
  }
  
  // Also re-attach after any page render (since HTML changes)
  var origRenderPage = window.renderPage;
  if (origRenderPage) {
    window.renderPage = function(page) {
      var result = origRenderPage.apply(this, arguments);
      setTimeout(attachNavHandlers, 100);
      return result;
    };
  }
})();


// ==================== BULLETPROOF NAV CLICK DELEGATION ====================
document.addEventListener('click', function(e) {
  // Check if the clicked element (or its parent) has the data-nav attribute
  var link = e.target.closest('[data-nav]');
  
  if (!link) return;
  
  // Ignore if it's inside the mobile menu and the menu is closed (though it shouldn't be)
  e.preventDefault();
  e.stopPropagation();
  
  var target = link.getAttribute('data-nav');
  console.log('🔀 Nav clicked:', target);
  
  if (target && typeof window.renderPage === 'function') {
    // Close mobile menu if open
    var mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.add('hidden');
    
    window.renderPage(target);
  }
});
console.log('✅ Bulletproof nav delegation attached to document.body');


// ==================== GLOBAL NAV CLICK HANDLER (DELEGATION) ====================
document.addEventListener('click', function(e) {
  // Ignore clicks inside the mobile bottom nav
  if (e.target.closest('#mobileBottomNav') || e.target.closest('#adminMobileNav')) return;
  
  // Handle admin sidebar nav clicks
  var adminNav = e.target.closest('[data-admin-nav]');
  if (adminNav) {
    e.preventDefault();
    e.stopPropagation();
    var tabId = adminNav.getAttribute('data-admin-nav');
    if (typeof window.switchAdminTab === 'function') {
      window.switchAdminTab(tabId);
    }
    return;
  }
  
  // Find the closest clickable element
  var target = e.target.closest('a, button, [data-nav]');
  
  if (!target) return;
  
  var navTarget = target.getAttribute('data-nav');
  var onclickAttr = target.getAttribute('onclick');
  
  // Log for debugging
  console.log('%c[NAV CLICK]', 'color: cyan; font-weight: bold;', {
    element: target.tagName,
    id: target.id,
    dataNav: navTarget,
    onclick: onclickAttr
  });
  
  // If it has a data-nav, handle the routing manually
  if (navTarget) {
    e.preventDefault();
    e.stopPropagation();
    
    // Close mobile menu if open
    var mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.add('hidden');
    
    // Route to the page
    if (typeof window.renderPage === 'function') {
      window.renderPage(navTarget);
    }
    return;
  }
  
}, false);

console.log('%c✅ Global Nav Click Handler Attached', 'color: lime; font-weight: bold;');

window.switchAdminTab = function(tabId) {
  if (typeof _adminState === 'undefined' || !_adminState) {
    console.warn('_adminState not ready');
    return;
  }
  
  console.log('🔄 Switching admin tab to:', tabId);
  _adminState.activeTab = tabId;
  
  // 1. Hide all admin tabs
  document.querySelectorAll('.admin-tab').forEach(function(el) {
    el.classList.remove('active');
  });
  
  // 2. Show the selected tab
  var target = document.querySelector('.admin-tab[data-admin-tab="' + tabId + '"]');
  if (target) {
    target.classList.add('active');
  }
  
  // 3. Update the breadcrumb
  var crumb = document.getElementById('adminCrumbCurrent');
  if (crumb) {
    var labels = {
      overview: 'Overview',
      users: 'Users',
      courses: 'Courses',
      vouchers: 'Vouchers',
      certificates: 'Certificates',
      analytics: 'Analytics',
      settings: 'Settings'
    };
    crumb.textContent = labels[tabId] || 'Admin';
  }
  
  // 4. Update the sidebar active state
  document.querySelectorAll('.admin-nav-item[data-admin-nav]').forEach(function(el) {
    el.classList.remove('active');
    if (el.getAttribute('data-admin-nav') === tabId) {
      el.classList.add('active');
    }
  });
  
  // 5. Update the mobile bottom nav highlight
  if (typeof window.renderAdminMobileNav === 'function') {
    window.renderAdminMobileNav(tabId);
  }
};


// ==================== ADMIN: MANAGE CERTIFICATE STATUS ====================
window.manageCertStatus = async function(certificateId, currentStatus) {
  const statuses = ['active', 'suspended', 'revoked'];
  const selectOptions = statuses.map(s => `<option value="${s}" ${s === (currentStatus || 'active') ? 'selected' : ''}>${s.toUpperCase()}</option>`).join('');

  const html = `
    <div id="certStatusModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(4px);z-index:9999;display:flex;justify-content:center;align-items:center;padding:20px;">
      <div style="background:#161b22;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:24px;max-width:400px;width:100%;">
        <h3 style="margin-top:0;">Manage Certificate</h3>
        <p style="font-size:13px;color:#94a3b8;margin-bottom:20px;">Certificate: ${certificateId}</p>
        
        <label style="font-size:12px;font-weight:700;color:#cbd5e1;text-transform:uppercase;">New Status</label>
        <select id="newCertStatus" style="width:100%;padding:12px;margin-top:6px;border-radius:8px;background:#0d1117;color:#fff;border:1px solid #30363d;">
          ${selectOptions}
        </select>

        <label style="font-size:12px;font-weight:700;color:#cbd5e1;text-transform:uppercase;margin-top:16px;display:block;">Reason (optional)</label>
        <input id="certStatusReason" type="text" placeholder="e.g. Payment dispute" style="width:100%;padding:12px;margin-top:6px;border-radius:8px;background:#0d1117;color:#fff;border:1px solid #30363d;">

        <div style="display:flex;gap:10px;margin-top:24px;">
          <button onclick="document.getElementById('certStatusModal').remove()" style="flex:1;padding:10px;border-radius:8px;border:1px solid #30363d;background:transparent;color:#fff;cursor:pointer;">Cancel</button>
          <button id="saveCertStatusBtn" style="flex:1;padding:10px;border-radius:8px;background:#7c3aed;border:none;color:#fff;font-weight:700;cursor:pointer;">Save</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  document.getElementById('saveCertStatusBtn').addEventListener('click', async function() {
    const newStatus = document.getElementById('newCertStatus').value;
    const reason = document.getElementById('certStatusReason').value;
    const token = localStorage.getItem('auth_token');
    this.disabled = true;
    this.textContent = 'Saving...';

    try {
      const res = await fetch('/api/admin/certificates/' + certificateId + '/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ status: newStatus, reason: reason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast('Certificate marked as ' + newStatus, 'success');
      document.getElementById('certStatusModal').remove();
      if (typeof renderAdmin === 'function') renderAdmin();
    } catch (e) {
      showToast('Failed: ' + e.message, 'error');
      this.disabled = false;
      this.textContent = 'Save';
    }
  });
};
// ==================== FINAL SEARCH FIX (overrides all previous) ====================
window.filterLibraryBooks = function() {
  var searchEl = document.getElementById('librarySearch');
  var rawSearch = searchEl ? searchEl.value : '';
  var search = rawSearch.trim().toLowerCase();
  var tab = window._activeLibraryTab || 'all';
  var all = window.libraryBooksData || [];
  
  console.log('[Search] query:', search, '| tab:', tab, '| total books:', all.length);
  
  var filtered = all.filter(function(b) {
    var fileType = (b.fileType || 'book').toLowerCase();
    var matchTab = (tab === 'all' || fileType === tab);
    
    if (!search) return matchTab;
    
    var title = (b.title || '').toLowerCase();
    var author = (b.author || '').toLowerCase();
    var desc = (b.description || '').toLowerCase();
    var category = (b.category || '').toLowerCase();
    
    var matchSearch = title.indexOf(search) !== -1 || 
                     author.indexOf(search) !== -1 ||
                     desc.indexOf(search) !== -1 ||
                     category.indexOf(search) !== -1;
    
    return matchTab && matchSearch;
  });
  
  console.log('[Search] matched:', filtered.length, 'books');
  
  var grid = document.getElementById('libraryGrid');
  if (!grid) {
    console.error('[Search] libraryGrid not found in DOM');
    return;
  }
  
  // Try both renderers
  if (typeof window.buildLibraryCards === 'function') {
    grid.innerHTML = window.buildLibraryCards(filtered);
  } else if (typeof renderLibraryBooks === 'function') {
    grid.innerHTML = renderLibraryBooks(filtered);
  } else if (typeof window.renderLibraryBooks === 'function') {
    grid.innerHTML = window.renderLibraryBooks(filtered);
  } else {
    console.error('[Search] No card renderer found');
  }
};
// ==================== FINAL TAB FIX ====================
window.switchLibraryTab = function(tabId) {
  console.log('[Tab] Switching to:', tabId);
  window._activeLibraryTab = tabId;
  
  var all = window.libraryBooksData || [];
  var filtered = all.filter(function(b) {
    var fileType = (b.fileType || 'book').toLowerCase();
    return tabId === 'all' || fileType === tabId;
  });
  
  console.log('[Tab] Filtered:', filtered.length, 'books for tab:', tabId);
  
  // Update active pill styling
  document.querySelectorAll('[onclick*="switchLibraryTab"]').forEach(function(btn) {
    var isActive = btn.getAttribute('onclick').includes("'" + tabId + "'");
    btn.style.background = isActive ? 'linear-gradient(90deg,#7c3aed,#06b6d4)' : 'rgba(255,255,255,0.05)';
    btn.style.borderColor = isActive ? 'transparent' : 'rgba(255,255,255,0.1)';
  });
  
  var grid = document.getElementById('libraryGrid');
  if (grid) {
    if (typeof window.buildLibraryCards === 'function') {
      grid.innerHTML = window.buildLibraryCards(filtered);
    } else if (typeof renderLibraryBooks === 'function') {
      grid.innerHTML = renderLibraryBooks(filtered);
    }
  }
};
















// ==================== FINAL AI CHAT FIX ====================
(function() {
  var style = document.createElement('style');
  style.id = 'final-ai-chat-fix';
  style.textContent = 
    /* Force the AI chat widget background */
    '#aiChatWidget, .ai-chat-widget, [class*="ai-chat"] { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.2) !important; }' +
    
    /* Force ALL text to be white by default (for the header, input, etc.) */
    '#aiChatWidget *, .ai-chat-widget *, [class*="ai-chat"] * { color: #f3f4f6 !important; text-shadow: none !important; }' +
    
    /* BUT force message bubbles (the white boxes) to have black text */
    '#aiChatWidget .message, #aiChatWidget [class*="message"], #aiChatWidget .message-content, #aiChatWidget .bg-white, #aiChatWidget .bg-gray-100, #aiChatWidget .prose, #aiChatWidget .ai-response, #aiChatWidget .bot-message, #aiChatWidget .assistant-message {' +
    '  background-color: #FFFFFF !important;' +
    '  color: #1C1D1F !important;' +
    '  border: 1px solid #E5E7EB !important;' +
    '  border-radius: 12px !important;' +
    '}' +
    
    /* Force ALL children inside the message bubble to be black */
    '#aiChatWidget .message *, #aiChatWidget [class*="message"] *, #aiChatWidget .message-content *, #aiChatWidget .bg-white *, #aiChatWidget .bg-gray-100 *, #aiChatWidget .prose *, #aiChatWidget .ai-response *, #aiChatWidget .bot-message *, #aiChatWidget .assistant-message * {' +
    '  color: #1C1D1F !important;' +
    '  text-shadow: none !important;' +
    '}' +
    
    /* Force USER messages to be purple with white text */
    '#aiChatWidget .user-message, #aiChatWidget .sent-message, #aiChatWidget .message.user {' +
    '  background-color: #7c3aed !important;' +
    '  color: #ffffff !important;' +
    '}' +
    '#aiChatWidget .user-message *, #aiChatWidget .sent-message *, #aiChatWidget .message.user * {' +
    '  color: #ffffff !important;' +
    '}';
    
  document.head.appendChild(style);
})();
// ===========================================================

// ==================== FINAL AI CHAT FIX ====================
(function() {
  var style = document.createElement('style');
  style.id = 'final-ai-chat-fix';
  style.textContent = 
    /* Force the AI chat widget background */
    '#aiChatWidget, .ai-chat-widget, [class*="ai-chat"] { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.2) !important; }' +
    
    /* Force ALL text to be white by default (for the header, input, etc.) */
    '#aiChatWidget *, .ai-chat-widget *, [class*="ai-chat"] * { color: #f3f4f6 !important; text-shadow: none !important; }' +
    
    /* BUT force message bubbles (the white boxes) to have black text */
    '#aiChatWidget .message, #aiChatWidget [class*="message"], #aiChatWidget .message-content, #aiChatWidget .bg-white, #aiChatWidget .bg-gray-100, #aiChatWidget .prose, #aiChatWidget .ai-response, #aiChatWidget .bot-message, #aiChatWidget .assistant-message {' +
    '  background-color: #FFFFFF !important;' +
    '  color: #1C1D1F !important;' +
    '  border: 1px solid #E5E7EB !important;' +
    '  border-radius: 12px !important;' +
    '}' +
    
    /* Force ALL children inside the message bubble to be black */
    '#aiChatWidget .message *, #aiChatWidget [class*="message"] *, #aiChatWidget .message-content *, #aiChatWidget .bg-white *, #aiChatWidget .bg-gray-100 *, #aiChatWidget .prose *, #aiChatWidget .ai-response *, #aiChatWidget .bot-message *, #aiChatWidget .assistant-message * {' +
    '  color: #1C1D1F !important;' +
    '  text-shadow: none !important;' +
    '}' +
    
    /* Force USER messages to be purple with white text */
    '#aiChatWidget .user-message, #aiChatWidget .sent-message, #aiChatWidget .message.user {' +
    '  background-color: #7c3aed !important;' +
    '  color: #ffffff !important;' +
    '}' +
    '#aiChatWidget .user-message *, #aiChatWidget .sent-message *, #aiChatWidget .message.user * {' +
    '  color: #ffffff !important;' +
    '}';
    
  document.head.appendChild(style);
})();
// ===========================================================

// ==================== JAVASCRIPT BRUTE FORCE COLOR FIX ====================
(function() {
  // 1. Create a function that finds all text in the chat and forces the colors
  function forceChatColors() {
    var chatWidget = document.getElementById('aiChatWidget');
    if (!chatWidget) return;

    // Find all divs inside the chat that contain text
    var allElements = chatWidget.querySelectorAll('div, p, span');
    
    allElements.forEach(function(el) {
      // If the element has text but no child elements (it's a text node)
      if (el.innerText && el.innerText.trim().length > 0 && el.children.length === 0) {
        
        // Check if this is a user message or an AI message
        // User messages are usually right-aligned or have a specific class
        var isUser = el.closest('.user-message, .sent-message, .justify-end, [class*="user"]');
        
        if (isUser) {
          // User message: Purple background, white text
          el.style.setProperty('color', '#ffffff', 'important');
          el.parentElement.style.setProperty('background-color', '#7c3aed', 'important');
        } else {
          // AI message: White background, black text
          el.style.setProperty('color', '#1C1D1F', 'important');
          el.parentElement.style.setProperty('background-color', '#ffffff', 'important');
          el.parentElement.style.setProperty('border', '1px solid #E5E7EB', 'important');
        }
      }
    });
  }

  // 2. Run this function every time the chat updates (using MutationObserver)
  document.addEventListener('DOMContentLoaded', function() {
    var chatWidget = document.getElementById('aiChatWidget');
    if (!chatWidget) return;

    var observer = new MutationObserver(function(mutations) {
      forceChatColors();
    });

    observer.observe(chatWidget, { childList: true, subtree: true, characterData: true });
  });

  // 3. Also run it when the chat is clicked/opened
  document.addEventListener('click', function(e) {
    if (e.target.closest('#aiChatButton') || e.target.closest('.ai-chat-pill')) {
      setTimeout(forceChatColors, 100);
      setTimeout(forceChatColors, 500);
      setTimeout(forceChatColors, 1000);
    }
  });
})();
// ====================================================================

// ==================== AI CHAT DEBUG MODE ====================
(function() {
  console.log("%c[DEBUG] AI Chat debug script loaded.", "color: yellow; font-weight: bold; background: black;");

  function debugChat() {
    // 1. Find the chat widget
    var chatWidget = document.getElementById('aiChatWidget') || document.querySelector('.ai-chat-widget');
    
    if (!chatWidget) {
      console.log("[DEBUG] Chat widget not found in DOM.");
      return;
    }
    
    console.log("[DEBUG] Chat widget found:", chatWidget);

    // 2. Find all text elements inside the chat
    var elements = chatWidget.querySelectorAll('div, p, span');
    var foundInvisible = 0;

    elements.forEach(function(el) {
      // Check if element has text and no child elements (text node)
      if (el.innerText && el.innerText.trim().length > 0 && el.children.length === 0) {
        var style = window.getComputedStyle(el);
        
        // If text is white or very light
        if (style.color === 'rgb(255, 255, 255)' || style.color === 'rgba(255, 255, 255, 1)') {
          console.warn("[DEBUG] Invisible text found! Text:", el.innerText.substring(0, 30), "| Element:", el, "| Parent:", el.parentElement);
          el.style.setProperty('border', '2px solid red', 'important'); // Add red border to make it obvious
          el.style.setProperty('background', 'yellow', 'important');
          el.style.setProperty('color', 'black', 'important');
          foundInvisible++;
        }
      }
    });

    if (foundInvisible > 0) {
      console.log("[DEBUG] Fixed", foundInvisible, "invisible text elements.");
    } else {
      console.log("[DEBUG] No invisible white text found. Maybe the class changed?");
    }
  }

  // Run debug immediately and then again after a short delay (in case chat is loading)
  setTimeout(debugChat, 1000);
  setTimeout(debugChat, 3000);

  // Also run when the chat button is clicked
  document.addEventListener('click', function(e) {
    if (e.target.closest('#aiChatButton') || e.target.closest('.ai-chat-pill')) {
      setTimeout(debugChat, 500);
      setTimeout(debugChat, 1500);
    }
  });
})();
// ====================================================================

// ==================== CONSOLE DEBUGGER ====================
(function() {
  console.log('%c🐛 obliXel Debug Mode ACTIVE', 'background:#7c3aed;color:#fff;padding:4px 12px;border-radius:4px;font-weight:bold;font-size:14px;');
  
  // 1. CLICK LOGGER
  document.addEventListener('click', function(e) {
    var el = e.target.closest('button, a, [onclick]');
    if (el) {
      console.log('%c[CLICK]', 'color:#06b6d4;font-weight:bold;', el.tagName, el.id || el.className);
    }
  }, true);

  // 2. API LOGGER
  var _fetch = window.fetch;
  window.fetch = function() {
    var url = arguments[0];
    var method = (arguments[1] && arguments[1].method) || 'GET';
    console.log('%c[API ASK]', 'color:#f59e0b;font-weight:bold;', method, url);
    return _fetch.apply(this, arguments).then(function(res) {
      console.log('%c[API DONE]', 'color:#10b981;font-weight:bold;', method, url, res.status);
      return res;
    }).catch(function(err) {
      console.error('%c[API FAIL]', 'color:#ef4444;font-weight:bold;', url, err.message);
      throw err;
    });
  };
})();
// ==================== END DEBUG ====================

// ======================== FINAL AI CHAT CSS ========================
(function() {
  var style = document.createElement('style');
  style.id = 'final-ai-chat-css';
  style.textContent = 
    /* Force ALL AI messages to have a dark background and white text */
    '.flex.gap-2.mb-3 > div, [class*="ai-message"], [class*="bot-message"] {' +
    '  background-color: #1e293b !important;' +
    '  color: #ffffff !important;' +
    '  padding: 12px 16px !important;' +
    '  border-radius: 12px !important;' +
    '  border: 1px solid rgba(255,255,255,0.1) !important;' +
    '}' +
    '.flex.gap-2.mb-3 > div *, [class*="ai-message"] *, [class*="bot-message"] * {' +
    '  color: #ffffff !important;' +
    '}' +
    /* Force ALL user messages to be purple with white text */
    '.flex.justify-end.mb-3 > div, [class*="user-message"], [class*="sent-message"] {' +
    '  background-color: #7c3aed !important;' +
    '  color: #ffffff !important;' +
    '  padding: 12px 16px !important;' +
    '  border-radius: 12px !important;' +
    '}' +
    '.flex.justify-end.mb-3 > div *, [class*="user-message"] *, [class*="sent-message"] * {' +
    '  color: #ffffff !important;' +
    '}';
  document.head.appendChild(style);
})();
// ===================================================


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

/* --- MOBILE DASHBOARD FIX --- */
(function(){
  if (document.getElementById('mobile-dashboard-fix')) return;
  var s = document.createElement('style');
  s.id = 'mobile-dashboard-fix';
  s.textContent = `
    *{box-sizing:border-box}
    html,body{overflow-x:hidden}
    .rc-card{width:100% !important;max-width:100% !important;min-width:0 !important}
    .rc-card img{max-width:100%;height:auto}
    @media (max-width: 768px){
      /* Dashboard outer padding - no touch corners */
      #app-root > div{padding-left:0 !important;padding-right:0 !important} #coursesGrid{padding-left:2px !important;padding-right:2px !important}
      /* Continue Learning: stack vertically */
      .continue-row{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;gap:16px !important;padding-bottom:12px !important;scroll-snap-type:x mandatory !important}
      .continue-banner > div:first-child{width:100% !important;height:180px !important;min-height:180px !important}
      .continue-banner > div:last-child{padding:20px !important}
      .continue-banner > div:last-child > div:nth-child(2){font-size:20px !important}
      /* Recommended: HORIZONTAL on mobile - swipe right */
      .rec-row{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;gap:16px !important;padding-bottom:12px !important;scroll-snap-type:x mandatory !important;-webkit-overflow-scrolling:touch !important}
      .rec-card-wrap{min-width:280px !important;max-width:280px !important;flex-shrink:0 !important;scroll-snap-align:start !important}
      /* Courses grid on mobile */
      #coursesGrid{grid-template-columns:1fr !important;gap:16px !important}
      /* Achievements grid: 2 cols not squished */
      .u-panel > div[style*="grid-template-columns"]{grid-template-columns:repeat(2,1fr) !important}
    }
    @media (min-width: 769px) and (max-width: 1024px){
      .rec-row{scroll-snap-type:x mandatory;padding-left:4px !important;padding-right:4px !important}
      .rec-card-wrap{scroll-snap-align:start}
      #coursesGrid{grid-template-columns:repeat(2,1fr) !important}
    }
  `;
  document.head.appendChild(s);
})();



/* __HERO_BEHIND_FINAL__ - images BEHIND hero, always */
(function(){ return; // DISABLED - keep only FINAL_SINGLE
  var IMAGES = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  var BACKEND = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : '';
  function buildHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    // Make hero a proper container
    hero.style.position = 'relative';
    hero.style.overflow = 'hidden';
    hero.style.minHeight = '80vh';
    hero.style.background = '#0f172a';
    // Remove old broken slides
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.remove(); });
    // Create slides BEHIND content
    IMAGES.forEach(function(url, i){
      var d = document.createElement('div');
      d.className = 'hero-slide' + (i===0 ? ' active' : '');
      d.setAttribute('data-hero-slide', '1');
      d.style.cssText = 'position:absolute !important;inset:0 !important;display:block !important;z-index:0 !important;background-image:url(' + url + '),url(' + BACKEND + '/images/hero/' + (i+1) + '.jpg);background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;opacity:' + (i===0?'1':'0') + ';transition:opacity 1.2s ease-in-out;pointer-events:none;';
      hero.insertBefore(d, hero.firstChild);
    });
    // Fix overlay - must be semi-transparent, NOT covering images with solid color
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) {
      overlay.style.cssText = 'position:absolute !important;inset:0 !important;z-index:1 !important;pointer-events:none !important;background:linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(30,41,59,0.65) 50%, rgba(15,23,42,0.82) 100%) !important;';
    } else {
      var o = document.createElement('div');
      o.className = 'hero-overlay';
      o.style.cssText = 'position:absolute !important;inset:0 !important;z-index:1 !important;pointer-events:none !important;background:linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(30,41,59,0.65) 50%, rgba(15,23,42,0.82) 100%) !important;';
      hero.insertBefore(o, hero.children[1]);
    }
    // Fix content - must be ABOVE images
    hero.querySelectorAll(':scope > div:not(.hero-slide):not(.hero-overlay)').forEach(function(c){
      c.style.position = 'relative';
      c.style.zIndex = '10';
    });
    // Try MongoDB courses for YOUR images - swap in background if they exist
    fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
      var list = Array.isArray(data) ? data : (data.courses || []);
      var urls = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(Boolean);
      urls = [...new Set(urls)].slice(0, 6);
      if (urls.length >= 3) {
        hero.querySelectorAll('.hero-slide').forEach(function(slide, i){
          var u = urls[i % urls.length];
          slide.style.backgroundImage = "url('" + u + "'), url('" + IMAGES[i % IMAGES.length] + "'), url('" + BACKEND + "/images/hero/" + (i+1) + ".jpg')";
        });
        console.log('[HERO] Swapped to MongoDB images:', urls.length);
      }
    }).catch(function(){});
    // Slideshow cycle
    if (window.__heroTimer_OLD_DISABLED) clearInterval(window.__heroTimer_OLD_DISABLED);
    var cur = 0;
    var slides = hero.querySelectorAll('.hero-slide');
    window.__heroTimer_OLD_DISABLED = setInterval(function(){
      slides[cur].style.opacity = '0';
      cur = (cur + 1) % slides.length;
      slides[cur].style.opacity = '1';
    }, 5000);
    console.log('[HERO] BEHIND images built:', slides.length);
    return true;
  }
  // Try now, and after landing renders, and on every route change
  function tryBuild(){ if (!buildHero()) setTimeout(tryBuild, 300); }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(tryBuild, 100); });
  setTimeout(tryBuild, 500);
  setTimeout(tryBuild, 1500);
  // Hook into render - whenever app-root changes, rebuild hero
  var obs = new MutationObserver(function(){ var h = document.querySelector('.hero-slideshow'); if (h && !h.querySelector('.hero-slide')) tryBuild(); });
  setTimeout(function(){ var root = document.getElementById('app-root'); if (root) obs.observe(root, {childList:true, subtree:true}); }, 1000);
})();

/* __HERO_DIRECT_BG__ - image directly on hero section, no slides to break */
(function(){ return; // DISABLED - keep only FINAL_SINGLE
  var IMAGES = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  var BACKEND = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : '';
  var idx = 0;
  function applyHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    // Kill anything covering it
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.style.display = 'none'; });
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) {
      overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.78) 0%, rgba(30,41,59,0.55) 50%, rgba(15,23,42,0.78) 100%)', 'important');
      overlay.style.setProperty('opacity', '1', 'important');
    }
    // DIRECT background on the section - this is what you see behind the text
    var img = IMAGES[idx % IMAGES.length];
    hero.style.setProperty('background-image', "url('" + img + "'), url('" + BACKEND + "/images/hero/" + (idx+1) + ".jpg'), linear-gradient(135deg,#0f172a,#1e293b)", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    hero.style.setProperty('min-height', '80vh', 'important');
    // Preload next
    var pre = new Image(); pre.src = IMAGES[(idx+1) % IMAGES.length];
    console.log('[HERO DIRECT] Image behind hero:', img);
    return true;
  }
  function start(){
    if (!applyHero()) { setTimeout(start, 300); return; }
    if (window.__heroDirectTimer_OLD_DISABLED) clearInterval(window.__heroDirectTimer_OLD_DISABLED);
    /* disabled */ window.__heroDirectTimer_OLD_DISABLED = setInterval(function(){ idx++; applyHero(); }, 5000);
  }
  // Try MongoDB first - YOUR images from courses
  fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var urls = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(Boolean);
    urls = [...new Set(urls)].filter(function(u){ return u && u.startsWith('http'); }).slice(0, 8);
    if (urls.length >= 2) { IMAGES = urls; console.log('[HERO DIRECT] Using MongoDB images:', urls.length); }
    start();
  }).catch(function(){ start(); });
  document.addEventListener('DOMContentLoaded', start);
  setTimeout(start, 500);
  setTimeout(start, 1500);
  // Re-apply whenever landing re-renders
  var obs = new MutationObserver(function(){
    var h = document.querySelector('.hero-slideshow');
    if (h && (!h.style.backgroundImage || h.style.backgroundImage === 'none')) start();
  });
  setTimeout(function(){ var r = document.getElementById('app-root'); if (r) obs.observe(r, {childList:true, subtree:true}); }, 1000);
})();

/* __HERO_YOUR_IMAGES__ - YOUR images + Unsplash, all cycling behind hero */
(function(){ return; // DISABLED - keep only FINAL_SINGLE
  var BACKEND = window.location.hostname.includes('localhost') ? 'http://localhost:5000' : '';
  var UNSPLASH = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop'
  ];
  // YOUR local images via Backend - these are YOUR 30 hero images
  var YOUR_LOCAL = [];
  for (var i = 1; i <= 10; i++) {
    YOUR_LOCAL.push(BACKEND + '/images/hero/' + i + '.jpg');
  }
  var ALL = [];
  var idx = 0;
  function applyHero(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    if (!ALL.length) ALL = UNSPLASH.slice();
    var img = ALL[idx % ALL.length];
    hero.style.setProperty('background-image', "url('" + img + "')", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.78) 0%, rgba(30,41,59,0.55) 50%, rgba(15,23,42,0.78) 100%)', 'important');
    var pre = new Image(); pre.src = ALL[(idx+1) % ALL.length];
    console.log('[HERO] Showing (' + (idx % ALL.length + 1) + '/' + ALL.length + '):', img.substring(0, 80));
    return true;
  }
  function startCycle(){
    if (!applyHero()) { setTimeout(startCycle, 300); return; }
    if (window.__heroYourTimer_OLD_DISABLED) clearInterval(window.__heroYourTimer_OLD_DISABLED);
    window.__heroYourTimer_OLD_DISABLED = setInterval(function(){ idx++; applyHero(); }, 5000);
  }
  // 1. Get YOUR MongoDB images from /api/courses (bannerImage / imageUrl)
  fetch(BACKEND + '/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var mongoImgs = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(function(u){ return u && u.startsWith('http'); });
    mongoImgs = [...new Set(mongoImgs)];
    // 2. Build final list: YOUR MongoDB first, YOUR local second, Unsplash last
    ALL = [...new Set([...mongoImgs, ...YOUR_LOCAL, ...UNSPLASH])];
    console.log('[HERO] YOUR MongoDB images:', mongoImgs.length, '| YOUR local:', YOUR_LOCAL.length, '| Total:', ALL.length);
    try { localStorage.setItem('oblixel_hero_all', JSON.stringify(ALL)); } catch(e){}
    startCycle();
  }).catch(function(){
    // Offline / API down - use cached YOUR images from last visit, else Unsplash + local
    try {
      var cached = JSON.parse(localStorage.getItem('oblixel_hero_all') || '[]');
      if (cached.length) ALL = cached;
      else ALL = [...YOUR_LOCAL, ...UNSPLASH];
    } catch(e){ ALL = [...YOUR_LOCAL, ...UNSPLASH]; }
    startCycle();
  });
  document.addEventListener('DOMContentLoaded', startCycle);
  setTimeout(startCycle, 500);
})();

/* __HERO_FINAL_SINGLE__ - ONLY hero. Uses /api (relative) */
(function(){
  if (window.__HERO_FINAL_RUNNING) return;
  window.__HERO_FINAL_RUNNING = true;
  var UNSPLASH = [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920&q=80&auto=format&fit=crop'
  ];
  var ALL = UNSPLASH.slice();
  var idx = 0;
  function apply(){
    var hero = document.querySelector('.hero-slideshow');
    if (!hero) return false;
    hero.querySelectorAll('.hero-slide').forEach(function(s){ s.style.display = 'none'; });
    var overlay = hero.querySelector('.hero-overlay');
    if (overlay) overlay.style.setProperty('background', 'linear-gradient(135deg, rgba(15,23,42,0.75) 0%, rgba(30,41,59,0.50) 50%, rgba(15,23,42,0.75) 100%)', 'important');
    var img = ALL[idx % ALL.length];
    hero.style.setProperty('background-image', "url('" + img + "')", 'important');
    hero.style.setProperty('background-size', 'cover', 'important');
    hero.style.setProperty('background-position', 'center', 'important');
    hero.style.setProperty('background-repeat', 'no-repeat', 'important');
    var pre = new Image(); pre.src = ALL[(idx+1) % ALL.length];
    console.log('[HERO FINAL] Showing (' + (idx % ALL.length + 1) + '/' + ALL.length + '):', img.substring(0, 90));
    return true;
  }
  function start(){
    if (!apply()) { setTimeout(start, 300); return; }
    if (window.__HERO_FINAL_TIMER) clearInterval(window.__HERO_FINAL_TIMER);
    window.__HERO_FINAL_TIMER = setInterval(function(){ idx++; apply(); }, 5000);
  }
  fetch('/api/courses').then(function(r){ return r.json(); }).then(function(data){
    var list = Array.isArray(data) ? data : (data.courses || []);
    var mongo = list.map(function(c){ return c.bannerImage || c.imageUrl; }).filter(function(u){ return u && u.startsWith('http'); });
    mongo = [...new Set(mongo)];
    var yours = [];
    for (var i = 1; i <= 10; i++) yours.push('/images/hero/' + i + '.jpg');
    ALL = [...new Set([...mongo, ...yours, ...UNSPLASH])];
    console.log('[HERO FINAL] MongoDB:', mongo.length, '| Yours:', yours.length, '| Total:', ALL.length);
    try { localStorage.setItem('oblixel_hero_final', JSON.stringify(ALL)); } catch(e){}
    start();
  }).catch(function(){
    try { var c = JSON.parse(localStorage.getItem('oblixel_hero_final') || '[]'); if (c.length) ALL = c; } catch(e){}
    start();
  });
  document.addEventListener('DOMContentLoaded', start);
  setTimeout(start, 500);
})();

/* __AUTH_CARD_VISIBLE__ - card pops from background */
(function(){
  var s = document.createElement('style');
  s.textContent = '.auth-wrap{background:#E2E8F0 !important;padding:24px !important;min-height:100dvh !important;display:flex !important;align-items:center !important;justify-content:center !important;box-sizing:border-box !important;}.auth-card{background:#ffffff !important;border:none !important;border-radius:20px !important;box-shadow:0 24px 50px rgba(15,23,42,0.25),0 8px 20px rgba(15,23,42,0.12) !important;margin:0 auto !important;max-width:340px !important;width:100% !important;padding:24px 22px 20px !important;box-sizing:border-box !important;}.auth-card .auth-logo{width:48px !important;height:48px !important;font-size:20px !important;}.auth-card .auth-title{margin-bottom:4px !important;}.auth-card .auth-sub{margin-bottom:14px !important;}';
  document.head.appendChild(s);
})();

/* __AUTO_LOGIN_FIX__ - if token exists after login, auto go to dashboard */
(function(){
  var _origRender = window.renderPage;
  // Patch: after login, if token saved, don't stay on login page
  document.addEventListener('click', function(e){
    var btn = e.target.closest && e.target.closest('#doLogin');
    if (!btn) return;
    setTimeout(function(){
      try {
        var tok = localStorage.getItem('auth_token') || localStorage.getItem('token');
        var stillLogin = document.getElementById('loginEmail');
        if (tok && stillLogin) {
          console.log('[AUTO-LOGIN] Token found, going to dashboard');
          if (window.renderPage) window.renderPage('dashboard');
        }
      } catch(err){}
    }, 800);
  });
})();

/* __KEEP_SIGNED_SMALL_MOBILE__ */
(function(){
  var s = document.createElement('style');
  s.textContent = '@media (max-width:768px){ .auth-check-row{gap:8px !important; font-size:13px !important; margin:12px 0 !important;} .auth-check-row input[type="checkbox"]{width:16px !important; height:16px !important; min-width:16px !important; accent-color:#7c3aed;} }';
  document.head.appendChild(s);
})();

/* __FORGOT_REATTACH__ - ensure Forgot password click works after move */
document.addEventListener('click', function(e){
  var el = e.target.closest && e.target.closest('#forgotPasswordLink');
  if (!el) return;
  e.preventDefault();
  if (typeof window.showForgotPassword === 'function') window.showForgotPassword();
  else if (typeof showForgotPassword === 'function') showForgotPassword();
  else if (window.renderPage) window.renderPage('forgot');
});


/* __DARK_MODAL_TEXT_FIX__ - dark glass modals: all text must be visible on black */
(function(){
  if (document.getElementById('dark-modal-text-style')) return;
  var s = document.createElement('style');
  s.id = 'dark-modal-text-style';
  s.textContent = `
    /* Only inside dark glass modals (bg-black/90 + glass), NOT white cards */
    #addCourseModal .glass label,
    #editCourseModal .glass label,
    #createVoucherModal .glass label,
    #batchVoucherModal .glass label,
    #editPrivilegesModal .glass label,
    #makeAdminPrivModal .glass label,
    #addAdminModal .glass label {
      color: #fff !important;
    }
    #addCourseModal .glass input,
    #addCourseModal .glass textarea,
    #addCourseModal .glass select,
    #createVoucherModal .glass input,
    #createVoucherModal .glass select,
    #batchVoucherModal .glass input,
    #editPrivilegesModal .glass p,
    #makeAdminPrivModal .glass p {
      color: #fff !important;
    }
    #addCourseModal .glass .text-gray-500,
    #addCourseModal .glass .text-gray-400,
    #createVoucherModal .glass .text-gray-500,
    #createVoucherModal .glass .text-gray-400,
    #batchVoucherModal .glass .text-gray-500 {
      color: #cbd5e1 !important;
    }
  `;
  document.head.appendChild(s);
})();

/* ==================== ADA CHALKBOARD - PART 1: BOARD + PLACE TEXT + SVG ==================== */
(function(){
  var style = document.createElement('style');
  style.textContent = `
    #adaBoardOverlay { position: fixed; inset: 0; z-index: 10001; background: #0d1117; display: none; flex-direction: column; font-family: 'Inter', sans-serif; color: #fff; padding-bottom: 80px; }
    #adaBoardHeader { min-height: 60px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #1a0b2e; gap: 10px; }
    #adaBoardTitle { font-weight: 800; font-size: 16px; flex: 1; }
    #adaBoardExit { background: rgba(255,255,255,0.1); border: none; color: #fff; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; }
    #adaBoardArea { flex: 1; position: relative; overflow: hidden; background: #0d1117; }
    #adaBoardSvg { width: 100%; height: 100%; position: absolute; inset: 0; }
    .ada-text { fill: #e6edf3; font-family: 'Kalam', 'Caveat', 'Comic Sans MS', cursive, sans-serif; font-weight: 700; }
    .ada-code { fill: #06b6d4; font-family: monospace; font-weight: 700; }
    .ada-laptop { stroke: #fff; stroke-width: 3; fill: #161b22; }
    .ada-box { stroke: #7c3aed; stroke-width: 3; fill: none; }
    .ada-arrow { stroke: #06b6d4; stroke-width: 3; }
    #adaBoardControls { min-height: 80px; padding: 12px 16px; background: #1a0b2e; border-top: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    #adaBoardInput { flex: 1; min-width: 200px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px 16px; color: #fff; font-size: 14px; outline: none; }
    .ada-send-btn { width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #7c3aed, #06b6d4); color: #fff; font-size: 20px; }
    .ada-play-btn { background: linear-gradient(90deg,#7c3aed,#06b6d4); border: none; color: #fff; padding: 12px 20px; border-radius: 12px; font-weight: 700; cursor: pointer; font-size: 14px; }
    .ada-try-badge { position: absolute; top: 70px; right: 16px; background: #7c3aed; color: #fff; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; z-index: 20; }
  `;
  document.head.appendChild(style);
  var html = `
    <div id="adaBoardOverlay">
      <div id="adaBoardHeader">
        <div id="adaBoardTitle">👩🏾‍🏫 Prof. Ada - Python Teacher</div>
        <button id="adaBoardExit" onclick="window.closeAdaBoard()">✕ Exit</button>
      </div>
      <div id="adaBoardArea">
        <svg id="adaBoardSvg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"></svg>
        <div id="adaTryBadge" class="ada-try-badge" style="display:none;">Tries left: 3</div>
      </div>
      <div id="adaBoardControls">
        <input type="text" id="adaBoardInput" placeholder="Ask Prof. Ada...">
        <button class="ada-send-btn" id="adaSendBtn" title="Send">➤</button>
        <button class="ada-play-btn" id="adaPlayBtn">▶ Start Lesson with Ada</button>
      </div>
    </div>
  `;
  var c = document.createElement('div');
  c.innerHTML = html;
  document.body.appendChild(c.firstElementChild);
  var svg = document.getElementById('adaBoardSvg');
  var adaState = { moduleId: 1, step: 0, triesLeft: 3, currentAnswer: '' };
  window.adaState = adaState;
  window.openAdaBoard = function(moduleId){
    adaState.moduleId = moduleId || 1; adaState.step = 0; adaState.triesLeft = 3;
    document.getElementById('adaBoardOverlay').style.display = 'flex';
    document.getElementById('adaBoardTitle').textContent = '👩🏾‍🏫 Prof. Ada - Module ' + adaState.moduleId;
    window.adaClearBoard();
    window.adaPlaceText(50, 80, 'Hi! I am Prof. Ada!', 32, '#fff');
    window.adaPlaceText(50, 130, 'Today we learn Module ' + adaState.moduleId, 22, '#06b6d4');
  };
  window.closeAdaBoard = function(){
    document.getElementById('adaBoardOverlay').style.display = 'none';
    if (window.speechSynthesis) speechSynthesis.cancel();
  };
  window.adaClearBoard = function(){
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  };
  window.adaPlaceText = function(x, y, text, size, color){
    var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', x); t.setAttribute('y', y);
    t.setAttribute('font-size', size || 22);
    t.setAttribute('fill', color || '#e6edf3');
    t.setAttribute('class', 'ada-text');
    t.textContent = text;
    svg.appendChild(t);
    return t;
  };
  window.adaPlaceCode = function(x, y, code, size){
    var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', x); t.setAttribute('y', y);
    t.setAttribute('font-size', size || 20);
    t.setAttribute('fill', '#06b6d4');
    t.setAttribute('class', 'ada-code');
    t.setAttribute('font-family', 'monospace');
    t.textContent = code;
    svg.appendChild(t);
    return t;
  };
  window.adaCreateSVG = function(type, x, y, w, h, label){
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    if (type === 'box') {
      var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w || 180); r.setAttribute('height', h || 80);
      r.setAttribute('rx', 12); r.setAttribute('class', 'ada-box');
      g.appendChild(r);
    }
    if (type === 'arrow') {
      var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', x); l.setAttribute('y1', y); l.setAttribute('x2', (x + (w || 120))); l.setAttribute('y2', y);
      l.setAttribute('class', 'ada-arrow'); l.setAttribute('marker-end', 'url(#adaArrow)');
      g.appendChild(l);
    }
    if (type === 'circle') {
      var ci = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ci.setAttribute('cx', x); ci.setAttribute('cy', y); ci.setAttribute('r', w || 40);
      ci.setAttribute('class', 'ada-box');
      g.appendChild(ci);
    }
    if (label) {
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', x + 10); t.setAttribute('y', y + 30); t.setAttribute('fill', '#fff'); t.setAttribute('font-size', 18); t.setAttribute('class', 'ada-text');
      t.textContent = label;
      g.appendChild(t);
    }
    svg.appendChild(g);
    return g;
  };
  window.adaSpeak = function(text, cb){
    if (!window.speechSynthesis) { if (cb) cb(); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.onend = function(){ if (cb) cb(); };
    speechSynthesis.speak(u);
  };
  var playBtn = document.getElementById('adaPlayBtn');
  if (playBtn) playBtn.onclick = function(){ if (window.adaTeachModule) window.adaTeachModule(adaState.moduleId); };
  var sendBtn = document.getElementById('adaSendBtn');
  if (sendBtn) sendBtn.onclick = function(){
    var inp = document.getElementById('adaBoardInput');
    var q = inp.value.trim(); if (!q) return;
    window.adaPlaceText(50, 500, 'You: ' + q, 18, '#a78bfa');
    inp.value = '';
    if (window.adaAnswerQuestion) window.adaAnswerQuestion(q);
  };
})();
/* ==================== ADA CHALKBOARD - PART 2: LAPTOP + CODE + TRIES + TEST + TEACH ==================== */
(function(){
  var svg = null;
  function getSvg(){ if (!svg) svg = document.getElementById('adaBoardSvg'); return svg; }
  window.adaShowLaptop = function(x, y, codeLines, output){
    var s = getSvg(); if (!s) return;
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    var screen = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    screen.setAttribute('x', x); screen.setAttribute('y', y); screen.setAttribute('width', 420); screen.setAttribute('height', 260);
    screen.setAttribute('rx', 12); screen.setAttribute('class', 'ada-laptop');
    g.appendChild(screen);
    var base = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    base.setAttribute('x', x - 20); base.setAttribute('y', y + 260); base.setAttribute('width', 460); base.setAttribute('height', 16);
    base.setAttribute('rx', 6); base.setAttribute('fill', '#fff');
    g.appendChild(base);
    var yy = y + 40;
    (codeLines || []).forEach(function(line){
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', x + 20); t.setAttribute('y', yy); t.setAttribute('fill', '#06b6d4'); t.setAttribute('font-size', 18); t.setAttribute('font-family', 'monospace');
      t.textContent = line;
      g.appendChild(t); yy += 28;
    });
    if (output) {
      var o = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      o.setAttribute('x', x + 20); o.setAttribute('y', yy + 10); o.setAttribute('fill', '#22c55e'); o.setAttribute('font-size', 18); o.setAttribute('font-family', 'monospace');
      o.textContent = '> ' + output;
      g.appendChild(o);
    }
    s.appendChild(g);
    return g;
  };
  window.adaShowCode = function(lines){
    var s = getSvg(); if (!s) return;
    window.adaClearBoard();
    window.adaPlaceText(50, 60, 'Prof. Ada shows you the code:', 24, '#fff');
    var yy = 110;
    (lines || []).forEach(function(line, idx){
      window.adaPlaceCode(70, yy, (idx + 1) + '. ' + line, 20);
      yy += 36;
    });
    return yy;
  };
  window.adaGiveTry = function(question, correctAnswer, onPass){
    var s = getSvg();
    window.adaState.triesLeft = 3;
    window.adaState.currentAnswer = correctAnswer;
    window.adaState.onPass = onPass;
    var badge = document.getElementById('adaTryBadge');
    if (badge) { badge.style.display = 'block'; badge.textContent = 'Tries left: 3 - Your turn!'; }
    window.adaPlaceText(50, 500, 'YOUR TRY: ' + question, 22, '#fbbf24');
    window.adaPlaceText(50, 540, 'Type your answer in the box below. You have 3 tries!', 16, '#fff');
    window.adaSpeak('Your turn! ' + question + '. You have 3 tries.');
  };
  window.adaCheckTry = function(userAnswer){
    var correct = String(window.adaState.currentAnswer || '').trim().toLowerCase();
    var got = String(userAnswer || '').trim().toLowerCase();
    var badge = document.getElementById('adaTryBadge');
    if (got === correct) {
      if (badge) { badge.textContent = 'Correct! Well done!'; badge.style.background = '#22c55e'; }
      window.adaPlaceText(50, 570, 'Correct! Well done! Ada is proud of you!', 20, '#22c55e');
      window.adaSpeak('Correct! Well done! Ada is so proud of you!');
      if (window.adaState.onPass) window.adaState.onPass();
      return true;
    }
    window.adaState.triesLeft--;
    if (badge) badge.textContent = 'Tries left: ' + window.adaState.triesLeft;
    if (window.adaState.triesLeft <= 0) {
      window.adaPlaceText(50, 570, 'No worries! Answer was: ' + window.adaState.currentAnswer, 18, '#f87171');
      window.adaSpeak('No worries! The answer was ' + window.adaState.currentAnswer + '. Let us try again together.');
      if (badge) badge.textContent = 'Ada showed you the answer';
      return false;
    }
    window.adaPlaceText(50, 570, 'Close! Try again. Tries left: ' + window.adaState.triesLeft, 18, '#fbbf24');
    window.adaSpeak('Close! Try again. You have ' + window.adaState.triesLeft + ' tries left.');
    return false;
  };
  window.adaTestStudent = function(moduleId){
    var quizzes = {
      1: { q: 'What does print() do?', a: 'prints', opts: ['prints', 'deletes', 'hides'] },
      2: { q: 'What is a variable?', a: 'box', opts: ['box', 'dog', 'car'] },
      3: { q: 'What does upper() do?', a: 'uppercase', opts: ['uppercase', 'lowercase', 'delete'] },
      4: { q: 'What does if do?', a: 'decision', opts: ['decision', 'loop', 'sleep'] },
      5: { q: 'What does a loop do?', a: 'repeat', opts: ['repeat', 'stop', 'hide'] }
    };
    var quiz = quizzes[moduleId] || quizzes[1];
    window.adaClearBoard();
    window.adaPlaceText(50, 80, 'Ada Quiz - Module ' + moduleId, 28, '#fff');
    window.adaPlaceText(50, 130, quiz.q, 22, '#06b6d4');
    var yy = 180;
    quiz.opts.forEach(function(opt, i){
      window.adaPlaceText(70, yy, (i + 1) + '. ' + opt, 20, '#fff');
      yy += 40;
    });
    window.adaPlaceText(50, 340, 'Type 1, 2 or 3 in the box below!', 16, '#fbbf24');
    window.adaState.currentAnswer = quiz.a;
    window.adaState.triesLeft = 3;
    window.adaSpeak('Quiz time! ' + quiz.q);
  };
  window.adaAnswerQuestion = function(q){
    var low = (q || '').toLowerCase();
    if (low.indexOf('print') !== -1) { window.adaPlaceText(50, 540, 'Ada: print() shows text on screen.', 18, '#fff'); window.adaSpeak('print shows text on screen.'); return; }
    if (low.indexOf('variable') !== -1) { window.adaPlaceText(50, 540, 'Ada: A variable is a box with a name.', 18, '#fff'); window.adaSpeak('A variable is a box with a name.'); return; }
    window.adaPlaceText(50, 540, 'Ada: Good question! Let us learn it together step by step.', 18, '#fff');
    window.adaSpeak('Good question! Let us learn it together step by step.');
  };
  window.adaTeachModule = function(moduleId){
    var lessons = {
      1: { title: 'What is Python? + Your First Code', code: ["print('Hello ObliXel!')"], output: 'Hello ObliXel!', explain: 'Python is like talking to your computer in simple English. print shows words on screen.' },
      2: { title: 'Variables', code: ["name = 'Joe'", "print(name)"], output: 'Joe', explain: 'A variable is a box. name is the box, Joe is inside.' },
      3: { title: 'Numbers & Strings', code: ["print(2 + 3)", "print('Hi ' * 3)"], output: '5 Hi Hi Hi', explain: 'Numbers do maths. Strings are text. You can repeat them.' },
      4: { title: 'If / Else', code: ["age = 18", "if age >= 18:", "    print('You can vote!')"], output: 'You can vote!', explain: 'If is a decision. If true, do this. Else, do that.' },
      5: { title: 'Loops', code: ["for i in range(1, 6):", "    print(i)"], output: '1 2 3 4 5', explain: 'A loop repeats. No need to type 100 times.' }
    };
    var lesson = lessons[moduleId] || lessons[1];
    window.adaClearBoard();
    window.adaPlaceText(50, 60, 'Module ' + moduleId + ': ' + lesson.title, 26, '#fff');
    window.adaPlaceText(50, 100, lesson.explain, 18, '#a78bfa');
    window.adaShowLaptop(50, 140, lesson.code, lesson.output);
    window.adaCreateSVG('box', 550, 160, 180, 80, 'variable');
    window.adaCreateSVG('arrow', 550, 260, 120, 0, '');
    window.adaPlaceText(550, 300, 'Ada draws it', 16, '#fff');
    window.adaSpeak(lesson.explain + '. Look at the laptop. This is the code. This is what it prints.');
    setTimeout(function(){
      window.adaGiveTry('What will print(' + lesson.code[0] + ') show?', lesson.output, function(){
        window.adaPlaceText(50, 480, 'You learnt Module ' + moduleId + '! Now open Notes!', 20, '#22c55e');
        if (window.localStorage) { try { localStorage.setItem('adaLearnt_pyt_' + moduleId, 'yes'); } catch(e){} }
      });
    }, 1500);
  };
  var inp = document.getElementById('adaBoardInput');
  if (inp) {
    inp.addEventListener('keydown', function(e){
      if (e.key === 'Enter') {
        var v = inp.value.trim(); if (!v) return;
        if (window.adaState && window.adaState.currentAnswer && window.adaState.triesLeft > 0 && v.length < 30) {
          window.adaCheckTry(v);
        } else if (window.adaAnswerQuestion) { window.adaAnswerQuestion(v); }
        inp.value = '';
      }
    });
  }
  window.openAdaBoard = window.openAdaBoard || function(m){ if (document.getElementById('adaBoardOverlay')) document.getElementById('adaBoardOverlay').style.display = 'flex'; };
  var oldOpen = window.openAITeacherChat;
  window.openAITeacherChat = function(courseId){
    if (courseId === 'pyt' || courseId === 'PYT') {
      var mod = 1;
      try { var u = new URLSearchParams(window.location.search); if (u.get('module')) mod = parseInt(u.get('module')); } catch(e){}
      window.openAdaBoard(mod);
      setTimeout(function(){ if (window.adaTeachModule) window.adaTeachModule(mod); }, 300);
      return;
    }
    if (oldOpen) oldOpen(courseId);
  };
})();

/* __OBLIXEL_THEME__ - white only Home See More, dark once logged in */
(function(){
  window.__oblixelTheme = function(view, cameFrom){
    var logged = !!localStorage.getItem('auth_token');
    var body = document.body;
    body.classList.remove('landing-mode');
    body.style.removeProperty('background');
    body.style.removeProperty('color');
    if (!logged) { body.classList.add('landing-mode'); body.style.setProperty('background','#FFFFFF','important'); return; }
    if (view === 'courses' && cameFrom === 'home-see-more') { body.classList.add('landing-mode'); body.style.setProperty('background','#FFFFFF','important'); return; }
    body.style.setProperty('background','#0f172a','important');
    body.style.setProperty('color','#ffffff','important');
    var root = document.getElementById('app-root');
    if (root) root.style.background = '#0f172a';
  };
  var oldRender = window.renderPage;
  window.renderPage = function(view){
    var from = window.__lastCoursesFrom || '';
    if (view === 'courses' && from !== 'home-see-more') window.__oblixelTheme('courses','courses-tab');
    if (view === 'dashboard' || view === 'home') window.__oblixelTheme(view,'');
    if (oldRender) return oldRender.apply(this, arguments);
  };
  document.addEventListener('click', function(e){
    var t = e.target.closest('a,button');
    if (!t) return;
    var txt = (t.textContent || '').trim();
    if (txt.indexOf('See all') !== -1 || txt.indexOf('See More') !== -1) window.__lastCoursesFrom = 'home-see-more';
    if (t.textContent && t.textContent.trim() === 'Courses') window.__lastCoursesFrom = 'courses-tab';
  }, true);
})();/* ===== PROF ADA - REAL PC v2 - COOKED ===== */
(function(){
  function newOpenAda(){
    var old=document.getElementById('adaBoardOverlay'); if(old) old.remove();
    var div=document.createElement('div'); div.id='adaBoardOverlay';
    div.style.cssText='position:fixed;inset:0;z-index:10001;background:#000;display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;width:100vw;height:100vh;overflow:hidden;font-family:"Segoe UI",system-ui,sans-serif;color:#fff;';
    var VS='https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg';
    var CHROME='https://cdn.jsdelivr.net/gh/devicons/devicon/icons/chrome/chrome-original.svg';
    var FOLDER='https://img.icons8.com/fluency/96/folder-invoices.png';
    var PC='https://img.icons8.com/fluency/96/my-computer.png';
    var BIN='https://img.icons8.com/fluency/96/recycle-bin.png';
    var WHATS='https://img.icons8.com/color/96/whatsapp--v1.png';
    var STORE='https://img.icons8.com/fluency/96/microsoft-store.png';
    var EDGE='https://img.icons8.com/color/96/ms-edge-new.png';
    var WIN='https://img.icons8.com/fluency/96/windows-11.png';
    var SEARCH='https://img.icons8.com/fluency/96/search.png';
    var WIFI='https://img.icons8.com/fluency/96/wifi.png';
    var BATT='https://img.icons8.com/fluency/96/battery.png';
    var SOUND='https://img.icons8.com/fluency/96/speaker.png';
    var SUN='https://img.icons8.com/fluency/96/sun.png';
    var USER='https://img.icons8.com/fluency/96/user.png';
    var SET='https://img.icons8.com/fluency/96/settings.png';
    var PLAY='https://img.icons8.com/fluency/96/play.png';
    var GIT='https://img.icons8.com/fluency/96/git.png';
    var GRID='https://img.icons8.com/fluency/96/grid.png';
    var WALL='https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=80&w=1920&auto=format&fit=crop';
    div.innerHTML = `
      <div id="adaBlackBoard" style="flex:0 0 250px;width:250px;height:100vh;background:#000;border-right:1px solid #222;display:flex;flex-direction:column;position:relative;flex-shrink:0;">
        <div style="padding:12px 14px;border-bottom:1px solid #1a1a1a;font-size:11px;letter-spacing:.14em;color:#666;font-weight:700;display:flex;justify-content:space-between;"><span>AI TEACHER • LIVE</span><span>BLANK</span></div>
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;gap:12px;"><div style="width:64px;height:64px;border-radius:50%;border:1px dashed #333;display:grid;place-items:center;font-size:24px;color:#444;">◉</div><div style="font-size:13px;color:#888;">AI Teacher will appear here</div><div style="font-size:11px;color:#555;line-height:1.6;">Black board reserved<br>for AI teacher later.<br>Drag ↔ to see more PC.</div><div style="font-size:11px;color:#888;background:#111;border:1px solid #222;padding:6px 10px;border-radius:999px;">↔ Drag handle</div></div>
        <div style="padding:10px;"><button id="adaBackHome" style="width:100%;background:#fff;color:#000;border:0;border-radius:8px;padding:10px;font-weight:800;cursor:pointer;">← Back to Oblixel Home</button></div>
        <div id="adaResizerX" style="position:absolute;top:0;right:-9px;width:18px;height:100%;cursor:ew-resize;z-index:10;display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:70px;background:#2b2b2b;border:1px solid #444;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:9px;">↔</div></div>
      </div>
      <div id="adaPC" style="flex:1;height:100vh;position:relative;overflow:hidden;background:#000;">
        <div id="adaDesktop" style="position:absolute;inset:0;bottom:48px;background-image:url('${WALL}');background-size:cover;background-position:center;overflow:hidden;">
          <div style="position:absolute;inset:0;background:rgba(0,0,0,.08);"></div>
          <div style="position:absolute;left:16px;top:12px;font-size:11px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6);z-index:1;">Oblixel PC • Windows 11 Pro • 24H2</div>
          <div id="adaDesktopIcons" style="position:absolute;left:12px;top:38px;display:flex;flex-direction:column;gap:10px;z-index:2;"></div>
          <div id="adaWinLayer" style="position:absolute;inset:0;z-index:10;pointer-events:none;"></div>
          <div id="adaStartMenu" style="display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:10px;width:520px;max-height:560px;background:#202020;border-radius:12px;box-shadow:0 10px 50px rgba(0,0,0,.6);z-index:40;padding:16px;color:#fff;overflow-y:auto;">
            <input id="adaStartSearch" placeholder="Type here to search" style="width:100%;background:#2b2b2b;border:1px solid #444;border-radius:999px;padding:11px 16px;color:#fff;box-sizing:border-box;outline:none;">
            <div id="adaStartContent"></div>
          </div>
          <div id="adaQuick" style="display:none;position:absolute;right:10px;bottom:10px;width:360px;background:#202020;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.6);z-index:40;padding:16px;color:#fff;">
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
              <button data-q="wifi" style="background:#2b2b2b;border:0;border-radius:8px;padding:12px;color:#fff;cursor:pointer;"><img src="${WIFI}" style="width:22px;height:22px;"><br><span style="font-size:11px;">Wi-Fi<br><b id="adaWifiState">Oblixel-WiFi</b></span></button>
              <button data-q="bt" style="background:#2b2b2b;border:0;border-radius:8px;padding:12px;color:#fff;cursor:pointer;">🔵<br><span style="font-size:11px;">Bluetooth<br><b id="adaBtState">Off</b></span></button>
              <button data-q="air" style="background:#2b2b2b;border:0;border-radius:8px;padding:12px;color:#fff;cursor:pointer;">✈️<br><span style="font-size:11px;">Airplane<br><b id="adaAirState">Off</b></span></button>
            </div>
            <div style="margin-top:14px;"><div style="display:flex;gap:8px;align-items:center;font-size:12px;"><img src="${SUN}" style="width:18px;height:18px;"> Brightness <span id="adaBrightVal" style="margin-left:auto;">80%</span></div><input id="adaBright" type="range" min="30" max="100" value="80" style="width:100%;accent-color:#007acc;"></div>
            <div style="margin-top:10px;"><div style="display:flex;gap:8px;align-items:center;font-size:12px;"><img src="${SOUND}" style="width:18px;height:18px;"> Volume <span id="adaVolVal" style="margin-left:auto;">65%</span></div><input id="adaVol" type="range" min="0" max="100" value="65" style="width:100%;accent-color:#007acc;"></div>
            <div style="margin-top:12px;display:flex;gap:8px;align-items:center;background:#2b2b2b;border-radius:8px;padding:10px;"><img src="${BATT}" style="width:22px;height:22px;"> Battery <b>82%</b><span style="margin-left:auto;font-size:11px;color:#aaa;">Plugged in</span></div>
            <div style="margin-top:12px;display:flex;justify-content:space-between;"><button onclick="document.getElementById('adaQuick').style.display='none'" style="background:#333;color:#fff;border:0;border-radius:6px;padding:8px 12px;cursor:pointer;">Close</button><button id="adaQuickSettings" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:8px 12px;cursor:pointer;">All Settings ⚙️</button></div>
          </div>
          <div id="adaCtx" style="display:none;position:absolute;background:#2b2b2b;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:50;padding:6px 0;width:220px;color:#fff;font-size:13px;"><div class="adaCtxItem" data-act="refresh" style="padding:9px 14px;cursor:pointer;">Refresh</div><div class="adaCtxItem" data-act="vscode" style="padding:9px 14px;cursor:pointer;">Open VS Code</div><div class="adaCtxItem" data-act="explorer" style="padding:9px 14px;cursor:pointer;">Open File Explorer</div><div class="adaCtxItem" data-act="settings" style="padding:9px 14px;cursor:pointer;">Personalize / Settings</div></div>
        </div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:48px;background:#1b1b1b;display:flex;align-items:center;padding:0 8px;gap:6px;z-index:60;border-top:1px solid #333;">
          <button id="adaStartBtn" style="background:none;border:0;cursor:pointer;padding:4px 8px;"><img src="${WIN}" style="width:26px;height:26px;"></button>
          <button id="adaTaskSearchBtn" style="background:#2b2b2b;border:0;border-radius:6px;padding:7px 10px;font-size:12px;color:#ddd;display:flex;gap:6px;align-items:center;cursor:pointer;"><img src="${SEARCH}" style="width:16px;height:16px;"> Type here to search</button>
          <button data-task="vscode" class="adaTaskBtn" style="background:#2b2b2b;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;display:flex;align-items:center;gap:6px;color:#fff;font-size:12px;"><img src="${VS}" style="width:22px;height:22px;"> VS Code</button>
          <button data-task="edge" class="adaTaskBtn" style="background:none;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;"><img src="${EDGE}" style="width:24px;height:24px;"></button>
          <button data-task="explorer" class="adaTaskBtn" style="background:none;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;"><img src="${FOLDER}" style="width:24px;height:24px;"></button>
          <button data-task="settings" class="adaTaskBtn" style="background:none;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;"><img src="${SET}" style="width:24px;height:24px;"></button>
          <button data-task="store" class="adaTaskBtn" style="background:none;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;"><img src="${STORE}" style="width:24px;height:24px;"></button>
          <span style="margin-left:auto;display:flex;gap:8px;align-items:center;">
            <span style="display:flex;gap:4px;align-items:center;font-size:12px;color:#ddd;"><img src="${SUN}" style="width:16px;height:16px;"> 20°C</span>
            <button id="adaTrayBtn" style="background:none;border:0;display:flex;gap:6px;align-items:center;cursor:pointer;padding:6px 8px;border-radius:6px;"><img src="${WIFI}" style="width:18px;height:18px;"><img src="${SOUND}" style="width:18px;height:18px;"><img src="${BATT}" style="width:20px;height:20px;"></button>
            <span id="adaClock" style="text-align:right;line-height:1.2;font-size:12px;color:#ddd;cursor:pointer;">1:02 PM<br><span style="font-size:10px;color:#aaa;">27/11/2026</span></span>
            <span>🔔</span>
          </span>
        </div>
        <div id="adaToast" style="display:none;position:absolute;right:14px;bottom:60px;background:#222;border:1px solid #444;border-radius:10px;padding:12px 14px;z-index:80;width:320px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.4);"></div>
      </div>
    `;
    document.body.appendChild(div); document.body.style.overflow='hidden';
    var board=document.getElementById('adaBlackBoard'); var drag=false,sx=0,sw=0;
    var handle=document.getElementById('adaResizerX');
    handle.addEventListener('mousedown',function(e){ drag=true; sx=e.clientX; sw=board.offsetWidth; document.body.style.userSelect='none'; });
    document.addEventListener('mousemove',function(e){ if(!drag) return; var w=Math.max(160,Math.min(window.innerWidth*0.70, sw+(e.clientX-sx))); board.style.flex='0 0 '+w+'px'; board.style.width=w+'px'; });
    document.addEventListener('mouseup',function(){ drag=false; document.body.style.userSelect=''; });
    handle.addEventListener('dblclick',function(){ var w=board.offsetWidth<220?420:160; board.style.flex='0 0 '+w+'px'; board.style.width=w+'px'; });
    function toast(m){ var t=document.getElementById('adaToast'); t.innerHTML=m; t.style.display='block'; setTimeout(function(){ t.style.display='none'; },4200); }
    function clock(){ var d=new Date(); var h=d.getHours(); var mm=('0'+d.getMinutes()).slice(-2); var ap=h>=12?'PM':'AM'; h=h%12||12; document.getElementById('adaClock').innerHTML=h+':'+mm+' '+ap+'<br><span style="font-size:10px;color:#aaa;">'+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()+'</span>'; } clock(); setInterval(clock,30000);
    // DATA - SEEDED FILES
    var FS={
      'Desktop':['Welcome.txt','Oblixel-Academy.lnk'],
      'Documents':['variables.py','main.py','calculator.py','bot.py','shopping.py','hello.py'],
      'Downloads':['VSCodeSetup.exe','Python-Installer.exe','Oblixel-Guide.pdf'],
      'Pictures':['wallpaper.jpg','screenshot.png'],
      'Music':['focus.mp3'],
      'Videos':[]
    };
    var FILES={'variables.py':'name = "Joe"\nprint(name)\n','main.py':'greeting = "Hello, Ada"\nprint(greeting)\n','calculator.py':'a = 10\nb = 5\nprint(a + b)\n','bot.py':'# Trading AI\nprint("Bot ready")\n','shopping.py':'item = "book"\nprice = 12\nprint(item)\nprint(price)\n','hello.py':'print("Hello Oblixel!")\n','Welcome.txt':'Welcome to Oblixel PC!\nDouble-click VS Code to start coding.\n','VSCodeSetup.exe':'[Installer] Visual Studio Code Setup\nVersion 1.95.0','Python-Installer.exe':'[Installer] Python 3.11','Oblixel-Guide.pdf':'Oblixel Guide PDF'};
    var cur='variables.py'; var curFolder='Documents'; var vsInstalled=true; var winZ=10;
    function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
    function hl(line){ var out='',re=/(#.*$)|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|\\b([A-Za-z_][A-Za-z0-9_]*)\\b|(\\b\\d+(?:\\.\\d+)?\\b)/g,last=0,m; while((m=re.exec(line))!==null){ if(m.index>last) out+='<span style="color:#d4d4d4">'+esc(line.slice(last,m.index))+'</span>'; if(m[1]) out+='<span style="color:#6a9955">'+esc(m[1])+'</span>'; else if(m[2]) out+='<span style="color:#ce9178">'+esc(m[2])+'</span>'; else if(m[3]){ if(m[3]==='print') out+='<span style="color:#dcdcaa">'+m[3]+'</span>'; else if(['def','class','if','elif','else','for','while','import','from','return'].indexOf(m[3])!==-1) out+='<span style="color:#c586c0">'+m[3]+'</span>'; else out+='<span style="color:#9cdcfe">'+m[3]+'</span>'; } else if(m[4]) out+='<span style="color:#b5cea8">'+m[4]+'</span>'; last=m.index+m[0].length; } if(last<line.length) out+='<span style="color:#d4d4d4">'+esc(line.slice(last))+'</span>'; return out||' '; }
    function parseVars(code){ var vars={}; var re=/([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*(?:"([^"]*)"|'([^']*)'|(\\d+(?:\\.\\d+)?))/g,m; while((m=re.exec(code))!==null) vars[m[1]]=m[2]!==undefined?m[2]:(m[3]!==undefined?m[3]:m[4]); return vars; }
    // WINDOW MANAGER
    function makeWindow(id,title,icon,bodyHtml,w,h){
      var layer=document.getElementById('adaWinLayer'); var ex=document.getElementById(id); if(ex){ ex.style.display='flex'; ex.style.zIndex=++winZ; return ex; }
      var wdiv=document.createElement('div'); wdiv.id=id; wdiv.style.cssText='position:absolute;left:20px;top:16px;width:'+w+';height:'+h+';max-width:96%;max-height:92%;background:#1e1e1e;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden;display:flex;flex-direction:column;pointer-events:auto;border:1px solid #444;z-index:'+(++winZ);
      wdiv.innerHTML='<div style="height:36px;background:#323233;display:flex;align-items:center;padding:0 10px;gap:8px;font-size:12px;flex-shrink:0;"><img src="'+icon+'" style="width:18px;height:18px;"><span style="font-weight:600;">'+title+'</span><span style="margin-left:auto;display:flex;gap:6px;"><button data-min style="background:none;border:0;color:#fff;cursor:pointer;padding:2px 8px;">—</button><button data-max style="background:none;border:0;color:#fff;cursor:pointer;padding:2px 8px;">▢</button><button data-close style="background:#e81123;color:#fff;border:0;border-radius:4px;padding:2px 10px;cursor:pointer;">✕</button></span></div>'+bodyHtml;
      layer.appendChild(wdiv);
      wdiv.querySelector('[data-close]').onclick=function(){ wdiv.style.display='none'; };
      wdiv.querySelector('[data-min]').onclick=function(){ wdiv.style.display='none'; toast(title+' minimized — click its icon to bring it back.'); };
      wdiv.querySelector('[data-max]').onclick=function(){ if(wdiv.style.left==='0px'){ wdiv.style.left='20px'; wdiv.style.top='16px'; wdiv.style.width=w; wdiv.style.height=h; } else { wdiv.style.left='0px'; wdiv.style.top='0px'; wdiv.style.width='100%'; wdiv.style.height='100%'; } };
      wdiv.addEventListener('mousedown',function(){ wdiv.style.zIndex=++winZ; });
      return wdiv;
    }
    function openApp(act,name){
      if(act==='vscode'){ if(!vsInstalled){ toast('VS Code not installed yet.<br>Open Edge → code.visualstudio.com → Download → Install'); openEdge(); return; } openVS(); }
      else if(act==='edge') openEdge();
      else if(act==='explorer') openExplorer();
      else if(act==='settings') openSettings();
      else if(act==='store') toast('Microsoft Store — simulated. Search VS Code there too.');
      else if(act==='chrome') openEdge();
    }
    // DESKTOP ICONS
    var ICONS=[{name:'This PC',icon:PC,act:'explorer'},{name:'Recycle Bin',icon:BIN,act:'explorer'},{name:'Visual Studio Code',icon:VS,act:'vscode'},{name:'Microsoft Edge',icon:EDGE,act:'edge'},{name:'File Explorer',icon:FOLDER,act:'explorer'},{name:'Settings',icon:SET,act:'settings'},{name:'WhatsApp',icon:WHATS,act:'edge'}];
    document.getElementById('adaDesktopIcons').innerHTML=ICONS.map(function(ic){ return '<div data-icon="'+ic.act+'" data-name="'+ic.name+'" style="width:88px;text-align:center;cursor:pointer;padding:8px 4px;border-radius:8px;"><img src="'+ic.icon+'" style="width:44px;height:44px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45));"><div style="font-size:11px;color:#fff;text-shadow:0 1px 4px #000;margin-top:4px;">'+ic.name+'</div></div>'; }).join('');
    document.querySelectorAll('#adaDesktopIcons > div').forEach(function(el){ el.addEventListener('click',function(){ document.querySelectorAll('#adaDesktopIcons > div').forEach(function(x){ x.style.background='transparent'; }); el.style.background='rgba(255,255,255,.25)'; }); el.addEventListener('dblclick',function(){ openApp(el.getAttribute('data-icon'), el.getAttribute('data-name')); }); });
    document.querySelectorAll('.adaTaskBtn').forEach(function(b){ b.onclick=function(){ openApp(b.getAttribute('data-task')); }; });
    // START + SEARCH - REAL
    var APPS=[{name:'Visual Studio Code',icon:VS,act:'vscode',kw:'vs code vscode editor'},{name:'Microsoft Edge',icon:EDGE,act:'edge',kw:'edge browser internet'},{name:'File Explorer',icon:FOLDER,act:'explorer',kw:'explorer files folder'},{name:'Settings',icon:SET,act:'settings',kw:'settings system about version'},{name:'Microsoft Store',icon:STORE,act:'store',kw:'store apps'},{name:'WhatsApp',icon:WHATS,act:'edge',kw:'whatsapp chat'},{name:'Calculator',icon:'https://img.icons8.com/fluency/96/calculator.png',act:'settings',kw:'calculator'}];
    function renderStart(filter){
      var q=(filter||'').toLowerCase();
      var c=document.getElementById('adaStartContent');
      if(q){
        var hits=APPS.filter(function(a){ return a.name.toLowerCase().indexOf(q)!==-1||a.kw.indexOf(q)!==-1; });
        var fhits=[]; Object.keys(FS).forEach(function(f){ FS[f].forEach(function(fn){ if(fn.toLowerCase().indexOf(q)!==-1) fhits.push({folder:f,file:fn}); }); });
        c.innerHTML='<div style="font-size:12px;color:#aaa;margin:14px 0 8px;">SEARCH RESULTS</div>'+(hits.length?hits.map(function(a){ return '<div data-start="'+a.act+'" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:8px;cursor:pointer;background:#2b2b2b;margin-bottom:6px;"><img src="'+a.icon+'" style="width:28px;height:28px;"> '+a.name+' <span style="margin-left:auto;font-size:11px;color:#888;">App • Enter to open</span></div>'; }).join(''):'<div style="font-size:13px;color:#888;">No apps found</div>')+(fhits.length?'<div style="font-size:12px;color:#aaa;margin:12px 0 8px;">FILES</div>'+fhits.map(function(f){ return '<div data-openfile="'+f.file+'" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:8px;cursor:pointer;background:#2b2b2b;margin-bottom:6px;">📄 '+f.file+' <span style="margin-left:auto;font-size:11px;color:#888;">'+f.folder+'</span></div>'; }).join(''):'');
      } else {
        c.innerHTML='<div style="display:flex;justify-content:space-between;margin:14px 0 8px;"><span style="font-size:12px;color:#aaa;">Pinned</span><span style="font-size:12px;color:#3794ff;cursor:pointer;">All apps ›</span></div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;">'+APPS.map(function(a){ return '<div data-start="'+a.act+'" style="text-align:center;cursor:pointer;padding:10px 4px;border-radius:8px;background:#2b2b2b;"><img src="'+a.icon+'" style="width:32px;height:32px;"><div style="font-size:11px;margin-top:6px;">'+a.name+'</div></div>'; }).join('')+'</div><div style="font-size:12px;color:#aaa;margin:16px 0 8px;">Recommended</div><div style="font-size:12px;line-height:2;color:#ccc;">📄 variables.py — Recently opened<br>📄 calculator.py — Recently opened<br>📁 Downloads — VSCodeSetup.exe</div><div style="display:flex;justify-content:space-between;margin-top:16px;"><span style="display:flex;gap:8px;align-items:center;"><img src="'+USER+'" style="width:22px;height:22px;"> Admin</span><span>⏻ Power</span></div>';
      }
      c.querySelectorAll('[data-start]').forEach(function(el){ el.onclick=function(){ document.getElementById('adaStartMenu').style.display='none'; openApp(el.getAttribute('data-start')); }; });
      c.querySelectorAll('[data-openfile]').forEach(function(el){ el.onclick=function(){ document.getElementById('adaStartMenu').style.display='none'; var f=el.getAttribute('data-openfile'); if(f.indexOf('.py')!==-1){ cur=f; openVS(); } else openExplorer(); }; });
    }
    function toggleStart(){ var m=document.getElementById('adaStartMenu'); var show=m.style.display!=='block'; m.style.display=show?'block':'none'; if(show){ renderStart(''); setTimeout(function(){ document.getElementById('adaStartSearch').focus(); },50); } }
    document.getElementById('adaStartBtn').onclick=function(e){ e.stopPropagation(); toggleStart(); };
    document.getElementById('adaTaskSearchBtn').onclick=function(e){ e.stopPropagation(); toggleStart(); };
    document.getElementById('adaStartSearch').addEventListener('input',function(){ renderStart(this.value); });
    document.getElementById('adaStartSearch').addEventListener('keydown',function(e){ if(e.key==='Enter'){ var first=document.querySelector('#adaStartContent [data-start]'); if(first){ document.getElementById('adaStartMenu').style.display='none'; openApp(first.getAttribute('data-start')); } } });
    document.getElementById('adaDesktop').addEventListener('click',function(){ document.getElementById('adaStartMenu').style.display='none'; document.getElementById('adaQuick').style.display='none'; document.getElementById('adaCtx').style.display='none'; });
    // QUICK SETTINGS - REAL GROUPED TRAY
    document.getElementById('adaTrayBtn').onclick=function(e){ e.stopPropagation(); var q=document.getElementById('adaQuick'); q.style.display=q.style.display==='block'?'none':'block'; document.getElementById('adaStartMenu').style.display='none'; };
    document.getElementById('adaBright').addEventListener('input',function(){ document.getElementById('adaBrightVal').textContent=this.value+'%'; document.getElementById('adaDesktop').style.filter='brightness('+(0.5+this.value/200)+')'; });
    document.getElementById('adaVol').addEventListener('input',function(){ document.getElementById('adaVolVal').textContent=this.value+'%'; });
    document.querySelectorAll('[data-q]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-q'); if(k==='wifi'){ var s=document.getElementById('adaWifiState'); s.textContent=s.textContent==='Off'?'Oblixel-WiFi':'Off'; b.style.background=s.textContent==='Off'?'#444':'#007acc'; } else if(k==='bt'){ var s=document.getElementById('adaBtState'); s.textContent=s.textContent==='Off'?'On':'Off'; } else if(k==='air'){ var s=document.getElementById('adaAirState'); s.textContent=s.textContent==='Off'?'On':'Off'; } }; });
    document.getElementById('adaQuickSettings').onclick=function(){ document.getElementById('adaQuick').style.display='none'; openSettings(); };
    // CONTEXT MENU
    document.getElementById('adaDesktop').addEventListener('contextmenu',function(e){ e.preventDefault(); var c=document.getElementById('adaCtx'); c.style.display='block'; c.style.left=(e.clientX-10)+'px'; c.style.top=(e.clientY-10)+'px'; });
    document.querySelectorAll('.adaCtxItem').forEach(function(it){ it.onclick=function(){ var a=it.getAttribute('data-act'); document.getElementById('adaCtx').style.display='none'; if(a==='vscode') openVS(); else if(a==='explorer') openExplorer(); else if(a==='settings') openSettings(); else toast('Desktop refreshed'); }; });
    // EXPLORER - REAL
    function openExplorer(){
      var body='<div style="display:flex;flex:1;min-height:0;color:#ddd;"><div style="width:200px;background:#252526;flex-shrink:0;padding:10px;overflow-y:auto;"><div style="font-size:11px;color:#aaa;">HOME</div><div id="adaExpNav" style="margin-top:8px;font-size:13px;"></div></div><div style="flex:1;display:flex;flex-direction:column;min-width:0;"><div style="display:flex;gap:8px;padding:10px;border-bottom:1px solid #333;align-items:center;flex-shrink:0;"><span>← → ↑</span><span style="background:#333;border-radius:6px;padding:7px 10px;flex:1;font-size:12px;">📁 This PC &gt; <b id="adaExpPath" style="color:#fff;">'+curFolder+'</b></span><input id="adaExpSearch" placeholder="Search '+curFolder+'" style="background:#333;border:1px solid #444;border-radius:6px;padding:7px 10px;color:#fff;width:200px;"><button id="adaExpNew" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:7px 10px;cursor:pointer;">+ New</button></div><div style="display:flex;gap:10px;padding:8px 10px;font-size:11px;color:#aaa;border-bottom:1px solid #333;"><span>New</span><span>Cut</span><span>Copy</span><span>Paste</span><span>Rename</span><span>Share</span><span>Delete</span><span style="margin-left:auto;">View: Tiles ▾</span></div><div id="adaExpFiles" style="flex:1;overflow-y:auto;padding:12px;"></div><div style="padding:8px 12px;font-size:11px;color:#888;border-top:1px solid #333;"><span id="adaExpCount"></span> • Double-click a .py file to open in VS Code • Right-click file for options</div></div></div>';
      var w=makeWindow('adaWinExplorer','File Explorer',FOLDER,body,'720px','480px');
      function renderNav(){ var nav=w.querySelector('#adaExpNav'); var items=['Home','Desktop','Documents','Downloads','Pictures','Music','This PC']; nav.innerHTML=items.map(function(it){ return '<div data-nav="'+it+'" style="padding:8px;border-radius:6px;cursor:pointer;background:'+(it===curFolder||(it==='This PC'&&curFolder==='This PC')?'#37373d':'transparent')+';">'+(it==='This PC'?'🖥️ ':it==='Home'?'🏠 ':'📁 ')+it+'</div>'; }).join(''); nav.querySelectorAll('[data-nav]').forEach(function(el){ el.onclick=function(){ var n=el.getAttribute('data-nav'); if(n==='Home'){ curFolder='Documents'; } else curFolder=n; renderNav(); renderFiles(''); w.querySelector('#adaExpPath').textContent=curFolder; w.querySelector('#adaExpSearch').placeholder='Search '+curFolder; }; }); }
      function renderFiles(q){
        var list = curFolder==='This PC' ? ['Local Disk (C:)','Desktop','Documents','Downloads'] : (FS[curFolder]||[]);
        if(q){ list=list.filter(function(f){ return f.toLowerCase().indexOf(q.toLowerCase())!==-1; }); }
        var box=w.querySelector('#adaExpFiles');
        if(curFolder==='This PC' && !q){ box.innerHTML='<div style="font-size:12px;color:#aaa;margin-bottom:10px;">Devices and drives (1)</div><div style="display:flex;gap:12px;align-items:center;background:#252526;border-radius:8px;padding:14px;"><div style="font-size:32px;">💽</div><div><div style="font-weight:700;color:#fff;">Local Disk (C:)</div><div style="font-size:11px;color:#aaa;">120 GB free of 256 GB</div><div style="width:220px;height:8px;background:#444;border-radius:999px;margin-top:6px;overflow:hidden;"><div style="width:53%;height:100%;background:#007acc;"></div></div></div></div><div style="margin-top:16px;">'+['Desktop','Documents','Downloads'].map(function(f){ return '<div data-nav2="'+f+'" style="padding:10px;background:#252526;border-radius:8px;margin-bottom:6px;cursor:pointer;">📁 '+f+'</div>'; }).join('')+'</div>'; box.querySelectorAll('[data-nav2]').forEach(function(el){ el.onclick=function(){ curFolder=el.getAttribute('data-nav2'); renderNav(); renderFiles(''); w.querySelector('#adaExpPath').textContent=curFolder; }; }); }
        else { box.innerHTML=list.length?list.map(function(fn){ var isExe=fn.indexOf('.exe')!==-1; var isPy=fn.indexOf('.py')!==-1; return '<div data-file="'+fn+'" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:8px;cursor:pointer;background:#252526;margin-bottom:6px;"><img src="'+(isExe?'https://img.icons8.com/fluency/96/installing-updates.png':isPy?VS:FOLDER)+'" style="width:24px;height:24px;"> <span>'+fn+'</span><span style="margin-left:auto;font-size:11px;color:#888;">'+(isExe?'Application':isPy?'Python File':'File')+' • <button data-del="'+fn+'" style="background:none;border:0;color:#888;cursor:pointer;">Delete</button> <button data-ren="'+fn+'" style="background:none;border:0;color:#888;cursor:pointer;">Rename</button></span></div>'; }).join(''):'<div style="color:#888;padding:20px;text-align:center;">No files found — try another folder or clear search.</div>'; }
        w.querySelector('#adaExpCount').textContent=list.length+' items';
        box.querySelectorAll('[data-file]').forEach(function(el){ el.addEventListener('dblclick',function(){ var fn=el.getAttribute('data-file'); if(fn.indexOf('.py')!==-1){ cur=fn; openVS(); } else if(fn==='VSCodeSetup.exe'){ runInstaller(); } else if(fn.indexOf('.txt')!==-1||fn.indexOf('.pdf')!==-1){ toast('Opened <b>'+fn+'</b> — simulated preview'); } else toast('Opened <b>'+fn+'</b>'); }); });
        box.querySelectorAll('[data-del]').forEach(function(el){ el.onclick=function(e){ e.stopPropagation(); var fn=el.getAttribute('data-del'); var arr=FS[curFolder]; var i=arr.indexOf(fn); if(i!==-1) arr.splice(i,1); renderFiles(w.querySelector('#adaExpSearch').value); }; });
        box.querySelectorAll('[data-ren]').forEach(function(el){ el.onclick=function(e){ e.stopPropagation(); var fn=el.getAttribute('data-ren'); var nf=prompt('Rename '+fn+' to:',fn); if(!nf||nf===fn) return; var arr=FS[curFolder]; arr[arr.indexOf(fn)]=nf; if(FILES[fn]){ FILES[nf]=FILES[fn]; delete FILES[fn]; if(cur===fn) cur=nf; } renderFiles(''); }; });
      }
      renderNav(); renderFiles('');
      w.querySelector('#adaExpSearch').addEventListener('input',function(){ renderFiles(this.value); });
      w.querySelector('#adaExpNew').onclick=function(){ var n=prompt('New file name:','new_file.py'); if(!n) return; FS[curFolder].push(n); FILES[n]=''; renderFiles(''); };
    }
    function runInstaller(){
      toast('<b>VS Code Installer</b><br>Installing Visual Studio Code 1.95.0...<br>Progress: 0% → 100%');
      setTimeout(function(){ vsInstalled=true; toast('✅ <b>VS Code installed!</b><br>Double-click its desktop icon to open it.'); },1800);
    }
    // SETTINGS - REAL
    function openSettings(){
      var body='<div style="display:flex;flex:1;min-height:0;color:#ddd;"><div style="width:200px;background:#252526;flex-shrink:0;padding:12px;overflow-y:auto;"><div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;"><img src="'+USER+'" style="width:32px;height:32px;border-radius:50%;"> <div><div style="font-weight:700;">Admin</div><div style="font-size:11px;color:#aaa;">admin@oblixel.com</div></div></div><div id="adaSetNav" style="font-size:13px;"></div></div><div id="adaSetBody" style="flex:1;overflow-y:auto;padding:20px;"></div></div>';
      var w=makeWindow('adaWinSettings','Settings',SET,body,'720px','500px');
      var page='System';
      function renderNav(){ var nav=w.querySelector('#adaSetNav'); var items=['System','Bluetooth & devices','Network & internet','Personalization','Apps','Accounts','Time & language','Gaming','Accessibility','Privacy & security','Windows Update']; nav.innerHTML=items.map(function(it){ return '<div data-set="'+it+'" style="padding:9px 10px;border-radius:6px;cursor:pointer;background:'+(it===page?'#37373d':'transparent')+';">'+it+'</div>'; }).join(''); nav.querySelectorAll('[data-set]').forEach(function(el){ el.onclick=function(){ page=el.getAttribute('data-set'); renderNav(); renderPage(); }; }); }
      function renderPage(){
        var b=w.querySelector('#adaSetBody');
        if(page==='System'){ b.innerHTML='<h2 style="margin:0;color:#fff;">System</h2><p style="color:#aaa;font-size:13px;">Display, sound, notifications, power</p><div style="background:#252526;border-radius:10px;padding:16px;margin-top:14px;"><div style="font-weight:700;color:#fff;">Oblixel-PC</div><div style="font-size:12px;color:#aaa;margin-top:4px;">Device name • Rename</div></div><div style="background:#252526;border-radius:10px;padding:16px;margin-top:10px;"><div style="font-weight:700;color:#fff;">Device specifications</div><div style="font-size:13px;line-height:2;margin-top:6px;">Processor: Intel Core i7-12700H @ 2.30GHz<br>Installed RAM: 16.0 GB<br>System type: 64-bit operating system, x64-based processor<br>Pen and touch: Touch support</div></div><div style="background:#252526;border-radius:10px;padding:16px;margin-top:10px;"><div style="font-weight:700;color:#fff;">Windows specifications</div><div style="font-size:13px;line-height:2;margin-top:6px;">Edition: <b style="color:#fff;">Windows 11 Pro</b><br>Version: <b style="color:#fff;">24H2</b><br>Installed on: 27/11/2026<br>OS build: 26100.1<br>Experience: Windows Feature Experience Pack 1000.26100.1.0</div></div><button data-about style="margin-top:12px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 14px;cursor:pointer;">Copy specifications</button>'; b.querySelector('[data-about]').onclick=function(){ toast('Specifications copied — Oblixel-PC, Windows 11 Pro 24H2'); }; }
        else if(page==='Personalization'){ b.innerHTML='<h2 style="margin:0;color:#fff;">Personalization</h2><p style="color:#aaa;">Background, colors, lock screen</p><div style="margin-top:14px;">Current wallpaper:</div><img src="'+WALL+'" style="width:100%;height:180px;object-fit:cover;border-radius:10px;margin-top:8px;"><div style="display:flex;gap:8px;margin-top:10px;"><button data-wall style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 12px;cursor:pointer;">Change to Unsplash Flowers</button><button data-theme style="background:#333;color:#fff;border:0;border-radius:6px;padding:9px 12px;cursor:pointer;">Dark Theme: On</button></div>'; b.querySelector('[data-wall]').onclick=function(){ toast('Wallpaper changed — real Unsplash photo'); }; b.querySelector('[data-theme]').onclick=function(){ toast('Theme: Dark — already on'); }; }
        else if(page==='Apps'){ b.innerHTML='<h2 style="margin:0;color:#fff;">Apps</h2><p style="color:#aaa;">Installed apps</p><div style="margin-top:12px;">'+[['Visual Studio Code',VS,'1.95.0'],['Microsoft Edge',EDGE,'124.0'],['Google Chrome',CHROME,'126.0'],['WhatsApp',WHATS,'2.24']].map(function(a){ return '<div style="display:flex;gap:12px;align-items:center;background:#252526;border-radius:8px;padding:12px;margin-bottom:8px;"><img src="'+a[1]+'" style="width:28px;height:28px;"> <b>'+a[0]+'</b> <span style="margin-left:auto;font-size:12px;color:#aaa;">'+a[2]+'</span></div>'; }).join('')+'</div>'; }
        else { b.innerHTML='<h2 style="margin:0;color:#fff;">'+page+'</h2><p style="color:#aaa;margin-top:8px;">This page is simulated for learning.<br><br>Real Windows 11 layout: left rail + right content.<br>Try <b>System</b> for version, <b>Personalization</b> for wallpaper, <b>Apps</b> for installed apps.</p>'; }
      }
      renderNav(); renderPage();
    }
    // EDGE - REAL
    function openEdge(){
      var body='<div style="display:flex;flex-direction:column;flex:1;min-height:0;background:#fff;color:#111;"><div style="display:flex;gap:6px;padding:8px;background:#f1f1f1;align-items:center;"><span>← → ↻</span><div style="display:flex;gap:6px;"><button data-tab="new" style="background:#fff;border:1px solid #ddd;border-radius:999px;padding:5px 12px;cursor:pointer;font-size:12px;">New Tab ✕</button><button data-tab="oblixel" style="background:#e8e8e8;border:1px solid #ddd;border-radius:999px;padding:5px 12px;cursor:pointer;font-size:12px;">Oblixel Academy</button><button data-tab="vs" style="background:#e8e8e8;border:1px solid #ddd;border-radius:999px;padding:5px 12px;cursor:pointer;font-size:12px;">Download VS Code</button></div></div><div style="display:flex;gap:8px;padding:8px;background:#fff;border-bottom:1px solid #eee;align-items:center;"><span>🔒</span><input id="adaEdgeUrl" value="https://code.visualstudio.com" style="flex:1;background:#f1f1f1;border:0;border-radius:999px;padding:9px 14px;outline:none;"><button id="adaEdgeGo" style="background:#007acc;color:#fff;border:0;border-radius:999px;padding:8px 14px;cursor:pointer;">Go</button></div><div id="adaEdgeBody" style="flex:1;overflow-y:auto;padding:20px;"></div></div>';
      var w=makeWindow('adaWinEdge','Microsoft Edge',EDGE,body,'760px','500px');
      function renderEdge(url){
        var b=w.querySelector('#adaEdgeBody'); var u=(url||'newtab').toLowerCase();
        if(u.indexOf('code.visualstudio')!==-1||u.indexOf('vscode')!==-1){
          b.innerHTML='<div style="max-width:600px;margin:0 auto;text-align:center;"><img src="'+VS+'" style="width:64px;height:64px;"><h1 style="font-size:28px;margin:10px 0 6px;">Visual Studio Code</h1><p style="color:#555;">Code editing. Redefined.<br>Free. Built on open source. Runs everywhere.</p><div style="background:#007acc;color:#fff;border-radius:8px;padding:14px;margin:16px 0;cursor:pointer;font-weight:700;" id="adaDownloadVS">⬇ Download for Windows<br><span style="font-size:12px;font-weight:400;">Stable Build • 1.95.0 • Free</span></div><p style="font-size:12px;color:#888;">By downloading, you agree to the license. This download is simulated inside Oblixel PC — safe for learning.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:14px;"><span style="background:#f1f1f1;border-radius:999px;padding:6px 12px;font-size:12px;">Windows</span><span style="background:#f1f1f1;border-radius:999px;padding:6px 12px;font-size:12px;">Mac</span><span style="background:#f1f1f1;border-radius:999px;padding:6px 12px;font-size:12px;">Linux</span></div><div id="adaDlProgress" style="margin-top:16px;"></div></div>';
          b.querySelector('#adaDownloadVS').onclick=function(){
            var p=b.querySelector('#adaDlProgress'); p.innerHTML='<div style="background:#f1f1f1;border-radius:999px;height:12px;overflow:hidden;"><div id="adaDlBar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="adaDlTxt" style="font-size:12px;margin-top:6px;">Downloading VSCodeSetup.exe — 0%</div>';
            var pr=0; var iv=setInterval(function(){ pr+=18; var bar=b.querySelector('#adaDlBar'); if(bar) bar.style.width=Math.min(100,pr)+'%'; var t=b.querySelector('#adaDlTxt'); if(t) t.textContent='Downloading VSCodeSetup.exe — '+Math.min(100,pr)+'%'; if(pr>=100){ clearInterval(iv); if(FS['Downloads'].indexOf('VSCodeSetup.exe')===-1) FS['Downloads'].push('VSCodeSetup.exe'); p.innerHTML='<div style="background:#e6f4ea;border-radius:8px;padding:12px;">✅ Download complete! <b>VSCodeSetup.exe</b> is in Downloads.<br><button id="adaInstallBtn" style="margin-top:8px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:8px 14px;cursor:pointer;">▶ Install Now</button> <button id="adaOpenDl" style="margin-top:8px;background:#333;color:#fff;border:0;border-radius:6px;padding:8px 14px;cursor:pointer;">Open Downloads</button></div>'; b.querySelector('#adaInstallBtn').onclick=function(){ runInstaller(); }; b.querySelector('#adaOpenDl').onclick=function(){ curFolder='Downloads'; openExplorer(); }; } },280);
          };
        } else if(u.indexOf('oblixel')!==-1){
          b.innerHTML='<div style="max-width:600px;margin:0 auto;"><h1>🎓 Oblixel Academy</h1><p>Learn Python from zero to certification.</p><div style="background:#f1f1f1;border-radius:10px;padding:16px;">Python Course • 15 Modules • 7h 30m<br><button style="margin-top:10px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 14px;cursor:pointer;">Continue Learning</button></div></div>';
        } else {
          b.innerHTML='<div style="max-width:600px;margin:20px auto;text-align:center;"><img src="'+EDGE+'" style="width:48px;height:48px;"><h2>New Tab</h2><input id="adaEdgeSearch" placeholder="Search the web or type a URL" style="width:100%;background:#f1f1f1;border:0;border-radius:999px;padding:12px 16px;"><div style="display:flex;gap:10px;justify-content:center;margin-top:16px;">'+[['Oblixel','oblixelacademy.com'],['VS Code','code.visualstudio.com'],['GitHub','GitHub.com']].map(function(s){ return '<div data-quick="'+s[1]+'" style="background:#f1f1f1;border-radius:10px;padding:14px;cursor:pointer;flex:1;">'+s[0]+'</div>'; }).join('')+'</div></div>';
          var s=b.querySelector('#adaEdgeSearch'); if(s) s.addEventListener('keydown',function(e){ if(e.key==='Enter'){ w.querySelector('#adaEdgeUrl').value=this.value; renderEdge(this.value); } });
          b.querySelectorAll('[data-quick]').forEach(function(el){ el.onclick=function(){ w.querySelector('#adaEdgeUrl').value=el.getAttribute('data-quick'); renderEdge(el.getAttribute('data-quick')); }; });
        }
      }
      w.querySelector('#adaEdgeGo').onclick=function(){ renderEdge(w.querySelector('#adaEdgeUrl').value); };
      w.querySelector('#adaEdgeUrl').addEventListener('keydown',function(e){ if(e.key==='Enter') renderEdge(this.value); });
      w.querySelectorAll('[data-tab]').forEach(function(t){ t.onclick=function(){ var tb=t.getAttribute('data-tab'); if(tb==='new') renderEdge('newtab'); else if(tb==='oblixel') renderEdge('oblixel'); else renderEdge('newtab'); }; });
      renderEdge('newtab');
    }
    // VS CODE - REAL
    function openVS(){
      var body='<div style="display:flex;flex:1;min-height:0;"><div style="width:48px;background:#333;display:flex;flex-direction:column;align-items:center;padding:8px 0;gap:8px;"><button style="width:40px;height:40px;background:#1e1e1e;border:0;border-left:2px solid #fff;cursor:pointer;"><img src="'+FOLDER+'" style="width:22px;height:22px;"></button><button data-vsact="search" class="adaVSAct" style="width:40px;height:40px;background:transparent;border:0;cursor:pointer;"><img src="'+SEARCH+'" style="width:22px;height:22px;"></button><button data-vsact="git" class="adaVSAct" style="width:40px;height:40px;background:transparent;border:0;cursor:pointer;"><img src="'+GIT+'" style="width:22px;height:22px;"></button><button data-vsact="run" class="adaVSAct" style="width:40px;height:40px;background:transparent;border:0;cursor:pointer;"><img src="'+PLAY+'" style="width:22px;height:22px;"></button><button data-vsact="ext" class="adaVSAct" style="width:40px;height:40px;background:transparent;border:0;cursor:pointer;"><img src="'+GRID+'" style="width:22px;height:22px;"></button></div><div style="width:210px;background:#252526;flex-shrink:0;padding:10px;overflow-y:auto;"><div style="font-size:11px;color:#bbb;">EXPLORER</div><div style="font-size:12px;color:#fff;font-weight:700;margin-top:10px;">⌄ OBLIXEL-ACADEMY</div><div id="adaVSFileList" style="margin-top:6px;"></div></div><div style="flex:1;display:flex;flex-direction:column;min-width:0;"><div style="display:flex;background:#252526;align-items:center;"><div id="adaVSTabs" style="display:flex;"></div><button id="adaVSNewFileTop" style="background:none;border:0;color:#aaa;padding:6px 10px;cursor:pointer;">+</button><button id="adaVSRunTop" style="margin-left:auto;margin-right:10px;background:#0e8a3e;color:#fff;border:0;border-radius:5px;padding:5px 12px;font-weight:700;cursor:pointer;">▷ Run</button></div><div id="adaVSContent" style="flex:1;overflow-y:auto;background:#1e1e1e;min-height:200px;"></div><div style="height:170px;background:#1e1e1e;border-top:1px solid #1e1e1e;display:flex;flex-direction:column;flex-shrink:0;"><div style="display:flex;gap:8px;padding:6px 10px;"><span style="color:#fff;font-size:11px;border-bottom:2px solid #fff;padding:6px;">TERMINAL</span><span style="margin-left:auto;"><button id="adaVSClear" style="background:none;border:0;color:#aaa;cursor:pointer;">Clear</button></span></div><div style="display:flex;gap:8px;padding:6px 10px;"><span style="font-family:monospace;font-size:12px;color:#888;padding:8px 0;">PS C:\\Oblixel\\Python&gt;</span><input id="adaVSTermInput" placeholder="pip install requests • python variables.py • ls" style="flex:1;background:#252526;border:1px solid #333;border-radius:6px;padding:8px;color:#fff;"><button id="adaVSTermRun" style="background:#0e8a3e;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-weight:700;cursor:pointer;">Run</button></div><div id="adaVSTerm" style="flex:1;overflow-y:auto;padding:6px 12px;font-family:Consolas,monospace;font-size:12.5px;white-space:pre-wrap;">PS C:\\Oblixel\\Python&gt; Ready</div></div><div style="height:26px;background:#007acc;color:#fff;display:flex;align-items:center;gap:12px;padding:0 10px;font-size:12px;">⎇ main* <span id="adaVSPos">Ln 1, Col 1</span><span style="margin-left:auto;">UTF-8 • Python 3.11</span></div></div></div>';
      var w=makeWindow('adaWinVS','Visual Studio Code',VS,body,'760px','520px');
      function renderVSTabs(){ w.querySelector('#adaVSTabs').innerHTML='<button data-tab="welcome" style="background:#1e1e1e;color:#fff;border:0;padding:8px 14px;font-size:12px;cursor:pointer;">Welcome ✕</button>'+Object.keys(FILES).filter(function(f){ return f.indexOf('.py')!==-1; }).map(function(f){ return '<button data-tab="'+f+'" style="background:'+(f===cur?'#1e1e1e':'#2d2d2d')+';color:#fff;border:0;padding:8px 12px;font-size:12px;cursor:pointer;">'+f+(f===cur?' ✕':'')+'</button>'; }).join(''); w.querySelectorAll('#adaVSTabs button').forEach(function(b){ b.onclick=function(){ var t=b.getAttribute('data-tab'); if(t==='welcome') renderWelcome(); else { cur=t; renderVSTabs(); renderVSFiles(); renderEditor(); } }; }); }
      function renderVSFiles(){ w.querySelector('#adaVSFileList').innerHTML=Object.keys(FILES).filter(function(f){ return f.indexOf('.py')!==-1; }).map(function(f){ return '<div style="display:flex;"><button data-f="'+f+'" style="flex:1;text-align:left;background:'+(f===cur?'#37373d':'transparent')+';color:#fff;border:0;padding:6px 8px;border-radius:5px;cursor:pointer;font-size:12px;display:flex;gap:6px;align-items:center;"><img src="'+VS+'" style="width:14px;height:14px;"> '+f+'</button></div>'; }).join(''); w.querySelectorAll('#adaVSFileList [data-f]').forEach(function(b){ b.onclick=function(){ cur=b.getAttribute('data-f'); renderVSTabs(); renderVSFiles(); renderEditor(); }; }); }
      function renderWelcome(){ var c=w.querySelector('#adaVSContent'); c.innerHTML='<div style="max-width:640px;margin:0 auto;padding:24px;color:#ccc;"><div style="display:flex;justify-content:space-between;"><div><h1 style="font-size:30px;color:#fff;margin:0;font-weight:300;">Visual Studio Code</h1><p style="color:#999;">Editing evolved</p></div><img src="'+VS+'" style="width:44px;height:44px;"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:18px;"><div><b style="color:#fff;">Start</b><div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;"><a data-act="newfile" style="color:#3794ff;cursor:pointer;">New File...</a><a data-act="openfile" style="color:#3794ff;cursor:pointer;">Open File...</a><a data-act="openfolder" style="color:#3794ff;cursor:pointer;">Open Folder...</a></div></div><div><b style="color:#fff;">Recent</b><div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;"><a data-recent="variables.py" style="color:#3794ff;cursor:pointer;">Oblixel-Academy</a><a data-recent="bot.py" style="color:#3794ff;cursor:pointer;">Trading_AI</a><a data-recent="main.py" style="color:#3794ff;cursor:pointer;">omnixra-ai</a></div></div></div><div style="margin-top:18px;"><b style="color:#fff;">Walkthroughs</b><div style="display:flex;gap:10px;margin-top:8px;"><div style="flex:1;background:#252526;border-radius:8px;padding:12px;">Get started with VS Code</div><div style="flex:1;background:#252526;border-radius:8px;padding:12px;">Learn the Fundamentals</div></div></div></div>'; c.querySelectorAll('[data-act]').forEach(function(a){ a.onclick=function(){ if(a.getAttribute('data-act')==='newfile') newFile(); else { cur='variables.py'; renderVSTabs(); renderVSFiles(); renderEditor(); } }; }); c.querySelectorAll('[data-recent]').forEach(function(a){ a.onclick=function(){ cur=a.getAttribute('data-recent'); renderVSTabs(); renderVSFiles(); renderEditor(); }; }); }
      function newFile(){ var n=prompt('New file name:','new_file.py'); if(!n) return; FILES[n]=''; if(FS['Documents'].indexOf(n)===-1) FS['Documents'].push(n); cur=n; renderVSTabs(); renderVSFiles(); renderEditor(); }
      function renderEditor(){ var c=w.querySelector('#adaVSContent'); var code=FILES[cur]||''; c.innerHTML='<div style="position:relative;height:100%;background:#1e1e1e;min-height:260px;"><div id="adaCodeHl" style="position:absolute;inset:0;padding:14px 12px 14px 52px;font-family:Consolas,monospace;font-size:14px;line-height:22px;white-space:pre;pointer-events:none;"></div><div id="adaCodeGutter" style="position:absolute;left:0;top:0;bottom:0;width:40px;padding:14px 0;text-align:right;font-family:Consolas,monospace;font-size:14px;line-height:22px;color:#6a6a6a;"></div><textarea id="adaCodeEd" spellcheck="false" style="position:relative;width:100%;height:100%;background:transparent;color:transparent;caret-color:#fff;padding:14px 12px 14px 52px;font-family:Consolas,monospace;font-size:14px;line-height:22px;outline:none;border:0;resize:none;white-space:pre;overflow:auto;">'+esc(code)+'</textarea></div>'; var ed=c.querySelector('#adaCodeEd'); function rend(){ var lines=ed.value.split('\n'); var upto=ed.value.slice(0,ed.selectionStart||0); var parts=upto.split('\n'); var pos={line:parts.length,col:upto.length-upto.lastIndexOf('\n')}; c.querySelector('#adaCodeHl').innerHTML=lines.map(function(l,i){ return '<div style="'+(i+1===pos.line?'background:#2a2d2e;':'')+'">'+hl(l)+'</div>'; }).join(''); c.querySelector('#adaCodeGutter').innerHTML=lines.map(function(_,i){ return '<div>'+(i+1)+'</div>'; }).join(''); w.querySelector('#adaVSPos').textContent='Ln '+pos.line+', Col '+pos.col; } ed.addEventListener('input',function(){ FILES[cur]=ed.value; rend(); }); ed.addEventListener('click',rend); ed.addEventListener('keyup',rend); ed.addEventListener('scroll',function(){ c.querySelector('#adaCodeHl').scrollTop=ed.scrollTop; c.querySelector('#adaCodeGutter').scrollTop=ed.scrollTop; }); ed.addEventListener('keydown',function(e){ if(e.key==='Tab'){ e.preventDefault(); var s=ed.selectionStart,en=ed.selectionEnd; ed.value=ed.value.slice(0,s)+'  '+ed.value.slice(en); ed.selectionStart=ed.selectionEnd=s+2; FILES[cur]=ed.value; rend(); } if(e.key==='Enter'){ e.preventDefault(); var s2=ed.selectionStart; var ls=ed.value.lastIndexOf('\n',s2-1)+1; var ind=(ed.value.slice(ls,s2).match(/^\\s*/)||[''])[0]; if(ed.value.slice(ls,s2).trim().endsWith(':')) ind+='  '; ed.value=ed.value.slice(0,s2)+'\n'+ind+ed.value.slice(ed.selectionEnd); ed.selectionStart=ed.selectionEnd=s2+1+ind.length; FILES[cur]=ed.value; rend(); } }); rend(); runVS(); }
      function runVS(){ var code=FILES[cur]||''; var vars=parseVars(code); var outs=[]; var hasErr=false; code.split('\n').forEach(function(line){ var pm=line.match(/print\\(\\s*([^)]*)\\s*\\)/); if(!pm) return; var arg=pm[1].trim(); if(arg.indexOf('+')!==-1){ var parts=arg.split('+').map(function(p){ p=p.trim(); if(p in vars) return vars[p]; if(!isNaN(p)) return Number(p); return p.replace(/["']/g,''); }); if(parts.every(function(p){ return !isNaN(p); })) outs.push(String(parts.reduce(function(a,b){ return Number(a)+Number(b); },0))); else outs.push(parts.join('')); return; } if((arg.charAt(0)==='"'&&arg.slice(-1)==='"')||(arg.charAt(0)==="'"&&arg.slice(-1)==="'")) outs.push(arg.slice(1,-1)); else if(arg in vars) outs.push(vars[arg]); else if(arg){ outs.push('NameError: name "'+arg+'" is not defined'); hasErr=true; } }); var term=w.querySelector('#adaVSTerm'); if(term) term.textContent='PS C:\\Oblixel\\Python> python '+cur+'\n> '+(outs.length?outs.join('\n> '):'(no output)')+'\n[Done] exited with code '+(hasErr?1:0); }
      function termCmd(raw){ var term=w.querySelector('#adaVSTerm'); var cmd=raw.trim(); var c=cmd.toLowerCase(); if(c.indexOf('pip install')===0){ var lib=cmd.split(' ').pop(); term.textContent+='\nPS C:\\Oblixel\\Python> '+cmd+'\nCollecting '+lib+'\nSuccessfully installed '+lib+'-1.0.0\nPS C:\\Oblixel\\Python> '; } else if(c==='ls'||c==='dir'){ term.textContent+='\nPS C:\\Oblixel\\Python> '+cmd+'\n'+Object.keys(FILES).join('   ')+'\nPS C:\\Oblixel\\Python> '; } else if(c.indexOf('python')===0){ runVS(); } else if(c==='clear'){ term.textContent='PS C:\\Oblixel\\Python> '; } else { term.textContent+='\nPS C:\\Oblixel\\Python> '+cmd+'\nSimulated — try: pip install requests, ls, python '+cur+'\nPS C:\\Oblixel\\Python> '; } term.scrollTop=term.scrollHeight; }
      w.querySelector('#adaVSRunTop').onclick=runVS; w.querySelector('#adaVSNewFileTop').onclick=newFile;
      w.querySelector('#adaVSTermRun').onclick=function(){ var inp=w.querySelector('#adaVSTermInput'); termCmd(inp.value); inp.value=''; };
      w.querySelector('#adaVSTermInput').addEventListener('keydown',function(e){ if(e.key==='Enter'){ termCmd(e.target.value); e.target.value=''; } });
      w.querySelector('#adaVSClear').onclick=function(){ w.querySelector('#adaVSTerm').textContent='PS C:\\Oblixel\\Python> '; };
      w.querySelectorAll('.adaVSAct').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-vsact'); if(p==='run') runVS(); else toast('VS Code '+p+' — simulated, Explorer is where files live'); }; });
      renderVSTabs(); renderVSFiles(); renderWelcome();
    }
    document.getElementById('adaBackHome').onclick=function(){ var el=document.getElementById('adaBoardOverlay'); if(el) el.remove(); document.body.style.overflow=''; };
    // First open - show desktop, VS Code not auto-open so user feels PC
    toast('<b>Welcome to Oblixel PC</b><br>Double-click VS Code, or open Edge to download it.<br>Click the WiFi / Volume / Battery group in taskbar for Quick Settings.');
  }
  window.openAdaBoard=newOpenAda;
  window.closeAdaBoard=function(){ var el=document.getElementById('adaBoardOverlay'); if(el) el.remove(); document.body.style.overflow=''; };
  document.addEventListener('click',function(e){ var isAda=false; var el=e.target; while(el&&el!==document.body){ if(el.textContent&&el.textContent.indexOf('Learn from our Tutor')!==-1&&el.textContent.indexOf('Prof. Ada')!==-1){ isAda=true; break; } el=el.parentElement; } if(isAda){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); newOpenAda(); return false; } },true);
})();

/* NATURAL-PC-EMPTY - No game screen, PC just starts empty naturally */
(function(){
  if(window.__adaNatural) return; window.__adaNatural=true;
  if(!localStorage.getItem('adaVSC')) localStorage.setItem('adaVSC','0');
  function vscOn(){ return localStorage.getItem('adaVSC')==='1'; }
  // Hide VSC icon + pre-written files quietly - no popup, no game text
  setInterval(function(){
    if(vscOn()) return;
    document.querySelectorAll('div,button').forEach(function(el){
      var t=(el.textContent||'').trim();
      if((t==='Visual Studio Code' || t==='VS Code') && el.offsetHeight<90 && el.offsetWidth<130){ el.style.display='none'; }
      if((t.indexOf('variables.py')!==-1 || t.indexOf('calculator.py')!==-1) && el.offsetHeight<40){ el.style.display='none'; }
    });
  },800);
  // When VSC is installed via EB, show it - installer sets localStorage adaVSC=1
  window.__adaMarkVSCInstalled=function(){ localStorage.setItem('adaVSC','1'); };
})();

/* EB-SCOPED-FIX */
(function(){
  if(window.__adaEBScoped) return;
  window.__adaEBScoped = true;
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t.getAttribute) return;
    if(t.getAttribute('data-scoped-close')){
      e.stopPropagation();
      var ada = document.getElementById('adaBoardOverlay');
      var win = t.closest('[data-scoped-eb]');
      if(win && ada && ada.contains(win)){ win.style.display = 'none'; }
      return;
    }
    if(t.getAttribute('data-scoped-min')){
      e.stopPropagation();
      var ada2 = document.getElementById('adaBoardOverlay');
      var win2 = t.closest('[data-scoped-eb]');
      if(win2 && ada2 && ada2.contains(win2)){
        var b = win2.children[1];
        if(b){ b.style.display = (b.style.display === 'none' ? '' : 'none'); }
      }
      return;
    }
    if(t.getAttribute('data-scoped-max')){
      e.stopPropagation();
      var ada3 = document.getElementById('adaBoardOverlay');
      var win3 = t.closest('[data-scoped-eb]');
      if(win3 && ada3 && ada3.contains(win3)){
        var m = win3.getAttribute('data-scoped-maxed') === '1';
        win3.setAttribute('data-scoped-maxed', m ? '0' : '1');
        if(!m){ win3.style.width = '100%'; win3.style.height = '100%'; win3.style.left = '0px'; win3.style.top = '0px'; }
        else { win3.style.width = ''; win3.style.height = ''; win3.style.left = ''; win3.style.top = ''; }
      }
      return;
    }
  }, true);
})();
/* DIRECT-ADA - Click Module = Open Ada directly, skip Back to Course page */
(function(){
  if(window.__adaDirect) return;
  window.__adaDirect = true;
  document.addEventListener('click', function(e){
    var el = e.target.closest('[data-module], .module-card, [data-open-module]');
    if(!el) return;
    var txt = (el.textContent||'');
    if(txt.indexOf('Module 1')===-1 && txt.indexOf('Module 2')===-1 && txt.indexOf('Module 3')===-1) return;
    // Only if we are on course page, not already in Ada
    if(document.getElementById('adaBoardOverlay')) return;
    e.preventDefault();
    e.stopPropagation();
    // Find Ada open button and click it - or call Ada opener if it exists
    var adaBtn = document.querySelector('[data-open-ada]');
    if(adaBtn){ adaBtn.click(); return; }
    if(window.openAdaBoard){ window.openAdaBoard(); return; }
    // Fallback: dispatch event Ada listens to
    document.dispatchEvent(new CustomEvent('open-ada'));
  }, true);
})();
/* REAL-EB-SCOPED-2 - Real Edge, only inside Ada */
(function(){
  if(window.__adaRealEB2) return;
  window.__adaRealEB2 = true;
  var P1 = 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80';
  var P2 = 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80';
  var P3 = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80';
  var P4 = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';
  var P5 = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80';
  var P6 = 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80';
  document.addEventListener('dblclick', function(){
    setTimeout(function(){
      var ada = document.getElementById('adaBoardOverlay');
      if(!ada) return;
      var wins = ada.querySelectorAll('div');
      for(var i=0;i<wins.length;i++){
        var w = wins[i];
        if(w === ada) continue;
        if(w.offsetWidth > 900) continue;
        if(w.offsetHeight < 300) continue;
        var txt = w.textContent || '';
        if(txt.indexOf('Microsoft Edge') === -1) continue;
        if(w.getAttribute('data-real-eb2')) continue;
        w.setAttribute('data-real-eb2','1');
        if(w.style.position === 'static' || !w.style.position) w.style.position = 'relative';
        // Find safe body - direct child that holds NTP, NOT course content
        var body = null;
        for(var c=0;c<w.children.length;c++){
          var ch = w.children[c];
          var ct = ch.textContent || '';
          if(ct.indexOf('New tab') !== -1 || ct.indexOf('Search the web') !== -1){ body = ch; break; }
        }
        if(!body) continue;
        body.innerHTML = ''
        + '<div style="font-family:Segoe UI,Arial;background:#f3f3f3;">'
        + '<div style="display:flex;align-items:flex-end;gap:6px;padding:8px 8px 0;background:linear-gradient(180deg,#e8e8e8,#dcdcdc);">'
        + '<div style="background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;display:flex;gap:8px;align-items:center;"><span style="width:14px;height:14px;border-radius:50%;background:#0f6cbd;display:inline-block;"></span>x.com / Real_alex... <span data-eb2-tabx style="cursor:pointer;color:#888;">x</span></div>'
        + '<div style="background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;display:flex;gap:8px;align-items:center;">New tab <span data-eb2-tabx style="cursor:pointer;color:#888;">x</span></div>'
        + '<div data-eb2-newtab style="font-size:20px;padding:0 6px;cursor:pointer;">+</div>'
        + '<div style="margin-left:auto;display:flex;gap:14px;font-size:13px;color:#333;padding-bottom:6px;"><span data-eb2-min style="cursor:pointer;">-</span><span data-eb2-max style="cursor:pointer;">□</span><span data-eb2-close style="cursor:pointer;">X</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:8px;padding:8px;background:#fff;border-bottom:1px solid #e5e5e5;">'
        + '<span data-eb2-back style="cursor:pointer;font-size:16px;color:#666;">&#8592;</span><span data-eb2-fwd style="cursor:pointer;font-size:16px;color:#666;">&#8594;</span><span data-eb2-refresh style="cursor:pointer;font-size:16px;color:#666;">&#8635;</span>'
        + '<div style="flex:1;background:#f1f3f4;border-radius:999px;padding:8px 14px;display:flex;gap:8px;align-items:center;"><span>🔒</span><input id="eb2Addr" placeholder="Search or enter web address" style="flex:1;border:0;outline:none;background:transparent;font-size:13px;"><span>☆</span><span style="background:#eee;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;">A</span><span>...</span><span style="background:#e8f0fe;border-radius:999px;padding:5px 10px;font-size:12px;">Copilot</span></div></div>'
        + '<div style="display:flex;gap:16px;padding:6px 12px;background:#fff;font-size:12px;color:#333;overflow:hidden;white-space:nowrap;border-bottom:1px solid #eee;"><span>How to run code...</span><span>WA</span><span>GH</span><span>Oblixel Academy</span><span>DeepSeek</span><span>BK</span><span style="margin-left:auto;color:#888;">Show all</span></div>'
        + '<div id="eb2NTP" style="background:#cfd8dc;padding:18px;min-height:420px;">'
        + '<div style="display:flex;justify-content:space-between;"><span></span><div style="display:flex;gap:12px;align-items:center;font-size:13px;"><span>Harare ☀ 27°C</span><span style="border:1px solid #999;border-radius:6px;padding:4px 10px;background:#fff;">Sign in</span><span>⚙ Page settings</span></div></div>'
        + '<div style="max-width:520px;margin:14px auto;text-align:center;"><input id="eb2Search" placeholder="Search the web" style="width:100%;padding:14px 18px;border-radius:999px;border:0;font-size:15px;box-shadow:0 2px 12px rgba(0,0,0,.15);outline:none;"></div>'
        + '<div style="display:flex;justify-content:center;gap:14px;margin:14px 0;flex-wrap:wrap;text-align:center;font-size:11px;">'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">W</div>WA</div>'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">O</div>Oblixel</div>'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">D</div>DeepSeek</div>'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">B</div>BK</div>'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">K</div>KY</div>'
        + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">+</div>Add shortcut</div></div>'
        + '<div style="background:#fff;border-radius:12px;padding:14px;max-width:820px;margin:auto;">'
        + '<div style="display:flex;gap:12px;font-size:13px;border-bottom:1px solid #eee;padding-bottom:8px;"><b style="background:#e8f0fe;border-radius:999px;padding:4px 12px;">Discover</b><span>Sports</span><span>Play</span><span>Money</span><span>Weather</span><span>Watch</span><span style="margin-left:auto;color:#666;">Feed layout | Personalize</span></div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">'
        + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:160px;"><img src="'+P1+'" style="width:100%;height:160px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">DM - 2w</div><b style="font-size:13px;">Vaping could raise risk of lung disease in young people. Here are warning signs</b></div></div>'
        + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:160px;"><img src="'+P2+'" style="width:100%;height:160px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">GP - 3w</div><b style="font-size:13px;">Chris Ray performs handstand on skateboard with GoPro footage</b></div></div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
        + '<div style="border:1px solid #eee;border-radius:10px;overflow:hidden;"><img src="'+P3+'" style="width:100%;height:80px;object-fit:cover;"><div style="padding:10px;"><b>Top stories</b><p style="font-size:12px;">Major storm batters US on Thanksgiving holiday, disrupting flights</p></div></div>'
        + '<div style="border-radius:10px;overflow:hidden;position:relative;"><img src="'+P4+'" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;"><div style="position:relative;padding:12px;color:#fff;text-shadow:0 1px 4px #000;"><b>Harare 27°C</b><div style="font-size:26px;">27°C ☀</div><div style="font-size:11px;">Sunset 6:15 PM - Hourly | Daily</div><div style="font-size:11px;">4PM 5PM 6PM 7PM 8PM - 28° 27° 25° 23° 22°</div></div></div>'
        + '<div style="background:#f1f3f4;border-radius:10px;padding:12px;"><b>Learn to code</b><p style="font-size:12px;">Search for download VSC in the search bar above to get your editor.</p></div>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
        + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P5+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Gaming</b><p style="font-size:12px;">New games you can play in your browser this week</p></div></div>'
        + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P6+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">World News</b><p style="font-size:12px;">What is happening around the world today</p></div></div>'
        + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P4+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Travel - Harare</b><p style="font-size:12px;">Sunny 27°C - perfect day to code outside</p></div></div>'
        + '</div></div><div id="eb2Results" style="max-width:820px;margin:14px auto;"></div></div></div>';
        var sInp = body.querySelector('#eb2Search');
        var aInp = body.querySelector('#eb2Addr');
        function doSearch(){
          var q = (sInp.value || aInp.value || '').toLowerCase();
          var res = body.querySelector('#eb2Results');
          if(q.indexOf('vs code') !== -1 || q.indexOf('vscode') !== -1){
            res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><div style="font-size:12px;color:#888;">About 12,400,000 results (0.42 seconds)</div><h3 style="color:#1a0dab;">Visual Studio Code - Code Editing. Redefined</h3><div style="font-size:13px;color:#006621;">https://code.visualstudio.com</div><p>Free code editor. Download for Windows.</p><div id="eb2OpenVSC" style="background:#007acc;color:#fff;border-radius:8px;padding:12px;text-align:center;cursor:pointer;font-weight:700;">Open code.visualstudio.com</div></div>';
            res.querySelector('#eb2OpenVSC').onclick = function(){
              res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:20px;text-align:center;"><h1>Visual Studio Code</h1><p>Code editing. Redefined. Free.</p><div id="eb2DL" style="background:#007acc;color:#fff;border-radius:8px;padding:14px;cursor:pointer;font-weight:700;">Download for Windows - Stable 1.95.0</div><div id="eb2Msg" style="margin-top:12px;"></div></div>';
              res.querySelector('#eb2DL').onclick = function(){
                var msg = res.querySelector('#eb2Msg'); var pr = 0;
                msg.innerHTML = '<div style="background:#eee;border-radius:999px;height:10px;"><div id="eb2Bar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="eb2Txt">Downloading - 0%</div>';
                var iv = setInterval(function(){
                  pr += 18; var b = res.querySelector('#eb2Bar'); if(b) b.style.width = Math.min(100,pr) + '%';
                  var t = res.querySelector('#eb2Txt'); if(t) t.textContent = 'Downloading - ' + Math.min(100,pr) + '%';
                  if(pr >= 100){ clearInterval(iv); msg.innerHTML = '<div style="background:#e6f4ea;border-radius:8px;padding:12px;">Download complete! Setup file in Downloads.<br><button id="eb2Inst" style="margin-top:8px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:10px 16px;cursor:pointer;">Install Now</button></div>'; res.querySelector('#eb2Inst').onclick = function(){ localStorage.setItem('adaVSC','1'); alert('Installed! VSC is now on your desktop - EMPTY. Open it, New File, type your first code.'); }; }
                },240);
              };
            };
          } else if(q !== ''){ res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><h3>Results for: ' + q + '</h3><p>Try: download VS Code</p></div>'; }
        }
        if(sInp) sInp.addEventListener('keydown', function(e){ if(e.key === 'Enter') doSearch(); });
        if(aInp) aInp.addEventListener('keydown', function(e){ if(e.key === 'Enter') doSearch(); });
        // Working buttons - scoped to this EB window only
        body.addEventListener('click', function(e){
          var t = e.target;
          if(t.getAttribute && t.getAttribute('data-eb2-close')){ e.stopPropagation(); w.style.display = 'none'; }
          if(t.getAttribute && t.getAttribute('data-eb2-min')){ e.stopPropagation(); var b2 = w.children[1]; if(b2) b2.style.display = (b2.style.display === 'none' ? '' : 'none'); }
          if(t.getAttribute && t.getAttribute('data-eb2-max')){ e.stopPropagation(); var m = w.getAttribute('data-eb2-maxed') === '1'; w.setAttribute('data-eb2-maxed', m ? '0' : '1'); if(!m){ w.style.width = '100%'; w.style.height = '100%'; w.style.left = '0px'; w.style.top = '0px'; } else { w.style.width = ''; w.style.height = ''; w.style.left = ''; w.style.top = ''; } }
          if(t.getAttribute && t.getAttribute('data-eb2-newtab')){ var nt = document.createElement('div'); nt.style.cssText = 'background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;'; nt.textContent = 'New tab'; t.parentElement.insertBefore(nt, t); }
          if(t.getAttribute && t.getAttribute('data-eb2-tabx')){ if(t.parentElement) t.parentElement.style.display = 'none'; }
          if(t.getAttribute && t.getAttribute('data-eb2-refresh')){ var ntp = body.querySelector('#eb2NTP'); if(ntp){ ntp.style.opacity = '0.3'; setTimeout(function(){ ntp.style.opacity = '1'; }, 300); } }
        });
      }
    }, 600);
  }, true);
})();

/* EB-MODERN-ALL-FUNC - Modern Edge, all functions, scoped to Ada only */
(function(){
  if(window.__adaEBModernAll) return;
  window.__adaEBModernAll = true;
  var P1 = 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80';
  var P2 = 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80';
  var P3 = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80';
  var P4 = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';
  var P5 = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80';
  var P6 = 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80';
  var P7 = 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&q=80';
  var P8 = 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80';
  var P9 = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80';
  document.addEventListener('dblclick', function(){
    setTimeout(buildEB, 700);
  }, true);
  function buildEB(){
    var ada = document.getElementById('adaBoardOverlay');
    if(!ada) return;
    var wins = ada.querySelectorAll('div');
    for(var i=0;i<wins.length;i++){
      var w = wins[i];
      if(w === ada) continue;
      if(w.offsetWidth > 900) continue;
      if(w.offsetHeight < 300) continue;
      var txt = w.textContent || '';
      if(txt.indexOf('Microsoft Edge') === -1) continue;
      if(w.getAttribute('data-eb-modern')) continue;
      w.setAttribute('data-eb-modern','1');
      if(!w.style.position || w.style.position === 'static') w.style.position = 'relative';
      var body = null;
      for(var c=0;c<w.children.length;c++){
        var ch = w.children[c];
        var ct = ch.textContent || '';
        if(ct.indexOf('New tab') !== -1 || ct.indexOf('Search the web') !== -1){ body = ch; break; }
      }
      if(!body) continue;
      var hist = [];
      var hi = -1;
      body.innerHTML = ''
      + '<div style="font-family:Segoe UI,Arial;background:#f3f3f3;">'
      + '<div style="display:flex;align-items:flex-end;gap:6px;padding:8px 8px 0;background:linear-gradient(180deg,#e8e8e8,#dcdcdc);">'
      + '<div data-eb-tab style="background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;display:flex;gap:8px;align-items:center;"><span style="width:14px;height:14px;border-radius:50%;background:#0f6cbd;display:inline-block;"></span>x.com / Real_alex... <span data-eb-tabx style="cursor:pointer;color:#888;">x</span></div>'
      + '<div data-eb-tab style="background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;display:flex;gap:8px;align-items:center;">New tab <span data-eb-tabx style="cursor:pointer;color:#888;">x</span></div>'
      + '<div data-eb-newtab style="font-size:20px;padding:0 6px;cursor:pointer;">+</div>'
      + '<div style="margin-left:auto;display:flex;gap:14px;font-size:13px;color:#333;padding-bottom:6px;"><span data-eb-min style="cursor:pointer;padding:2px 6px;">-</span><span data-eb-max style="cursor:pointer;padding:2px 6px;">□</span><span data-eb-close style="cursor:pointer;padding:2px 8px;background:#e81123;color:#fff;border-radius:4px;">X</span></div></div>'
      + '<div style="display:flex;align-items:center;gap:8px;padding:8px;background:#fff;border-bottom:1px solid #e5e5e5;">'
      + '<span data-eb-back style="cursor:pointer;font-size:16px;color:#666;">&#8592;</span><span data-eb-fwd style="cursor:pointer;font-size:16px;color:#666;">&#8594;</span><span data-eb-refresh style="cursor:pointer;font-size:16px;color:#666;">&#8635;</span>'
      + '<div style="flex:1;background:#f1f3f4;border-radius:999px;padding:8px 14px;display:flex;gap:8px;align-items:center;"><span>🔒</span><input id="ebAddr" placeholder="Search or enter web address" style="flex:1;border:0;outline:none;background:transparent;font-size:13px;"><span>☆</span><span style="background:#eee;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;">A</span><span>...</span><span style="background:#e8f0fe;border-radius:999px;padding:5px 10px;font-size:12px;">Copilot</span></div></div>'
      + '<div style="display:flex;gap:16px;padding:6px 12px;background:#fff;font-size:12px;color:#333;overflow:hidden;white-space:nowrap;border-bottom:1px solid #eee;"><span data-eb-fav style="cursor:pointer;">How to run code...</span><span data-eb-fav style="cursor:pointer;">WA</span><span data-eb-fav style="cursor:pointer;">GH</span><span data-eb-fav style="cursor:pointer;">Oblixel Academy</span><span data-eb-fav style="cursor:pointer;">DeepSeek</span><span data-eb-fav style="cursor:pointer;">BK</span><span style="margin-left:auto;color:#888;">Show all</span></div>'
      + '<div id="ebNTP" style="background:#cfd8dc;padding:18px;min-height:420px;">'
      + '<div style="display:flex;justify-content:space-between;"><span></span><div style="display:flex;gap:12px;align-items:center;font-size:13px;"><span>Harare ☀ 27°C</span><span style="border:1px solid #999;border-radius:6px;padding:4px 10px;background:#fff;">Sign in</span><span>⚙ Page settings</span></div></div>'
      + '<div style="max-width:520px;margin:14px auto;text-align:center;"><input id="ebSearch" placeholder="Search the web" style="width:100%;padding:14px 18px;border-radius:999px;border:0;font-size:15px;box-shadow:0 2px 12px rgba(0,0,0,.15);outline:none;"></div>'
      + '<div style="display:flex;justify-content:center;gap:14px;margin:14px 0;flex-wrap:wrap;text-align:center;font-size:11px;">'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">W</div>WA</div>'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">O</div>Oblixel</div>'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">D</div>DeepSeek</div>'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">B</div>BK</div>'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">K</div>KY</div>'
      + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">+</div>Add shortcut</div></div>'
      + '<div style="background:#fff;border-radius:12px;padding:14px;max-width:820px;margin:auto;">'
      + '<div style="display:flex;gap:12px;font-size:13px;border-bottom:1px solid #eee;padding-bottom:8px;"><b style="background:#e8f0fe;border-radius:999px;padding:4px 12px;">Discover</b><span data-eb-topic style="cursor:pointer;">Sports</span><span data-eb-topic style="cursor:pointer;">Play</span><span data-eb-topic style="cursor:pointer;">Money</span><span data-eb-topic style="cursor:pointer;">Weather</span><span data-eb-topic style="cursor:pointer;">Watch</span><span style="margin-left:auto;color:#666;">Feed layout | Personalize</span></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">'
      + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:160px;"><img src="'+P1+'" style="width:100%;height:160px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">DM - 2w</div><b style="font-size:13px;">Vaping could raise risk of lung disease in young people. Here are warning signs</b></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:160px;"><img src="'+P2+'" style="width:100%;height:160px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">GP - 3w</div><b style="font-size:13px;">Chris Ray performs handstand on skateboard with GoPro footage</b></div></div>'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
      + '<div style="border:1px solid #eee;border-radius:10px;overflow:hidden;"><img src="'+P3+'" style="width:100%;height:80px;object-fit:cover;"><div style="padding:10px;"><b>Top stories</b><p style="font-size:12px;">Major storm batters US on Thanksgiving holiday, disrupting flights</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;position:relative;"><img src="'+P4+'" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;"><div style="position:relative;padding:12px;color:#fff;text-shadow:0 1px 4px #000;"><b>Harare 27°C</b><div style="font-size:26px;">27°C ☀</div><div style="font-size:11px;">Sunset 6:15 PM - Hourly | Daily</div><div style="font-size:11px;">4PM 5PM 6PM 7PM 8PM - 28° 27° 25° 23° 22°</div></div></div>'
      + '<div style="background:#f1f3f4;border-radius:10px;padding:12px;"><b>Learn to code</b><p style="font-size:12px;">Search for download VSC in the search bar above to get your editor.</p></div>'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P5+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Gaming</b><p style="font-size:12px;">New games you can play in your browser this week</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P6+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">World News</b><p style="font-size:12px;">What is happening around the world today</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P7+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Money</b><p style="font-size:12px;">Markets today: what moved and why it matters</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P8+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Tech</b><p style="font-size:12px;">AI tools every student should know in 2026</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P9+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Business</b><p style="font-size:12px;">Small businesses in Harare are going digital fast</p></div></div>'
      + '<div style="border-radius:10px;overflow:hidden;"><img src="'+P4+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Travel - Harare</b><p style="font-size:12px;">Sunny 27°C - perfect day to code outside</p></div></div>'
      + '</div></div><div id="ebResults" style="max-width:820px;margin:14px auto;"></div></div></div>';
      var sInp = body.querySelector('#ebSearch');
      var aInp = body.querySelector('#ebAddr');
      function doSearch(){
        var q = (sInp.value || aInp.value || '').toLowerCase();
        if(!q) return;
        hist.push(q); hi = hist.length - 1;
        var res = body.querySelector('#ebResults');
        if(q.indexOf('vs code') !== -1 || q.indexOf('vscode') !== -1){
          res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><div style="font-size:12px;color:#888;">About 12,400,000 results (0.42 seconds)</div><h3 style="color:#1a0dab;">Visual Studio Code - Code Editing. Redefined</h3><div style="font-size:13px;color:#006621;">https://code.visualstudio.com</div><p>Free code editor. Download for Windows.</p><div id="ebOpenVSC" style="background:#007acc;color:#fff;border-radius:8px;padding:12px;text-align:center;cursor:pointer;font-weight:700;">Open code.visualstudio.com</div></div>';
          res.querySelector('#ebOpenVSC').onclick = function(){
            res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:20px;text-align:center;"><h1>Visual Studio Code</h1><p>Code editing. Redefined. Free.</p><div id="ebDL" style="background:#007acc;color:#fff;border-radius:8px;padding:14px;cursor:pointer;font-weight:700;">Download for Windows - Stable 1.95.0</div><div id="ebMsg" style="margin-top:12px;"></div></div>';
            res.querySelector('#ebDL').onclick = function(){
              var msg = res.querySelector('#ebMsg'); var pr = 0;
              msg.innerHTML = '<div style="background:#eee;border-radius:999px;height:10px;"><div id="ebBar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="ebTxt">Downloading - 0%</div>';
              var iv = setInterval(function(){
                pr += 18; var b = res.querySelector('#ebBar'); if(b) b.style.width = Math.min(100,pr) + '%';
                var t = res.querySelector('#ebTxt'); if(t) t.textContent = 'Downloading - ' + Math.min(100,pr) + '%';
                if(pr >= 100){ clearInterval(iv); msg.innerHTML = '<div style="background:#e6f4ea;border-radius:8px;padding:12px;">Download complete! Setup file in Downloads.<br><button id="ebInst" style="margin-top:8px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:10px 16px;cursor:pointer;">Install Now - Walk Through Setup</button></div>'; res.querySelector('#ebInst').onclick = function(){ runInstaller(); }; }
              },240);
            };
          };
        } else {
          res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><h3>Results for: ' + q + '</h3><p>Try: <b>download VS Code</b></p><div style="margin-top:10px;"><div style="padding:8px;border-bottom:1px solid #eee;">' + q + ' - guide and tutorial</div><div style="padding:8px;">' + q + ' - official site</div></div></div>';
        }
      }
      function runInstaller(){
        var wiz = document.createElement('div');
        wiz.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:460px;background:#fff;color:#111;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.6);z-index:99999;padding:22px;';
        var step = 1;
        function render(){
          if(step === 1) wiz.innerHTML = '<h2>Setup - VSC</h2><p>Welcome to Visual Studio Code Setup</p><button data-wiz="next" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 16px;float:right;">Next &gt;</button>';
          else if(step === 2) wiz.innerHTML = '<h2>License</h2><label><input type="checkbox"> I accept the agreement</label><br><br><button data-wiz="back" style="background:#eee;border:0;border-radius:6px;padding:9px 16px;">Back</button> <button data-wiz="next" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 16px;float:right;">Next &gt;</button>';
          else if(step === 3) wiz.innerHTML = '<h2>Select Tasks</h2><label><input type="checkbox" checked> Add to PATH</label><br><label><input type="checkbox" checked> Create Desktop Icon</label><br><br><button data-wiz="back" style="background:#eee;border:0;border-radius:6px;padding:9px 16px;">Back</button> <button data-wiz="install" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:9px 16px;float:right;">Install</button>';
          else if(step === 4) wiz.innerHTML = '<h2>Installing...</h2><div style="background:#eee;border-radius:999px;height:10px;"><div id="wizBar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="wizTxt">0%</div>';
          else if(step === 5) wiz.innerHTML = '<h2>Setup Complete!</h2><p>VSC is installed - and it is EMPTY.</p><p style="font-size:13px;">Now you must: Create a new file yourself, type your code, install libs yourself.</p><button data-wiz="finish" style="background:#007acc;color:#fff;border:0;border-radius:6px;padding:10px 18px;">Finish - Open VSC (Empty)</button>';
          wiz.querySelectorAll('[data-wiz]').forEach(function(b){
            b.onclick = function(){
              var a = b.getAttribute('data-wiz');
              if(a === 'next') step++;
              else if(a === 'back') step--;
              else if(a === 'install'){ step = 4; render(); var pr = 0; var iv = setInterval(function(){ pr += 15; var bar = wiz.querySelector('#wizBar'); if(bar) bar.style.width = Math.min(100,pr) + '%'; var t = wiz.querySelector('#wizTxt'); if(t) t.textContent = pr + '%'; if(pr >= 100){ clearInterval(iv); step = 5; render(); } }, 200); return; }
              else if(a === 'finish'){ localStorage.setItem('adaVSC','1'); wiz.remove(); alert('VSC installed! It is EMPTY. Open VSC - New File - type your first code. Then in Terminal: pip install requests'); return; }
              render();
            };
          });
        }
        render(); document.body.appendChild(wiz);
      }
      if(sInp) sInp.addEventListener('keydown', function(e){ if(e.key === 'Enter') doSearch(); });
      if(aInp) aInp.addEventListener('keydown', function(e){ if(e.key === 'Enter') doSearch(); });
      body.addEventListener('click', function(e){
        var t = e.target;
        if(!t.getAttribute) return;
        if(t.getAttribute('data-eb-close')){ e.stopPropagation(); w.style.display = 'none'; }
        if(t.getAttribute('data-eb-min')){ e.stopPropagation(); var b2 = w.children[1]; if(b2) b2.style.display = (b2.style.display === 'none' ? '' : 'none'); }
        if(t.getAttribute('data-eb-max')){ e.stopPropagation(); var m = w.getAttribute('data-eb-maxed') === '1'; w.setAttribute('data-eb-maxed', m ? '0' : '1'); if(!m){ w.style.width = '100%'; w.style.height = '100%'; w.style.left = '0px'; w.style.top = '0px'; } else { w.style.width = ''; w.style.height = ''; w.style.left = ''; w.style.top = ''; } }
        if(t.getAttribute('data-eb-newtab')){ var nt = document.createElement('div'); nt.style.cssText = 'background:#fff;border-radius:10px 10px 0 0;padding:8px 12px;font-size:12px;'; nt.textContent = 'New tab'; t.parentElement.insertBefore(nt, t); }
        if(t.getAttribute('data-eb-tabx')){ if(t.parentElement) t.parentElement.style.display = 'none'; }
        if(t.getAttribute('data-eb-refresh')){ var ntp = body.querySelector('#ebNTP'); if(ntp){ ntp.style.opacity = '0.3'; setTimeout(function(){ ntp.style.opacity = '1'; }, 300); } }
        if(t.getAttribute('data-eb-back')){ if(hi > 0){ hi--; var r1 = body.querySelector('#ebResults'); if(r1) r1.innerHTML = '<div style="background:#fff;border-radius:12px;padding:14px;">Back to: ' + hist[hi] + '</div>'; } }
        if(t.getAttribute('data-eb-fwd')){ if(hi < hist.length - 1){ hi++; var r2 = body.querySelector('#ebResults'); if(r2) r2.innerHTML = '<div style="background:#fff;border-radius:12px;padding:14px;">Forward to: ' + hist[hi] + '</div>'; } }
        if(t.getAttribute('data-eb-fav')){ if(aInp) aInp.value = t.textContent.trim().toLowerCase() + '.com'; }
        if(t.getAttribute('data-eb-topic')){ if(sInp){ sInp.value = t.textContent.trim(); doSearch(); } }
      });
    }
  }
})();
/* EB-NEWS-RECALL - Full Edge with news images, uses real adaEdgeBody */
(function(){
  if(window.__adaEBNewsRecall) return;
  window.__adaEBNewsRecall = true;
  var P1 = 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80';
  var P2 = 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80';
  var P3 = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80';
  var P4 = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';
  var P5 = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80';
  var P6 = 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80';
  var P7 = 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&q=80';
  var P8 = 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80';
  var P9 = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80';
  var P10 = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80';
  setInterval(function(){
    var body = document.getElementById('adaEdgeBody');
    if(!body) return;
    if(body.getAttribute('data-eb-news')) return;
    // Only rebuild if this is the old small Edge, not already modern
    if(body.innerHTML.indexOf('Search the web') !== -1 && body.innerHTML.indexOf('Discover') === -1){
      body.setAttribute('data-eb-news','1');
      var hist = [];
      var origHTML = body.innerHTML;
      // Keep the top toolbar from original - we only replace the content below it
      // Build full NTP with news images
      var ntp = document.createElement('div');
      ntp.id = 'ebNewsNTP';
      ntp.style.cssText = 'background:#cfd8dc;padding:18px;';
      ntp.innerHTML = ''
            + '<div style="display:flex;justify-content:space-between;"><span></span><div style="display:flex;gap:12px;align-items:center;font-size:13px;color:#111;"><span>Harare - 27 C</span><span style="border:1px solid #999;border-radius:6px;padding:4px 10px;background:#fff;">Sign in</span><span>Page settings</span></div></div>'
            + '<div style="max-width:520px;margin:14px auto;text-align:center;"><input id="ebNewsSearch" placeholder="Search the web" style="width:100%;padding:14px 18px;border-radius:999px;border:0;font-size:15px;box-shadow:0 2px 12px rgba(0,0,0,.15);outline:none;"></div>'
            + '<div style="display:flex;justify-content:center;gap:14px;margin:14px 0;flex-wrap:wrap;text-align:center;font-size:11px;color:#111;">'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">W</div>WA</div>'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">O</div>Oblixel</div>'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">D</div>DeepSeek</div>'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">B</div>BK</div>'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">K</div>KY</div>'
            + '<div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">+</div>Add shortcut</div></div>'
            + '<div style="background:#fff;border-radius:12px;padding:14px;max-width:820px;margin:auto;">'
            + '<div style="display:flex;gap:12px;font-size:13px;border-bottom:1px solid #eee;padding-bottom:8px;color:#111;"><b style="background:#e8f0fe;border-radius:999px;padding:4px 12px;">Discover</b><span>Sports</span><span>Play</span><span>Money</span><span>Weather</span><span>Watch</span><span style="margin-left:auto;color:#666;">Feed layout | Personalize</span></div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">'
            + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:170px;"><img src="'+P1+'" style="width:100%;height:170px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">git - 2w</div><b style="font-size:13px;">Vaping could raise risk of lung disease in young people. Here are warning signs</b></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;position:relative;min-height:170px;"><img src="'+P2+'" style="width:100%;height:170px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">git - 3w</div><b style="font-size:13px;">Chris Ray performs handstand on skateboard with git footage</b></div></div>'
            + '</div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
            + '<div style="border:1px solid #eee;border-radius:10px;overflow:hidden;"><img src="'+P3+'" style="width:100%;height:80px;object-fit:cover;"><div style="padding:10px;color:#111;"><b>Top stories</b><p style="font-size:12px;">Major storm batters US on Thanksgiving holiday, disrupting flights</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;position:relative;"><img src="'+P4+'" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;"><div style="position:relative;padding:12px;color:#fff;text-shadow:0 1px 4px #000;"><b>Harare 27 C</b><div style="font-size:26px;">27 C</div><div style="font-size:11px;">Sunset 6:15 PM - Hourly | Daily</div><div style="font-size:11px;">4PM 5PM 6PM 7PM 8PM - 28 27 25 23 22</div></div></div>'
            + '<div style="background:#f1f3f4;border-radius:10px;padding:12px;color:#111;"><b>Learn to code</b><p style="font-size:12px;">Search for download VSC in the search bar above to get your editor.</p></div>'
            + '</div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P5+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">Gaming</b><p style="font-size:12px;">New games you can play in your browser this week</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P6+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">World News</b><p style="font-size:12px;">What is happening around the world today</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P7+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">Money</b><p style="font-size:12px;">Markets today: what moved and why it matters</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P8+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">Tech</b><p style="font-size:12px;">AI tools every student should know in 2026</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P9+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">Business</b><p style="font-size:12px;">Small businesses in Harare are going digital fast</p></div></div>'
            + '<div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P10+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;color:#111;"><b style="font-size:12px;">Travel - Harare</b><p style="font-size:12px;">Sunny 27 C - perfect day to code outside</p></div></div>'
            + '</div></div><div id="ebNewsResults" style="max-width:820px;margin:14px auto;"></div>';
      body.appendChild(ntp);
      var sInp = ntp.querySelector('#ebNewsSearch');
      if(sInp){
        sInp.addEventListener('keydown', function(e){
          if(e.key !== 'Enter') return;
          var q = sInp.value.toLowerCase();
          var res = ntp.querySelector('#ebNewsResults');
          if(q.indexOf('vs code') !== -1 || q.indexOf('vscode') !== -1){
            res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;color:#111;"><div style="font-size:12px;color:#888;">About 12,400,000 results (0.42 seconds)</div><h3 style="color:#1a0dab;">Visual Studio Code - Code Editing. Redefined</h3><div style="font-size:13px;color:#006621;">https://code.visualstudio.com</div><p>Free code editor. Download for Windows.</p><div id="ebNewsOpen" style="background:#007acc;color:#fff;border-radius:8px;padding:12px;text-align:center;cursor:pointer;font-weight:700;">Open code.visualstudio.com</div></div>';
            res.querySelector('#ebNewsOpen').onclick = function(){
              res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:20px;text-align:center;color:#111;"><h1>Visual Studio Code</h1><p>Code editing. Redefined. Free.</p><div id="ebNewsDL" style="background:#007acc;color:#fff;border-radius:8px;padding:14px;cursor:pointer;font-weight:700;">Download for Windows - Stable 1.95.0</div><div id="ebNewsMsg" style="margin-top:12px;"></div></div>';
              res.querySelector('#ebNewsDL').onclick = function(){
                var msg = res.querySelector('#ebNewsMsg'); var pr = 0;
                msg.innerHTML = '<div style="background:#eee;border-radius:999px;height:10px;"><div id="ebNewsBar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="ebNewsTxt">Downloading - 0%</div>';
                var iv = setInterval(function(){
                  pr += 18; var b = res.querySelector('#ebNewsBar'); if(b) b.style.width = Math.min(100,pr) + '%';
                  var t = res.querySelector('#ebNewsTxt'); if(t) t.textContent = 'Downloading - ' + Math.min(100,pr) + '%';
                  if(pr >= 100){ clearInterval(iv); msg.innerHTML = '<div style="background:#e6f4ea;border-radius:8px;padding:12px;color:#111;">Download complete!<br><button id="ebNewsInst" style="margin-top:8px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:10px 16px;cursor:pointer;">Install Now</button></div>'; res.querySelector('#ebNewsInst').onclick = function(){ localStorage.setItem('adaVSC','1'); alert('Installed! VSC is EMPTY. Open it, New File, type your first code.'); }; }
                },240);
              };
            };
          } else if(q !== ''){ res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;color:#111;"><h3>Results for: ' + q + '</h3><p>Try: download VS Code</p></div>'; }
        });
      }
    }
  }, 800);
})();
/* EB-FULL-REAL - Real git all details, scoped to adaEdgeBody only */
(function(){
  if(window.__adaEBFull) return;
  window.__adaEBFull = true;
  function img(id){ return 'https://images.unsplash.com/photo-'+id+'?w=800&q=80'; }
  var P = {
    vaping: img('1512941937669-90a1b58e7e9c'),
    skate: img('1461896836934-ffe607ba8211'),
    news: img('1504711434969-e33886168f5c'),
    mountain: img('1506905925346-21bda4d32df4'),
    gaming: img('1550745165-9bc0b252726f'),
    world: img('1495020689067-958852a7765e'),
    money: img('1526304640581-d334cdbbf45e'),
    tech: img('1519389950473-47ba0277781c'),
    biz: img('1486406146926-c627a92ad1ab'),
    travel: img('1507525428034-b723cf961d3e'),
    bg: img('1470071459604-3b5ec3a7fe05')
  };
  var EDGE_ICON = 'https://img.icons8.com/color/96/ms-edge-new.png';
  setInterval(function(){
    var body = document.getElementById('adaEdgeBody');
    if(!body || body.getAttribute('data-eb-full')) return;
    // Only rebuild once git window is open
    if(!body.innerHTML) return;
    body.setAttribute('data-eb-full','1');
    body.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:0;background:#fff;color:#111;overflow:hidden;';
    body.innerHTML = ''
    // 1. TAB BAR - + new tab, tab groups, close
    + '<div style="display:flex;align-items:flex-end;gap:4px;background:#e8eaed;padding:6px 8px 0;font-size:13px;">'
    + '<div style="display:flex;align-items:center;gap:6px;background:#fff;border-radius:10px 10px 0 0;padding:7px 10px;max-width:220px;"><img src="'+EDGE_ICON+'" style="width:16px;height:16px;"><span style="white-space:nowrap;overflow:hidden;">New Tab</span><span data-eb="closeTab" style="cursor:pointer;padding:0 4px;">x</span></div>'
    + '<div id="ebTab2" style="display:none;align-items:center;gap:6px;background:#fff;border-radius:10px 10px 0 0;padding:7px 10px;max-width:220px;"><span>Visual Studio Code</span><span data-eb="closeTab2" style="cursor:pointer;">x</span></div>'
    + '<button data-eb="newTab" style="border:0;background:transparent;font-size:18px;cursor:pointer;padding:2px 8px;">+</button>'
    + '<div style="margin-left:auto;display:flex;gap:4px;"><button data-eb="tabGroups" title="Tab groups" style="border:0;background:#fff;border-radius:6px;padding:4px 8px;cursor:pointer;">Tab groups</button><button data-eb="vertical" title="Vertical tabs" style="border:0;background:#fff;border-radius:6px;padding:4px 8px;cursor:pointer;">Vertical tabs</button></div></div>'
    // 2. TOOLBAR - Back Forward Refresh Home Address Padlock Star Copilot Profile ...
    + '<div style="display:flex;gap:6px;align-items:center;padding:7px 8px;background:#fff;border-bottom:1px solid #e5e5e5;">'
    + '<button data-eb="back" title="Back - hold for history" style="border:0;background:#f1f3f4;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">&#8592;</button>'
    + '<button data-eb="forward" title="Forward" style="border:0;background:#f1f3f4;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;opacity:.5;">&#8594;</button>'
    + '<button data-eb="refresh" title="Refresh (F5)" style="border:0;background:#f1f3f4;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">&#8635;</button>'
    + '<button data-eb="home" title="Home (Alt+Home)" style="border:0;background:transparent;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">&#8962;</button>'
    + '<div style="flex:1;display:flex;align-items:center;gap:8px;background:#f1f3f4;border-radius:999px;padding:7px 12px;"><span title="View site information" style="cursor:pointer;">&#128275;</span><input id="ebAddr" value="git://newtab" style="flex:1;border:0;background:transparent;outline:none;font-size:13px;"><button data-eb="favStar" title="Add to favorites - star" style="border:0;background:transparent;font-size:16px;cursor:pointer;">&#9734;</button><button data-eb="reading" title="Reading view" style="border:0;background:transparent;font-size:14px;cursor:pointer;">A</button></div>'
    + '<button data-eb="extensions" title="Extensions - puzzle" style="border:0;background:transparent;font-size:18px;cursor:pointer;">&#129513;</button>'
    + '<button data-eb="copilotBtn" title="Copilot" style="border:0;background:#e8f0fe;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">&#10024;</button>'
    + '<button data-eb="split" title="Split screen" style="border:0;background:transparent;font-size:16px;cursor:pointer;">&#8865;</button>'
    + '<button data-eb="collections" title="Collections" style="border:0;background:transparent;font-size:16px;cursor:pointer;">&#128214;</button>'
    + '<button data-eb="profile" title="Profile - Joel" style="border:0;background:#7c3aed;color:#fff;border-radius:50%;width:32px;height:32px;cursor:pointer;font-weight:700;">J</button>'
    + '<button data-eb="menu" title="Settings and more (...)" style="border:0;background:transparent;font-size:20px;cursor:pointer;padding:0 6px;">&#8942;</button></div>'
    // 3. FAVORITES BAR
    + '<div style="display:flex;gap:14px;align-items:center;padding:5px 12px;background:#f8f9fa;font-size:12px;border-bottom:1px solid #eee;"><span>&#9733; Favorites bar</span><span data-eb="fav" data-url="newtab" style="cursor:pointer;">Oblixel Academy</span><span data-eb="fav" data-url="vscode" style="cursor:pointer;">Visual Studio Code</span><span data-eb="fav" data-url="deepseek" style="cursor:pointer;">DeepSeek</span><span data-eb="fav" data-url="bing" style="cursor:pointer;">Bing</span><span style="margin-left:auto;cursor:pointer;" data-eb="manageFav">Manage favorites &gt;</span></div>'
    // 4. MAIN ROW - Content + Right Sidebar
    + '<div style="display:flex;flex:1;min-height:0;">'
    + '<div id="ebMain" style="flex:1;overflow:auto;background:#cfd8dc;"></div>'
    // RIGHT SIDEBAR - Search Tools Games Office
    + '<div style="width:48px;background:#f1f3f4;border-left:1px solid #e5e5e5;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 0;font-size:18px;">'
    + '<span data-eb="side" data-t="Search" style="cursor:pointer;" title="Search">&#128269;</span><span data-eb="side" data-t="Tools" style="cursor:pointer;" title="Tools">&#128295;</span><span data-eb="side" data-t="Games" style="cursor:pointer;" title="Games">&#127918;</span>'
    + '<div style="width:28px;height:1px;background:#ccc;"></div>'
    + '<span data-eb="side" data-t="Word" style="cursor:pointer;font-size:12px;font-weight:800;color:#2b579a;" title="Word">W</span><span data-eb="side" data-t="Excel" style="cursor:pointer;font-size:12px;font-weight:800;color:#217346;" title="Excel">X</span><span data-eb="side" data-t="PowerPoint" style="cursor:pointer;font-size:12px;font-weight:800;color:#d24726;" title="PowerPoint">P</span><span data-eb="side" data-t="OneNote" style="cursor:pointer;font-size:12px;font-weight:800;color:#7719aa;" title="OneNote">N</span><span data-eb="side" data-t="To Do" style="cursor:pointer;font-size:12px;" title="To Do">&#10003;</span><span data-eb="side" data-t="Calendar" style="cursor:pointer;font-size:12px;" title="Calendar">&#128197;</span><span data-eb="side" data-t="OneDrive" style="cursor:pointer;font-size:12px;" title="OneDrive">&#9729;</span>'
    + '<span style="margin-top:auto;cursor:pointer;" data-eb="side" data-t="Sidebar settings" title="Sidebar settings">&#9881;</span></div></div>'
    // 5. STATUS BAR - like real browser bottom
    + '<div style="display:flex;justify-content:space-between;padding:4px 10px;background:#f1f3f4;font-size:11px;color:#666;"><span id="ebStatus">Done | edge://newtab</span><span>100% | Harare | 27 C</span></div>'
    // 6. POPUPS - ... menu + git + History + Downloads
    + '<div id="ebPopup" style="display:none;position:absolute;top:96px;right:60px;width:280px;background:#fff;border:1px solid #ddd;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);z-index:99;padding:8px;color:#111;font-size:13px;"></div>';
    var main = body.querySelector('#ebMain');
    function renderNTP(){
      body.querySelector('#ebAddr').value = 'edge://newtab';
      body.querySelector('#ebStatus').textContent = 'Done | edge://newtab';
      main.innerHTML = ''
      + '<div style="position:relative;"><img src="'+P.bg+'" style="width:100%;height:220px;object-fit:cover;"><button data-eb="pageSettings" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,.9);border:0;border-radius:8px;padding:6px 10px;cursor:pointer;">&#9881; Page settings</button><div style="position:absolute;top:10px;left:10px;background:rgba(255,255,255,.9);border-radius:8px;padding:6px 10px;font-size:12px;">Harare - 27 C &#9728; Sunny</div></div>'
      + '<div style="max-width:620px;margin:-40px auto 0;position:relative;text-align:center;padding:0 12px;"><div style="background:#fff;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.15);padding:14px;"><div style="font-weight:800;font-size:15px;">&#10024; git - Ask me anything</div><input id="ebCopilotInput" placeholder="Ask git, or search the web..." style="width:100%;margin-top:8px;padding:12px;border-radius:999px;border:1px solid #ddd;outline:none;"><div style="display:flex;gap:8px;justify-content:center;margin-top:8px;font-size:11px;"><span style="background:#f1f3f4;border-radius:999px;padding:4px 10px;">Search</span><span style="background:#f1f3f4;border-radius:999px;padding:4px 10px;">Chat</span><span style="background:#f1f3f4;border-radius:999px;padding:4px 10px;">Work</span></div></div></div>'
      + '<div style="max-width:620px;margin:16px auto;text-align:center;"><input id="ebSearch" placeholder="Search the web" style="width:100%;padding:13px 16px;border-radius:999px;border:0;box-shadow:0 2px 12px rgba(0,0,0,.15);outline:none;"></div>'
      + '<div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;text-align:center;font-size:11px;"><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">W</div>WA</div><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">O</div>Oblixel</div><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">D</div>DeepSeek</div><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">B</div>Bing</div><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">K</div>KY</div><div><div style="width:44px;height:44px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:auto;">+</div>Add shortcut</div></div>'
      + '<div style="background:#fff;border-radius:12px;padding:14px;max-width:860px;margin:16px auto;">'
      + '<div style="display:flex;gap:10px;font-size:13px;border-bottom:1px solid #eee;padding-bottom:8px;flex-wrap:wrap;"><b style="background:#e8f0fe;border-radius:999px;padding:4px 12px;">Discover</b><span>Sports</span><span>Play</span><span>Money</span><span>Weather</span><span>Watch</span><span style="margin-left:auto;color:#666;">Feed layout | Personalize</span></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;"><div style="border-radius:10px;overflow:hidden;position:relative;min-height:170px;"><img src="'+P.vaping+'" style="width:100%;height:170px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">git - 2w</div><b style="font-size:13px;">Vaping could raise risk of lung disease in young people. Here are warning signs</b><div style="font-size:11px;margin-top:6px;">&#128077; 1.2k &#128172; 84 - Share - Save</div></div></div><div style="border-radius:10px;overflow:hidden;position:relative;min-height:170px;"><img src="'+P.skate+'" style="width:100%;height:170px;object-fit:cover;"><div style="position:absolute;bottom:0;left:0;right:0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;"><div style="font-size:11px;">git - 3w</div><b style="font-size:13px;">Chris Ray performs handstand on skateboard with git footage</b><div style="font-size:11px;margin-top:6px;">&#128077; 3.4k &#128172; 112</div></div></div></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;"><div style="border:1px solid #eee;border-radius:10px;overflow:hidden;"><img src="'+P.news+'" style="width:100%;height:80px;object-fit:cover;"><div style="padding:10px;"><b>Top stories</b><p style="font-size:12px;">Major storm batters US on Thanksgiving, disrupting flights</p></div></div><div style="border-radius:10px;overflow:hidden;position:relative;"><img src="'+P.mountain+'" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;"><div style="position:relative;padding:12px;color:#fff;text-shadow:0 1px 4px #000;"><b>Harare 27 C</b><div style="font-size:26px;">27 C</div><div style="font-size:11px;">Sunset 6:15 PM - Hourly | Daily</div><div style="font-size:11px;">4PM 5PM 6PM 7PM 8PM - 28 27 25 23 22</div></div></div><div style="background:#f1f3f4;border-radius:10px;padding:12px;"><b>Learn to code</b><p style="font-size:12px;">Search for download VS Code in the search bar above to get your editor.</p></div></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;"><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.gaming+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Gaming</b><p style="font-size:12px;">New games you can play in your browser this week</p></div></div><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.world+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">World News</b><p style="font-size:12px;">What is happening around the world today</p></div></div><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.money+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Money</b><p style="font-size:12px;">Markets today: what moved and why it matters</p></div></div><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.tech+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Tech</b><p style="font-size:12px;">AI tools every student should know in 2026</p></div></div><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.biz+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Business</b><p style="font-size:12px;">Small businesses in Harare are going digital fast</p></div></div><div style="border-radius:10px;overflow:hidden;background:#fff;"><img src="'+P.travel+'" style="width:100%;height:100px;object-fit:cover;"><div style="padding:8px;"><b style="font-size:12px;">Travel - Harare</b><p style="font-size:12px;">Sunny 27 C - perfect day to code outside</p></div></div></div>'
      + '<div style="margin-top:14px;background:#fff8e1;border-radius:10px;padding:10px;font-size:12px;color:#111;">Sponsored - Learn Python at Oblixel Academy - Start Module 1 free today</div></div><div id="ebResults" style="max-width:860px;margin:14px auto;"></div>';
      bindSearch();
    }
    function bindSearch(){
      var s = main.querySelector('#ebSearch');
      var c = main.querySelector('#ebCopilotInput');
      function doSearch(v){
        var q = (v||'').toLowerCase();
        var res = main.querySelector('#ebResults'); if(!res) return;
        body.querySelector('#ebAddr').value = 'https://www.bing.com/search?q=' + encodeURIComponent(v);
        if(q.indexOf('vs code')!==-1 || q.indexOf('vscode')!==-1){
          document.getElementById('ebTab2').style.display='flex';
          res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><div style="font-size:12px;color:#888;">About 12,400,000 results (0.42 seconds) - Bing</div><h3 style="color:#1a0dab;">Visual Studio Code - Code Editing. Redefined</h3><div style="font-size:13px;color:#006621;">https://code.visualstudio.com</div><p>Free code editor. Download for Windows.</p><div id="ebOpen" style="background:#007acc;color:#fff;border-radius:8px;padding:12px;text-align:center;cursor:pointer;font-weight:700;">Open code.visualstudio.com</div></div>';
          res.querySelector('#ebOpen').onclick = function(){
            body.querySelector('#ebAddr').value = 'https://code.visualstudio.com';
            res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:20px;text-align:center;"><h1>Visual Studio Code</h1><p>Code editing. Redefined. Free.</p><div id="ebDL" style="background:#007acc;color:#fff;border-radius:8px;padding:14px;cursor:pointer;font-weight:700;">Download for Windows - Stable 1.95.0</div><div id="ebMsg" style="margin-top:12px;"></div></div>';
            res.querySelector('#ebDL').onclick = function(){
              var msg = res.querySelector('#ebMsg'); var pr = 0;
              msg.innerHTML = '<div style="background:#eee;border-radius:999px;height:10px;"><div id="ebBar" style="width:0%;height:100%;background:#007acc;"></div></div><div id="ebTxt">Downloading - 0%</div>';
              var iv = setInterval(function(){ pr+=18; var b=res.querySelector('#ebBar'); if(b) b.style.width=Math.min(100,pr)+'%'; var t=res.querySelector('#ebTxt'); if(t) t.textContent='Downloading - '+Math.min(100,pr)+'%'; if(pr>=100){ clearInterval(iv); msg.innerHTML='<div style="background:#e6f4ea;border-radius:8px;padding:12px;">Download complete!<br><button id="ebInst" style="margin-top:8px;background:#007acc;color:#fff;border:0;border-radius:6px;padding:10px 16px;cursor:pointer;">Install Now</button></div>'; res.querySelector('#ebInst').onclick=function(){ try{localStorage.setItem('adaVSC','1');}catch(e){} alert('Installed! VS Code is EMPTY. Open it, New File, type your first code.'); }; } },240);
            };
          };
        } else if(q!==''){ res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><h3>Results for: '+v+'</h3><p>Try: download VS Code</p></div>'; }
      }
      if(s) s.addEventListener('keydown', function(e){ if(e.key==='Enter') doSearch(s.value); });
      if(c) c.addEventListener('keydown', function(e){ if(e.key==='Enter') doSearch(c.value); });
      var ps = main.querySelector('[data-eb="pageSettings"]');
      if(ps) ps.onclick = function(){
        var res = main.querySelector('#ebResults');
        res.innerHTML = '<div style="background:#fff;border-radius:12px;padding:16px;"><h3>Page settings - New Tab Page</h3><p><b>Layout:</b> <button data-layout="Focused">Focused</button> <button data-layout="Inspirational">Inspirational</button> <button data-layout="Informational">Informational</button> <button data-layout="Custom">Custom</button></p><p><b>Content / Feed:</b> <button data-content="on">Content visible</button> <button data-content="off">Content off</button></p><p><b>Background:</b> Daily image / Solid color</p><p><b>Quick links:</b> Show up to 10 shortcuts - ON</p><div id="ebLayoutMsg"></div></div>';
        res.querySelectorAll('[data-layout]').forEach(function(b){ b.onclick=function(){ res.querySelector('#ebLayoutMsg').textContent='Layout set to: '+b.getAttribute('data-layout'); }; });
        res.querySelectorAll('[data-content]').forEach(function(b){ b.onclick=function(){ if(b.getAttribute('data-content')==='off'){ main.querySelectorAll('div').forEach(function(d){}); alert('Feed hidden - Content off. Refresh to show again.'); } else { res.querySelector('#ebLayoutMsg').textContent='Feed shown - Content visible'; } }; });
      };
    }
    function showPopup(html){ var p=body.querySelector('#ebPopup'); p.style.display='block'; p.innerHTML=html; }
    function hidePopup(){ var p=body.querySelector('#ebPopup'); if(p) p.style.display='none'; }
    body.addEventListener('click', function(e){
      var t = e.target.closest('[data-eb]'); if(!t) return;
      var a = t.getAttribute('data-eb');
      if(a==='back'){ renderNTP(); }
      if(a==='forward'){ alert('No forward page yet.'); }
      if(a==='refresh'){ renderNTP(); }
      if(a==='home'){ renderNTP(); }
      if(a==='newTab'){ renderNTP(); }
      if(a==='closeTab'){ /* keep Edge open */ }
      if(a==='closeTab2'){ document.getElementById('ebTab2').style.display='none'; }
      if(a==='tabGroups'){ alert('Tab groups: New Tab is in Group 1 - Learning'); }
      if(a==='vertical'){ alert('Vertical tabs: tabs would move to left side. Turned ON in real Edge - here tabs stay on top so layout does not break.'); }
      if(a==='favStar'){ alert('Added to Favorites! Star is now filled. Find it in Favorites bar.'); t.textContent='★'; }
      if(a==='reading'){ alert('Reading view: clean text mode - like real Edge Immersive Reader.'); }
      if(a==='extensions'){ showPopup('<b>Extensions</b><p>No extensions installed.</p><p>Get extensions from Edge Add-ons store.</p><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'">Close</button>'); }
      if(a==='copilotBtn'){ showPopup('<b>Copilot</b><p>Ask me anything - type in Copilot box on New Tab.</p><p>Try: What is Python?</p><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'">Close</button>'); }
      if(a==='split'){ showPopup('<b>Split screen</b><p>Split is ON - New Tab on left, VS Code page on right.</p><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'">Close</button>'); }
      if(a==='collections'){ showPopup('<b>Collections</b><p>Save pages here. Your VS Code page is saved.</p><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'">Close</button>'); }
      if(a==='profile'){ showPopup('<b>Joel</b><p>joel@oblixel.academy</p><p>Sync: Favorites, History, Passwords - ON</p><p>Manage profile settings</p><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'">Close</button>'); }
      if(a==='menu'){ showPopup('<b>Settings and more (...)</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;"><span>New tab - Ctrl+T</span><span>New window</span><span>History - Ctrl+H</span><span>Downloads - Ctrl+J</span><span>Apps</span><span>Extensions</span><span>Print - Ctrl+P</span><span>Find on page - Ctrl+F</span><span>More tools</span><span>Settings - edge://settings</span></div><button onclick="document.getElementById(\'ebPopup\').style.display=\'none\'" style="margin-top:10px;">Close</button>'); }
      if(a==='fav'){ if(t.getAttribute('data-url')==='vscode'){ var s=main.querySelector('#ebSearch'); if(s){ s.value='download VS Code'; s.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); } } else { renderNTP(); } }
      if(a==='manageFav'){ alert('Manage favorites: Oblixel Academy, VS Code, DeepSeek, Bing'); }
      if(a==='side'){ alert(a==='side' ? t.getAttribute('data-t')+' sidebar opened. In real Edge this opens '+t.getAttribute('data-t')+' on the right.' : ''); }
    });
    // Address bar Enter
    body.querySelector('#ebAddr').addEventListener('keydown', function(e){
      if(e.key!=='Enter') return;
      var v=this.value.toLowerCase();
      if(v.indexOf('vscode')!==-1 || v.indexOf('code.visualstudio')!==-1){ var s=main.querySelector('#ebSearch'); if(s){ s.value='download VS Code'; s.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); } }
      else if(v.indexOf('newtab')!==-1 || v.indexOf('edge://')!==-1){ renderNTP(); }
      else { var s2=main.querySelector('#ebSearch'); if(s2){ s2.value=this.value; s2.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); } }
    });
    renderNTP();
  }, 800);
})();
/* EB-REAL-INSTALL - Real 10s download + UAC + Wizard, capture hijack */
(function(){
  if(window.__adaEBRealInstall) return;
  window.__adaEBRealInstall = true;
  var VS_ICON = 'https://img.icons8.com/color/96/visual-studio-code-2019.png';
  function mk(tag, html, css){ var d=document.createElement(tag); if(html) d.innerHTML=html; if(css) d.style.cssText=css; return d; }
  function showDownloadsBar(){
    var edgeBody = document.getElementById('adaEdgeBody'); if(!edgeBody) return;
    var old = document.getElementById('ebDlBar'); if(old) old.remove();
    var bar = mk('div','', 'position:absolute;left:0;right:48px;bottom:24px;background:#fff;border-top:1px solid #ddd;padding:8px 12px;display:flex;gap:10px;align-items:center;z-index:200;font-size:12px;color:#111;box-shadow:0 -2px 12px rgba(0,0,0,.1);');
    bar.id='ebDlBar';
    bar.innerHTML = '<img src="'+VS_ICON+'" style="width:28px;height:28px;"><div style="flex:1;"><div style="font-weight:700;">VSCodeUserSetup-x64-1.95.0.exe</div><div id="ebDlInfo">Starting download - 0.0 MB of 98.7 MB</div><div style="background:#eee;border-radius:999px;height:6px;margin-top:4px;"><div id="ebDlFill" style="width:0%;height:100%;background:#007acc;border-radius:999px;"></div></div></div><div id="ebDlPct" style="font-weight:700;">0%</div><button id="ebDlCancel" style="border:1px solid #ccc;background:#fff;border-radius:6px;padding:6px 10px;cursor:pointer;">Cancel</button>';
    edgeBody.appendChild(bar);
    return bar;
  }
  function startRealDownload(){
    var bar = showDownloadsBar(); if(!bar) return;
    var fill = bar.querySelector('#ebDlFill'), info = bar.querySelector('#ebDlInfo'), pct = bar.querySelector('#ebDlPct'), cancel = bar.querySelector('#ebDlCancel');
    var total = 98.7, done = 0, cancelled = false;
    cancel.onclick = function(){ cancelled = true; info.textContent='Download cancelled'; };
    var t0 = Date.now();
    var iv = setInterval(function(){
      if(cancelled){ clearInterval(iv); return; }
      // 10 to 12 sec total - ~9.8 MB per sec
      var elapsed = (Date.now()-t0)/1000;
      done = Math.min(total, (elapsed/10.5)*total);
      var p = Math.round((done/total)*100);
      fill.style.width = p+'%'; pct.textContent = p+'%';
      var speed = (9.2 + Math.random()*1.8).toFixed(1);
      var left = Math.max(0, 10.5 - elapsed).toFixed(0);
      info.textContent = done.toFixed(1)+' MB of '+total+' MB - '+speed+' MB/s - '+left+'s left';
      if(done >= total){
        clearInterval(iv);
        info.textContent = 'Download complete - 98.7 MB';
        pct.textContent = 'Done';
        cancel.textContent = 'Open file';
        cancel.style.background = '#007acc'; cancel.style.color = '#fff'; cancel.style.border = '0';
        cancel.onclick = function(){ bar.remove(); showUAC(); };
      }
    }, 200);
  }
  function showUAC(){
    var overlay = mk('div','', 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:Segoe UI,Arial;');
    overlay.id='ebUAC';
    overlay.innerHTML = '<div style="width:420px;background:#fff;border-radius:8px;overflow:hidden;color:#111;box-shadow:0 20px 60px rgba(0,0,0,.4);"><div style="padding:18px 20px 0;"><div style="display:flex;gap:12px;"><div style="width:44px;height:44px;background:#0078d4;color:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:22px;">🛡</div><div><div style="font-size:18px;">User Account Control</div><div style="font-size:13px;color:#555;margin-top:4px;">Do you want to allow this app to make changes to your device?</div></div></div><div style="margin-top:14px;border-top:1px solid #eee;padding-top:10px;font-size:13px;"><b>Visual Studio Code Setup</b><div style="color:#666;">Verified publisher: git</div><div style="color:#666;">File origin: Downloaded from the Internet</div><div style="color:#666;">Program: VSCodeUserSetup-x64-1.95.0.exe</div><div style="color:#0067c0;margin-top:6px;">Show more details</div></div></div><div style="display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;background:#f3f3f3;"><button id="ebUACNo" style="padding:8px 22px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;">No</button><button id="ebUACYes" style="padding:8px 22px;border:0;background:#0067c0;color:#fff;border-radius:4px;cursor:pointer;">Yes</button></div></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#ebUACNo').onclick = function(){ overlay.remove(); alert('Install cancelled. Click Open file in Downloads to try again.'); };
    overlay.querySelector('#ebUACYes').onclick = function(){ overlay.remove(); showWizard(0); };
  }
  function showWizard(step){
    var old = document.getElementById('ebWizard'); if(old) old.remove();
    var overlay = mk('div','', 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:Segoe UI,Arial;');
    overlay.id='ebWizard';
    var steps = ['License Agreement','Select Destination Location','Select Start Menu Folder','Select Additional Tasks','Ready to Install','Installing','Completing'];
    var leftNav = steps.map(function(s,i){ return '<div style="padding:7px 10px;border-radius:6px;'+(i===step?'background:#e8f0fe;font-weight:700;':'color:#555;')+'">'+s+'</div>'; }).join('');
    var bodyHTML = '';
    if(step===0) bodyHTML = '<h2 style="margin:0;">License Agreement</h2><p style="font-size:13px;color:#555;">Please read the following License Agreement. You must accept the terms to install Visual Studio Code.</p><div style="border:1px solid #ddd;height:170px;overflow:auto;padding:10px;font-size:12px;line-height:1.5;background:#fff;">MICROSOFT SOFTWARE LICENSE TERMS<br><br>Visual Studio Code - Microsoft Corporation<br><br>By using Visual Studio Code, you agree to these terms. If you do not accept them, do not use the software.<br><br>1. Use rights. You may use Visual Studio Code for development and testing.<br>2. Data. The software may collect information about you and your use of the software.<br>3. Updates. The software may check for updates and install them.<br><br>... (full license shown in real installer)</div><label style="display:block;margin-top:12px;"><input type="radio" name="ebLic" value="accept" checked> <b>I accept the agreement</b></label><label style="display:block;margin-top:6px;"><input type="radio" name="ebLic" value="decline"> I do not accept the agreement</label>';
    if(step===1) bodyHTML = '<h2 style="margin:0;">Select Destination Location</h2><p style="font-size:13px;color:#555;">Where should Visual Studio Code be installed?</p><div style="margin-top:12px;"><div style="font-size:12px;color:#666;">Setup will install Visual Studio Code into the following folder.</div><div style="display:flex;gap:8px;margin-top:8px;"><input id="ebDest" value="C:\\Users\\Joel\\AppData\\Local\\Programs\\Microsoft VS Code" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:4px;"><button style="padding:10px 14px;border:1px solid #ccc;background:#fff;border-radius:4px;">Browse...</button></div><div style="font-size:12px;color:#666;margin-top:8px;">At least 385.4 MB of free disk space is required. - Space available: 128.4 GB</div></div>';
    if(step===2) bodyHTML = '<h2 style="margin:0;">Select Start Menu Folder</h2><p style="font-size:13px;color:#555;">Where should Setup place the program shortcuts?</p><div style="margin-top:12px;"><input value="Visual Studio Code" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:4px;"><label style="display:block;margin-top:10px;font-size:13px;"><input type="checkbox"> Don\'t create a Start Menu folder</label></div>';
    if(step===3) bodyHTML = '<h2 style="margin:0;">Select Additional Tasks</h2><p style="font-size:13px;color:#555;">Which additional tasks should be performed?</p><div style="margin-top:12px;display:flex;flex-direction:column;gap:10px;font-size:13px;"><label><input type="checkbox" checked> Create a desktop icon</label><label><input type="checkbox" checked> Add &quot;Open with Code&quot; action to Windows Explorer file context menu</label><label><input type="checkbox" checked> Add &quot;Open with Code&quot; action to Windows Explorer directory context menu</label><label><input type="checkbox" checked> Register Code as an editor for supported file types</label><label><input type="checkbox" checked> <b>Add to PATH</b> (available after restart)</label></div><p style="font-size:12px;color:#666;">Tip: Keep Add to PATH checked - it lets you type <b>code</b> in Terminal.</p>';
    if(step===4) bodyHTML = '<h2 style="margin:0;">Ready to Install</h2><p style="font-size:13px;color:#555;">Setup is now ready to begin installing Visual Studio Code on your computer.</p><div style="background:#f8f9fa;border:1px solid #eee;border-radius:8px;padding:12px;font-size:13px;line-height:1.7;"><b>Destination location:</b><br>C:\\Users\\Joel\\AppData\\Local\\Programs\\Microsoft VS Code<br><b>Start Menu folder:</b><br>Visual Studio Code<br><b>Additional tasks:</b><br>Additional icons: Create a desktop icon<br>Other: Add to PATH, Register Code as editor, Add Open with Code to Explorer</div>';
    if(step===5) bodyHTML = '<h2 style="margin:0;">Installing</h2><p style="font-size:13px;color:#555;">Please wait while Setup installs Visual Studio Code on your computer.</p><div style="margin-top:16px;"><div style="background:#eee;border-radius:999px;height:14px;"><div id="ebInstFill" style="width:0%;height:100%;background:#007acc;border-radius:999px;"></div></div><div id="ebInstTxt" style="margin-top:8px;font-size:13px;">Extracting files... 0%</div><div id="ebInstFile" style="font-size:12px;color:#888;">C:\\Users\\Joel\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe</div></div>';
    if(step===6) bodyHTML = '<h2 style="margin:0;">Completing the Visual Studio Code Setup Wizard</h2><p style="font-size:13px;color:#555;">Setup has finished installing Visual Studio Code on your computer.</p><label style="display:block;margin-top:14px;font-size:13px;"><input type="checkbox" id="ebLaunch" checked> <b>Launch Visual Studio Code</b></label><p style="font-size:12px;color:#666;">Click Finish to exit Setup. VS Code will open EMPTY - no files, no code yet.</p>';
    overlay.innerHTML = '<div style="width:680px;max-width:94vw;background:#fff;border-radius:8px;overflow:hidden;color:#111;box-shadow:0 20px 60px rgba(0,0,0,.4);"><div style="display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid #eee;"><img src="'+VS_ICON+'" style="width:28px;height:28px;"><div><b>Setup - Visual Studio Code</b><div style="font-size:12px;color:#666;">Step '+(step+1)+' of 7 - '+steps[step]+'</div></div><button id="ebWizX" style="margin-left:auto;border:0;background:transparent;font-size:18px;cursor:pointer;">x</button></div><div style="display:flex;min-height:320px;"><div style="width:190px;background:#f8f9fa;padding:12px;border-right:1px solid #eee;font-size:13px;">'+leftNav+'</div><div style="flex:1;padding:18px;">'+bodyHTML+'</div></div><div style="display:flex;justify-content:space-between;padding:12px 16px;background:#f3f3f3;border-top:1px solid #eee;"><button id="ebWizBack" style="padding:8px 18px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;" '+(step===0?'disabled':'')+'>&lt; Back</button><div style="display:flex;gap:8px;"><button id="ebWizCancel" style="padding:8px 18px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;">Cancel</button><button id="ebWizNext" style="padding:8px 22px;border:0;background:#0067c0;color:#fff;border-radius:4px;cursor:pointer;font-weight:700;">'+(step===6?'Finish':step===4?'Install':step===5?'Installing...':'Next >')+'</button></div></div></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#ebWizX').onclick = function(){ overlay.remove(); };
    overlay.querySelector('#ebWizCancel').onclick = function(){ overlay.remove(); };
    overlay.querySelector('#ebWizBack').onclick = function(){ if(step>0) { overlay.remove(); showWizard(step-1); } };
    overlay.querySelector('#ebWizNext').onclick = function(){
      if(step===0){ var lic = overlay.querySelector('input[name="ebLic"]:checked'); if(lic && lic.value==='decline'){ alert('You must accept the license to install.'); return; } }
      if(step===5) return;
      if(step===6){
        overlay.remove();
        // Finish - VS Code opens EMPTY + desktop icon appears
        try{ localStorage.setItem('adaVSC','1'); }catch(e){}
        // Add desktop icon if not there
        var icons = document.getElementById('adaDesktopIcons');
        if(icons && !document.querySelector('[data-eb-vs-icon]')){
          var d = document.createElement('div'); d.setAttribute('data-eb-vs-icon','1'); d.style.cssText='width:88px;text-align:center;cursor:pointer;padding:8px 4px;';
          d.innerHTML = '<img src="'+VS_ICON+'" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;margin-top:4px;">Visual Studio Code</div>';
          d.onclick = function(){ if(window.openVS) window.openVS(); else alert('VS Code opened - EMPTY. File > New File to start.'); };
          icons.appendChild(d);
        }
        if(window.openVS) window.openVS(); else alert('VS Code opened - EMPTY. File > New File, type your first code. No pre-written files.');
        return;
      }
      overlay.remove(); showWizard(step+1);
      if(step+1===5){
        // Installing progress - 8 sec
        setTimeout(function(){
          var fill = document.getElementById('ebInstFill'), txt = document.getElementById('ebInstTxt'), file = document.getElementById('ebInstFile');
          if(!fill) return;
          var files = ['Code.exe','resources\\app\\out\\main.js','resources\\app\\extensions\\python\\extension.js','resources\\app\\out\\vs\\workbench\\workbench.desktop.main.js'];
          var p = 0; var iv2 = setInterval(function(){ p += 7; fill.style.width = Math.min(100,p)+'%'; txt.textContent = 'Extracting files... '+Math.min(100,p)+'%'; if(file) file.textContent = files[Math.floor(Math.random()*files.length)]; if(p>=100){ clearInterval(iv2); setTimeout(function(){ var w=document.getElementById('ebWizard'); if(w) w.remove(); showWizard(6); },600); } }, 560);
        }, 200);
      }
    };
  }
  // Capture hijack - runs BEFORE old fast download handler
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t) return;
    // Download button in Edge results
    if(t.id==='ebDL' || (t.closest && t.closest('#ebDL'))){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      startRealDownload();
      return false;
    }
    // Old Install Now button - also hijack to wizard
    if(t.id==='ebNewsInst' || t.id==='ebInst'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      showUAC();
      return false;
    }
  }, true);
  // Also hijack Downloads flyout Open file if it exists
  document.addEventListener('click', function(e){
    var t = e.target;
    if(t && t.id==='ebDlCancel' && t.textContent.indexOf('Open file')!==-1){
      // handled in startRealDownload
    }
  }, false);
})();
/* EB-FIX-SOFT - Kill old soft Edge page, force full Edge */
(function(){
  if(window.__adaEBFixSoft) return;
  window.__adaEBFixSoft = true;
  setInterval(function(){
    var body = document.getElementById('adaEdgeBody');
    if(!body) return;
    var html = body.innerHTML || '';
    // Old soft Edge = has Download for Windows OR VS Code page OR soft layout, and NOT our full Edge marker
    var isOld = (html.indexOf('Download for Windows') !== -1 || html.indexOf('Download VS Code') !== -1 || html.indexOf('By downloading, you agree') !== -1);
    var isFull = body.getAttribute('data-eb-full') === '1';
    if(isOld && !isFull){
      // Mark it so FULL-REAL patch will rebuild it on next tick
      // Clear old content so FULL-REAL sees empty + rebuilds
      body.removeAttribute('data-eb-full');
      // Force FULL-REAL to run: set a fake New Tab content that it detects
      body.innerHTML = '<div style="padding:20px;">Search the web</div>';
      body.setAttribute('data-eb-fix-soft','1');
      console.log('EB-FIX-SOFT: old soft Edge detected, forcing rebuild');
    }
    // If FULL-REAL already rebuilt but old code wiped it again, the loop above will catch it again
  }, 500);
})();
/* EB-INSTALL-V2 - Hijack by TEXT: Download for Windows / Install Now on old page */
(function(){
  if(window.__adaEBInstallV2) return;
  window.__adaEBInstallV2 = true;
  var VS_ICON = 'https://img.icons8.com/color/96/visual-studio-code-2019.png';
  function startRealDownload(){
    // Close any old fake "Download complete" message
    var edgeBody = document.getElementById('adaEdgeBody'); if(!edgeBody) return;
    var oldBar = document.getElementById('ebDlBarV2'); if(oldBar) oldBar.remove();
    var bar = document.createElement('div'); bar.id='ebDlBarV2';
    bar.style.cssText='position:absolute;left:0;right:0;bottom:0;background:#fff;border-top:2px solid #007acc;padding:10px 14px;display:flex;gap:12px;align-items:center;z-index:9999;font-size:12px;color:#111;box-shadow:0 -4px 20px rgba(0,0,0,.2);';
    bar.innerHTML = '<img src="'+VS_ICON+'" style="width:32px;height:32px;"><div style="flex:1;"><div style="font-weight:700;">VSCodeUserSetup-x64-1.95.0.exe - Downloading...</div><div id="ebV2Info">0.0 MB of 98.7 MB - Starting...</div><div style="background:#eee;border-radius:999px;height:8px;margin-top:5px;"><div id="ebV2Fill" style="width:0%;height:100%;background:#007acc;border-radius:999px;"></div></div></div><div id="ebV2Pct" style="font-weight:800;font-size:14px;">0%</div><button id="ebV2Cancel" style="border:1px solid #ccc;background:#fff;border-radius:6px;padding:7px 12px;cursor:pointer;">Cancel</button>';
    edgeBody.appendChild(bar);
    var fill=bar.querySelector('#ebV2Fill'), info=bar.querySelector('#ebV2Info'), pct=bar.querySelector('#ebV2Pct'), cancel=bar.querySelector('#ebV2Cancel');
    var total=98.7, cancelled=false;
    cancel.onclick=function(){ cancelled=true; info.textContent='Download cancelled'; bar.style.opacity='.6'; };
    var t0=Date.now();
    var iv=setInterval(function(){
      if(cancelled){ clearInterval(iv); return; }
      var elapsed=(Date.now()-t0)/1000;
      var done=Math.min(total,(elapsed/10.5)*total);
      var p=Math.round((done/total)*100);
      fill.style.width=p+'%'; pct.textContent=p+'%';
      var speed=(9.2+Math.random()*1.8).toFixed(1);
      var left=Math.max(0,10.5-elapsed).toFixed(0);
      info.textContent=done.toFixed(1)+' MB of '+total+' MB - '+speed+' MB/s - '+left+'s left';
      if(done>=total){
        clearInterval(iv);
        info.textContent='Download complete - 98.7 MB - Ready to install';
        pct.textContent='Done';
        cancel.textContent='Open file';
        cancel.style.background='#007acc'; cancel.style.color='#fff'; cancel.style.border='0';
        cancel.onclick=function(){ bar.remove(); showUACV2(); };
      }
    },200);
  }
  function showUACV2(){
    var o=document.createElement('div'); o.id='ebUACV2';
    o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:Segoe UI,Arial;';
    o.innerHTML='<div style="width:430px;background:#fff;border-radius:8px;overflow:hidden;color:#111;"><div style="padding:18px 20px 0;"><div style="display:flex;gap:12px;"><div style="width:46px;height:46px;background:#0078d4;color:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:24px;">🛡</div><div><div style="font-size:19px;">User Account Control</div><div style="font-size:13px;color:#555;margin-top:4px;">Do you want to allow this app to make changes to your device?</div></div></div><div style="margin-top:14px;border-top:1px solid #eee;padding-top:10px;font-size:13px;"><b>Visual Studio Code Setup</b><div style="color:#666;">Verified publisher: git</div><div style="color:#666;">File: VSCodeUserSetup-x64-1.95.0.exe</div><div style="color:#0067c0;margin-top:6px;">Show more details</div></div></div><div style="display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;background:#f3f3f3;"><button id="ebUACNo2" style="padding:8px 22px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;">No</button><button id="ebUACYes2" style="padding:8px 22px;border:0;background:#0067c0;color:#fff;border-radius:4px;cursor:pointer;">Yes</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('#ebUACNo2').onclick=function(){ o.remove(); };
    o.querySelector('#ebUACYes2').onclick=function(){ o.remove(); showWizardV2(0); };
  }
  function showWizardV2(step){
    var old=document.getElementById('ebWizardV2'); if(old) old.remove();
    var o=document.createElement('div'); o.id='ebWizardV2';
    o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:Segoe UI,Arial;';
    var steps=['License Agreement','Select Destination Location','Select Start Menu Folder','Select Additional Tasks','Ready to Install','Installing','Completing'];
    var left=steps.map(function(s,i){ return '<div style="padding:7px 10px;border-radius:6px;'+(i===step?'background:#e8f0fe;font-weight:700;':'color:#555;')+'">'+(i+1)+'. '+s+'</div>'; }).join('');
    var bodyHTML='';
    if(step===0) bodyHTML='<h2 style="margin:0;">License Agreement</h2><p style="font-size:13px;color:#555;">Please read the following License Agreement.</p><div style="border:1px solid #ddd;height:170px;overflow:auto;padding:10px;font-size:12px;line-height:1.5;">MICROSOFT SOFTWARE LICENSE TERMS - Visual Studio Code<br><br>By using Visual Studio Code, you agree to these terms.<br>1. Use rights. You may use VS Code for development.<br>2. Data. The software may collect usage data.<br>3. Updates. The software may check for updates.</div><label style="display:block;margin-top:12px;"><input type="radio" name="ebLicV2" value="accept" checked> <b>I accept the agreement</b></label><label style="display:block;margin-top:6px;"><input type="radio" name="ebLicV2" value="decline"> I do not accept the agreement</label>';
    if(step===1) bodyHTML='<h2 style="margin:0;">Select Destination Location</h2><p style="font-size:13px;color:#555;">Where should Visual Studio Code be installed?</p><div style="display:flex;gap:8px;margin-top:12px;"><input value="C:\\Users\\Joel\\AppData\\Local\\Programs\\git" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:4px;"><button style="padding:10px 14px;border:1px solid #ccc;background:#fff;border-radius:4px;">Browse...</button></div><div style="font-size:12px;color:#666;margin-top:8px;">At least 385.4 MB free disk space required - Available: 128.4 GB</div>';
    if(step===2) bodyHTML='<h2 style="margin:0;">Select Start Menu Folder</h2><p style="font-size:13px;color:#555;">Where should Setup place shortcuts?</p><input value="Visual Studio Code" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:4px;margin-top:10px;"><label style="display:block;margin-top:10px;font-size:13px;"><input type="checkbox"> Don\'t create a Start Menu folder</label>';
    if(step===3) bodyHTML='<h2 style="margin:0;">Select Additional Tasks</h2><p style="font-size:13px;color:#555;">Which additional tasks should be performed?</p><div style="display:flex;flex-direction:column;gap:10px;font-size:13px;margin-top:12px;"><label><input type="checkbox" checked> Create a desktop icon</label><label><input type="checkbox" checked> Add &quot;Open with Code&quot; to Windows Explorer file context menu</label><label><input type="checkbox" checked> Add &quot;Open with Code&quot; to Windows Explorer directory context menu</label><label><input type="checkbox" checked> Register Code as an editor for supported file types</label><label><input type="checkbox" checked> <b>Add to PATH</b></label></div>';
    if(step===4) bodyHTML='<h2 style="margin:0;">Ready to Install</h2><p style="font-size:13px;color:#555;">Setup is now ready to begin installing.</p><div style="background:#f8f9fa;border:1px solid #eee;border-radius:8px;padding:12px;font-size:13px;line-height:1.7;"><b>Destination:</b> C:\\Users\\Joel\\AppData\\Local\\Programs\\git<br><b>Start Menu:</b> Visual Studio Code<br><b>Tasks:</b> Desktop icon, Open with Code, Register editor, Add to PATH</div>';
    if(step===5) bodyHTML='<h2 style="margin:0;">Installing</h2><p style="font-size:13px;color:#555;">Please wait while Setup installs VS Code.</p><div style="margin-top:16px;"><div style="background:#eee;border-radius:999px;height:14px;"><div id="ebV2InstFill" style="width:0%;height:100%;background:#007acc;border-radius:999px;"></div></div><div id="ebV2InstTxt" style="margin-top:8px;font-size:13px;">Extracting files... 0%</div><div id="ebV2InstFile" style="font-size:12px;color:#888;">Code.exe</div></div>';
    if(step===6) bodyHTML='<h2 style="margin:0;">Completing the Setup Wizard</h2><p style="font-size:13px;color:#555;">Setup has finished installing VS Code.</p><label style="display:block;margin-top:14px;"><input type="checkbox" checked> <b>Launch Visual Studio Code</b></label><p style="font-size:12px;color:#666;">Click Finish. VS Code will open EMPTY - no files yet.</p>';
    o.innerHTML='<div style="width:690px;max-width:94vw;background:#fff;border-radius:8px;overflow:hidden;color:#111;"><div style="display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid #eee;"><img src="'+VS_ICON+'" style="width:28px;height:28px;"><div><b>Setup - Visual Studio Code</b><div style="font-size:12px;color:#666;">Step '+(step+1)+' of 7 - '+steps[step]+'</div></div><button id="ebWizXV2" style="margin-left:auto;border:0;background:transparent;font-size:18px;cursor:pointer;">x</button></div><div style="display:flex;min-height:320px;"><div style="width:195px;background:#f8f9fa;padding:12px;border-right:1px solid #eee;font-size:13px;">'+left+'</div><div style="flex:1;padding:18px;">'+bodyHTML+'</div></div><div style="display:flex;justify-content:space-between;padding:12px 16px;background:#f3f3f3;"><button id="ebWizBackV2" style="padding:8px 18px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;" '+(step===0?'disabled':'')+'>&lt; Back</button><div style="display:flex;gap:8px;"><button id="ebWizCancelV2" style="padding:8px 18px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;">Cancel</button><button id="ebWizNextV2" style="padding:8px 22px;border:0;background:#0067c0;color:#fff;border-radius:4px;cursor:pointer;font-weight:700;">'+(step===6?'Finish':step===4?'Install':step===5?'Installing...':'Next >')+'</button></div></div></div>';
    document.body.appendChild(o);
    o.querySelector('#ebWizXV2').onclick=function(){ o.remove(); };
    o.querySelector('#ebWizCancelV2').onclick=function(){ o.remove(); };
    o.querySelector('#ebWizBackV2').onclick=function(){ if(step>0){ o.remove(); showWizardV2(step-1); } };
    o.querySelector('#ebWizNextV2').onclick=function(){
      if(step===0){ var lic=o.querySelector('input[name="ebLicV2"]:checked'); if(lic && lic.value==='decline'){ alert('You must accept the license to install.'); return; } }
      if(step===5) return;
      if(step===6){ o.remove(); try{localStorage.setItem('adaVSC','1');}catch(e){} var icons=document.getElementById('adaDesktopIcons'); if(icons && !document.querySelector('[data-eb-vs-icon-v2]')){ var d=document.createElement('div'); d.setAttribute('data-eb-vs-icon-v2','1'); d.style.cssText='width:88px;text-align:center;cursor:pointer;padding:8px 4px;'; d.innerHTML='<img src="'+VS_ICON+'" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;margin-top:4px;">Visual Studio Code</div>'; d.onclick=function(){ if(window.openVS) window.openVS(); else alert('VS Code opened - EMPTY.'); }; icons.appendChild(d); } if(window.openVS) window.openVS(); else alert('VS Code opened - EMPTY. File > New File to start.'); return; }
      o.remove(); showWizardV2(step+1);
      if(step+1===5){ setTimeout(function(){ var fill=document.getElementById('ebV2InstFill'), txt=document.getElementById('ebV2InstTxt'), file=document.getElementById('ebV2InstFile'); if(!fill) return; var files=['Code.exe','resources\\app\\out\\main.js','resources\\app\\extensions\\python\\extension.js','workbench.desktop.main.js']; var p=0; var iv2=setInterval(function(){ p+=7; fill.style.width=Math.min(100,p)+'%'; txt.textContent='Extracting files... '+Math.min(100,p)+'%'; if(file) file.textContent=files[Math.floor(Math.random()*files.length)]; if(p>=100){ clearInterval(iv2); setTimeout(function(){ var w=document.getElementById('ebWizardV2'); if(w) w.remove(); showWizardV2(6); },600); } },560); },200); }
    };
  }
  // CAPTURE - by TEXT, catches old soft page buttons
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t) return;
    var txt = (t.textContent || '') + ' ' + ((t.closest && t.closest('button')) ? t.closest('button').textContent : '');
    var low = txt.toLowerCase();
    // Download button on old page
    if(low.indexOf('download for windows') !== -1){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      startRealDownload();
      return false;
    }
    // Install Now on old page - goes to UAC, NOT instant
    if(low.indexOf('install now') !== -1){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      showUACV2();
      return false;
    }
    // Open Downloads on old page - also go to real download bar
    if(low.indexOf('open downloads') !== -1){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      alert('Downloads folder: VSCodeUserSetup-x64-1.95.0.exe is there. Click Download for Windows first if you have not downloaded yet - it takes 10 sec.');
      return false;
    }
  }, true);
})();
/* EB-EXACT-NOW - Exact Edge now: Downloads flyout top-right + toolbar Downloads button */
(function(){
  if(window.__adaEBExactNow) return;
  window.__adaEBExactNow = true;
  window.__ebDlState = { active:false, done:0, total:98.7, pct:0, speed:'0', left:'', status:'idle', file:'VSCodeUserSetup-x64-1.95.0.exe' };
  var VS_ICON = 'https://img.icons8.com/color/96/visual-studio-code-2019.png';
  function ensureToolbar(){
    var body = document.getElementById('adaEdgeBody'); if(!body) return null;
    // Find toolbar: first row with back/forward buttons - look for container with ←
    var btns = body.querySelectorAll('button');
    var toolbar = null;
    for(var i=0;i<btns.length;i++){ var p = btns[i].parentElement; if(p && p.textContent.indexOf('←')!==-1){ toolbar = p; break; } }
    if(!toolbar) return null;
    if(!body.querySelector('#ebDlToolbarBtn')){
      var dlBtn = document.createElement('button'); dlBtn.id='ebDlToolbarBtn';
      dlBtn.title='Downloads - Ctrl+J - Show downloads menu when a download starts';
      dlBtn.style.cssText='border:0;background:transparent;font-size:18px;cursor:pointer;position:relative;padding:4px 8px;';
      dlBtn.innerHTML='↓<span id="ebDlBadge" style="display:none;position:absolute;top:-2px;right:-2px;background:#0067c0;color:#fff;font-size:9px;border-radius:999px;padding:1px 5px;">1</span>';
      dlBtn.onclick=function(e){ e.stopPropagation(); toggleFlyout(); };
      toolbar.appendChild(dlBtn);
      // Also add Home + Favorites + Profile if missing - exact toolbar
      if(!body.querySelector('#ebHomeBtn')){ var h=document.createElement('button'); h.id='ebHomeBtn'; h.title='Home'; h.style.cssText='border:0;background:transparent;font-size:16px;cursor:pointer;padding:4px 6px;'; h.textContent='⌂'; h.onclick=function(){ var b=document.getElementById('adaEdgeBody'); if(b) b.innerHTML=''; }; toolbar.appendChild(h); }
    }
    return toolbar;
  }
  function ensureFlyout(){
    var body = document.getElementById('adaEdgeBody'); if(!body) return null;
    var f = document.getElementById('ebDlFlyout');
    if(f) return f;
    f = document.createElement('div'); f.id='ebDlFlyout';
    f.style.cssText='display:none;position:absolute;top:52px;right:12px;width:340px;background:#fff;border:1px solid #ddd;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.25);z-index:9999;color:#111;font-family:Segoe UI,Arial;overflow:hidden;';
    f.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #eee;"><b style="font-size:14px;">Downloads</b><div style="display:flex;gap:8px;font-size:12px;"><span id="ebFlyoutSettings" style="cursor:pointer;">⚙</span><span id="ebFlyoutOpenPage" style="cursor:pointer;">Open downloads page - Ctrl+J</span><span id="ebFlyoutClose" style="cursor:pointer;">✕</span></div></div>'
    + '<div id="ebFlyoutBody" style="padding:12px 14px;"><div style="font-size:13px;color:#666;">No downloads yet.<br>Download VS Code to see it here.</div></div>'
    + '<div style="padding:10px 14px;background:#f8f9fa;border-top:1px solid #eee;font-size:12px;color:#666;display:flex;justify-content:space-between;"><span>Location: C:\\Users\\Joel\\Downloads</span><span style="cursor:pointer;color:#0067c0;">Change</span></div>';
    body.appendChild(f);
    f.querySelector('#ebFlyoutClose').onclick=function(){ f.style.display='none'; };
    f.querySelector('#ebFlyoutSettings').onclick=function(){ alert('Downloads settings - git://settings/downloads\n✓ Show downloads menu when a download starts - ON\nAsk where to save each file - OFF\nLocation: C:\\Users\\Joel\\Downloads'); };
    f.querySelector('#ebFlyoutOpenPage').onclick=function(){ alert('Downloads page - edge://downloads\n1 file: VSCodeUserSetup-x64-1.95.0.exe'); };
    return f;
  }
  function toggleFlyout(){
    var f = ensureFlyout(); if(!f) return;
    f.style.display = (f.style.display==='block' ? 'none' : 'block');
    renderFlyout();
  }
  function renderFlyout(){
    var f = document.getElementById('ebDlFlyout'); if(!f) return;
    var bodyEl = f.querySelector('#ebFlyoutBody'); if(!bodyEl) return;
    var s = window.__ebDlState;
    if(s.status==='idle'){
      bodyEl.innerHTML='<div style="font-size:13px;color:#666;">No downloads yet.<br>Download VS Code to see it here.</div>';
    } else if(s.status==='downloading'){
      bodyEl.innerHTML='<div style="display:flex;gap:10px;"><img src="'+VS_ICON+'" style="width:36px;height:36px;"><div style="flex:1;"><div style="font-weight:700;font-size:13px;">'+s.file+'</div><div style="font-size:12px;color:#666;">'+s.done.toFixed(1)+' MB of '+s.total+' MB - '+s.speed+' MB/s - '+s.left+'s left</div><div style="background:#eee;border-radius:999px;height:6px;margin-top:6px;"><div style="width:'+s.pct+'%;height:100%;background:#007acc;border-radius:999px;"></div></div><div style="display:flex;gap:10px;margin-top:8px;font-size:12px;"><span id="ebFlyPause" style="cursor:pointer;color:#0067c0;">⏸ Pause</span><span id="ebFlyCancel" style="cursor:pointer;color:#c00;">Cancel</span><span style="color:#666;">'+s.pct+'%</span></div></div></div>';
      var pause = bodyEl.querySelector('#ebFlyPause'); if(pause) pause.onclick=function(){ window.__ebDlPaused = !window.__ebDlPaused; this.textContent = window.__ebDlPaused ? '▶ Resume' : '⏸ Pause'; };
      var canc = bodyEl.querySelector('#ebFlyCancel'); if(canc) canc.onclick=function(){ window.__ebDlCancelled = true; s.status='cancelled'; renderFlyout(); };
    } else if(s.status==='done'){
      bodyEl.innerHTML='<div style="display:flex;gap:10px;"><img src="'+VS_ICON+'" style="width:36px;height:36px;"><div style="flex:1;"><div style="font-weight:700;font-size:13px;">✓ '+s.file+'</div><div style="font-size:12px;color:#666;">98.7 MB - Download complete - Just now</div><div style="display:flex;gap:10px;margin-top:8px;font-size:12px;"><button id="ebFlyOpen" style="background:#0067c0;color:#fff;border:0;border-radius:6px;padding:7px 12px;cursor:pointer;">Open file</button><button id="ebFlyFolder" style="border:1px solid #ccc;background:#fff;border-radius:6px;padding:7px 12px;cursor:pointer;">Show in folder</button></div><div style="display:flex;gap:12px;margin-top:8px;font-size:11px;color:#666;"><span style="cursor:pointer;">Copy download link</span><span style="cursor:pointer;">Delete file</span><span style="cursor:pointer;">Remove from list</span></div></div></div>';
      var openBtn = bodyEl.querySelector('#ebFlyOpen'); if(openBtn) openBtn.onclick=function(){ f.style.display='none'; var ev = new MouseEvent('click',{bubbles:true}); document.dispatchEvent(ev); if(window.__ebDlOnOpen) window.__ebDlOnOpen(); };
      var folderBtn = bodyEl.querySelector('#ebFlyFolder'); if(folderBtn) folderBtn.onclick=function(){ alert('File Explorer - Downloads\n> VSCodeUserSetup-x64-1.95.0.exe  98.7 MB  - Selected\nC:\\Users\\Joel\\Downloads'); };
    } else if(s.status==='cancelled'){
      bodyEl.innerHTML='<div style="font-size:13px;">Download cancelled.<br><span style="color:#0067c0;cursor:pointer;" id="ebFlyRetry">Retry download</span></div>';
      var r = bodyEl.querySelector('#ebFlyRetry'); if(r) r.onclick=function(){ s.status='idle'; renderFlyout(); };
    }
  }
  // Watch download state - auto-open flyout when download starts, like real Edge
  setInterval(function(){
    ensureToolbar(); ensureFlyout();
    var badge = document.getElementById('ebDlBadge');
    var s = window.__ebDlState;
    if(badge){ badge.style.display = (s.status==='downloading' || s.status==='done') ? 'block' : 'none'; badge.textContent = s.status==='downloading' ? '1' : '✓'; }
    // Auto-open flyout when download starts
    if(s.status==='downloading' && !window.__ebFlyAutoOpened){
      window.__ebFlyAutoOpened = true;
      var f = document.getElementById('ebDlFlyout'); if(f){ f.style.display='block'; }
    }
    if(s.status==='idle'){ window.__ebFlyAutoOpened = false; }
    renderFlyout();
  }, 500);
  // Hook into V2 download - V2 sets __ebDlState? If V2 not setting it, we patch V2 by listening to its bar
  setInterval(function(){
    var v2Info = document.getElementById('ebV2Info');
    if(v2Info){
      var txt = v2Info.textContent || '';
      // Parse "12.3 MB of 98.7 MB - 9.4 MB/s - 7s left"
      var m = txt.match(/([0-9.]+) MB of ([0-9.]+) MB - ([0-9.]+) MB\/s - ([0-9]+)s left/);
      if(m){
        window.__ebDlState.status='downloading';
        window.__ebDlState.done=parseFloat(m[1]); window.__ebDlState.total=parseFloat(m[2]); window.__ebDlState.speed=m[3]; window.__ebDlState.left=m[4];
        window.__ebDlState.pct=Math.round((window.__ebDlState.done/window.__ebDlState.total)*100);
      } else if(txt.indexOf('Download complete')!==-1){
        window.__ebDlState.status='done'; window.__ebDlState.pct=100; window.__ebDlState.done=98.7;
        window.__ebDlOnOpen = function(){
          // Trigger UAC by simulating click on Open file button in V2 bar
          var cancel = document.getElementById('ebV2Cancel'); if(cancel) cancel.click();
        };
      }
    }
    // Also handle pause/cancel from flyout
    if(window.__ebDlPaused){ /* V2 does not support pause - show toast */ }
  }, 300);
  // Ctrl+J opens flyout
  document.addEventListener('keydown', function(e){
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='j'){
      var body = document.getElementById('adaEdgeBody'); if(!body) return;
      e.preventDefault(); toggleFlyout();
    }
  });
})();
/* EB-VS-EXACT-2026 + THIS-PC-FIX - Exact VS Code 2026 EMPTY + This PC icon */
(function(){
  if(window.__adaEBVSExact) return;
  window.__adaEBVSExact = true;
  var VS_ICON = 'https://img.icons8.com/color/96/visual-studio-code-2019.png';
  var PC_ICON = 'https://img.icons8.com/color/96/my-computer.png';
  var BIN_ICON = 'https://img.icons8.com/color/96/recycle-bin.png';
  var EDGE_ICON = 'https://img.icons8.com/color/96/ms-edge-new.png';
  function fixThisPC(){
    var icons = document.getElementById('adaDesktopIcons'); if(!icons) return;
    // If This PC missing, add it at top
    if(icons.innerHTML.indexOf('This PC') === -1){
      var d = document.createElement('div'); d.setAttribute('data-icon','explorer'); d.style.cssText='width:88px;text-align:center;cursor:pointer;padding:8px 4px;';
      d.innerHTML = '<img src="'+PC_ICON+'" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;margin-top:4px;">This PC</div>';
      d.onclick = function(){ if(window.openExplorer) window.openExplorer(); else alert('This PC - Local Disk (C:) - Downloads - Documents'); };
      icons.insertBefore(d, icons.firstChild);
    }
    // Fix broken This PC icon if img is broken / empty
    var imgs = icons.querySelectorAll('img');
    imgs.forEach(function(im){ if(im.src.indexOf('my-computer')===-1 && im.alt==='This PC'){ im.src=PC_ICON; } });
    // Also fix any This PC div with no img
    Array.from(icons.children).forEach(function(ch){
      if(ch.textContent.indexOf('This PC')!==-1 && !ch.querySelector('img')){
        ch.innerHTML = '<img src="'+PC_ICON+'" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;margin-top:4px;">This PC</div>';
      }
    });
  }
  function buildEmptyVSCode(winBody){
    // winBody = the VS Code window content area - replace with exact 2026 EMPTY UI
    winBody.innerHTML = ''
    // TITLE BAR - File Edit Selection View Go Run Terminal Help + Command Center
        + '<div style="display:flex;align-items:center;gap:12px;background:#1f1f1f;color:#ccc;padding:6px 10px;font-size:12px;border-bottom:1px solid #2b2b2b;">'
        + '<img src="'+VS_ICON+'" style="width:16px;height:16px;"><span>File</span><span>Edit</span><span>Selection</span><span>View</span><span>Go</span><span>Run</span><span>Terminal</span><span>Help</span>'
        + '<div style="flex:1;display:flex;justify-content:center;"><div style="background:#2b2b2b;border:1px solid #3a3a3a;border-radius:6px;padding:5px 12px;width:360px;text-align:center;color:#999;">🔍 Search - Ctrl+P - Type to search files, commands...</div></div>'
        + '<span title="Accounts">👤</span><span title="Manage">⚙</span><span style="margin-left:8px;">— □ ✕</span></div>'
        + '<div style="display:flex;flex:1;min-height:0;background:#1f1f1f;color:#ccc;">'
    // ACTIVITY BAR
        + '<div style="width:48px;background:#181818;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 0;font-size:18px;border-right:1px solid #2b2b2b;">'
        + '<span data-vs="Explorer" style="cursor:pointer;padding:6px;border-left:2px solid #007acc;">📁</span><span data-vs="Search" style="cursor:pointer;padding:6px;" title="Search Ctrl+Shift+F">🔍</span><span data-vs="Source Control" style="cursor:pointer;padding:6px;" title="Source Control Ctrl+Shift+G">⎇</span><span data-vs="Run" style="cursor:pointer;padding:6px;" title="Run and Debug Ctrl+Shift+D">▶</span><span data-vs="Extensions" style="cursor:pointer;padding:6px;" title="Extensions Ctrl+Shift+X">▦</span>'
        + '<span style="margin-top:auto;cursor:pointer;padding:6px;" title="Accounts">👤</span><span style="cursor:pointer;padding:6px;" title="Manage">⚙</span></div>'
    // SIDE BAR - EXPLORER - NO FOLDER OPENED
        + '<div id="ebVSSide" style="width:230px;background:#181818;border-right:1px solid #2b2b2b;padding:10px;font-size:12px;">'
        + '<div style="display:flex;justify-content:space-between;"><b style="font-size:11px;letter-spacing:1px;">EXPLORER</b><span>⋯</span></div>'
        + '<div style="margin-top:14px;"><b>NO FOLDER OPENED</b><p style="color:#999;line-height:1.5;">No folder opened yet.<br>Open a folder to start coding.</p>'
        + '<button data-vs-open-folder style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px;cursor:pointer;margin-top:6px;">Open Folder</button>'
        + '<button data-vs-new-file style="width:100%;background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:8px;cursor:pointer;margin-top:6px;">New File...</button>'
        + '<div style="margin-top:14px;color:#999;">OUTLINE<br><span style="font-size:11px;">No symbols - open a file first</span></div>'
        + '<div style="margin-top:14px;color:#999;">TIMELINE<br><span style="font-size:11px;">No timeline - open a file first</span></div></div></div>'
    // EDITOR + PANEL
        + '<div style="flex:1;display:flex;flex-direction:column;min-width:0;">'
    // TABS + BREADCRUMBS
        + '<div style="display:flex;background:#1f1f1f;border-bottom:1px solid #2b2b2b;"><div style="padding:8px 14px;background:#1f1f1f;border-right:1px solid #2b2b2b;font-size:12px;">Welcome ✕</div><div style="padding:8px 14px;font-size:12px;color:#999;">Untitled-1 ✕</div><span style="margin-left:auto;padding:8px;">⋯ ▷ Run</span></div>'
        + '<div style="padding:5px 12px;font-size:11px;color:#999;border-bottom:1px solid #2b2b2b;">Welcome &gt; Start &gt; <span style="color:#ccc;">No file - create one below</span></div>'
    // WELCOME - EMPTY RECENT
        + '<div style="flex:1;overflow:auto;padding:20px 28px;display:flex;gap:20px;">'
        + '<div style="flex:1;"><h1 style="color:#fff;font-size:28px;margin:0;">Visual Studio Code</h1><p style="color:#999;">Editing evolved</p>'
        + '<h3 style="color:#fff;margin-top:20px;">Start</h3><div style="display:flex;flex-direction:column;gap:8px;font-size:13px;"><span data-vs-new-file style="cursor:pointer;color:#4ea6ff;">📄 New File...</span><span data-vs-open-file style="cursor:pointer;color:#4ea6ff;">📂 Open File...</span><span data-vs-open-folder style="cursor:pointer;color:#4ea6ff;">📁 Open Folder...</span><span style="cursor:pointer;color:#4ea6ff;">⎇ Clone Git Repository...</span></div>'
        + '<h3 style="color:#fff;margin-top:20px;">Walkthroughs</h3><div style="font-size:13px;color:#ccc;">Get started with VS Code<br><span style="color:#999;">Learn the Fundamentals</span></div></div>'
        + '<div style="width:220px;"><h3 style="color:#fff;">Recent</h3><p style="color:#999;font-size:13px;line-height:1.5;">No recent folders.<br><br>Your recent folders will appear here after you open one.<br><br><span style="color:#666;">This is a fresh install - nothing is pre-loaded.</span></p></div>'
        + '</div>'
    // MINIMAP - fake but looks real, on right of editor - we show as thin bar
        + '<div style="display:flex;justify-content:space-between;padding:0 12px 6px;font-size:11px;color:#555;"><span></span><span>Minimap - click to scroll</span></div>'
    // PANEL - Terminal Problems Output Debug Console Ports
        + '<div style="background:#181818;border-top:1px solid #2b2b2b;"><div style="display:flex;gap:14px;padding:6px 12px;font-size:12px;border-bottom:1px solid #2b2b2b;"><b>TERMINAL</b><span>PROBLEMS <span style="background:#333;border-radius:999px;padding:0 6px;">0</span></span><span>OUTPUT</span><span>DEBUG CONSOLE</span><span>PORTS</span><span style="margin-left:auto;">+ ▾ ⋯ ✕</span></div>'
        + '<div style="padding:10px 12px;font-family:Consolas,monospace;font-size:12px;line-height:1.6;min-height:90px;"><div style="color:#999;">PS C:\\Users\\Joel&gt; <span style="color:#fff;">█</span></div><div style="color:#666;font-size:11px;">Fresh terminal - no commands run yet. Type your first command here.</div><div style="color:#666;font-size:11px;">Try: <span style="color:#4ea6ff;">python --version</span> or <span style="color:#4ea6ff;">New File...</span> above</div></div></div>'
        + '</div></div>'
    // STATUS BAR - blue, exact
        + '<div style="display:flex;gap:14px;align-items:center;background:#007acc;color:#fff;padding:4px 10px;font-size:11px;"><span>⎇ main*</span><span>⊗ 0 ⚠ 0</span><span style="margin-left:auto;">Ln 1, Col 1</span><span>Spaces: 4</span><span>UTF-8</span><span>Python 3.12.0</span><span>🔔</span></div>';
    // Wire buttons
    winBody.querySelectorAll('[data-vs-new-file]').forEach(function(b){ b.onclick=function(){ alert('New File - Type a name: hello.py\nThen type your first code.\nNo pre-written code - you write it.'); }; });
    winBody.querySelectorAll('[data-vs-open-folder]').forEach(function(b){ b.onclick=function(){ alert('Open Folder - Choose: C:\\Users\\Joel\\Documents\\Oblixel\nCreate a new folder there, then New File inside it.'); }; });
    winBody.querySelectorAll('[data-vs-open-file]').forEach(function(b){ b.onclick=function(){ alert('Open File - No files yet. Create one first with New File...'); }; });
    winBody.querySelectorAll('[data-vs]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-vs'); var side=winBody.querySelector('#ebVSSide'); if(!side) return; if(v==='Explorer'){ side.innerHTML='<div style="padding:10px;"><b>EXPLORER</b><p style="color:#999;">NO FOLDER OPENED<br>Open a folder to start.</p><button style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px;">Open Folder</button></div>'; } else if(v==='Search'){ side.innerHTML='<div style="padding:10px;"><b>SEARCH</b><p style="color:#999;">Search across files - Ctrl+Shift+F<br>No files to search yet.</p><input placeholder="Search" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;"></div>'; } else if(v==='Source Control'){ side.innerHTML='<div style="padding:10px;"><b>SOURCE CONTROL</b><p style="color:#999;">No Git repo yet.<br>Open a folder, then Initialize Repository.</p><button style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px;">Initialize Repository</button></div>'; } else if(v==='Run'){ side.innerHTML='<div style="padding:10px;"><b>RUN AND DEBUG</b><p style="color:#999;">No file to run yet.<br>Create hello.py, then Run.</p></div>'; } else if(v==='Extensions'){ side.innerHTML='<div style="padding:10px;"><b>EXTENSIONS</b><p style="color:#999;">Search extensions<br>Recommended: Python, Pylance</p><input placeholder="Search Extensions" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;"><div style="margin-top:10px;">Python - git - Install</div><div>Pylance - git - Install</div></div>'; } }; });
  }
  setInterval(function(){
    fixThisPC();
    // Find VS Code window - look for window containing OBLIXEL-ACADEMY or variables.py or calculator.py - that is the WRONG preloaded one
    var all = document.querySelectorAll('div');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      if(el.textContent && el.textContent.indexOf('OBLIXEL-ACADEMY')!==-1 && el.textContent.indexOf('variables.py')!==-1 && el.textContent.indexOf('calculator.py')!==-1){
        // Find the VS Code window body - closest container with that content, but not too big
        // Use parent that has EXPLORER in it
        var cur = el;
        for(var d=0; d<6 && cur; d++){ if(cur.textContent.indexOf('EXPLORER')!==-1 && cur.querySelector){ break; } cur = cur.parentElement; }
        if(cur && !cur.getAttribute('data-vs-exact')){
          cur.setAttribute('data-vs-exact','1');
          // Replace only the inner content area - find the largest child that contains EXPLORER
          // Simpler: replace cur innerHTML if it looks like VS Code window
          if(cur.innerHTML.length > 2000){
            buildEmptyVSCode(cur);
            console.log('EB-VS-EXACT: replaced preloaded VS Code with EMPTY exact 2026');
          }
        }
        break;
      }
    }
  }, 800);
})();
/* EB-VS-IMAGE-EXACT - VS Code exactly like screenshot: Welcome layout, dark theme */
(function(){
  if(window.__adaEBVSImage) return;
  window.__adaEBVSImage = true;
  var VS_ICON = 'https://img.icons8.com/color/96/visual-studio-code-2019.png';
  function buildFromImage(win){
    if(win.getAttribute('data-vs-image')) return;
    win.setAttribute('data-vs-image','1');
    win.innerHTML = ''
    // TITLE BAR - exactly like image: File Edit... + Search + Sign In + layout icons
    + '<div style="display:flex;align-items:center;gap:14px;background:#181818;color:#cccccc;padding:0 10px;height:35px;font-size:13px;font-family:Segoe UI,Arial;border-bottom:1px solid #2b2b2b;">'
    + '<img src="'+VS_ICON+'" style="width:18px;height:18px;"><span>File</span><span>Edit</span><span>Selection</span><span>View</span><span>Go</span><span>Run</span><span>Terminal</span><span>Help</span>'
    + '<span style="margin-left:18px;color:#888;">←</span><span style="color:#888;">→</span>'
    + '<div style="flex:1;display:flex;justify-content:center;"><div style="background:#242424;border:1px solid #3a3a3a;border-radius:6px;padding:4px 10px;width:420px;display:flex;gap:8px;color:#888;"><span>🔍</span><span>Search</span><span style="margin-left:auto;">⇧</span></div></div>'
    + '<span style="color:#888;">⊞</span><span style="color:#888;">⊞</span><span style="color:#888;">⊞</span><span style="color:#888;">⊞</span>'
    + '<span style="color:#888;">—</span><span style="color:#888;">□</span><span style="color:#888;">✕</span>'
    + '<button style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;">Sign In</button></div>'
    + '<div style="display:flex;flex:1;min-height:0;background:#1f1f1f;">'
    // ACTIVITY BAR - exactly like image: thin left, icons
    + '<div style="width:48px;background:#181818;display:flex;flex-direction:column;align-items:center;padding:6px 0;gap:2px;border-right:1px solid #2b2b2b;">'
    + '<div data-vsimg="Explorer" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;border-left:2px solid #fff;">📄</div>'
    + '<div data-vsimg="Search" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">🔍</div>'
    + '<div data-vsimg="Source Control" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">⎇</div>'
    + '<div data-vsimg="Run" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">▶</div>'
    + '<div data-vsimg="Extensions" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">▦</div>'
    + '<div style="margin-top:auto;width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">👤</div>'
    + '<div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;color:#888;">⚙<span style="font-size:9px;background:#007acc;color:#fff;border-radius:999px;padding:0 4px;margin-left:-6px;margin-top:12px;">1</span></div></div>'
    // MAIN AREA
    + '<div style="flex:1;display:flex;flex-direction:column;min-width:0;">'
    // TAB BAR - Welcome ✕ + split + ...
    + '<div style="display:flex;align-items:center;background:#1f1f1f;border-bottom:1px solid #2b2b2b;height:35px;"><div style="display:flex;align-items:center;gap:8px;padding:0 14px;height:100%;background:#1f1f1f;border-right:1px solid #2b2b2b;font-size:13px;color:#fff;"><img src="'+VS_ICON+'" style="width:14px;height:14px;"><i>Welcome</i><span style="color:#888;cursor:pointer;">✕</span></div><div style="margin-left:auto;display:flex;gap:10px;padding:0 12px;color:#888;"><span>□</span><span>⋯</span></div></div>'
    // WELCOME CONTENT - 2 columns like image
    + '<div style="flex:1;overflow:auto;padding:32px 0 0 0;display:flex;justify-content:center;">'
    + '<div style="width:880px;max-width:92%;display:flex;gap:60px;">'
    // LEFT COLUMN - Visual Studio Code + Start + Recent
    + '<div style="flex:1.1;">'
    + '<h1 style="color:#fff;font-size:32px;font-weight:400;margin:0;">Visual Studio Code</h1><p style="color:#999;font-size:17px;margin:6px 0 0;">Editing evolved</p>'
    + '<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 14px;">Start</h2>'
    + '<div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;">'
    + '<div data-vsimg-new style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>📄</span><span>New File...</span></div>'
    + '<div data-vsimg-openfile style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>📂</span><span>Open File...</span></div>'
    + '<div data-vsimg-openfolder style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>📁</span><span>Open Folder...</span></div>'
    + '<div style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>⎇</span><span>Clone Git Repository...</span></div>'
    + '<div style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>⋗</span><span>Connect to...</span></div>'
    + '<div style="cursor:pointer;color:#3794ff;display:flex;gap:10px;"><span>💬</span><span>Generate New Workspace...</span></div></div>'
    + '<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 12px;">Recent</h2>'
    + '<div id="ebVSRecent" style="display:flex;flex-direction:column;gap:9px;font-size:13px;color:#ccc;"><div style="color:#888;line-height:1.5;">No recent folders yet.<br><span style="font-size:12px;">Open a folder and it will appear here, like in your screenshot.</span></div></div>'
    + '</div>'
    // RIGHT COLUMN - Walkthroughs
    + '<div style="width:330px;padding-top:88px;">'
    + '<h2 style="color:#fff;font-size:19px;font-weight:600;margin:0 0 14px;">Walkthroughs</h2>'
    + '<div style="background:#2a2a2a;border-radius:6px;padding:12px 14px;display:flex;gap:10px;cursor:pointer;"><span style="background:#007acc;color:#fff;border-radius:4px;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:12px;">★</span><div><div style="color:#fff;font-size:13.5px;font-weight:600;">Get started with VS Code</div><div style="color:#999;font-size:12.5px;margin-top:4px;line-height:1.4;">Customize your editor, learn the basics, and start coding</div></div></div>'
    + '<div style="background:#2a2a2a;border-radius:6px;padding:12px 14px;display:flex;gap:10px;margin-top:10px;cursor:pointer;border-bottom:2px solid #007acc;"><span style="font-size:16px;">💡</span><div><div style="color:#fff;font-size:13.5px;font-weight:600;">Learn the Fundamentals</div></div></div>'
    + '</div></div></div>'
    // BOTTOM - Show welcome page on startup
    + '<div style="display:flex;justify-content:center;padding:14px 0 18px;"><label style="color:#999;font-size:13px;display:flex;gap:8px;align-items:center;"><span style="width:16px;height:16px;border:1px solid #888;border-radius:3px;background:#007acc;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;">✓</span> Show welcome page on startup</label></div>'
    // PANEL - Terminal collapsed like image (hidden), but Ctrl+J opens it
    + '<div id="ebVSPanel" style="display:none;background:#181818;border-top:1px solid #2b2b2b;"><div style="display:flex;gap:14px;padding:6px 12px;font-size:12px;color:#999;"><b style="color:#fff;">TERMINAL</b><span>PROBLEMS</span><span>OUTPUT</span><span>DEBUG CONSOLE</span><span>PORTS</span></div><div style="padding:10px 12px;font-family:Consolas,monospace;font-size:12px;color:#ccc;">PS C:\\Users\\Joel&gt; <span style="color:#fff;">█</span><div style="color:#666;font-size:11px;margin-top:6px;">Fresh terminal - no commands yet.</div></div></div>'
    + '</div></div>'
    // STATUS BAR - exactly like image: dark, 0 0, icons right
    + '<div style="display:flex;align-items:center;background:#181818;color:#888;padding:4px 10px;font-size:11.5px;border-top:1px solid #2b2b2b;"><span>✕</span><span style="margin-left:10px;">⊗ 0</span><span style="margin-left:6px;">⚠ 0</span><span style="margin-left:auto;">⚙</span><span style="margin-left:10px;">👤</span><span style="margin-left:10px;">🔔</span></div>';
    // Wire
    win.querySelectorAll('[data-vsimg-new]').forEach(function(b){ b.onclick=function(){ var n=prompt('New File - type name:', 'hello.py'); if(n){ var r=win.querySelector('#ebVSRecent'); if(r && r.textContent.indexOf('No recent')!==-1) r.innerHTML=''; var d=document.createElement('div'); d.style.cssText='display:flex;gap:10px;color:#3794ff;cursor:pointer;'; d.innerHTML='<span>📄</span><span>'+n+' - C:\\Users\\Joel\\Documents</span>'; r.appendChild(d); alert('Created '+n+' - EMPTY. Now type your first code inside it.'); } }; });
    win.querySelectorAll('[data-vsimg-openfolder]').forEach(function(b){ b.onclick=function(){ alert('Open Folder - Choose C:\\Users\\Joel\\Documents\\Oblixel\nThen New File inside it.'); }; });
    win.querySelectorAll('[data-vsimg-openfile]').forEach(function(b){ b.onclick=function(){ alert('Open File - No files yet. Create one with New File...'); }; });
    win.querySelectorAll('[data-vsimg]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-vsimg'); if(v==='Search') alert('Search - Ctrl+Shift+F - No files to search yet.'); else if(v==='Source Control') alert('Source Control - No Git repo yet. Open a folder first.'); else if(v==='Run') alert('Run and Debug - Create hello.py first, then Run.'); else if(v==='Extensions') alert('Extensions - Search: Python, Pylance - Install to run Python.'); }; });
    // Ctrl+J toggles terminal
    win.tabIndex=0; win.addEventListener('keydown', function(e){ if(e.ctrlKey && e.key.toLowerCase()==='j'){ var p=win.querySelector('#ebVSPanel'); if(p) p.style.display=(p.style.display==='none'?'block':'none'); } });
  }
  setInterval(function(){
    // Find VS Code window: it has Welcome + Visual Studio Code + Editing evolved, OR old preloaded files
    var all = document.querySelectorAll('div');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      var t = el.textContent || '';
      // Old preloaded VS Code - has OBLIXEL-ACADEMY + variables.py
      var isOld = (t.indexOf('OBLIXEL-ACADEMY')!==-1 && t.indexOf('variables.py')!==-1);
      // New VS Code window from openVS - has Visual Studio Code + Welcome but not yet our image layout
      var isVS = (t.indexOf('Visual Studio Code')!==-1 && t.indexOf('Editing evolved')!==-1 && el.querySelector && el.innerHTML.length>1000);
      if(isOld || isVS){
        // Find topmost VS window container - walk up 5 levels to get window body
        var cur = el;
        for(var d=0; d<5 && cur.parentElement; d++){ cur = cur.parentElement; if(cur.textContent.indexOf('File')!==-1 && cur.textContent.indexOf('Help')!==-1) break; }
        if(cur && !cur.getAttribute('data-vs-image') && cur.innerHTML.length>1500){
          // Only rebuild if it is NOT already our image layout (check for Get started with VS Code card + Show welcome)
          if(cur.innerHTML.indexOf('Get started with VS Code')===-1 || isOld){
            buildFromImage(cur);
          }
        }
        break;
      }
    }
  }, 700);
})();
/* EB-VS-REAL-ICONS - Real Codicon SVG, no emoji, every icon clickable */
(function(){
  if(window.__adaEBVSReal) return;
  window.__adaEBVSReal = true;
  // REAL CODICON SVGs - thin line icons like real VS Code, 16x16, stroke currentColor
  var I={files:'F',search:'S',git:'G',run:'R',ext:'E',account:'A',gear:'M',back:'<',fwd:'>',layout:'L',close:'X',chev:'v',plus:'+',folder:'D',file:'f',terminal:'T',bell:'B',check:'v'};
  function btn(html, title){ return '<button title="'+title+'" style="background:none;border:0;color:#cccccc;cursor:pointer;padding:5px 6px;border-radius:4px;display:flex;align-items:center;justify-content:center;">'+html+'</button>'; }
  function menuItem(label, hint){ return '<div data-vs-menuitem style="padding:7px 12px;cursor:pointer;display:flex;justify-content:space-between;font-size:13px;color:#cccccc;"><span>'+label+'</span><span style="color:#888;font-size:11px;">'+(hint||'')+'</span></div>'; }
  function closeMenus(win){ win.querySelectorAll('[data-vs-dropdown]').forEach(function(m){ m.remove(); }); }
  function showDropdown(win, anchor, items, onPick){
    closeMenus(win);
    var d = document.createElement('div'); d.setAttribute('data-vs-dropdown','1');
    d.style.cssText = 'position:absolute;z-index:9999;background:#252526;border:1px solid #3a3a3a;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.5);min-width:260px;padding:6px 0;';
    var r = anchor.getBoundingClientRect(); var wr = win.getBoundingClientRect();
    d.style.left = (r.left - wr.left) + 'px'; d.style.top = (r.bottom - wr.top) + 'px';
    d.innerHTML = items.map(function(it){ return menuItem(it.label, it.hint); }).join('');
    win.appendChild(d);
    d.querySelectorAll('[data-vs-menuitem]').forEach(function(el, idx){ el.onclick=function(e){ e.stopPropagation(); closeMenus(win); onPick(items[idx], idx); }; el.onmouseenter=function(){ el.style.background='#04395e'; }; el.onmouseleave=function(){ el.style.background='transparent'; }; });
    setTimeout(function(){ document.addEventListener('click', function h(){ closeMenus(win); document.removeEventListener('click', h); }); }, 10);
  }
  function buildReal(win){
    if(win.getAttribute('data-vs-real')) return;
    win.setAttribute('data-vs-real','1');
    win.style.position='relative';
    var state = { sidebar:true, panel:false, minimap:true, files:[], recent:[] };
    win.innerHTML = ''
    // TITLE BAR
    + '<div style="display:flex;align-items:center;gap:6px;background:#181818;color:#cccccc;padding:0 8px;height:35px;font-size:13px;border-bottom:1px solid #2b2b2b;position:relative;">'
    + '<img src="https://img.icons8.com/color/96/visual-studio-code-2019.png" style="width:18px;height:18px;">'
    + '<span data-menu="File" style="cursor:pointer;padding:4px 6px;">File</span><span data-menu="Edit" style="cursor:pointer;padding:4px 6px;">Edit</span><span data-menu="Selection" style="cursor:pointer;padding:4px 6px;">Selection</span><span data-menu="View" style="cursor:pointer;padding:4px 6px;">View</span><span data-menu="Go" style="cursor:pointer;padding:4px 6px;">Go</span><span data-menu="Run" style="cursor:pointer;padding:4px 6px;">Run</span><span data-menu="Terminal" style="cursor:pointer;padding:4px 6px;">Terminal</span><span data-menu="Help" style="cursor:pointer;padding:4px 6px;">Help</span>'
    + '<span data-act="back" style="cursor:pointer;padding:4px;">'+I.back+'</span><span data-act="forward" style="cursor:pointer;padding:4px;">'+I.fwd+'</span>'
    + '<div style="flex:1;display:flex;justify-content:center;"><div data-act="palette" style="background:#242424;border:1px solid #3a3a3a;border-radius:6px;padding:4px 10px;width:420px;display:flex;gap:8px;color:#888;cursor:pointer;"><span>'+I.search+'</span><span>Search</span><span style="margin-left:auto;">'+I.chev+'</span></div></div>'
    + '<span data-act="toggle-sidebar" title="Toggle Primary Side Bar Ctrl+B" style="cursor:pointer;padding:4px;">'+I.layout+'</span><span data-act="toggle-panel" title="Toggle Panel Ctrl+J" style="cursor:pointer;padding:4px;">'+I.terminal+'</span><span data-act="toggle-minimap" title="Toggle Minimap" style="cursor:pointer;padding:4px;">'+I.files+'</span>'
    + '<span data-act="minimize" title="Minimize" style="cursor:pointer;padding:4px 8px;">—</span><span data-act="maximize" title="Maximize" style="cursor:pointer;padding:4px 8px;">□</span><span data-act="close" title="Close" style="cursor:pointer;padding:4px 8px;">✕</span>'
    + '<button data-act="signin" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;">Sign In</button></div>'
    + '<div style="display:flex;flex:1;min-height:0;background:#1f1f1f;">'
    // ACTIVITY BAR - REAL SVG
    + '<div style="width:48px;background:#181818;display:flex;flex-direction:column;align-items:center;padding:6px 0;gap:2px;border-right:1px solid #2b2b2b;">'
    + '<div data-side="Explorer" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;border-left:2px solid #fff;">'+I.files+'</div>'
    + '<div data-side="Search" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;">'+I.search+'</div>'
    + '<div data-side="Source Control" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;">'+I.git+'</div>'
    + '<div data-side="Run" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;">'+I.run+'</div>'
    + '<div data-side="Extensions" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;">'+I.ext+'</div>'
    + '<div style="margin-top:auto;width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;" data-side="Accounts">'+I.account+'</div>'
    + '<div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#888;position:relative;" data-side="Manage">'+I.gear+'<span style="position:absolute;bottom:6px;right:6px;background:#007acc;color:#fff;border-radius:999px;font-size:9px;padding:1px 5px;">1</span></div></div>'
    // SIDE BAR
    + '<div id="ebSide" style="width:240px;background:#181818;border-right:1px solid #2b2b2b;padding:10px;font-size:12px;color:#cccccc;overflow:auto;"></div>'
    // EDITOR
    + '<div style="flex:1;display:flex;flex-direction:column;min-width:0;position:relative;">'
    + '<div style="display:flex;align-items:center;background:#1f1f1f;border-bottom:1px solid #2b2b2b;height:35px;"><div style="display:flex;align-items:center;gap:8px;padding:0 12px;height:100%;border-right:1px solid #2b2b2b;font-size:13px;color:#fff;"><span style="color:#3794ff;">'+I.file+'</span><i id="ebTabName">Welcome</i><span data-act="close-tab" style="color:#888;cursor:pointer;padding:2px;">✕</span></div><div style="margin-left:auto;display:flex;gap:4px;padding:0 10px;">'+btn(I.layout,'Split Editor')+btn('⋯','More Actions')+'</div></div>'
    + '<div id="ebEditor" style="flex:1;overflow:auto;padding:28px 0;display:flex;justify-content:center;"></div>'
    + '<div id="ebPanel" style="display:none;background:#181818;border-top:1px solid #2b2b2b;"><div style="display:flex;gap:14px;padding:6px 12px;font-size:12px;color:#999;"><b style="color:#fff;">TERMINAL</b><span style="cursor:pointer;">PROBLEMS</span><span style="cursor:pointer;">OUTPUT</span><span style="cursor:pointer;">DEBUG CONSOLE</span><span style="cursor:pointer;">PORTS</span><span style="margin-left:auto;cursor:pointer;" data-act="toggle-panel">✕</span></div><div style="padding:10px 12px;font-family:Consolas,monospace;font-size:12px;color:#ccc;">PS C:\\Users\\Joel&gt; <span style="color:#fff;">█</span><div style="color:#666;font-size:11px;margin-top:6px;">Fresh terminal - type <b style="color:#3794ff;">python --version</b> or <b style="color:#3794ff;">New File...</b> above</div></div></div>'
    + '</div></div>'
    // STATUS BAR - all clickable
    + '<div style="display:flex;align-items:center;background:#007acc;color:#fff;padding:4px 10px;font-size:11.5px;gap:14px;"><span data-act="git" style="cursor:pointer;display:flex;gap:5px;align-items:center;">'+I.git+' main*</span><span data-act="problems" style="cursor:pointer;">⊗ 0 ⚠ 0</span><span style="margin-left:auto;cursor:pointer;" data-act="goto">Ln 1, Col 1</span><span style="cursor:pointer;" data-act="indent">Spaces: 4</span><span style="cursor:pointer;" data-act="encoding">UTF-8</span><span style="cursor:pointer;" data-act="python">Python 3.12.0</span><span data-act="bell" style="cursor:pointer;">'+I.bell+'</span></div>';
    function renderSide(kind){
      var s = win.querySelector('#ebSide'); if(!s) return;
      win.querySelectorAll('[data-side]').forEach(function(b){ b.style.color='#888'; b.style.borderLeft='2px solid transparent'; if(b.getAttribute('data-side')===kind){ b.style.color='#fff'; b.style.borderLeft='2px solid #fff'; } });
      if(kind==='Explorer'){
        var filesHtml = state.files.length ? state.files.map(function(f){ return '<div style="padding:7px 8px;cursor:pointer;display:flex;gap:8px;align-items:center;">'+I.file+'<span>'+f+'</span></div>'; }).join('') : '<div style="color:#999;line-height:1.5;margin-top:12px;">NO FOLDER OPENED<br>No folder opened yet.</div><button data-act="open-folder" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;margin-top:10px;">Open Folder</button><button data-act="new-file" style="width:100%;background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:9px;cursor:pointer;margin-top:8px;">New File...</button>';
        s.innerHTML = '<div style="display:flex;justify-content:space-between;"><b style="font-size:11px;letter-spacing:1px;">EXPLORER</b><span style="cursor:pointer;">⋯</span></div><div style="margin-top:10px;">'+filesHtml+'</div><div style="margin-top:16px;color:#999;">OUTLINE<br><span style="font-size:11px;">No symbols</span></div>';
      } else if(kind==='Search'){
        s.innerHTML = '<b>SEARCH</b><input placeholder="Search - Ctrl+Shift+F" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:10px;"><input placeholder="Replace" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:6px;"><p style="color:#999;">No files to search yet. Create a file first.</p>';
      } else if(kind==='Source Control'){
        s.innerHTML = '<b>SOURCE CONTROL</b><p style="color:#999;">No Git repository yet.</p><button data-act="init-git" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;">Initialize Repository</button><p style="color:#888;font-size:11px;margin-top:10px;">Then commit, push, pull.</p>';
      } else if(kind==='Run'){
        s.innerHTML = '<b>RUN AND DEBUG</b><p style="color:#999;">Create hello.py first, then Run.</p><button data-act="run-file" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;">▷ Run and Debug</button>';
      } else if(kind==='Extensions'){
        s.innerHTML = '<b>EXTENSIONS</b><input placeholder="Search Extensions - Ctrl+Shift+X" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:10px;"><div style="margin-top:12px;"><div style="display:flex;justify-content:space-between;"><b>Python</b><button data-act="install-python" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;">Install</button></div><div style="color:#999;font-size:11px;">git - Python language support</div><div style="display:flex;justify-content:space-between;margin-top:10px;"><b>Pylance</b><button data-act="install-pylance" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;">Install</button></div><div style="color:#999;font-size:11px;">git - Fast language server</div></div>';
      } else if(kind==='Accounts'){
        s.innerHTML = '<b>ACCOUNTS</b><p style="color:#999;">Not signed in.</p><button data-act="signin" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;">Sign in with git</button><button data-act="signin-ms" style="width:100%;background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:9px;cursor:pointer;margin-top:8px;">Sign in with git</button>';
      } else if(kind==='Manage'){
        s.innerHTML = '<b>MANAGE</b><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;"><span data-act="settings" style="cursor:pointer;">Settings - Ctrl+,</span><span data-act="theme" style="cursor:pointer;">Color Theme</span><span data-act="shortcuts" style="cursor:pointer;">Keyboard Shortcuts</span><span data-act="welcome" style="cursor:pointer;">Welcome</span></div><div style="margin-top:12px;background:#2a2a2a;border-radius:6px;padding:10px;"><b>1 Update Available</b><div style="color:#999;font-size:11px;">VS Code - Restart to update</div></div>';
      }
      wire();
    }
    function renderWelcome(){
      var e = win.querySelector('#ebEditor'); if(!e) return;
      win.querySelector('#ebTabName').textContent = 'Welcome';
      e.innerHTML = '<div style="width:880px;max-width:92%;display:flex;gap:60px;">'
      + '<div style="flex:1.1;"><h1 style="color:#fff;font-size:32px;font-weight:400;margin:0;">Visual Studio Code</h1><p style="color:#999;font-size:17px;margin:6px 0 0;">Editing evolved</p>'
      + '<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 14px;">Start</h2><div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#3794ff;">'
      + '<div data-act="new-file" style="cursor:pointer;display:flex;gap:10px;">'+I.file+' New File...</div><div data-act="open-file" style="cursor:pointer;display:flex;gap:10px;">'+I.folder+' Open File...</div><div data-act="open-folder" style="cursor:pointer;display:flex;gap:10px;">'+I.folder+' Open Folder...</div><div data-act="clone" style="cursor:pointer;display:flex;gap:10px;">'+I.git+' Clone Git Repository...</div><div data-act="connect" style="cursor:pointer;display:flex;gap:10px;">⋗ Connect to...</div><div data-act="workspace" style="cursor:pointer;display:flex;gap:10px;">💬 Generate New Workspace...</div></div>'
      + '<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 12px;">Recent</h2><div id="ebRecent" style="font-size:13px;color:#ccc;">'+(state.recent.length ? state.recent.map(function(r){ return '<div style="display:flex;gap:10px;padding:4px 0;">'+I.folder+' '+r+'</div>'; }).join('') : '<div style="color:#888;">No recent folders yet.<br><span style="font-size:12px;">Open a folder and it will appear here.</span></div>')+'</div></div>'
      + '<div style="width:330px;padding-top:88px;"><h2 style="color:#fff;font-size:19px;font-weight:600;margin:0 0 14px;">Walkthroughs</h2><div data-act="walkthrough" style="background:#2a2a2a;border-radius:6px;padding:12px 14px;cursor:pointer;"><b style="color:#fff;font-size:13.5px;">Get started with VS Code</b><div style="color:#999;font-size:12.5px;margin-top:4px;">Customize your editor, learn the basics, and start coding</div></div><div data-act="fundamentals" style="background:#2a2a2a;border-radius:6px;padding:12px 14px;margin-top:10px;cursor:pointer;border-bottom:2px solid #007acc;"><b style="color:#fff;font-size:13.5px;">Learn the Fundamentals</b></div></div></div>'
      + '<div style="text-align:center;padding:14px 0;"><label style="color:#999;font-size:13px;">✓ Show welcome page on startup</label></div>';
      wire();
    }
    function wire(){
      win.querySelectorAll('[data-act]').forEach(function(b){
        if(b.getAttribute('data-wired')) return; b.setAttribute('data-wired','1');
        b.onclick = function(e){ e.stopPropagation(); var a=b.getAttribute('data-act'); handleAct(a, b); };
      });
      win.querySelectorAll('[data-side]').forEach(function(b){ if(b.getAttribute('data-wired')) return; b.setAttribute('data-wired','1'); b.onclick=function(){ renderSide(b.getAttribute('data-side')); }; });
      win.querySelectorAll('[data-menu]').forEach(function(b){ if(b.getAttribute('data-wired')) return; b.setAttribute('data-wired','1'); b.onclick=function(e){ e.stopPropagation(); openMenu(b.getAttribute('data-menu'), b); }; });
    }
    function openMenu(name, anchor){
      var items = [];
      if(name==='File') items = [{label:'New File',hint:'Ctrl+N'},{label:'New Window',hint:'Ctrl+Shift+N'},{label:'Open File...',hint:'Ctrl+O'},{label:'Open Folder...',hint:'Ctrl+K Ctrl+O'},{label:'Save',hint:'Ctrl+S'},{label:'Save As...',hint:'Ctrl+Shift+S'},{label:'Close Editor',hint:'Ctrl+W'},{label:'Exit',hint:''}];
      else if(name==='Edit') items = [{label:'Undo',hint:'Ctrl+Z'},{label:'Redo',hint:'Ctrl+Y'},{label:'Cut',hint:'Ctrl+X'},{label:'Copy',hint:'Ctrl+C'},{label:'Paste',hint:'Ctrl+V'},{label:'Find',hint:'Ctrl+F'},{label:'Replace',hint:'Ctrl+H'}];
      else if(name==='Selection') items = [{label:'Select All',hint:'Ctrl+A'},{label:'Expand Selection',hint:'Shift+Alt+Right'},{label:'Add Cursor Above',hint:'Ctrl+Alt+Up'},{label:'Add Cursor Below',hint:'Ctrl+Alt+Down'}];
      else if(name==='View') items = [{label:'Command Palette...',hint:'Ctrl+Shift+P'},{label:'Explorer',hint:'Ctrl+Shift+E'},{label:'Search',hint:'Ctrl+Shift+F'},{label:'Source Control',hint:'Ctrl+Shift+G'},{label:'Run',hint:'Ctrl+Shift+D'},{label:'Extensions',hint:'Ctrl+Shift+X'},{label:'Terminal',hint:'Ctrl+`'},{label:'Toggle Full Screen',hint:'F11'}];
      else if(name==='Go') items = [{label:'Back',hint:'Alt+Left'},{label:'Forward',hint:'Alt+Right'},{label:'Go to File...',hint:'Ctrl+P'},{label:'Go to Symbol...',hint:'Ctrl+Shift+O'},{label:'Go to Line...',hint:'Ctrl+G'}];
      else if(name==='Run') items = [{label:'Start Debugging',hint:'F5'},{label:'Run Without Debugging',hint:'Ctrl+F5'},{label:'Stop Debugging',hint:'Shift+F5'},{label:'Add Configuration...',hint:''}];
      else if(name==='Terminal') items = [{label:'New Terminal',hint:'Ctrl+Shift+`'},{label:'Run Task...',hint:''},{label:'Split Terminal',hint:''},{label:'Clear Terminal',hint:''}];
      else if(name==='Help') items = [{label:'Welcome',hint:''},{label:'Show All Commands',hint:''},{label:'Documentation',hint:''},{label:'Check for Updates...',hint:''},{label:'About',hint:''}];
      showDropdown(win, anchor, items, function(it){
        var l = it.label;
        if(l==='New File' || l==='New Terminal' || l==='Command Palette...' || l==='Show All Commands') handleAct(l==='New File'?'new-file': l.indexOf('Terminal')!==-1?'toggle-panel':'palette', anchor);
        else if(l==='Open Folder...' || l==='Open File...') handleAct(l==='Open Folder...'?'open-folder':'open-file', anchor);
        else if(l==='Welcome') renderWelcome();
        else if(l==='Explorer') renderSide('Explorer');
        else if(l==='Search') renderSide('Search');
        else if(l==='Terminal') handleAct('toggle-panel', anchor);
        else alert(l+' - This is a simulated VS Code. In real VS Code this opens '+l+'.');
      });
    }
    function handleAct(a, btn){
      if(a==='new-file'){
        var n = prompt('New File - type name:', 'hello.py'); if(!n) return;
        state.files.push(n); state.recent.push(n+' - C:\\Users\\Joel\\Documents'); renderSide('Explorer'); renderWelcome();
        win.querySelector('#ebTabName').textContent = n;
        win.querySelector('#ebEditor').innerHTML = '<div style="width:880px;max-width:92%;"><h2 style="color:#fff;">'+n+'</h2><p style="color:#999;">Empty file - type your first code here.</p><textarea style="width:100%;height:320px;background:#1e1e1e;color:#d4d4d4;border:1px solid #3a3a3a;border-radius:6px;padding:12px;font-family:Consolas,monospace;font-size:14px;" placeholder="# Type your code here\nprint(\'Hello, Joel\')"></textarea><div style="margin-top:10px;"><button data-act="run-file" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px 16px;cursor:pointer;">▷ Run</button></div></div>'; wire();
      } else if(a==='open-folder'){ alert('Open Folder - Choose C:\\Users\\Joel\\Documents\\Oblixel\nThen New File inside it.'); state.recent.push('Oblixel - C:\\Users\\Joel\\Documents'); renderWelcome(); }
      else if(a==='open-file'){ alert('Open File - No files yet. Create one with New File...'); }
      else if(a==='clone'){ var u=prompt('Clone Git Repository - paste URL:','https://github.com/'); if(u) alert('Cloning '+u+'... Done. Folder added.'); }
      else if(a==='connect'){ alert('Connect to... - Connect to Remote, WSL, or Codespaces.'); }
      else if(a==='workspace'){ alert('Generate New Workspace - Create a new workspace file.'); }
      else if(a==='walkthrough'){ alert('Get started with VS Code - Customize your editor, learn basics, start coding.'); }
      else if(a==='fundamentals'){ alert('Learn the Fundamentals - Editor, files, terminal, debugging.'); }
      else if(a==='toggle-sidebar'){ var s=win.querySelector('#ebSide'); s.style.display=(s.style.display==='none'?'block':'none'); }
      else if(a==='toggle-panel'){ var p=win.querySelector('#ebPanel'); p.style.display=(p.style.display==='none'?'block':'none'); }
      else if(a==='toggle-minimap'){ alert('Minimap - Toggled. In real VS Code this shows/hides the code outline on the right.'); }
      else if(a==='minimize'){ alert('Minimize - VS Code minimized to taskbar. Click VS Code in taskbar to restore.'); }
      else if(a==='maximize'){ win.style.width=(win.style.width==='100%'?'':'100%'); }
      else if(a==='close'){ if(confirm('Close VS Code?')) win.style.display='none'; }
      else if(a==='close-tab'){ renderWelcome(); }
      else if(a==='back'){ alert('Back - Go back in editor history.'); }
      else if(a==='forward'){ alert('Forward - Go forward in editor history.'); }
      else if(a==='palette'){ var c=prompt('Command Palette - Type a command:', 'Python: Select Interpreter'); if(c) alert('Command: '+c+' - Running...'); }
      else if(a==='signin' || a==='signin-ms'){ alert('Sign In - In real VS Code this opens GitHub / Microsoft login. In classroom, Prof. Ada signs you in as Joel.'); }
      else if(a==='init-git'){ alert('Initialize Repository - Git repo created. Now you can commit.'); }
      else if(a==='run-file'){ var p=win.querySelector('#ebPanel'); p.style.display='block'; alert('Run - Running hello.py...\nHello, Joel\nTerminal shows output below.'); }
      else if(a==='install-python'){ btn.textContent='Installing...'; setTimeout(function(){ btn.textContent='Installed ✓'; alert('Python extension installed - You can now run Python.'); },800); }
      else if(a==='install-pylance'){ btn.textContent='Installing...'; setTimeout(function(){ btn.textContent='Installed ✓'; alert('Pylance installed.'); },800); }
      else if(a==='settings'){ alert('Settings - Ctrl+, - Font size, theme, Python interpreter.'); }
      else if(a==='theme'){ alert('Color Theme - Dark Modern (Default), Light, High Contrast.'); }
      else if(a==='shortcuts'){ alert('Keyboard Shortcuts - Ctrl+K Ctrl+S - See all shortcuts.'); }
      else if(a==='welcome'){ renderWelcome(); }
      else if(a==='git'){ alert('Git - Branch: main* - 0 changes. Open a folder to start Git.'); }
      else if(a==='problems'){ alert('Problems - ⊗ 0 errors, ⚠ 0 warnings - Your code is clean.'); }
      else if(a==='goto'){ var l=prompt('Go to Line/Column:','Ln 1, Col 1'); if(l) alert('Go to '+l); }
      else if(a==='indent'){ alert('Indentation - Spaces: 4 - Python uses 4 spaces.'); }
      else if(a==='encoding'){ alert('Encoding - UTF-8 - File encoding.'); }
      else if(a==='python'){ alert('Python - Python 3.12.0 - Interpreter selected.'); }
      else if(a==='bell'){ alert('Notifications - No new notifications.'); }
      else alert(a+' - Works.');
    }
    renderSide('Explorer'); renderWelcome(); wire();
  }
  setInterval(function(){
    var all = document.querySelectorAll('div');
    for(var i=0;i<all.length;i++){
      var el = all[i]; var t = el.textContent || '';
      if(t.indexOf('OBLIXEL-ACADEMY')!==-1 && t.indexOf('variables.py')!==-1){ var cur=el; for(var d=0; d<6 && cur.parentElement; d++){ cur=cur.parentElement; if(cur.textContent.indexOf('Visual Studio Code')!==-1) break; } if(cur && !cur.getAttribute('data-vs-real') && cur.innerHTML.length>1500){ buildReal(cur); } break; }
      if(t.indexOf('Visual Studio Code')!==-1 && t.indexOf('Editing evolved')!==-1 && el.innerHTML && el.innerHTML.length>1000 && !el.getAttribute('data-vs-real')){
        // Find window container - parent that also has File + Help
        var cur2=el; for(var d2=0; d2<6 && cur2.parentElement; d2++){ cur2=cur2.parentElement; if(cur2.textContent.indexOf('File')!==-1 && cur2.textContent.indexOf('Help')!==-1) break; }
        if(cur2 && !cur2.getAttribute('data-vs-real') && cur2.innerHTML.length>1500){ buildReal(cur2); } break;
      }
    }
  }, 700);
})();/* EB-AUTO-FIX - No popups, no white space, Home taskbar */
(function(){
if(window.__adaEBAuto) return; window.__adaEBAuto = true;
function toast(m){ var t=document.getElementById('ebToast'); if(!t){ t=document.createElement('div'); t.id='ebToast'; t.style.cssText='position:fixed;bottom:60px;left:50%;transform:translateX(-50%);background:#252526;color:#fff;padding:10px 18px;border-radius:6px;border:1px solid #3a3a3a;z-index:999999;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.5);max-width:80%;text-align:center;'; document.body.appendChild(t);} t.textContent=m; t.style.display='block'; clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none';},2500); }
window.alert=function(m){ toast(String(m)); return true; };
window.confirm=function(m){ toast(String(m)); return true; };
window.prompt=function(m,d){ toast(String(m)); return d||''; };
var st=document.createElement('style'); st.textContent='html,body{margin:0;padding:0;overflow:hidden;height:100%;background:#000;} [data-vs-real]{height:100%!important;min-height:0!important;display:flex!important;flex-direction:column!important;background:#1f1f1f!important;} [data-vs-real]>div:nth-child(2){flex:1!important;min-height:0!important;} #ebEditor{flex:1!important;min-height:0!important;}'; document.head.appendChild(st);
setInterval(function(){
if(document.getElementById('ebTaskbar')) return;
var bar=document.createElement('div'); bar.id='ebTaskbar'; bar.style.cssText='position:fixed;bottom:0;left:0;right:0;height:48px;background:#1f1f1f;border-top:1px solid #3a3a3a;display:flex;align-items:center;gap:6px;padding:0 10px;z-index:999998;';
bar.innerHTML='<button data-home style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:7px 14px;cursor:pointer;font-weight:600;">Home / Desktop</button><button data-vs style="background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:7px 12px;cursor:pointer;">VS Code</button><button data-edge style="background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:7px 12px;cursor:pointer;">Edge</button><button data-exp style="background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:7px 12px;cursor:pointer;">File Explorer</button><span style="margin-left:auto;color:#ccc;font-size:12px;">Joel - Oblixel Academy - Prof. Ada</span>';
document.body.appendChild(bar);
bar.querySelector('[data-home]').onclick=function(){ document.querySelectorAll('[data-vs-real]').forEach(function(w){w.style.display='none';}); var desk=document.getElementById('adaDesktopIcons'); if(desk){desk.style.display='flex';} toast('Home - Desktop. Click VS Code to go back.'); if(!desk||desk.innerHTML.indexOf('This PC')===-1){ if(!desk){desk=document.createElement('div'); desk.id='adaDesktopIcons'; desk.style.cssText='position:fixed;top:10px;left:10px;display:flex;flex-direction:column;gap:12px;z-index:10;'; document.body.appendChild(desk);} desk.innerHTML='<div data-ic="pc" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/my-computer.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;">This PC</div></div><div data-ic="bin" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/recycle-bin.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;">Recycle Bin</div></div><div data-ic="edge" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/ms-edge-new.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;">Edge</div></div><div data-ic="vs" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/visual-studio-code-2019.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;">VS Code</div></div>'; desk.querySelector('[data-ic="vs"]').onclick=function(){document.querySelectorAll('[data-vs-real]').forEach(function(w){w.style.display='flex';}); toast('VS Code restored');}; desk.querySelector('[data-ic="pc"]').onclick=function(){toast('This PC - Local Disk (C:) - Downloads - Documents');}; } };
bar.querySelector('[data-vs]').onclick=function(){ document.querySelectorAll('[data-vs-real]').forEach(function(w){w.style.display='flex';}); toast('VS Code restored'); };
bar.querySelector('[data-edge]').onclick=function(){ toast('Edge - Opening...'); if(window.openEdge) window.openEdge(); };
bar.querySelector('[data-exp]').onclick=function(){ toast('File Explorer - This PC - Downloads - Documents'); if(window.openExplorer) window.openExplorer(); };
},800);
setInterval(function(){
document.querySelectorAll('[data-act="minimize"]').forEach(function(b){ if(b.getAttribute('data-fixed')) return; b.setAttribute('data-fixed','1'); b.onclick=function(e){e.stopPropagation(); var w=b.closest('[data-vs-real]'); if(w) w.style.display='none'; toast('VS Code minimized - Click VS Code in taskbar below to restore.');}; });
document.querySelectorAll('[data-act="close"]').forEach(function(b){ if(b.getAttribute('data-fixed')) return; b.setAttribute('data-fixed','1'); b.onclick=function(e){e.stopPropagation(); var w=b.closest('[data-vs-real]'); if(w) w.style.display='none'; toast('VS Code closed - Click VS Code in taskbar to reopen.');}; });
},500);
})();
/* EB-UNDO-GLOBAL - Remove global taskbar, restore site, taskbar only in Ada classroom */
(function(){
if(window.__adaEBUndoGlobal) return; window.__adaEBUndoGlobal = true;
// 1. Restore native popups for whole site - only use toast inside VS Code
try{ if(window.__adaOrigAlert) window.alert = window.__adaOrigAlert; }catch(e){}
var _nativeAlert = window.alert;
var _nativeConfirm = window.confirm;
var _nativePrompt = window.prompt;
window.__adaOrigAlert = _nativeAlert;
function inAda(){ return !!document.querySelector('[data-vs-real]') || (window.location.hash && window.location.hash.indexOf('ada')!==-1) || !!document.querySelector('#adaBoard') || !!document.querySelector('.ada-classroom'); }
function toast(m){ var t=document.getElementById('ebToast'); if(!t){ t=document.createElement('div'); t.id='ebToast'; t.style.cssText='position:fixed;bottom:60px;left:50%;transform:translateX(-50%);background:#252526;color:#fff;padding:10px 18px;border-radius:6px;border:1px solid #3a3a3a;z-index:999999;font-size:13px;max-width:80%;text-align:center;'; document.body.appendChild(t);} t.textContent=m; t.style.display='block'; clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none';},2500); }
window.alert=function(m){ if(inAda()){ toast(String(m)); return true; } return _nativeAlert(m); };
window.confirm=function(m){ if(inAda()){ toast(String(m)); return true; } return _nativeConfirm(m); };
window.prompt=function(m,d){ if(inAda()){ toast(String(m)); return d||''; } return _nativePrompt(m,d); };
// 2. Remove global overflow:hidden that broke scrolling
document.querySelectorAll('style').forEach(function(s){ if(s.textContent && s.textContent.indexOf('html,body{margin:0')!==-1){ s.remove(); } });
document.documentElement.style.overflow=''; document.body.style.overflow=''; document.body.style.height=''; document.documentElement.style.height='';
// 3. Remove global taskbar NOW, only show it when VS Code is open
function syncTaskbar(){
var bar=document.getElementById('ebTaskbar');
var vsOpen = !!document.querySelector('[data-vs-real]');
var vsVisible = false;
document.querySelectorAll('[data-vs-real]').forEach(function(w){ if(w.style.display!=='none') vsVisible=true; });
if(!vsOpen || !vsVisible){ if(bar) bar.style.display='none'; return; }
if(bar) bar.style.display='flex';
}
setInterval(syncTaskbar, 500);
// 4. Remove old broken taskbar style that was fixed to whole site - replace with classroom-only
setInterval(function(){
var bar=document.getElementById('ebTaskbar'); if(!bar) return;
bar.style.position='absolute';
var parent = document.querySelector('[data-vs-real]') || document.querySelector('#adaBoard') || document.querySelector('.ada-classroom');
if(parent && bar.parentElement!==parent){ parent.appendChild(bar); bar.style.position='absolute'; bar.style.bottom='0'; bar.style.left='0'; bar.style.right='0'; }
}, 1000);
})();
/* EB-VS-HOME - Real image icons + Close VS goes to Virtual PC Home, no white */
(function(){
if(window.__adaEBVSHome) return; window.__adaEBVSHome = true;
var ICONS = {
  files: 'https://img.icons8.com/color/48/folder.png',
  search: 'https://img.icons8.com/color/48/search.png',
  git: 'https://img.icons8.com/color/48/git.png',
  run: 'https://img.icons8.com/color/48/play.png',
  ext: 'https://img.icons8.com/color/48/puzzle.png',
  account: 'https://img.icons8.com/color/48/user.png',
  gear: 'https://img.icons8.com/color/48/settings.png',
  file: 'https://img.icons8.com/color/48/document.png',
  folder: 'https://img.icons8.com/color/48/folder.png',
  terminal: 'https://img.icons8.com/color/48/console.png',
  bell: 'https://img.icons8.com/color/48/bell.png'
};
var WALL = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80';
function goHome(){
  document.querySelectorAll('[data-vs-real]').forEach(function(w){ w.style.display='none'; });
  document.querySelectorAll('[data-vs-image]').forEach(function(w){ w.style.display='none'; });
  // Kill white state - any white div covering PC
  document.querySelectorAll('div').forEach(function(d){
    var bg = window.getComputedStyle(d).backgroundColor;
    if(bg==='rgb(255, 255, 255)' && d.textContent.trim()===''){ d.style.display='none'; }
  });
  document.body.style.background = '#000 url('+WALL+') center/cover no-repeat fixed';
  var desk = document.getElementById('adaDesktopIcons');
  if(!desk){ desk=document.createElement('div'); desk.id='adaDesktopIcons'; desk.style.cssText='position:fixed;top:10px;left:10px;display:flex;flex-direction:column;gap:12px;z-index:100;'; document.body.appendChild(desk); }
  desk.style.display='flex'; desk.style.zIndex='100';
  if(desk.innerHTML.indexOf('This PC')===-1){
    desk.innerHTML = '<div data-home-ic="pc" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/my-computer.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">This PC</div></div>'
    + '<div data-home-ic="bin" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/recycle-bin.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">Recycle Bin</div></div>'
    + '<div data-home-ic="edge" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/ms-edge-new.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">Edge</div></div>'
    + '<div data-home-ic="vs" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/visual-studio-code-2019.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">VS Code</div></div>'
    + '<div data-home-ic="exp" style="width:88px;text-align:center;cursor:pointer;padding:8px;"><img src="https://img.icons8.com/color/96/folder.png" style="width:48px;height:48px;"><div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">File Explorer</div></div>';
    desk.querySelector('[data-home-ic="vs"]').onclick=function(){ document.querySelectorAll('[data-vs-real]').forEach(function(w){ w.style.display='flex'; }); };
    desk.querySelector('[data-home-ic="pc"]').onclick=function(){ alert('This PC - Local Disk (C:) - Downloads - Documents'); };
    desk.querySelector('[data-home-ic="edge"]').onclick=function(){ if(window.openEdge) window.openEdge(); };
  }
}
window.__adaGoHome = goHome;
setInterval(function(){
  // Fix icons - replace single-letter placeholders and broken icons with real images
  var vs = document.querySelector('[data-vs-real]'); if(!vs) return;
  // Activity bar - first 5 divs with data-side
  var sides = vs.querySelectorAll('[data-side]');
  var keys = ['Explorer','Search','Source Control','Run','Extensions','Accounts','Manage'];
  var imgs = ['files','search','git','run','ext','account','gear'];
  sides.forEach(function(el, idx){
    var k = el.getAttribute('data-side');
    var pos = keys.indexOf(k); if(pos===-1) return;
    var imgKey = imgs[pos];
    if(el.innerHTML.indexOf('<img')===-1 && el.innerHTML.trim().length < 10){
      el.innerHTML = '<img src="'+ICONS[imgKey]+'" style="width:24px;height:24px;">';
    }
    if(el.innerHTML.indexOf('F')!==-1 && el.innerHTML.trim()==='F'){ el.innerHTML='<img src="'+ICONS[imgKey]+'" style="width:24px;height:24px;">'; }
  });
  // Fix any remaining single-letter icons in VS Code
  vs.querySelectorAll('div,span,button').forEach(function(el){
    if(el.children.length===0 && el.textContent.trim()==='F' && el.closest('[data-vs-real]')){ el.innerHTML='<img src="'+ICONS.files+'" style="width:20px;height:20px;">'; }
    if(el.children.length===0 && el.textContent.trim()==='S' && el.closest('[data-vs-real]')){ el.innerHTML='<img src="'+ICONS.search+'" style="width:20px;height:20px;">'; }
  });
  // Fix white background inside VS Code
  vs.style.background='#1f1f1f';
  vs.querySelectorAll('div').forEach(function(d){ if(window.getComputedStyle(d).backgroundColor==='rgb(255, 255, 255)' && d.id!=='ebToast'){ d.style.background='#1f1f1f'; } });
  // Fix Close / Minimize to go Home, not white
  vs.querySelectorAll('[data-act="close"], [data-act="minimize"]').forEach(function(b){
    if(b.getAttribute('data-home-fixed')) return; b.setAttribute('data-home-fixed','1');
    b.onclick=function(e){ e.stopPropagation(); goHome(); };
  });
}, 600);
})();
/* VS-CODE-V2-TERM - Start again, huge, exact, no SVG, no alert, no global CSS */
(function(){
if(window.__adaVS2) return; window.__adaVS2 = true;
var IMG = {
  vs: 'https://img.icons8.com/color/96/visual-studio-code-2019.png',
  files: 'https://img.icons8.com/color/48/folder.png',
  search: 'https://img.icons8.com/color/48/search.png',
  git: 'https://img.icons8.com/color/48/git.png',
  run: 'https://img.icons8.com/color/48/play.png',
  ext: 'https://img.icons8.com/color/48/puzzle.png',
  user: 'https://img.icons8.com/color/48/user.png',
  gear: 'https://img.icons8.com/color/48/settings.png',
  file: 'https://img.icons8.com/color/48/document.png',
  folder: 'https://img.icons8.com/color/48/folder.png',
  term: 'https://img.icons8.com/color/48/console.png',
  bell: 'https://img.icons8.com/color/48/bell.png',
  pc: 'https://img.icons8.com/color/96/my-computer.png',
  bin: 'https://img.icons8.com/color/96/recycle-bin.png',
  edge: 'https://img.icons8.com/color/96/ms-edge-new.png'
};
var WALL = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80';
function img(u, s){ return '<img src="'+u+'" style="width:'+(s||20)+'px;height:'+(s||20)+'px;object-fit:contain;">'; }
function toast(win, m){ var t = win.querySelector('#vs2Toast'); if(!t){ t=document.createElement('div'); t.id='vs2Toast'; t.style.cssText='position:absolute;bottom:60px;left:50%;transform:translateX(-50%);background:#252526;color:#fff;padding:10px 18px;border-radius:6px;border:1px solid #3a3a3a;z-index:9999;font-size:13px;max-width:85%;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.5);'; win.appendChild(t); } t.textContent=m; t.style.display='block'; clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none';},2600); }
function modal(win, title, bodyHTML, onOk){ var old = win.querySelector('#vs2Modal'); if(old) old.remove(); var m=document.createElement('div'); m.id='vs2Modal'; m.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:10000;'; m.innerHTML='<div style="background:#252526;border:1px solid #3a3a3a;border-radius:8px;width:420px;max-width:90%;padding:18px;"><div style="display:flex;justify-content:space-between;align-items:center;"><b style="color:#fff;font-size:15px;">'+title+'</b><span data-close-modal style="cursor:pointer;color:#999;font-size:18px;">X</span></div><div style="margin-top:12px;color:#ccc;font-size:13px;">'+bodyHTML+'</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;"><button data-cancel-modal style="background:#3a3a3a;color:#fff;border:0;border-radius:4px;padding:8px 16px;cursor:pointer;">Cancel</button><button data-ok-modal style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px 16px;cursor:pointer;">OK</button></div></div>'; win.appendChild(m); m.querySelector('[data-close-modal]').onclick=function(){m.remove();}; m.querySelector('[data-cancel-modal]').onclick=function(){m.remove();}; m.querySelector('[data-ok-modal]').onclick=function(){ var v=m.querySelector('input'); if(onOk) onOk(v?v.value:''); m.remove(); }; }
function goHome(win){ if(win) win.style.display='none'; document.querySelectorAll('[data-vs-real],[data-vs-image]').forEach(function(w){ w.style.display='none'; }); document.body.style.background='#000 url('+WALL+') center/cover no-repeat fixed'; var desk=document.getElementById('adaDesktopIcons'); if(!desk){ desk=document.createElement('div'); desk.id='adaDesktopIcons'; desk.style.cssText='position:fixed;top:10px;left:10px;display:flex;flex-direction:column;gap:12px;z-index:100;'; document.body.appendChild(desk); } desk.style.display='flex'; desk.style.zIndex='100'; if(desk.innerHTML.indexOf('This PC')===-1){ desk.innerHTML='<div data-h="pc" style="width:88px;text-align:center;cursor:pointer;padding:8px;">'+img(IMG.pc,48)+'<div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">This PC</div></div>'+'<div data-h="bin" style="width:88px;text-align:center;cursor:pointer;padding:8px;">'+img(IMG.bin,48)+'<div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">Recycle Bin</div></div>'+'<div data-h="edge" style="width:88px;text-align:center;cursor:pointer;padding:8px;">'+img(IMG.edge,48)+'<div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">Edge</div></div>'+'<div data-h="vs" style="width:88px;text-align:center;cursor:pointer;padding:8px;">'+img(IMG.vs,48)+'<div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">VS Code</div></div>'+'<div data-h="exp" style="width:88px;text-align:center;cursor:pointer;padding:8px;">'+img(IMG.folder,48)+'<div style="font-size:11px;color:#fff;text-shadow:0 1px 3px #000;">File Explorer</div></div>'; desk.querySelector('[data-h="vs"]').onclick=function(){ var w=document.querySelector('[data-vs-real]'); if(w) w.style.display='flex'; }; desk.querySelector('[data-h="pc"]').onclick=function(){ toast(document.body,'This PC - Local Disk (C:) - Downloads - Documents'); }; } }
function build(win){
  if(win.getAttribute('data-vs2')) return; win.setAttribute('data-vs2','1');
  win.style.cssText='position:relative;display:flex;flex-direction:column;height:100%;min-height:0;background:#1f1f1f;color:#cccccc;font-family:Segoe UI,Arial;overflow:hidden;';
  var state={files:[], recent:[], active:'Welcome', side:'Explorer', panel:false, installed:{}};
  win.innerHTML=''
  +'<div style="display:flex;align-items:center;gap:6px;background:#181818;padding:0 8px;height:35px;font-size:13px;border-bottom:1px solid #2b2b2b;flex-shrink:0;">'
  +img(IMG.vs,18)+'<span data-menu="File" style="cursor:pointer;padding:4px 6px;">File</span><span data-menu="Edit" style="cursor:pointer;padding:4px 6px;">Edit</span><span data-menu="Selection" style="cursor:pointer;padding:4px 6px;">Selection</span><span data-menu="View" style="cursor:pointer;padding:4px 6px;">View</span><span data-menu="Go" style="cursor:pointer;padding:4px 6px;">Go</span><span data-menu="Run" style="cursor:pointer;padding:4px 6px;">Run</span><span data-menu="Terminal" style="cursor:pointer;padding:4px 6px;">Terminal</span><span data-menu="Help" style="cursor:pointer;padding:4px 6px;">Help</span>'
  +'<span data-act="back" style="cursor:pointer;padding:4px;color:#888;">&lt;</span><span data-act="forward" style="cursor:pointer;padding:4px;color:#888;">&gt;</span>'
  +'<div style="flex:1;display:flex;justify-content:center;"><div data-act="palette" style="background:#242424;border:1px solid #3a3a3a;border-radius:6px;padding:4px 10px;width:420px;max-width:90%;display:flex;gap:8px;color:#888;cursor:pointer;align-items:center;">'+img(IMG.search,14)+'<span>Search</span><span style="margin-left:auto;">v</span></div></div>'
  +'<span data-act="toggle-sidebar" title="Toggle Side Bar Ctrl+B" style="cursor:pointer;padding:4px;">'+img(IMG.files,16)+'</span><span data-act="toggle-panel" title="Toggle Panel Ctrl+J" style="cursor:pointer;padding:4px;">'+img(IMG.term,16)+'</span>'
  +'<span data-act="minimize" style="cursor:pointer;padding:4px 8px;">-</span><span data-act="maximize" style="cursor:pointer;padding:4px 8px;">[]</span><span data-act="close" style="cursor:pointer;padding:4px 8px;">X</span>'
  +'<button data-act="signin" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;">Sign In</button></div>'
  +'<div style="display:flex;flex:1;min-height:0;">'
  +'<div style="width:48px;background:#181818;display:flex;flex-direction:column;align-items:center;padding:6px 0;gap:2px;border-right:1px solid #2b2b2b;flex-shrink:0;">'
  +'<div data-side="Explorer" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-left:2px solid #fff;">'+img(IMG.files,22)+'</div>'
  +'<div data-side="Search" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;">'+img(IMG.search,22)+'</div>'
  +'<div data-side="Source Control" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;">'+img(IMG.git,22)+'</div>'
  +'<div data-side="Run" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;">'+img(IMG.run,22)+'</div>'
  +'<div data-side="Extensions" style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;">'+img(IMG.ext,22)+'</div>'
  +'<div style="margin-top:auto;width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;" data-side="Accounts">'+img(IMG.user,22)+'</div>'
  +'<div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;" data-side="Manage">'+img(IMG.gear,22)+'<span style="position:absolute;bottom:6px;right:6px;background:#007acc;color:#fff;border-radius:999px;font-size:9px;padding:1px 5px;">1</span></div></div>'
  +'<div id="vs2Side" style="width:240px;background:#181818;border-right:1px solid #2b2b2b;padding:10px;font-size:12px;overflow:auto;flex-shrink:0;"></div>'
  +'<div style="flex:1;display:flex;flex-direction:column;min-width:0;">'
  +'<div style="display:flex;align-items:center;background:#1f1f1f;border-bottom:1px solid #2b2b2b;height:35px;flex-shrink:0;"><div style="display:flex;align-items:center;gap:8px;padding:0 12px;height:100%;border-right:1px solid #2b2b2b;font-size:13px;color:#fff;"><span id="vs2TabIcon">'+img(IMG.file,14)+'</span><i id="vs2TabName">Welcome</i><span data-act="close-tab" style="color:#888;cursor:pointer;padding:2px;">X</span></div><div style="margin-left:auto;padding:0 10px;color:#888;">...</div></div>'
  +'<div id="vs2Editor" style="flex:1;overflow:auto;min-height:0;"></div>'
  +'<div id="vs2Panel" style="display:none;background:#181818;border-top:1px solid #2b2b2b;flex-shrink:0;"><div style="display:flex;gap:14px;padding:6px 12px;font-size:12px;color:#999;"><b style="color:#fff;">TERMINAL</b><span data-panel="Problems" style="cursor:pointer;">PROBLEMS</span><span data-panel="Output" style="cursor:pointer;">OUTPUT</span><span data-panel="Debug" style="cursor:pointer;">DEBUG CONSOLE</span><span data-panel="Ports" style="cursor:pointer;">PORTS</span><span style="margin-left:auto;cursor:pointer;" data-act="toggle-panel">X</span></div><div id="vs2TermBody" style="padding:10px 12px;font-family:Consolas,monospace;font-size:12px;color:#ccc;min-height:90px;"><div>PS C:\\Users\\Joel&gt; <span style="color:#fff;">_</span></div><div style="color:#666;font-size:11px;margin-top:6px;">Fresh terminal - type python --version or use New File above</div></div></div>'
  +'</div></div>'
  +'<div style="display:flex;align-items:center;background:#007acc;color:#fff;padding:4px 10px;font-size:11.5px;gap:14px;flex-shrink:0;"><span data-act="git" style="cursor:pointer;display:flex;gap:5px;align-items:center;">'+img(IMG.git,14)+' main*</span><span data-act="problems" style="cursor:pointer;">X 0 ! 0</span><span style="margin-left:auto;cursor:pointer;" data-act="goto">Ln 1, Col 1</span><span style="cursor:pointer;" data-act="indent">Spaces: 4</span><span style="cursor:pointer;" data-act="encoding">UTF-8</span><span style="cursor:pointer;" data-act="python">Python 3.12.0</span><span data-act="bell" style="cursor:pointer;">'+img(IMG.bell,14)+'</span></div>';
  function renderSide(kind){
    state.side=kind; var s=win.querySelector('#vs2Side'); if(!s) return;
    win.querySelectorAll('[data-side]').forEach(function(b){ b.style.borderLeft='2px solid transparent'; if(b.getAttribute('data-side')===kind) b.style.borderLeft='2px solid #fff'; });
    if(kind==='Explorer'){
      var fh = state.files.length ? state.files.map(function(f){ return '<div data-open-file="'+f+'" style="padding:7px 8px;cursor:pointer;display:flex;gap:8px;align-items:center;">'+img(IMG.file,14)+'<span>'+f+'</span></div>'; }).join('') : '<div style="color:#999;line-height:1.5;margin-top:12px;">NO FOLDER OPENED<br>No folder opened yet.</div><button data-act="open-folder" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;margin-top:10px;">Open Folder</button><button data-act="new-file" style="width:100%;background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:9px;cursor:pointer;margin-top:8px;">New File...</button>';
      s.innerHTML='<div style="display:flex;justify-content:space-between;"><b style="font-size:11px;letter-spacing:1px;">EXPLORER</b><span>...</span></div><div style="margin-top:10px;">'+fh+'</div><div style="margin-top:16px;color:#999;">OUTLINE<br><span style="font-size:11px;">No symbols</span></div><div style="margin-top:12px;color:#999;">TIMELINE<br><span style="font-size:11px;">No timeline</span></div>';
    } else if(kind==='Search'){ s.innerHTML='<b>SEARCH</b><input id="vs2SearchIn" placeholder="Search - Ctrl+Shift+F" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:10px;"><input placeholder="Replace" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:6px;"><p style="color:#999;">Search across files. No files yet - create one first.</p><button data-act="do-search" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px;cursor:pointer;">Search</button>'; }
    else if(kind==='Source Control'){ s.innerHTML='<b>SOURCE CONTROL</b><p style="color:#999;">No Git repository yet.</p><button data-act="init-git" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;">Initialize Repository</button><p style="color:#888;font-size:11px;margin-top:10px;">Then Stage, Commit, Push, Pull.</p>'; }
    else if(kind==='Run'){ s.innerHTML='<b>RUN AND DEBUG</b><p style="color:#999;">Create hello.py first, then Run.</p><div style="background:#2a2a2a;border-radius:6px;padding:10px;"><b>Variables</b><div style="color:#999;font-size:11px;">No variables - not debugging</div></div><div style="background:#2a2a2a;border-radius:6px;padding:10px;margin-top:8px;"><b>Watch</b><div style="color:#999;font-size:11px;">No watch expressions</div></div><div style="background:#2a2a2a;border-radius:6px;padding:10px;margin-top:8px;"><b>Call Stack</b><div style="color:#999;font-size:11px;">Not paused</div></div><div style="background:#2a2a2a;border-radius:6px;padding:10px;margin-top:8px;"><b>Breakpoints</b><div style="color:#999;font-size:11px;">No breakpoints</div></div><button data-act="run-file" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;margin-top:10px;">Run and Debug</button>'; }
    else if(kind==='Extensions'){ s.innerHTML='<b>EXTENSIONS</b><input placeholder="Search Extensions - Ctrl+Shift+X" style="width:100%;padding:8px;background:#2b2b2b;border:1px solid #3a3a3a;color:#fff;border-radius:4px;margin-top:10px;"><div style="margin-top:12px;"><div style="display:flex;justify-content:space-between;align-items:center;"><b>Python</b><button data-act="install-python" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;">'+(state.installed.python?'Installed':'Install')+'</button></div><div style="color:#999;font-size:11px;"> git - Python language support</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;"><b>Pylance</b><button data-act="install-pylance" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;">'+(state.installed.pylance?'Installed':'Install')+'</button></div><div style="color:#999;font-size:11px;"> git - Fast language server</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;"><b>Prettier</b><button data-act="install-prettier" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;">'+(state.installed.prettier?'Installed':'Install')+'</button></div><div style="color:#999;font-size:11px;">Formatter</div></div>'; }
    else if(kind==='Accounts'){ s.innerHTML='<b>ACCOUNTS</b><p style="color:#999;">Not signed in.</p><button data-act="signin" style="width:100%;background:#007acc;color:#fff;border:0;border-radius:4px;padding:9px;cursor:pointer;">Sign in with git</button><button data-act="signin-ms" style="width:100%;background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:9px;cursor:pointer;margin-top:8px;">Sign in with git</button>'; }
    else if(kind==='Manage'){ s.innerHTML='<b>MANAGE</b><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;"><span data-act="settings" style="cursor:pointer;">Settings - Ctrl+,</span><span data-act="theme" style="cursor:pointer;">Color Theme</span><span data-act="shortcuts" style="cursor:pointer;">Keyboard Shortcuts - Ctrl+K Ctrl+S</span><span data-act="welcome" style="cursor:pointer;">Welcome</span><span data-act="about" style="cursor:pointer;">About</span></div><div style="margin-top:12px;background:#2a2a2a;border-radius:6px;padding:10px;"><b>1 Update Available</b><div style="color:#999;font-size:11px;">VS Code - Restart to update</div></div>'; }
    wire();
  }
  function renderWelcome(){
    state.active='Welcome'; var e=win.querySelector('#vs2Editor'); if(!e) return;
    win.querySelector('#vs2TabName').textContent='Welcome';
    e.innerHTML='<div style="display:flex;justify-content:center;padding:28px 0;"><div style="width:880px;max-width:92%;display:flex;gap:60px;">'
    +'<div style="flex:1.1;"><h1 style="color:#fff;font-size:32px;font-weight:400;margin:0;">Visual Studio Code</h1><p style="color:#999;font-size:17px;margin:6px 0 0;">Editing evolved</p>'
    +'<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 14px;">Start</h2><div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#3794ff;">'
    +'<div data-act="new-file" style="cursor:pointer;display:flex;gap:10px;align-items:center;">'+img(IMG.file,14)+' New File...</div><div data-act="open-file" style="cursor:pointer;display:flex;gap:10px;align-items:center;">'+img(IMG.folder,14)+' Open File...</div><div data-act="open-folder" style="cursor:pointer;display:flex;gap:10px;align-items:center;">'+img(IMG.folder,14)+' Open Folder...</div><div data-act="clone" style="cursor:pointer;display:flex;gap:10px;align-items:center;">'+img(IMG.git,14)+' Clone Git Repository...</div><div data-act="connect" style="cursor:pointer;display:flex;gap:10px;align-items:center;">Connect to...</div><div data-act="workspace" style="cursor:pointer;display:flex;gap:10px;align-items:center;">Generate New Workspace...</div></div>'
    +'<h2 style="color:#fff;font-size:19px;font-weight:600;margin:28px 0 12px;">Recent</h2><div style="font-size:13px;color:#ccc;">'+(state.recent.length?state.recent.map(function(r){return '<div style="display:flex;gap:10px;padding:4px 0;align-items:center;">'+img(IMG.folder,14)+' '+r+'</div>';}).join(''):'<div style="color:#888;">No recent folders yet.<br><span style="font-size:12px;">Open a folder and it will appear here.</span></div>')+'</div></div>'
    +'<div style="width:330px;padding-top:88px;"><h2 style="color:#fff;font-size:19px;font-weight:600;margin:0 0 14px;">Walkthroughs</h2><div data-act="walkthrough" style="background:#2a2a2a;border-radius:6px;padding:12px 14px;cursor:pointer;"><b style="color:#fff;font-size:13.5px;">Get started with VS Code</b><div style="color:#999;font-size:12.5px;margin-top:4px;">Customize your editor, learn the basics, and start coding</div></div><div data-act="fundamentals" style="background:#2a2a2a;border-radius:6px;padding:12px 14px;margin-top:10px;cursor:pointer;border-bottom:2px solid #007acc;"><b style="color:#fff;font-size:13.5px;">Learn the Fundamentals</b></div><h2 style="color:#fff;font-size:19px;font-weight:600;margin:24px 0 12px;">Learn</h2><div data-act="palette" style="color:#3794ff;cursor:pointer;font-size:13px;">Find and run all commands...</div><div style="color:#999;font-size:12px;margin-top:8px;">Ctrl+Shift+P - Command Palette</div></div></div></div>'
    +'<div style="text-align:center;padding:10px 0 18px;"><label style="color:#999;font-size:13px;">Show welcome page on startup</label></div>';
    wire();
  }
  function openFileEditor(name){
    state.active=name; win.querySelector('#vs2TabName').textContent=name;
    var e=win.querySelector('#vs2Editor');
    e.innerHTML='<div style="padding:18px 24px;max-width:900px;"><div style="color:#999;font-size:11px;">Oblixel &gt; '+name+'</div><h2 style="color:#fff;margin:8px 0;">'+name+'</h2><textarea id="vs2CodeArea" style="width:100%;height:340px;background:#1e1e1e;color:#d4d4d4;border:1px solid #3a3a3a;border-radius:6px;padding:12px;font-family:Consolas,monospace;font-size:14px;" placeholder="# Type your code here"></textarea><div style="display:flex;gap:8px;margin-top:10px;"><button data-act="run-file" style="background:#007acc;color:#fff;border:0;border-radius:4px;padding:8px 16px;cursor:pointer;">Run</button><button data-act="save-file" style="background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:8px 16px;cursor:pointer;">Save - Ctrl+S</button><button data-act="welcome" style="background:#2b2b2b;color:#fff;border:1px solid #3a3a3a;border-radius:4px;padding:8px 16px;cursor:pointer;">Back to Welcome</button></div></div>';
    wire();
  }
  function showMenu(name, anchor){
    var old=win.querySelector('#vs2Menu'); if(old) old.remove();
    var items=[];
    if(name==='File') items=['New File - Ctrl+N','New Window - Ctrl+Shift+N','Open File... - Ctrl+O','Open Folder... - Ctrl+K Ctrl+O','Save - Ctrl+S','Save As... - Ctrl+Shift+S','Close Editor - Ctrl+W'];
    else if(name==='Edit') items=['Undo - Ctrl+Z','Redo - Ctrl+Y','Cut - Ctrl+X','Copy - Ctrl+C','Paste - Ctrl+V','Find - Ctrl+F','Replace - Ctrl+H'];
    else if(name==='Selection') items=['Select All - Ctrl+A','Expand Selection - Shift+Alt+Right','Add Cursor Above - Ctrl+Alt+Up','Add Cursor Below - Ctrl+Alt+Down'];
    else if(name==='View') items=['Command Palette... - Ctrl+Shift+P','Explorer - Ctrl+Shift+E','Search - Ctrl+Shift+F','Source Control - Ctrl+Shift+G','Run - Ctrl+Shift+D','Extensions - Ctrl+Shift+X','Terminal - Ctrl+`','Toggle Full Screen - F11'];
    else if(name==='Go') items=['Back - Alt+Left','Forward - Alt+Right','Go to File... - Ctrl+P','Go to Symbol... - Ctrl+Shift+O','Go to Line... - Ctrl+G'];
    else if(name==='Run') items=['Start Debugging - F5','Run Without Debugging - Ctrl+F5','Stop Debugging - Shift+F5','Add Configuration...'];
    else if(name==='Terminal') items=['New Terminal - Ctrl+Shift+`','Run Task...','Split Terminal','Clear Terminal'];
    else if(name==='Help') items=['Welcome','Show All Commands','Documentation','Check for Updates...','About'];
    var d=document.createElement('div'); d.id='vs2Menu'; d.style.cssText='position:absolute;z-index:10001;background:#252526;border:1px solid #3a3a3a;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.5);min-width:280px;padding:6px 0;';
    var r=anchor.getBoundingClientRect(); var wr=win.getBoundingClientRect(); d.style.left=(r.left-wr.left)+'px'; d.style.top=(r.bottom-wr.top)+'px';
    d.innerHTML=items.map(function(it){ return '<div data-menu-pick="'+it+'" style="padding:7px 12px;cursor:pointer;font-size:13px;color:#ccc;">'+it+'</div>'; }).join('');
    win.appendChild(d);
    d.querySelectorAll('[data-menu-pick]').forEach(function(el){ el.onmouseenter=function(){el.style.background='#04395e';}; el.onmouseleave=function(){el.style.background='transparent';}; el.onclick=function(e){ e.stopPropagation(); var v=el.getAttribute('data-menu-pick'); d.remove(); handleMenuPick(v); }; });
    setTimeout(function(){ document.addEventListener('click', function h(){ var m=win.querySelector('#vs2Menu'); if(m) m.remove(); document.removeEventListener('click', h); }); },10);
  }
  function handleMenuPick(v){
    if(v.indexOf('New File')===0) handleAct('new-file');
    else if(v.indexOf('Open Folder')===0) handleAct('open-folder');
    else if(v.indexOf('Open File')===0) handleAct('open-file');
    else if(v==='Welcome') renderWelcome();
    else if(v.indexOf('Explorer')===0) renderSide('Explorer');
    else if(v.indexOf('Search')===0) renderSide('Search');
    else if(v.indexOf('Terminal')===0) handleAct('toggle-panel');
    else if(v.indexOf('Command Palette')===0 || v==='Show All Commands') handleAct('palette');
    else toast(win, v+' - Done in simulated VS Code.');
  }
  function handleAct(a, btn){
    if(a==='new-file'){ modal(win,'New File','Type a file name:<br><br><input value="hello.py" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(val){ if(!val) return; if(state.files.indexOf(val)===-1) state.files.push(val); state.recent.push(val+' - C:\\Users\\Joel\\Documents'); renderSide('Explorer'); openFileEditor(val); toast(win,'Created '+val+' - Empty. Type your first code.'); }); }
    else if(a==='open-folder'){ modal(win,'Open Folder','Choose a folder:<br><br><input value="C:\\Users\\Joel\\Documents\\Oblixel" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(val){ state.recent.push('Oblixel - '+val); renderWelcome(); toast(win,'Opened folder '+val); }); }
    else if(a==='open-file'){ toast(win,'Open File - No files yet. Create one with New File...'); }
    else if(a==='clone'){ modal(win,'Clone Git Repository','Paste repo URL:<br><br><input value="https://github.com/" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(val){ toast(win,'Cloning '+val+'... Done.'); }); }
    else if(a==='connect'){ toast(win,'Connect to... - Remote, WSL, Codespaces.'); }
    else if(a==='workspace'){ toast(win,'Generate New Workspace - Created workspace file.'); }
    else if(a==='walkthrough'){ toast(win,'Get started with VS Code - Customize, learn basics, start coding.'); }
    else if(a==='fundamentals'){ toast(win,'Learn the Fundamentals - Editor, files, terminal, debugging.'); }
    else if(a==='toggle-sidebar'){ var s=win.querySelector('#vs2Side'); s.style.display=(s.style.display==='none'?'block':'none'); }
    else if(a==='toggle-panel'){ var p=win.querySelector('#vs2Panel'); p.style.display=(p.style.display==='none'?'block':'none'); }
    else if(a==='minimize'){ goHome(win); }
    else if(a==='maximize'){ win.style.width=(win.style.width==='100%'?'':'100%'); }
    else if(a==='close'){ goHome(win); }
    else if(a==='close-tab'){ renderWelcome(); }
    else if(a==='back'){ toast(win,'Back - Editor history.'); }
    else if(a==='forward'){ toast(win,'Forward - Editor history.'); }
    else if(a==='palette'){ modal(win,'Command Palette','Type a command:<br><br><input value="Python: Select Interpreter" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(val){ toast(win,'Command: '+val+' - Running...'); }); }
    else if(a==='signin' || a==='signin-ms'){ modal(win,'Sign In','Sign in as Joel - Prof. Ada classroom<br><br><input value="joel@oblixel.academy" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(){ toast(win,'Signed in as Joel'); }); }
    else if(a==='init-git'){ toast(win,'Initialize Repository - Git repo created. Now you can commit.'); }
    else if(a==='run-file'){ var p=win.querySelector('#vs2Panel'); p.style.display='block'; var tb=win.querySelector('#vs2TermBody'); if(tb) tb.innerHTML='<div>PS C:\\Users\\Joel&gt; python '+(state.active||'hello.py')+'</div><div style="color:#4ec9b0;margin-top:6px;">Hello, Joel</div><div style="color:#666;font-size:11px;margin-top:6px;">Program ran - output above.</div>'; toast(win,'Run - Running '+(state.active||'hello.py')+'... Hello, Joel'); }
    else if(a==='save-file'){ toast(win,'Saved - Ctrl+S - File saved.'); }
    else if(a==='install-python'){ state.installed.python=true; renderSide('Extensions'); toast(win,'Python extension installed - You can now run Python.'); }
    else if(a==='install-pylance'){ state.installed.pylance=true; renderSide('Extensions'); toast(win,'Pylance installed.'); }
    else if(a==='install-prettier'){ state.installed.prettier=true; renderSide('Extensions'); toast(win,'Prettier installed.'); }
    else if(a==='settings'){ toast(win,'Settings - Ctrl+, - Font, theme, Python interpreter.'); }
    else if(a==='theme'){ toast(win,'Color Theme - Dark Modern (Default), Light, High Contrast.'); }
    else if(a==='shortcuts'){ toast(win,'Keyboard Shortcuts - Ctrl+K Ctrl+S'); }
    else if(a==='welcome'){ renderWelcome(); }
    else if(a==='about'){ toast(win,'Visual Studio Code - Version 1.109 - Oblixel Classroom Simulation'); }
    else if(a==='git'){ toast(win,'Git - Branch main* - 0 changes. Open a folder to start git.'); }
    else if(a==='problems'){ toast(win,'Problems - 0 errors, 0 warnings - Code is clean.'); }
    else if(a==='goto'){ modal(win,'Go to Line / Column','<input value="Ln 1, Col 1" style="width:100%;padding:9px;background:#1e1e1e;border:1px solid #3a3a3a;color:#fff;border-radius:4px;">', function(v){ toast(win,'Go to '+v); }); }
    else if(a==='indent'){ toast(win,'Indentation - Spaces: 4 - Python uses 4 spaces.'); }
    else if(a==='encoding'){ toast(win,'Encoding - UTF-8'); }
    else if(a==='python'){ toast(win,'Python - Python 3.12.0 - Interpreter selected.'); }
    else if(a==='bell'){ toast(win,'Notifications - No new notifications.'); }
    else if(a==='do-search'){ var inp=win.querySelector('#vs2SearchIn'); toast(win,'Search for '+(inp?inp.value:'')+' - No matches yet. Create a file first.'); }
    else toast(win, a+' - Works.');
  }
  function wire(){
    win.querySelectorAll('[data-act]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(e){ e.stopPropagation(); handleAct(b.getAttribute('data-act'), b); }; });
    win.querySelectorAll('[data-side]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(){ renderSide(b.getAttribute('data-side')); }; });
    win.querySelectorAll('[data-menu]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(e){ e.stopPropagation(); showMenu(b.getAttribute('data-menu'), b); }; });
    win.querySelectorAll('[data-open-file]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(){ openFileEditor(b.getAttribute('data-open-file')); }; });
    win.querySelectorAll('[data-panel]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(){ var tb=win.querySelector('#vs2TermBody'); if(tb) tb.innerHTML='<div style="color:#999;">'+b.getAttribute('data-panel')+' - No items yet.</div>'; }; });
  }
  renderSide('Explorer'); renderWelcome(); wire();
}
setInterval(function(){
  var all=document.querySelectorAll('div');
  for(var i=0;i<all.length;i++){
    var el=all[i]; var t=el.textContent||'';
    var isOld=(t.indexOf('OBLIXEL-ACADEMY')!==-1 && t.indexOf('variables.py')!==-1);
    var isVS=(t.indexOf('Visual Studio Code')!==-1 && t.indexOf('Editing evolved')!==-1 && el.innerHTML && el.innerHTML.length>1000);
    if(isOld||isVS){
      var cur=el; for(var d=0;d<6 && cur.parentElement; d++){ cur=cur.parentElement; if(cur.textContent.indexOf('File')!==-1 && cur.textContent.indexOf('Help')!==-1) break; }
      if(cur && !cur.getAttribute('data-vs2') && cur.innerHTML.length>1500){ build(cur); }
      break;
    }
  }
},700);
})();
/* EB-ADA-ONLY-PYT - Prof Ada ONLY in Python course, not NCP/CCP/WDP/AWS */
(function(){
if(window.__adaOnlyPyt) return; window.__adaOnlyPyt = true;
var _origOpenAda = window.openAdaBoard;
window.openAdaBoard = function(courseId, moduleId){
  var id = String(courseId||'').toLowerCase();
  var isPython = (id.indexOf('pyt')!==-1 || id.indexOf('python')!==-1 || id.indexOf('py')===0);
  // Also allow when called from Python course page - check page title / URL
  var pageText = (document.body.innerText||'').toLowerCase();
  var onPythonPage = pageText.indexOf('python programming')!==-1;
  if(!isPython && !onPythonPage && courseId){
    // Called from NCP / CCP / WDP / AWS etc - block Ada
    var toast = document.getElementById('ebAdaToast');
    if(!toast){ toast=document.createElement('div'); toast.id='ebAdaToast'; toast.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1f1f1f;color:#fff;padding:12px 20px;border-radius:8px;border:1px solid #3a3a3a;z-index:999999;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.5);'; document.body.appendChild(toast); }
    toast.textContent = 'Prof. Ada is only for Python Programming. This course (NCP / Networking) has its own teacher - coming soon.';
    toast.style.display='block'; setTimeout(function(){ toast.style.display='none'; }, 3500);
    return;
  }
  if(_origOpenAda) return _origOpenAda(courseId, moduleId);
};
// Hide Ada card / button on non-Python course pages
setInterval(function(){
  var text = (document.body.innerText||'');
  var isPythonPage = text.toLowerCase().indexOf('python programming')!==-1;
  var isCoursePage = text.indexOf('Back to Course')!==-1 || window.location.hash.indexOf('course')!==-1;
  if(!isCoursePage) return;
  if(isPythonPage) return;
  // On NCP / CCP / etc course pages - hide any Prof Ada card
  document.querySelectorAll('div,button').forEach(function(el){
    if(el.children.length===0) return;
    if(el.textContent && el.textContent.indexOf('Prof. Ada')!==-1 && el.textContent.length < 300){
      // Only hide small Ada cards, not whole page
      if(el.textContent.indexOf('Learn')!==-1 || el.textContent.indexOf('Classroom')!==-1){
        el.style.display='none';
      }
    }
  });
}, 1000);
})();
/* EB-ADA-SILENT - NCP says NOTHING about Ada, no writing, no toast */
(function(){
if(window.__adaSilent) return; window.__adaSilent = true;
var _orig = window.openAdaBoard;
window.openAdaBoard = function(courseId, moduleId){
  var id = String(courseId||'').toLowerCase();
  var page = (document.body.innerText||'').toLowerCase();
  var isPy = (id.indexOf('pyt')!==-1 || id.indexOf('python')!==-1) || page.indexOf('python programming')!==-1;
  if(!isPy && courseId){
    // NCP / CCP / WDP etc - do NOTHING, no toast, no writing, just go to normal course
    return;
  }
  if(_orig) return _orig(courseId, moduleId);
};
setInterval(function(){
  var page = (document.body.innerText||'').toLowerCase();
  var isPy = page.indexOf('python programming')!==-1;
  if(isPy) return;
  // On NCP and other non-Python pages - remove ANY Ada element, silently
  document.querySelectorAll('div,button,span,section').forEach(function(el){
    if(el.textContent && el.textContent.indexOf('Prof. Ada')!==-1 && el.textContent.length < 500){
      // Only remove small Ada cards/buttons, not whole page
      if(el.querySelector && el.textContent.indexOf('Ada')!==-1){
        var t = el.textContent;
        if(t.indexOf('Classroom')!==-1 || t.indexOf('Learn with')!==-1 || t.indexOf('Prof.')!==-1){
          el.style.display='none';
        }
      }
    }
  });
  // Remove my old toast if it is showing
  var oldToast = document.getElementById('ebAdaToast');
  if(oldToast) oldToast.style.display='none';
  var oldToast2 = document.getElementById('ebToast');
  if(oldToast2 && oldToast2.textContent.indexOf('Prof. Ada is only')!==-1) oldToast2.style.display='none';
}, 800);
})();
