const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
let changes = [];

// 1. Put INSTANT shell back into <main> - this paints BEFORE JS loads, so NO blank
// Logged-out sees landing hero instantly, logged-in sees dark dashboard shell instantly
// JS will replace it with real page, same look so no flash
if (html.includes('<main id="app-root" class="min-h-screen"></main>')) {
  let shell = `<main id="app-root" class="min-h-screen">
  <div id="instantShell">
    <style>
      #instantShell{animation:fadeIn .2s ease}
      @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      .inst-skel{background:linear-gradient(90deg,#E5E7EB 25%,#F3F4F6 50%,#E5E7EB 75%);background-size:200% 100%;animation:instShimmer 1.2s infinite;border-radius:12px}
      @keyframes instShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
      .inst-card{background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden}
    </style>
    <!-- INSTANT HERO - same as real landing, paints instantly -->
    <section style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);border-radius:24px;margin:0 16px 40px;padding:60px 24px;">
      <p style="color:#22d3ee;text-transform:uppercase;letter-spacing:6px;font-size:14px;margin-bottom:20px;">Future Of Professional Certification</p>
      <h1 style="color:#fff;font-size:48px;font-weight:900;line-height:1.1;margin:0 0 16px;">Build Your <span style="background:linear-gradient(90deg,#7c3aed,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Global Skills</span></h1>
      <p style="color:#e2e8f0;font-size:16px;margin:0 0 24px;max-width:600px;">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>
      <div style="display:flex;gap:12px;"><div style="background:linear-gradient(90deg,#7c3aed,#06b6d4);padding:12px 24px;border-radius:12px;color:#fff;font-weight:700;font-size:14px;">Start Learning</div><div style="background:#fff;padding:12px 24px;border-radius:12px;color:#1C1D1F;font-weight:700;font-size:14px;">Explore</div></div>
    </section>
    <!-- INSTANT SKELETON CARDS - lazy loading while courses fetch -->
    <div style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
      <div style="text-align:center;margin-bottom:24px;"><div style="font-size:28px;font-weight:800;color:#1C1D1F;">Featured <span style="color:#7c3aed;">Certifications</span></div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">
        <div class="inst-card"><div class="inst-skel" style="height:180px;border-radius:0;"></div><div style="padding:20px;"><div class="inst-skel" style="height:20px;margin-bottom:12px;"></div><div class="inst-skel" style="height:14px;width:70%;"></div></div></div>
        <div class="inst-card"><div class="inst-skel" style="height:180px;border-radius:0;"></div><div style="padding:20px;"><div class="inst-skel" style="height:20px;margin-bottom:12px;"></div><div class="inst-skel" style="height:14px;width:70%;"></div></div></div>
        <div class="inst-card"><div class="inst-skel" style="height:180px;border-radius:0;"></div><div style="padding:20px;"><div class="inst-skel" style="height:20px;margin-bottom:12px;"></div><div class="inst-skel" style="height:14px;width:70%;"></div></div></div>
      </div>
    </div>
  </div>
  <script>
    // If logged in, swap instant shell to dark dashboard shell instantly - still NO blank
    try {
      if (localStorage.getItem('auth_token')) {
        var s = document.getElementById('instantShell');
        if (s) s.innerHTML = '<div style="min-height:80vh;background:#0f172a;border-radius:16px;margin:0 16px;padding:32px;"><div style="height:28px;width:220px;background:rgba(255,255,255,0.1);border-radius:8px;margin-bottom:16px;"></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;"><div style="height:180px;background:rgba(255,255,255,0.06);border-radius:16px;"></div><div style="height:180px;background:rgba(255,255,255,0.06);border-radius:16px;"></div><div style="height:180px;background:rgba(255,255,255,0.06);border-radius:16px;"></div></div></div>';
        document.documentElement.style.background = '#0f172a';
      }
    } catch(e){}
  </script>
</main>`;
  html = html.replace('<main id="app-root" class="min-h-screen"></main>', shell);
  changes.push('instant shell added to index.html');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('PATCHED:');
changes.forEach(c => console.log(' - ' + c));
