$ErrorActionPreference = "Stop"

Write-Host "`n[1/1] Forcing AI Chat text to be black..." -ForegroundColor Cyan

# We will append to the existing landing-white.css
$aiFixCSS = @"

/* ==================== AI CHAT WIDGET FIX (BLACK TEXT) ==================== */
/* Force the chat container to be white or light gray */
body.landing-mode #aiChatWidget,
body.landing-mode .ai-chat-widget,
body.landing-mode [class*="ai-chat"],
body.landing-mode [class*="chat-widget"],
body.landing-mode .chat-container {
  background: #FFFFFF !important;
  border: 1px solid #E5E7EB !important;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1) !important;
}

/* Force ALL text inside the chat to be black */
body.landing-mode #aiChatWidget *,
body.landing-mode .ai-chat-widget *,
body.landing-mode [class*="ai-chat"] *,
body.landing-mode [class*="chat-widget"] * {
  color: #1C1D1F !important;
  text-shadow: none !important;
}

/* Make the message bubbles light gray with black text */
body.landing-mode #aiChatWidget .message,
body.landing-mode .ai-chat-widget .message,
body.landing-mode [class*="ai-chat"] .message,
body.landing-mode [class*="chat-widget"] .message,
body.landing-mode .chat-message {
  background: #F3F4F6 !important;
  border: 1px solid #E5E7EB !important;
  color: #1C1D1F !important;
}

/* Make the input field readable */
body.landing-mode #aiChatWidget input,
body.landing-mode .ai-chat-widget input,
body.landing-mode [class*="ai-chat"] input,
body.landing-mode [class*="chat-widget"] input {
  background: #FFFFFF !important;
  border: 1px solid #D1D5DB !important;
  color: #1C1D1F !important;
}

body.landing-mode #aiChatWidget input::placeholder,
body.landing-mode .ai-chat-widget input::placeholder {
  color: #9CA3AF !important;
}
"@

Add-Content -Path "css\landing-white.css" -Value $aiFixCSS -Encoding UTF8

Write-Host "✅ AI Chat text forced to black." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/css/landing-white.css' -ForegroundColor White
Write-Host '  git commit -m "fix: AI chat widget white bg, black text"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
