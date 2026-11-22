$ErrorActionPreference = "Stop"

$path = "js\app.js"
Copy-Item $path "$path.bak.beforeDebug" -Force

$injection = @"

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
"@

Add-Content -Path $path -Value $injection -Encoding UTF8
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeDebug" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }

Write-Host "✅ Debug mode injected." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/js/app.js' -ForegroundColor White
Write-Host '  git commit -m "debug: force highlight invisible AI chat text"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
