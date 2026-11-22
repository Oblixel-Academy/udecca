$ErrorActionPreference = "Stop"

$path = "js\app.js"
Copy-Item $path "$path.bak.beforeChatCleanup" -Force

Write-Host "`n[1/2] Removing all 7 conflicting AI chat injections from app.js..." -ForegroundColor Cyan

# Read the file
$content = Get-Content $path -Raw

# Remove the specific comment blocks we added
$content = $content -replace "(?s)// ==================== THE ULTIMATE VISIBILITY FIX ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== THE NUCLEAR VISIBILITY FIX ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== TARGETED FIX FOR AI SECTION & AUTH ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== UDEMY THEME PERFECTION ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== VISIBILITY FIX FOR AI CHAT, CTA, AND AUTH ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== AI CHAT BUBBLE FORCE FIX ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== AI CHAT UI MASTER FIX ====================.*?// ====================================================================", ""
$content = $content -replace "(?s)// ==================== AI CHAT AI-REPLY FIX ====================.*?// ====================================================================", ""

# Also remove the old "FINAL CLEAN UDEMY THEME" if it exists
$content = $content -replace "(?s)// ==================== FINAL CLEAN UDEMY THEME ====================.*?// =================================================================", ""

Set-Content -Path $path -Value $content -Encoding UTF8 -NoNewline
Write-Host "  Cleaned up old injections." -ForegroundColor Green

Write-Host "`n[2/2] Injecting the ONE final AI chat fix..." -ForegroundColor Cyan

$finalFix = @"

// ==================== FINAL AI CHAT FIX ====================
(function() {
  var style = document.createElement('style');
  style.id = 'final-ai-chat-fix';
  style.textContent = 
    /* Force the AI chat widget background */
    '#aiChatWidget, .ai-chat-widget, [class*="ai-chat"] { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.2) !important; }' +
    
    /* Force ALL text to be white by default (for the header, input, etc.) */
    '#aiChatWidget *, .ai-chat-widget *, [class*="ai-chat"] * { color: #f3f4f6 !important; text-shadow: none !important; }' +
    
    /* BUT force message bubbles (the white boxes) to have black text */
    '#aiChatWidget .message, #aiChatWidget [class*="message"], #aiChatWidget .message-content, #aiChatWidget .bg-white, #aiChatWidget .bg-gray-100, #aiChatWidget .prose, #aiChatWidget .ai-response, #aiChatWidget .bot-message, #aiChatWidget .assistant-message {' +
    '  background-color: #FFFFFF !important;' +
    '  color: #1C1D1F !important;' +
    '  border: 1px solid #E5E7EB !important;' +
    '  border-radius: 12px !important;' +
    '}' +
    
    /* Force ALL children inside the message bubble to be black */
    '#aiChatWidget .message *, #aiChatWidget [class*="message"] *, #aiChatWidget .message-content *, #aiChatWidget .bg-white *, #aiChatWidget .bg-gray-100 *, #aiChatWidget .prose *, #aiChatWidget .ai-response *, #aiChatWidget .bot-message *, #aiChatWidget .assistant-message * {' +
    '  color: #1C1D1F !important;' +
    '  text-shadow: none !important;' +
    '}' +
    
    /* Force USER messages to be purple with white text */
    '#aiChatWidget .user-message, #aiChatWidget .sent-message, #aiChatWidget .message.user {' +
    '  background-color: #7c3aed !important;' +
    '  color: #ffffff !important;' +
    '}' +
    '#aiChatWidget .user-message *, #aiChatWidget .sent-message *, #aiChatWidget .message.user * {' +
    '  color: #ffffff !important;' +
    '}';
    
  document.head.appendChild(style);
})();
// ===========================================================
"@

Add-Content -Path $path -Value $finalFix -Encoding UTF8
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeChatCleanup" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }

Write-Host "`n✅ All conflicting CSS removed and ONE final AI chat fix applied." -ForegroundColor Green
Write-Host "`nPush with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add frontend/js/app.js' -ForegroundColor White
Write-Host '  git commit -m "fix: remove conflicting AI chat CSS, apply final perfect fix"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
