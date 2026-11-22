const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let changes = [];

// 1. Placeholder Tafara Moyo -> Sarah Jones (Register)
if (t.includes('placeholder="Tafara Moyo"')) {
  t = t.split('placeholder="Tafara Moyo"').join('placeholder="Sarah Jones"');
  changes.push('1. Placeholder: Tafara Moyo -> Sarah Jones');
}

// 2. Card more visible - inject strong border + shadow + grey page behind
// Add CSS override at end of file so it wins over old weak card style
if (!t.includes('__AUTH_CARD_VISIBLE__')) {
  t += `
/* __AUTH_CARD_VISIBLE__ - card pops from background */
(function(){
  var s = document.createElement('style');
  s.textContent = '.auth-wrap{background:#f1f5f9 !important;}.auth-card{background:#ffffff !important;border:1.5px solid #e2e8f0 !important;box-shadow:0 20px 50px rgba(15,23,42,0.14),0 4px 12px rgba(15,23,42,0.08) !important;border-radius:24px !important;}';
  document.head.appendChild(s);
})();
`;
  changes.push('2. Card: border 1.5px + deep shadow + grey page behind');
}

// 3. Forgot password - move BELOW password box (Login only)
// BEFORE: <label><span>Password</span><a id="forgotPasswordLink">...</a></label> + input
// AFTER: <label><span>Password</span></label> + input + <div><a id="forgotPasswordLink"></a></div>
let oldForgot = `<label class="auth-label">
            <span>Password</span>
            <a id="forgotPasswordLink">Forgot password?</a>
          </label>
          <div class="auth-input-wrap">
            <input id="loginPass"`;
if (t.includes(oldForgot)) {
  let newForgot = `<label class="auth-label">
            <span>Password</span>
          </label>
          <div class="auth-input-wrap">
            <input id="loginPass"`;
  t = t.replace(oldForgot, newForgot);
  // Add forgot link BELOW the password input-wrap, before Keep me signed in
  let anchor = `</div>
        </div>

        <label class="auth-check-row">`;
  // This pattern is login-specific (register has different next block)
  if (t.includes(anchor)) {
    // Only replace first occurrence after loginPass - do targeted replace
    let idx = t.indexOf('id="loginPass"');
    let after = t.slice(idx);
    let anchorIdx = after.indexOf(anchor);
    if (anchorIdx !== -1) {
      let before = t.slice(0, idx + anchorIdx);
      let rest = t.slice(idx + anchorIdx);
      rest = rest.replace(anchor, `</div>
        </div>
        <div style="text-align:right; margin-top:8px; margin-bottom:2px;">
          <a id="forgotPasswordLink" style="font-size:13px;">Forgot password?</a>
        </div>

        <label class="auth-check-row">`);
      t = before + rest;
      changes.push('3. Forgot password moved below password box (same id, still works)');
    }
  }
} else {
  changes.push('3. SKIP - forgot pattern not found, paste me renderLogin lines');
}

// 4. Email triggers saved passwords - autocomplete username + name attributes
// Login email
if (t.includes('id="loginEmail"')) {
  // Change only loginEmail line: autocomplete="email" -> autocomplete="username"
  t = t.replace(
    '<input id="loginEmail" type="email" class="auth-input" placeholder="you@example.com" autocomplete="email"',
    '<input id="loginEmail" name="username" type="email" class="auth-input" placeholder="you@example.com" autocomplete="username"'
  );
  changes.push('4a. Login email: autocomplete=email -> username + name=username');
}
// Register email - keep as email for new account, but add username fallback? Keep as is
// Login password already has autocomplete="current-password" - keep it
// Add form wrapper hint: wrap login fields in <form> so Chrome treats it as login form
// We do it by adding a <form> open after auth-sub in login, and close before Sign In button
// Simpler + safer: add autocomplete to the wrapping div via JS - browser already picks up username field
// So we add name="password" to loginPass for completeness
if (t.includes('id="loginPass"')) {
  t = t.replace(
    '<input id="loginPass" type="password"',
    '<input id="loginPass" name="password" type="password"'
  );
  changes.push('4b. Login password: added name=password');
}

// 5. Auto-login - ensure after successful login it goes straight to dashboard
// Find doLoginClick success handling - ensure renderPage dashboard is called
// We add a safety: if token is saved, render dashboard (in case old code stayed on login)
if (!t.includes('__AUTO_LOGIN_FIX__')) {
  t += `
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
`;
  changes.push('5. Auto-login: if token saved after Sign In, auto go to dashboard');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
