$ErrorActionPreference = "Stop"

$path = "js\app.js"
Copy-Item $path "$path.bak.beforeAiBubbleFix" -Force

$injection = @"

// ==================== AI CHAT BUBBLE FORCE FIX ====================
(function() {
  var style = document.createElement('style');
  style.id = 'ai-bubble-force-fix';
  style.textContent = 
    /* Target the specific AI chat bubble classes */
    '#aiChatWidget .message, #aiChatWidget .message-content, #aiChatWidget .bg-white, #aiChatWidget .bg-gray-100, #aiChatWidget [class*="message"] {' +
    '  background-color: #FFFFFF !important;' +
    '  color: #1C1D1F !important;' +
    '  border: 1px solid #E5E7EB !important;' +
    '  border-radius: 12px !important;' +
    '}' +
    /* Force all children inside the bubble to be black */
    '#aiChatWidget .message *, #aiChatWidget .message-content *, #aiChatWidget .bg-white *, #aiChatWidget .bg-gray-100 *, #aiChatWidget [class*="message"] * {' +
    '  color: #1C1D1F !important;' +
    '  text-shadow: none !important;' +
    '  font-weight: 500 !important;' +
    '}';
    
  document.head.appendChild(style);
  
  // Also add an event listener to force it whenever the chat opens
  document.addEventListener('click', function(e) {
    if (e.target.closest('#aiChatButton') || e.target.closest('.ai-chat-pill')) {
      setTimeout(function() {
        var chat = document.getElementById('aiChatWidget');
        if (chat) {
          var bubbles = chat.querySelectorAll('.message, .message-content, .bg-white, .bg-gray-100, [class*="message"]');
          bubbles.forEach(function(bubble) {
            bubble.style.setProperty('background-color', '#FFFFFF', 'important');
            bubble.style.setProperty('color', '#1C1D1F', 'important');
            bubble.querySelectorAll('*').forEach(function(child) {
              child.style.setProperty('color', '#1C1D1F', 'important');
            });
          });
        }
      }, 100); // Wait 100ms for the bubble to render
    }
  });
})();
// ====================================================================
"@

Add-Content -Path $path -Value $injection -Encoding UTF8
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeAiBubbleFix" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }

Write-Host "✅ AI Chat bubble forced to black text via JS." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/js/app.js' -ForegroundColor White
Write-Host '  git commit -m "fix: force AI chat bubble text to black via JS"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
