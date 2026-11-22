$ErrorActionPreference = "Stop"

Write-Host "`n[1/1] Forcing AI chat text to black and fixing navbar..." -ForegroundColor Cyan

$surgicalCSS = @"

/* ==================== THE SURGICAL FIX ==================== */

/* 1. AI CHAT MESSAGE BUBBLE (Force black text on white bubble) */
#aiChatWidget [class*="message"],
#aiChatWidget [class*="bubble"],
#aiChatWidget .message-content,
.ai-chat-widget [class*="message"],
.ai-chat-widget [class*="bubble"],
.ai-chat-widget .message-content,
div[class*="chat-message"],
div[class*="assistant-message"] {
  background-color: #ffffff !important;
  color: #1C1D1F !important;
  border: 1px solid #E5E7EB !important;
}

/* Target ALL child elements inside the message bubble to be black */
#aiChatWidget [class*="message"] *,
#aiChatWidget [class*="bubble"] *,
.ai-chat-widget [class*="message"] *,
.ai-chat-widget [class*="bubble"] * {
  color: #1C1D1F !important;
  text-shadow: none !important;
}

/* 2. NAVBAR FIX (Make it dark glass so it matches the hero, or white with dark text) */
/* We will make it dark glass because it sits on top of the dark hero */
body.landing-mode nav,
body.landing-mode header,
body.landing-mode #navbar {
  background: rgba(15, 23, 42, 0.95) !important;
  backdrop-filter: blur(12px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

/* Force Navbar text to be white */
body.landing-mode nav a,
body.landing-mode nav span,
body.landing-mode header a,
body.landing-mode header span,
body.landing-mode #navbarLogo,
body.landing-mode #navbarLogo * {
  color: #ffffff !important;
  fill: #ffffff !important;
}

"@

Add-Content -Path "css\landing-white.css" -Value $surgicalCSS -Encoding UTF8

Write-Host "✅ Surgical fix applied to landing-white.css" -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/css/landing-white.css' -ForegroundColor White
Write-Host '  git commit -m "fix: AI chat text black, navbar dark glass"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
