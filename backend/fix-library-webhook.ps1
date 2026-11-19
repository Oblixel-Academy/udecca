$ErrorActionPreference = "Stop"

# ============ PATCH 1: routes/payments.js — library fallback ============
$payPath = "routes\payments.js"
Copy-Item $payPath "$payPath.bak.beforeLibraryWebhookFix" -Force
$lines = Get-Content $payPath

if ($lines[665] -notmatch "Payment\.findOne.*linkwaExternalLinkId") {
    Write-Host "PATCH 1 FAILED: L666 not Payment.findOne" -ForegroundColor Red
    Write-Host "Got: [$($lines[665])]" -ForegroundColor Yellow
    exit 1
}
if ($lines[668] -notmatch "No matching payment") {
    Write-Host "PATCH 1 FAILED: L669 not 'No matching payment'" -ForegroundColor Red
    Write-Host "Got: [$($lines[668])]" -ForegroundColor Yellow
    exit 1
}
if ($lines[669] -notmatch "^\s*\}\s*$") {
    Write-Host "PATCH 1 FAILED: L670 not closing brace" -ForegroundColor Red
    Write-Host "Got: [$($lines[669])]" -ForegroundColor Yellow
    exit 1
}

$libraryFallback = @(
    "  const payment = await Payment.findOne({ linkwaExternalLinkId: externalId });",
    "  if (!payment) {",
    "    const LibraryPurchase = require('../models/LibraryPurchase');",
    "    const libPurchase = await LibraryPurchase.findOne({ linkwaReference: externalId });",
    "    if (libPurchase && libPurchase.status !== 'paid') {",
    "      libPurchase.status = 'paid';",
    "      libPurchase.paidAt = new Date();",
    "      libPurchase.completedAt = new Date();",
    "      libPurchase.webhookPayload = body;",
    "      if (body.short_url) libPurchase.linkwaShortUrl = body.short_url;",
    "      if (body.payment_reference) libPurchase.linkwaPaymentReference = body.payment_reference;",
    "      await libPurchase.save();",
    "      console.log('[WEBHOOK] Library purchase paid:', libPurchase._id);",
    "      return { ok: true, status: 200, message: 'Library purchase processed' };",
    "    }",
    "    if (libPurchase) return { ok: true, status: 200, message: 'Already paid' };",
    "    console.warn('[WEBHOOK] No matching payment for external link id:', externalId);",
    "    return { ok: true, status: 200, message: 'No matching payment' };",
    "  }"
)

$newLines = $lines[0..664] + $libraryFallback + $lines[670..($lines.Count-1)]
Set-Content -Path $payPath -Value ($newLines -join "`r`n") -Encoding UTF8 -NoNewline
node --check $payPath
if ($LASTEXITCODE -ne 0) { Copy-Item "$payPath.bak.beforeLibraryWebhookFix" $payPath -Force; Write-Host "PATCH 1 syntax error - restored" -ForegroundColor Red; exit 1 }
Write-Host "PATCH 1 done (payments.js)" -ForegroundColor Green

# ============ PATCH 2: utils/linkwa.js — getPaymentLinkStatus ============
$utilPath = "utils\linkwa.js"
Copy-Item $utilPath "$utilPath.bak.beforeGetLinkStatus" -Force
$utilLines = Get-Content $utilPath

$moduleExportsIdx = -1
for ($i = 0; $i -lt $utilLines.Count; $i++) {
    if ($utilLines[$i] -match "^module\.exports\s*=\s*\{") { $moduleExportsIdx = $i; break }
}
if ($moduleExportsIdx -lt 0) { Write-Host "PATCH 2 FAILED: module.exports not found" -ForegroundColor Red; Copy-Item "$utilPath.bak.beforeGetLinkStatus" $utilPath -Force; exit 1 }

$verifySigIdx = -1
for ($i = 0; $i -lt $utilLines.Count; $i++) {
    if ($utilLines[$i] -match "verifySignature,") { $verifySigIdx = $i; break }
}
if ($verifySigIdx -lt 0) { Write-Host "PATCH 2 FAILED: verifySignature, not found" -ForegroundColor Red; Copy-Item "$utilPath.bak.beforeGetLinkStatus" $utilPath -Force; exit 1 }

$newFuncLines = @(
    "async function getPaymentLinkStatus(shortUrl) {",
    "  try {",
    "    const res = await axios.get(`${BASE_URL}/payment-links/${shortUrl}`, {",
    "      headers: authHeaders(),",
    "      timeout: 20000,",
    "    });",
    "    const product = res.data?.product || res.data?.payment_link || res.data || {};",
    "    return { success: true, status: product.status, raw: res.data };",
    "  } catch (error) {",
    "    const body = error?.response?.data || {};",
    "    return { success: false, message: body.message || error.message, raw: body };",
    "  }",
    "}",
    ""
)

$newUtilLines = $utilLines[0..($moduleExportsIdx-1)] + $newFuncLines + $utilLines[$moduleExportsIdx..($utilLines.Count-1)]

for ($i = 0; $i -lt $newUtilLines.Count; $i++) {
    if ($newUtilLines[$i] -match "verifySignature,") {
        $newUtilLines = $newUtilLines[0..$i] + "  getPaymentLinkStatus," + $newUtilLines[($i+1)..($newUtilLines.Count-1)]
        break
    }
}

Set-Content -Path $utilPath -Value ($newUtilLines -join "`r`n") -Encoding UTF8 -NoNewline
node --check $utilPath
if ($LASTEXITCODE -ne 0) { Copy-Item "$utilPath.bak.beforeGetLinkStatus" $utilPath -Force; Write-Host "PATCH 2 syntax error - restored" -ForegroundColor Red; exit 1 }
Write-Host "PATCH 2 done (linkwa.js)" -ForegroundColor Green

# ============ PATCH 3: routes/library.js — verify endpoint upgrade ============
$libPath = "routes\library.js"
Copy-Item $libPath "$libPath.bak.beforeVerifyFix" -Force
$libLines = Get-Content $libPath

if ($libLines[128] -notmatch "pending.*linkwaShortUrl.*linkwaPaymentReference") {
    Write-Host "PATCH 3 FAILED: L129 not the expected guard" -ForegroundColor Red
    Write-Host "Got: [$($libLines[128])]" -ForegroundColor Yellow
    exit 1
}
if ($libLines[137] -notmatch "Linkwa check failed") {
    Write-Host "PATCH 3 FAILED: L138 not catch line" -ForegroundColor Red
    Write-Host "Got: [$($libLines[137])]" -ForegroundColor Yellow
    exit 1
}

$newVerifyLines = @(
    "    if (purchase.status === 'pending' && purchase.linkwaShortUrl) {",
    "      try {",
    "        const result = await linkwa.getPaymentLinkStatus(purchase.linkwaShortUrl);",
    "        if (result.success && (result.status === 'PAID' || result.status === 'paid')) {",
    "          purchase.status = 'paid'; purchase.paidAt = new Date(); purchase.completedAt = new Date(); await purchase.save();",
    "          const book = await LibraryBook.findById(purchase.fileId);",
    "          return res.json({ paid: true, status: 'paid', verified: true, purchase: { _id: purchase._id, status: 'paid', amountPaid: purchase.amountPaid, downloadToken: purchase.downloadToken, createdAt: purchase.createdAt }, book: book ? { _id: book._id, title: book.title, author: book.author, fileType: book.fileType, fileSize: book.fileSize, resourceFileId: book.resourceFileId, resourceFiles: book.resourceFiles || [], totalFiles: book.totalFiles || 0, totalSize: book.totalSize || '' } : null });",
    "        }",
    "      } catch (e) { console.warn('[Verify] Linkwa link-status poll failed:', e.message); }",
    "    }",
    "    if (purchase.status === 'pending' && purchase.linkwaShortUrl && purchase.linkwaPaymentReference) {",
    "      try {",
    "        const result = await linkwa.getPaymentStatus(purchase.linkwaShortUrl, purchase.linkwaPaymentReference);",
    "        if (result.success && (result.status === 'PAID' || result.status === 'paid')) {",
    "          purchase.status = 'paid'; purchase.paidAt = new Date(); purchase.completedAt = new Date(); await purchase.save();",
    "          const book = await LibraryBook.findById(purchase.fileId);",
    "          return res.json({ paid: true, status: 'paid', verified: true, purchase: { _id: purchase._id, status: 'paid', amountPaid: purchase.amountPaid, downloadToken: purchase.downloadToken, createdAt: purchase.createdAt }, book: book ? { _id: book._id, title: book.title, author: book.author, fileType: book.fileType, fileSize: book.fileSize, resourceFileId: book.resourceFileId, resourceFiles: book.resourceFiles || [], totalFiles: book.totalFiles || 0, totalSize: book.totalSize || '' } : null });",
    "        }",
    "      } catch (e) { console.warn('[Verify] Linkwa payment-status poll failed:', e.message); }",
    "    }"
)

$newLibLines = $libLines[0..127] + $newVerifyLines + $libLines[138..($libLines.Count-1)]
Set-Content -Path $libPath -Value ($newLibLines -join "`r`n") -Encoding UTF8 -NoNewline
node --check $libPath
if ($LASTEXITCODE -ne 0) { Copy-Item "$libPath.bak.beforeVerifyFix" $libPath -Force; Write-Host "PATCH 3 syntax error - restored" -ForegroundColor Red; exit 1 }
Write-Host "PATCH 3 done (library.js)" -ForegroundColor Green

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "  ALL 3 PATCHES APPLIED - READY TO PUSH" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host "  routes/payments.js  - library fallback in webhook" -ForegroundColor Cyan
Write-Host "  utils/linkwa.js     - getPaymentLinkStatus helper" -ForegroundColor Cyan
Write-Host "  routes/library.js   - verify endpoint polls link status" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Push with:" -ForegroundColor Yellow
Write-Host '  cd "C:\Users\Admin\Documents\Oblixel-Academy-"' -ForegroundColor White
Write-Host '  git add backend/routes/payments.js backend/utils/linkwa.js backend/routes/library.js' -ForegroundColor White
Write-Host '  git commit -m "fix: process library purchases in Linkwa webhook + poll link status"' -ForegroundColor White
Write-Host '  git push' -ForegroundColor White
