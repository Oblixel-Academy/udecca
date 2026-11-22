$path = "js\app.js"
Copy-Item $path "$path.bak.beforeConsoleDebug" -Force

$debugCode = @"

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
"@

Add-Content -Path $path -Value $debugCode -Encoding UTF8
Write-Host "✅ Frontend debugger added." -ForegroundColor Green
