$ErrorActionPreference = "Stop"
$path = "routes\library.js"
Copy-Item $path "$path.bak.beforeVerifyResync" -Force
$lines = Get-Content $path

# Sanity: L126 (index 125) must be the verify route
if ($lines[125] -notmatch "router\.get\('/purchase/:purchaseId/verify'") {
    Write-Host "FAILED: L126 is not verify route" -ForegroundColor Red
    Write-Host "Got: [$($lines[125])]" -ForegroundColor Yellow
    exit 1
}
# Sanity: L168 (index 167) must be /admin/list
if ($lines[167] -notmatch "router\.get\('/admin/list'") {
    Write-Host "FAILED: L168 is not /admin/list" -ForegroundColor Red
    Write-Host "Got: [$($lines[167])]" -ForegroundColor Yellow
    exit 1
}

Write-Host "Replacing verify route: L126 to L166 (preserving L167 blank + L168 /admin/list)" -ForegroundColor Cyan

$newVerify = @(
    "router.get('/purchase/:purchaseId/verify', async (req, res) => {",
    "  try {",
    "    const { short_url, payment_reference } = req.query;",
    "    const purchase = await LibraryPurchase.findById(req.params.purchaseId);",
    "    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });",
    "",
    "    if (purchase.status === 'paid') {",
    "      const book = await LibraryBook.findById(purchase.fileId);",
    "      return res.json({ paid: true, status: 'paid', purchase: { _id: purchase._id, status: purchase.status, amountPaid: purchase.amountPaid, downloadToken: purchase.downloadToken, createdAt: purchase.createdAt }, book: book ? { _id: book._id, title: book.title, author: book.author, fileType: book.fileType, fileSize: book.fileSize, resourceFileId: book.resourceFileId, resourceFiles: book.resourceFiles || [], totalFiles: book.totalFiles || 0, totalSize: book.totalSize || '' } : null });",
    "    }",
    "",
    "    const sUrl = short_url || purchase.linkwaShortUrl;",
    "    const pRef = payment_reference || purchase.linkwaPaymentReference;",
    "",
    "    if (purchase.status === 'pending' && sUrl && pRef) {",
    "      try {",
    "        const result = await linkwa.getPaymentStatus(sUrl, pRef);",
    "        if (result.success && (result.status === 'PAID' || result.status === 'paid')) {",
    "          purchase.status = 'paid';",
    "          purchase.paidAt = new Date();",
    "          purchase.completedAt = new Date();",
    "          purchase.linkwaShortUrl = sUrl;",
    "          purchase.linkwaPaymentReference = pRef;",
    "          await purchase.save();",
    "          const book = await LibraryBook.findById(purchase.fileId);",
    "          return res.json({ paid: true, status: 'paid', verified: true, purchase: { _id: purchase._id, status: 'paid', amountPaid: purchase.amountPaid, downloadToken: purchase.downloadToken, createdAt: purchase.createdAt }, book: book ? { _id: book._id, title: book.title, author: book.author, fileType: book.fileType, fileSize: book.fileSize, resourceFileId: book.resourceFileId, resourceFiles: book.resourceFiles || [], totalFiles: book.totalFiles || 0, totalSize: book.totalSize || '' } : null });",
    "        }",
    "      } catch (e) { console.warn('[Verify] Linkwa check failed:', e.message); }",
    "    }",
    "",
    "    const book = await LibraryBook.findById(purchase.fileId);",
    "    return res.json({ paid: false, status: purchase.status, message: 'Payment still processing. Refresh in a moment.', purchase: { _id: purchase._id, status: purchase.status, downloadToken: purchase.downloadToken }, book: book ? { _id: book._id, title: book.title, author: book.author, fileType: book.fileType, fileSize: book.fileSize } : null });",
    "  } catch (e) { res.status(500).json({ error: e.message }); }",
    "});"
)

# Replace indices 125..165 (L126 to L166) with new block
$newLines = $lines[0..124] + $newVerify + $lines[166..($lines.Count-1)]

# Now find module.exports for resync insertion
$insertAt = -1
for ($i = 0; $i -lt $newLines.Count; $i++) {
    if ($newLines[$i] -match "^module\.exports = router;") { $insertAt = $i; break }
}
if ($insertAt -lt 0) { Write-Host "FAILED: module.exports not found" -ForegroundColor Red; Copy-Item "$path.bak.beforeVerifyResync" $path -Force; exit 1 }

$resync = @(
    "",
    "// ==================== ADMIN: RESYNC PENDING PURCHASES ====================",
    "router.post('/admin/resync-pending', authenticate, async (req, res) => {",
    "  try {",
    "    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });",
    "    const pending = await LibraryPurchase.find({ status: 'pending' });",
    "    const stmt = await linkwa.getStatement({ currencyCode: 'USD', perPage: 100, page: 1 });",
    "    if (!stmt.success) return res.status(500).json({ error: 'Linkwa statement failed: ' + (stmt.message || 'unknown') });",
    "    const items = stmt.data || stmt.payments || stmt.statement || stmt.items || [];",
    "    let fixed = 0; const results = [];",
    "    for (const p of pending) {",
    "      const match = items.find(it => {",
    "        const ref = it.external_payment_link_id || it.externalPaymentLinkId;",
    "        const st = (it.status || '').toUpperCase();",
    "        return ref === p.linkwaReference && st === 'PAID';",
    "      });",
    "      if (match) {",
    "        p.status = 'paid'; p.paidAt = new Date(); p.completedAt = new Date();",
    "        if (match.short_url) p.linkwaShortUrl = match.short_url;",
    "        if (match.payment_reference) p.linkwaPaymentReference = match.payment_reference;",
    "        await p.save(); fixed++;",
    "        results.push({ id: p._id, fixed: true });",
    "      } else { results.push({ id: p._id, fixed: false }); }",
    "    }",
    "    res.json({ success: true, total: pending.length, fixed, results });",
    "  } catch (e) { res.status(500).json({ error: e.message }); }",
    "});",
    ""
)
$final = $newLines[0..($insertAt-1)] + $resync + $newLines[$insertAt..($newLines.Count-1)]
Set-Content -Path $path -Value ($final -join "`r`n") -Encoding UTF8 -NoNewline
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeVerifyResync" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }
Write-Host "✅ library.js: verify + resync done" -ForegroundColor Green
