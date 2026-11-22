const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace whole instantShell with full scrollable layout
let start = html.indexOf('<div id="instantShell">');
let end = html.indexOf('</main>', start);
if (start === -1) { console.log('instantShell not found'); process.exit(1); }

let shell = `<div id="instantShell" style="background:#fff;">
  <style>#instantShell{animation:fadeIn .2s ease}@keyframes fadeIn{from{opacity:0}to{opacity:1}}</style>

  <!-- HERO - real, same as landing -->
  <section style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);border-radius:24px;margin:0 16px 40px;padding:60px 24px;">
    <p style="color:#22d3ee;text-transform:uppercase;letter-spacing:6px;font-size:14px;margin-bottom:20px;">Future Of Professional Certification</p>
    <h1 style="color:#fff;font-size:48px;font-weight:900;line-height:1.1;margin:0 0 16px;">Build Your <span style="background:linear-gradient(90deg,#7c3aed,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Global Skills</span></h1>
    <p style="color:#e2e8f0;font-size:16px;margin:0 0 24px;max-width:600px;">Enterprise-level certification platform. Join 42,000+ successful professionals with 25+ certifications</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;"><div style="background:linear-gradient(90deg,#7c3aed,#06b6d4);padding:12px 24px;border-radius:12px;color:#fff;font-weight:700;font-size:14px;">Start Learning</div><div style="background:#fff;padding:12px 24px;border-radius:12px;color:#1C1D1F;font-weight:700;font-size:14px;">Explore</div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;max-width:600px;margin-top:32px;"><div><div style="color:#22d3ee;font-size:28px;font-weight:900;">42,000+</div><div style="color:#94a3b8;font-size:13px;">Students</div></div><div><div style="color:#22d3ee;font-size:28px;font-weight:900;">200+</div><div style="color:#94a3b8;font-size:13px;">Certifications</div></div><div><div style="color:#22d3ee;font-size:28px;font-weight:900;">98%</div><div style="color:#94a3b8;font-size:13px;">Success</div></div><div><div style="color:#22d3ee;font-size:28px;font-weight:900;">40+</div><div style="color:#94a3b8;font-size:13px;">Countries</div></div></div>
  </section>

  <!-- CATEGORIES - real names -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <h2 style="font-size:28px;font-weight:900;color:#1e293b;margin:0 0 8px;">Explore by category</h2>
    <p style="color:#64748b;margin:0 0 20px;">Find the certification path that matches your career goals</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">🤖 AI & Machine Learning</div><div style="color:#64748b;font-size:13px;margin-top:4px;">LLMs, neural networks, deep learning</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">📜 IT Certifications</div><div style="color:#64748b;font-size:13px;margin-top:4px;">CompTIA, 【entity-Cisco¦canonical_name=Cisco】, 【entity-Microsoft¦canonical_name=Microsoft】, 【entity-AWS¦canonical_name=AWS】</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">☁️ Cloud Computing</div><div style="color:#64748b;font-size:13px;margin-top:4px;">【entity-AWS¦canonical_name=AWS】, 【entity-Azure¦canonical_name=Azure】, 【entity-GCP¦canonical_name=GCP】, Kubernetes</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">🛡️ Cybersecurity</div><div style="color:#64748b;font-size:13px;margin-top:4px;">SOC, threat detection, ethical hacking</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">💻 Web Development</div><div style="color:#64748b;font-size:13px;margin-top:4px;">HTML, CSS, JS, React, Node.js</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="font-weight:800;color:#1e293b;">📊 Project Management</div><div style="color:#64748b;font-size:13px;margin-top:4px;">PMP, Agile, Scrum, PRINCE2</div><div style="color:#7c3aed;font-size:13px;font-weight:700;margin-top:10px;">Explore →</div></div>
    </div>
  </section>

  <!-- WHY US -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <div style="background:#0f172a;border-radius:24px;padding:32px;">
      <h2 style="color:#fff;font-size:28px;font-weight:900;margin:0 0 12px;line-height:1.2;">Reimagine your career<br>in the AI era</h2>
      <p style="color:#cbd5e1;margin:0 0 16px;">Future-proof your skills with obliXel Academy. Get certified in weeks, not months. Learn from industry experts and practice with real-world labs.</p>
      <div style="color:#e2e8f0;display:grid;gap:8px;">✅ Learn AI and emerging tech<br>✅ Prep for industry certifications<br>✅ Practice with hands-on labs<br>✅ Advance your career</div>
      <div style="color:#a855f7;font-weight:700;margin-top:16px;">Explore Certifications →</div>
      <div style="color:#94a3b8;font-size:13px;margin-top:8px;">Starting at $15 per certification</div>
    </div>
  </section>

  <!-- FEATURED - real layout, solid cards (no shimmer) -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <h2 style="font-size:28px;font-weight:900;color:#1e293b;text-align:center;margin:0 0 8px;">Featured <span style="color:#7c3aed;">Certifications</span></h2>
    <p style="color:#64748b;text-align:center;margin:0 0 20px;">Industry-recognized credentials</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="height:180px;background:linear-gradient(135deg,#1e293b,#7c3aed);"></div><div style="padding:20px;"><div style="font-weight:800;color:#1e293b;">【entity-Cisco¦canonical_name=Cisco】 Network Professional</div><div style="color:#64748b;font-size:13px;margin-top:4px;">Routing, switching, wireless</div></div></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="height:180px;background:linear-gradient(135deg,#0f172a,#06b6d4);"></div><div style="padding:20px;"><div style="font-weight:800;color:#1e293b;">AI Professional</div><div style="color:#64748b;font-size:13px;margin-top:4px;">LLMs, ML, production models</div></div></div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;"><div style="height:180px;background:linear-gradient(135deg,#1e293b,#f59e0b);"></div><div style="padding:20px;"><div style="font-weight:800;color:#1e293b;">Cloud Professional</div><div style="color:#64748b;font-size:13px;margin-top:4px;">AWS, Azure, GCP</div></div></div>
    </div>
  </section>

  <!-- TESTIMONIALS -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <h2 style="font-size:26px;font-weight:900;color:#1e293b;text-align:center;margin:0 0 8px;">Join others transforming their careers</h2>
    <p style="color:#64748b;text-align:center;margin:0 0 20px;">Real students, real results</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="color:#1e293b;">“The NCP course changed my career. Landed a network engineer role within 6 weeks.”</div><div style="font-weight:700;color:#1e293b;margin-top:12px;">Cris M. — Network Engineer</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="color:#1e293b;">“Best $50 I ever spent. The hands-on labs made everything click.”</div><div style="font-weight:700;color:#1e293b;margin-top:12px;">John D. — IT Support</div></div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;"><div style="color:#1e293b;">“The AI certification opened doors I didn’t know existed.”</div><div style="font-weight:700;color:#1e293b;margin-top:12px;">Amina K. — ML Engineer</div></div>
    </div>
  </section>

  <!-- FINAL CTA -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <div style="background:linear-gradient(90deg,#7c3aed,#06b6d4);border-radius:24px;padding:32px;text-align:center;"><h2 style="color:#fff;font-size:26px;font-weight:900;margin:0 0 8px;">Ready to transform your career?</h2><p style="color:#fff;margin:0 0 16px;">Join 42,000+ learners already building their future with obliXel Academy</p><div style="display:inline-block;background:#fff;color:#1e293b;padding:12px 24px;border-radius:12px;font-weight:800;">Start Learning Free →</div></div>
  </section>

  <!-- LIBRARY -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;">
    <h2 style="font-size:26px;font-weight:900;color:#1e293b;text-align:center;margin:0 0 8px;">📚 The obliXel Library</h2>
    <p style="color:#64748b;text-align:center;margin:0 0 20px;">Read exclusive guides, books, and resources.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;">
      <div style="background:#0f172a;border-radius:16px;padding:20px;"><div style="color:#a855f7;font-size:12px;font-weight:700;">📚 BOOK</div><div style="color:#fff;font-weight:800;margin-top:8px;">Career Playbook</div><div style="color:#94a3b8;font-size:12px;">By obliXel</div></div>
      <div style="background:#0f172a;border-radius:16px;padding:20px;"><div style="color:#a855f7;font-size:12px;font-weight:700;">📄 PDF</div><div style="color:#fff;font-weight:800;margin-top:8px;">AI Guide 2026</div><div style="color:#94a3b8;font-size:12px;">By obliXel</div></div>
      <div style="background:#0f172a;border-radius:16px;padding:20px;"><div style="color:#a855f7;font-size:12px;font-weight:700;">📘 TEMPLATE</div><div style="color:#fff;font-weight:800;margin-top:8px;">CV Template</div><div style="color:#94a3b8;font-size:12px;">By obliXel</div></div>
    </div>
  </section>

  <!-- TRUSTED -->
  <section style="max-width:1280px;margin:0 auto;padding:0 16px 40px;text-align:center;">
    <h2 style="font-size:24px;font-weight:900;color:#1e293b;margin:0 0 8px;">Trusted by 17,000+ companies worldwide</h2>
    <p style="color:#64748b;margin:0 0 16px;">Google · AWS · Microsoft · Cisco · Oracle · IBM · Harvard · MIT · Stanford</p>
    <div style="color:#7c3aed;font-weight:700;">Try obliXel for Business →</div>
  </section>

  <footer style="border-top:1px solid #e2e8f0;padding:24px;text-align:center;color:#64748b;font-size:13px;">© 2026 obliXel Academy — The future of professional certification</footer>
</div>
  <script>
    try { if (localStorage.getItem('auth_token')) { document.documentElement.style.background = '#0f172a'; } } catch(e){}
  </script>
`;

html = html.slice(0, start) + shell + html.slice(end);
fs.writeFileSync('index.html', html, 'utf8');
console.log('instantShell replaced with full scrollable layout, no shimmer');
console.log('leftover inst-skel?', html.includes('inst-skel') ? 'STILL THERE' : 'GONE');
