$ErrorActionPreference = "Continue"
Write-Host "`n=== 1. What fields does Linkwa payment-link return? ===" -ForegroundColor Cyan
Write-Host "Testing GET /payment-links/:shortUrl against Linkwa..."
$testScript = @"
const axios = require('axios');
require('dotenv').config();
const BASE_URL = process.env.LINKWA_BASE_URL || 'https://linkwa.co.zw/api/v1/third-party';
const auth = { Authorization: 'Bearer ' + process.env.LINKWA_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' };
(async () => {
  try {
    const listRes = await axios.get(BASE_URL + '/payment-links', { headers: auth, timeout: 15000 });
    const links = listRes.data?.data || listRes.data?.payment_links || listRes.data || [];
    console.log('List response keys:', Object.keys(listRes.data || {}));
    console.log('Number of links:', Array.isArray(links) ? links.length : 'not an array');
    if (Array.isArray(links) && links.length > 0) {
      console.log('First link sample:');
      console.log(JSON.stringify(links[0], null, 2).substring(0, 800));
      const shortUrl = links[0].short_url || links[0].shortUrl;
      if (shortUrl) {
        console.log('\n--- Testing GET /payment-links/' + shortUrl + ' ---');
        try {
          const detailRes = await axios.get(BASE_URL + '/payment-links/' + shortUrl, { headers: auth, timeout: 15000 });
          console.log('Detail status:', detailRes.status);
          console.log('Detail response:');
          console.log(JSON.stringify(detailRes.data, null, 2).substring(0, 1500));
        } catch (e) {
          console.log('Detail request failed:', e.response?.status, e.response?.data || e.message);
        }
      }
    }
  } catch (e) {
    console.log('List request failed:', e.response?.status, e.response?.data || e.message);
  }
})();
"@
$testScript | Set-Content -Path "test-linkwa.ps1" -Encoding UTF8
node test-linkwa.ps1
Remove-Item "test-linkwa.ps1" -Force
Write-Host "`n=== DONE ===" -ForegroundColor Green
