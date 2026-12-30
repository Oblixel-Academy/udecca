// Validates + sanitizes the DeepSeek teaching response.
// Guarantees the frontend never receives scripts, handlers, or bad shapes.

const TEMPLATES = ['network_topology','tcp_handshake','osi_layers','dns_flow','subnet_mask'];
const NODE_TARGETS = ['client','server','switch'];

function stripUnsafeSvg(markup) {
  if (typeof markup !== 'string') return null;
  // remove script/foreignObject and on* handlers, external hrefs
  let s = markup
    .replace(/<\s*script[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*foreignObject[\s\S]*?<\s*\/\s*foreignObject\s*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/\s(href|xlink:href)\s*=\s*"(?!#)[^"]*"/gi, '');
  if (!/^\s*<svg[\s>]/i.test(s)) return null;
  return s.slice(0, 20000); // cap size
}

function cleanVisual(v) {
  if (!v || typeof v !== 'object' || typeof v.type !== 'string') return null;
  const out = { type: v.type };
  switch (v.type) {
    case 'scenario':
      out.heading = String(v.heading || 'Imagine this…').slice(0, 200);
      out.body = String(v.body || '').slice(0, 2000);
      return out.body ? out : null;
    case 'steps':
      out.items = Array.isArray(v.items) ? v.items.slice(0, 12).map(x => String(x).slice(0, 500)) : [];
      if (v.caption) out.caption = String(v.caption).slice(0, 300);
      return out.items.length ? out : null;
    case 'svg':
      if (v.template && TEMPLATES.includes(v.template)) { out.template = v.template; if (v.caption) out.caption = String(v.caption).slice(0,300); return out; }
      if (v.markup) { const m = stripUnsafeSvg(v.markup); if (m) { out.markup = m; if (v.caption) out.caption = String(v.caption).slice(0,300); return out; } }
      return null;
    case 'image':
      if (v.url && /^https?:\/\//i.test(v.url)) { out.url = v.url; if (v.caption) out.caption = String(v.caption).slice(0,300); return out; }
      if (v.query) { out.query = String(v.query).slice(0,120); if (v.caption) out.caption = String(v.caption).slice(0,300); return out; }
      return null;
    case 'drawing':
      out.paths = Array.isArray(v.paths) ? v.paths.slice(0, 40).map(p => String(p).slice(0, 2000)) : (v.path ? [String(v.path)] : []);
      out.width = Number(v.width) || 720; out.height = Number(v.height) || 390;
      if (v.caption) out.caption = String(v.caption).slice(0,300);
      return out.paths.length ? out : null;
    case 'highlight':
      out.target = NODE_TARGETS.includes(v.target) ? v.target : 'switch';
      return out;
    case 'animate_packet':
      out.from = NODE_TARGETS.includes(v.from) ? v.from : 'client';
      out.to = NODE_TARGETS.includes(v.to) ? v.to : 'switch';
      if (v.label) out.label = String(v.label).slice(0,60);
      if (v.color && /^#[0-9a-f]{3,8}$/i.test(v.color)) out.color = v.color;
      return out;
    case 'code':
      out.filename = String(v.filename || 'main.py').slice(0, 80);
      out.code = String(v.code || '').slice(0, 4000);
      if (v.output) out.output = String(v.output).slice(0, 1000);
      if (v.caption) out.caption = String(v.caption).slice(0, 300);
      return out.code ? out : null;
    case 'text':
      out.heading = String(v.heading || '').slice(0,200);
      out.body = String(v.body || '').slice(0,2000);
      return out;
    case 'clear':
      return out;
    default:
      return null;
  }
}

function validateTeachResponse(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const stage = typeof obj.stage === 'string' ? obj.stage : 'teaching';

  let segments = [];
  if (Array.isArray(obj.segments)) {
    segments = obj.segments.slice(0, 8).map(seg => {
      if (!seg || typeof seg !== 'object') return null;
      const visuals = Array.isArray(seg.visuals) ? seg.visuals.map(cleanVisual).filter(Boolean) : [];
      const out = { speech: String(seg.speech || '').slice(0, 4000), visuals };
      if (seg.ask === true) out.ask = true;
      if (seg.timer) out.timer = Math.min(30, Math.max(5, Number(seg.timer) || 10));
      return (out.speech || visuals.length) ? out : null;
    }).filter(Boolean);
  }

  // Backward compat: old single-speech shape
  if (!segments.length && typeof obj.speech === 'string') {
    const visuals = Array.isArray(obj.visuals) ? obj.visuals.map(cleanVisual).filter(Boolean) : [];
    segments = [{ speech: String(obj.speech).slice(0, 4000), visuals }];
    if (obj.question) segments.push({ speech: String(obj.question).slice(0,1000), ask: true, visuals: [{ type:'text', heading:'Your turn', body:String(obj.question).slice(0,1000) }] });
  }

  if (!segments.length) return null;
  return { stage, segments };
}

module.exports = { validateTeachResponse, cleanVisual, stripUnsafeSvg, TEMPLATES, NODE_TARGETS };
