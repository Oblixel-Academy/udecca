const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. STRONGER card - replace old soft card CSS
if (t.includes('__AUTH_CARD_VISIBLE__')) {
  t = t.replace(
    ".auth-wrap{background:#f1f5f9 !important;}.auth-card{background:#ffffff !important;border:1.5px solid #e2e8f0 !important;box-shadow:0 20px 50px rgba(15,23,42,0.14),0 4px 12px rgba(15,23,42,0.08) !important;border-radius:24px !important;}",
    ".auth-wrap{background:#e2e8f0 !important;}.auth-card{background:#ffffff !important;border:2.5px solid #94a3b8 !important;box-shadow:0 30px 80px rgba(15,23,42,0.28),0 10px 25px rgba(15,23,42,0.18) !important;border-radius:24px !important;}"
  );
  changes.push('1. Card: border 1.5px -> 2.5px darker + shadow much stronger + page behind darker grey');
}

// 2. Forgot password - FORCE below Your password box, remove from label if still there
// Remove any forgot link still inside the Password label
t = t.replace(/<label class="auth-label">\s*<span>Password<\/span>\s*<a id="forgotPasswordLink"[^>]*>Forgot password\?<\/a>\s*<\/label>/g, `<label class="auth-label"><span>Password</span></label>`);
// Remove duplicate forgot divs if my last fix created 2
let forgotDiv = `<div style="text-align:right; margin-top:8px; margin-bottom:2px;">
          <a id="forgotPasswordLink" style="font-size:13px;">Forgot password?</a>
        </div>`;
// Count how many forgot links exist in login - if 0, add one below password input
let loginSection = t.slice(t.indexOf('function renderLogin'));
let forgotCount = (loginSection.match(/id="forgotPasswordLink"/g) || []).length;
if (forgotCount === 0) {
  // Insert after login password input-wrap close, before Keep me signed in
  t = t.replace(
    `</div>
        </div>

        <label class="auth-check-row">`,
    `</div>
        </div>
        <div style="text-align:right; margin-top:8px; margin-bottom:2px;">
          <a id="forgotPasswordLink" style="font-size:13px;">Forgot password?</a>
        </div>

        <label class="auth-check-row">`
  );
  changes.push('2. Forgot password: added BELOW Your password box');
} else if (forgotCount > 1) {
  // Keep only first, remove extras
  let first = true;
  t = t.replace(/<div style="text-align:right; margin-top:8px; margin-bottom:2px;">\s*<a id="forgotPasswordLink"[^>]*>Forgot password\?<\/a>\s*<\/div>/g, function(m){
    if (first) { first = false; return m; }
    return '';
  });
  changes.push('2. Forgot password: removed duplicate, kept 1 below password box');
} else {
  changes.push('2. Forgot password: already below password box, kept as is');
}

// 3. Keep me signed in - SMALLER on mobile only
if (!t.includes('__KEEP_SIGNED_SMALL_MOBILE__')) {
  t += `
/* __KEEP_SIGNED_SMALL_MOBILE__ */
(function(){
  var s = document.createElement('style');
  s.textContent = '@media (max-width:768px){ .auth-check-row{gap:8px !important; font-size:13px !important; margin:12px 0 !important;} .auth-check-row input[type="checkbox"]{width:16px !important; height:16px !important; min-width:16px !important; accent-color:#7c3aed;} }';
  document.head.appendChild(s);
})();
`;
  changes.push('3. Keep me signed in: smaller checkbox (16px) + smaller text on mobile only');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
