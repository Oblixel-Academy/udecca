$ErrorActionPreference = "Stop"

$path = "js\app.js"
Copy-Item $path "$path.bak.beforeJsBruteForce" -Force

$injection = @"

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
"@

Add-Content -Path $path -Value $injection -Encoding UTF8
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeJsBruteForce" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }

Write-Host "✅ JavaScript Brute Force color fix injected." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/js/app.js' -ForegroundColor White
Write-Host '  git commit -m "fix: JS brute force AI chat colors"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
