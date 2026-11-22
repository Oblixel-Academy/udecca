const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. Find renderLogin section only, rebuild its broken password block
let loginStart = t.indexOf('function renderLogin()');
let loginEnd = t.indexOf('function renderRegister', loginStart);
if (loginStart === -1) loginEnd = t.length;
let loginPart = t.slice(loginStart, loginEnd);

// 2. Replace ANY broken password auth-field in loginPart with correct one
// Pattern: from Password label to Keep me signed in label, replace middle
let pattern = /<div class="auth-field">\s*<label class="auth-label"><span>Password<\/span><\/label>[\s\S]*?<label class="auth-check-row">/;
let correct = `<div class="auth-field">
          <label class="auth-label"><span>Password</span></label>
          <div class="auth-input-wrap">
            <input id="loginPass" name="password" type="password" class="auth-input has-icon" placeholder="Your password" autocomplete="current-password">
            <button id="togglePassword" class="auth-toggle-pass" type="button" tabindex="-1" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
          </div>
          <div style="text-align:right; margin-top:8px; margin-bottom:2px;">
            <a id="forgotPasswordLink" style="font-size:13px; color:#06b6d4; cursor:pointer;">Forgot password?</a>
          </div>
        </div>
        <label class="auth-check-row">`;
if (pattern.test(loginPart)) {
  loginPart = loginPart.replace(pattern, correct);
  changes.push('Rebuilt broken Password block in renderLogin - input + Forgot BELOW it');
} else {
  changes.push('Pattern still not found - paste renderLogin 2840-2920');
}

// 3. Fix crash at line 3044 - if forgot link missing, addEventListener crashes whole login
// Make it safe: check if element exists before adding listener
loginPart = loginPart.replace(
  "document.getElementById('forgotPasswordLink').addEventListener",
  "(document.getElementById('forgotPasswordLink') || { addEventListener: function(){} }).addEventListener"
);
changes.push('Made forgot listener safe (no crash if missing)');

t = t.slice(0, loginStart) + loginPart + t.slice(loginEnd);
fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
console.log(' - Forgot links now:', (t.match(/id="forgotPasswordLink"/g) || []).length);
console.log(' - loginPass inputs now:', (t.match(/id="loginPass"/g) || []).length);
