$ErrorActionPreference = "Stop"

$path = "js\app.js"
Copy-Item $path "$path.bak.beforeAiReplyFix" -Force

$injection = @"

// ==================== AI CHAT AI-REPLY FIX ====================
(function() {
  var style = document.createElement('style');
  style.id = 'ai-reply-fix';
  style.textContent = 
    /* 1. Force the entire chat body to be dark so AI replies are visible */
    '#aiChatWidget .chat-body, #aiChatWidget .messages-container, #aiChatWidget .chat-messages, #aiChatWidget #aiChatMessages {' +
    '  background-color: #0f172a !important;' +
    '}' +
    
    /* 2. Force AI message bubbles to be dark with white text */
    '#aiChatWidget .ai-message, #aiChatWidget .bot-message, #aiChatWidget .assistant-message, #aiChatWidget .message.ai, #aiChatWidget .message.bot, #aiChatWidget .ai-response {' +
    '  background-color: #1e293b !important;' +
    '  color: #ffffff !important;' +
    '  border: 1px solid rgba(255, 255, 255, 0.1) !important;' +
    '  border-radius: 12px !important;' +
    '  padding: 12px 16px !important;' +
    '  margin-bottom: 8px !important;' +
    '}' +
    
    /* 3. Force all text inside the AI reply to be white */
    '#aiChatWidget .ai-message *, #aiChatWidget .bot-message *, #aiChatWidget .assistant-message *, #aiChatWidget .message.ai *, #aiChatWidget .message.bot *, #aiChatWidget .ai-response * {' +
    '  color: #ffffff !important;' +
    '  text-shadow: none !important;' +
    '}' +
    
    /* 4. Ensure the user message stays purple (or distinct) */
    '#aiChatWidget .user-message, #aiChatWidget .sent-message, #aiChatWidget .message.user {' +
    '  background-color: #7c3aed !important;' +
    '  color: #ffffff !important;' +
    '}' +
    '#aiChatWidget .user-message *, #aiChatWidget .sent-message *, #aiChatWidget .message.user * {' +
    '  color: #ffffff !important;' +
    '}';
    
  document.head.appendChild(style);
})();
// ====================================================================
"@

Add-Content -Path $path -Value $injection -Encoding UTF8
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeAiReplyFix" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }

Write-Host "✅ AI reply forced to dark background with white text." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/js/app.js' -ForegroundColor White
Write-Host '  git commit -m "fix: AI chat replies now dark glass with white text"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
