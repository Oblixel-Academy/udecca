$ErrorActionPreference = "Stop"
$path = "js\app.js"
Copy-Item $path "$path.bak.beforeQueryParams" -Force
$lines = Get-Content $path

$idx = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match "fetch\('/api/library/purchase/' \+ purchaseId \+ '/verify'\)") { $idx = $i; break }
}
if ($idx -lt 0) { Write-Host "FAILED: fetch line not found" -ForegroundColor Red; exit 1 }

Write-Host "Found at L$($idx+1): $($lines[$idx].Trim())" -ForegroundColor Cyan

$newFetch = @(
    "    var _su = new URLSearchParams(window.location.search);",
    "    var _shortUrl = _su.get('short_url') || '';",
    "    var _payRef = _su.get('payment_reference') || '';",
    "    var _verifyUrl = '/api/library/purchase/' + purchaseId + '/verify';",
    "    if (_shortUrl || _payRef) {",
    "      var _q = [];",
    "      if (_shortUrl) _q.push('short_url=' + encodeURIComponent(_shortUrl));",
    "      if (_payRef) _q.push('payment_reference=' + encodeURIComponent(_payRef));",
    "      _verifyUrl += '?' + _q.join('&');",
    "    }",
    "    var res = await fetch(_verifyUrl);"
)

$newLines = $lines[0..($idx-1)] + $newFetch + $lines[($idx+1)..($lines.Count-1)]
Set-Content -Path $path -Value ($newLines -join "`r`n") -Encoding UTF8 -NoNewline
node --check $path
if ($LASTEXITCODE -ne 0) { Copy-Item "$path.bak.beforeQueryParams" $path -Force; Write-Host "FAILED syntax, restored" -ForegroundColor Red; exit 1 }
Write-Host "✅ app.js: verify fetch passes query params" -ForegroundColor Green
