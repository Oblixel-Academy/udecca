$ErrorActionPreference = "Continue"
$out = "C:\Users\Admin\Documents\Oblixel-Academy-\webhook-diag.txt"
"=== 1. ENV VARIABLE NAMES ===" | Out-File $out -Encoding UTF8
if (Test-Path ".env") { Get-Content ".env" | ForEach-Object { ($_ -split "=")[0] } | Out-File $out -Append -Encoding UTF8 } else { "no .env file" | Out-File $out -Append -Encoding UTF8 }

"" | Out-File $out -Append -Encoding UTF8
"=== 2. FILES CONTAINING linkwa/webhook ===" | Out-File $out -Append -Encoding UTF8
Get-ChildItem -Recurse -Filter "*.js" -Exclude "node_modules" | Select-String -Pattern "linkwa|webhook" -List | Select-Object -ExpandProperty Path | Out-File $out -Append -Encoding UTF8

"" | Out-File $out -Append -Encoding UTF8
"=== 3. express.json CONFIG ===" | Out-File $out -Append -Encoding UTF8
Get-ChildItem -Recurse -Filter "*.js" -Exclude "node_modules" | Select-String -Pattern "express\.json|rawBody|verify:" | ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $out -Append -Encoding UTF8

"" | Out-File $out -Append -Encoding UTF8
"=== 4. SIGNATURE VERIFICATION CODE ===" | Out-File $out -Append -Encoding UTF8
Get-ChildItem -Recurse -Filter "*.js" -Exclude "node_modules" | Select-String -Pattern "Invalid signature|createHmac|x-linkwa|x-webhook|hmac|webhook.*secret|secret.*webhook" | ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" } | Out-File $out -Append -Encoding UTF8

"" | Out-File $out -Append -Encoding UTF8
"=== 5. WEBHOOK ROUTE FILE (full) ===" | Out-File $out -Append -Encoding UTF8
$webhookFiles = Get-ChildItem -Recurse -Filter "*.js" -Exclude "node_modules" | Select-String -Pattern "linkwa.*webhook|webhook.*linkwa" -List | Select-Object -ExpandProperty Path
foreach ($f in $webhookFiles) {
    "--- FILE: $f ---" | Out-File $out -Append -Encoding UTF8
    Get-Content $f -Raw | Out-File $out -Append -Encoding UTF8
    "" | Out-File $out -Append -Encoding UTF8
}

"" | Out-File $out -Append -Encoding UTF8
"=== 6. PAYMENTS ROUTE FILE (if exists) ===" | Out-File $out -Append -Encoding UTF8
if (Test-Path "routes\payments.js") { Get-Content "routes\payments.js" -Raw | Out-File $out -Append -Encoding UTF8 } else { "routes\payments.js not found" | Out-File $out -Append -Encoding UTF8 }

"" | Out-File $out -Append -Encoding UTF8
"=== 7. SERVER.JS / APP.JS ENTRY POINT ===" | Out-File $out -Append -Encoding UTF8
$entry = @("server.js", "app.js", "index.js") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($entry) { "--- FILE: $entry ---" | Out-File $out -Append -Encoding UTF8; Get-Content $entry -Raw | Out-File $out -Append -Encoding UTF8 } else { "no entry file found" | Out-File $out -Append -Encoding UTF8 }

Write-Host "✅ Saved to: $out" -ForegroundColor Green
Write-Host "Run: Get-Content C:\Users\Admin\Documents\Oblixel-Academy-\webhook-diag.txt -Raw | Set-Clipboard" -ForegroundColor Cyan
