const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. Remove ANY forgot link still in Password label (so no duplicate on top)
let beforeCount = (t.match(/id="forgotPasswordLink"/g) || []).length;
t = t.replace(/<label class="auth-label">\s*<span>Password<\/span>\s*<a id="forgotPasswordLink"[^>]*>Forgot password\?<\/a>\s*<\/label>/g, '<label class="auth-label"><span>Password</span></label>');
// Remove any stray forgot divs from previous attempts so we start clean
t = t.replace(/<div style="text-align:right; margin-top:8px;[^>]*>\s*<a id="forgotPasswordLink"[^>]*>Forgot password\?<\/a>\s*<\/div>/g, '');

// 2. Insert ONE forgot link BELOW login password box
// Find loginPass, then find the close of its auth-field div
let idx = t.indexOf('id="loginPass"');
if (idx !== -1) {
  let after = t.slice(idx);
  // Pattern: end of input-wrap </div> + end of auth-field </div>
  // In your file it's: </div>\n        </div>\n\n        <label class="auth-check-row">
  let pattern = `</div>
        </div>

        <label class="auth-check-row">`;
  let pIdx = after.indexOf(pattern);
  if (pIdx !== -1) {
    let insertAt = idx + pIdx;
    let forgotDiv = `</div>
        </div>
        <div style="text-align:right; margin-top:8px; margin-bottom:4px;">
          <a id="forgotPasswordLink" style="font-size:13px; color:#06b6d4; cursor:pointer;">Forgot password?</a>
        </div>

        <label class="auth-check-row">`;
    t = t.slice(0, insertAt) + forgotDiv + t.slice(insertAt + pattern.length);
    changes.push('Forgot password: inserted BELOW Your password box (1 link only)');
  } else {
    changes.push('Forgot pattern not found - paste me renderLogin password block');
  }
} else {
  changes.push('loginPass not found');
}

// 3. Make sure forgot click still works - if handler was tied to old link, re-attach
if (!t.includes('__FORGOT_REATTACH__')) {
  t += `
/* __FORGOT_REATTACH__ - ensure Forgot password click works after move */
document.addEventListener('click', function(e){
  var el = e.target.closest && e.target.closest('#forgotPasswordLink');
  if (!el) return;
  e.preventDefault();
  if (typeof window.showForgotPassword === 'function') window.showForgotPassword();
  else if (typeof showForgotPassword === 'function') showForgotPassword();
  else if (window.renderPage) window.renderPage('forgot');
});
`;
  changes.push('Forgot click handler re-attached');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
console.log(' - Before forgot links:', beforeCount);
console.log(' - After forgot links:', (t.match(/id="forgotPasswordLink"/g) || []).length);
changes.forEach(c => console.log(' - ' + c));
