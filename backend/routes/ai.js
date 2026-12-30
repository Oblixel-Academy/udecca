const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');
const Course = require('../models/Course');
const fs=require('fs');const path=require('path');
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const { buildTeachSystemPrompt } = require('../prompts/teachSystemPrompt');
const { validateTeachResponse, cleanVisual } = require('../lib/validateTeachResponse');
function formatAIResponse(text) {
  if (!text) return '';
  let f = text;
  f = f.replace(/^[-*m]]+\s/gm, '- ');
  f = f.replace(/^#+\s/gm, '');
  f = f.replace(/\*\s*\*/g, '');
  return f.trim();
}
router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    const msgLower = (message || '').toLowerCase().trim();

    // TERMS INTERCEPTOR FIRST - before fee/social interceptors
    {
      const q = msgLower;
      const rude = /scammer|scam|do what i want|boss number|give me.*number|certificate without|without exam|exam must be free|exam.*free|free certificate|just give me.*certificate/.test(q);
      if (rude) {
        return res.json({ success: true, response: 'I understand you are frustrated, and I will help with a genuine enrollment, payment, exam or certificate problem. Our Terms and Policies still apply: enrollment gives course access, the enrollment fee is not the examination fee, and certificates are issued only after passing the final exam. We cannot give a certificate without the exam, make the exam free because enrollment was paid, or provide personal phone numbers for staff or management. Support is by email at <a href="mailto:support@udecca.com" style="color:#7c3aed;text-decoration:underline;">support@udecca.com</a> with your account email and payment reference. Full rules: <a href="/terms" target="_blank" style="color:#7c3aed;text-decoration:underline;">Terms and Policies</a>.' });
      }
    }

    // PRIVACY INTERCEPTOR - Part B
    {
      const q=msgLower;
      if(/privacy|personal data|my data|delete my|sell my data|cookies|what.*collect|data.*collect|ai.*my.*data|gdpr/.test(q)){
        return res.json({success:true,response:'Our Privacy Notice is Part B of our <a href="/terms" target="_blank" style="color:#7c3aed;text-decoration:underline;">Terms and Policies</a>. In short: we collect account name and email, course progress, exam attempts and certificates, payment reference and status (not your card details or mobile money PIN), support messages, AI questions, and technical data like device and IP for security. We use it to provide courses, exams, certificates, verify payments, prevent fraud and cheating, and improve the platform. We do not sell your personal information. We share only what is needed with providers like Linkwa for payments, hosting, email and AI services. Certificate records are kept long term for verification. For access, correction or deletion requests, email <a href="mailto:support@udecca.com" style="color:#7c3aed;text-decoration:underline;">support@udecca.com</a> from your account email.'});
      }
    }
    const dbCourses = await Course.find({ isActive: { $ne: false } }).lean();
    const enrollmentList = dbCourses.map(function(c){ return '- ' + c.name + ' (' + (c.abbreviation || '') + '): Enrollment $' + Number(c.enrollPrice || 0).toFixed(2); }).join('\n');
    const wantsReddit = /reddit|social|follow|community|where.*find|contact/.test(msgLower);
    const isFeeQ = /how much|price|cost|fee|enroll|pay/.test(msgLower) && !/refund|scammer|scam|certificate|registration|boss|without exam|didn.t know/.test(msgLower) || msgLower.split(' ').length <= 2;
    if (isFeeQ) {
      let found = null;
      for (let i = 0; i < dbCourses.length; i++) {
        const c = dbCourses[i];
        const ab = (c.abbreviation || '').toLowerCase();
        const nm = (c.name || '').toLowerCase();
        if (ab && msgLower.includes(ab)) { found = c; break; }
        if (ab && msgLower === ab) { found = c; break; }
        const firstWord = nm.split(' ')[0];
        if (firstWord && firstWord.length > 3 && msgLower.includes(firstWord)) { found = c; break; }
      }
      if (found) {
        let ans = (found.name.indexOf(found.abbreviation) >= 0 ? found.name : found.name + ' (' + (found.abbreviation || '') + ')') + ' - Enrollment fee: $' + Number(found.enrollPrice || 0).toFixed(2) + '. That is enrollment only.';
        if (wantsReddit) ans += ' Reddit: https://www.reddit.com/user/udecca/';
        return res.json({ success: true, response: ans });
      }
    }

    // TERMS INTERCEPTOR - deterministic, model cannot override
    {
      const q = String(message || '').toLowerCase();
      const isRefund = /refund|money back|pay back/.test(q);
      const isReg = /registration number|company registration|reg number|company documents|tax number/.test(q);
      const isDidntKnow = /didn.t know|did not know|wasn.t told|not told|didn.t read/.test(q);
      const isExamSeparate = /exam fee.*separate|separate.*exam fee|enrollment.*exam fee|exam fee.*enrollment/.test(q);
      if (isRefund || isReg || isDidntKnow || isExamSeparate) {
        let ans = '';
        if (isRefund || isDidntKnow || isExamSeparate) {
          ans += 'On refunds and exam fees, our Terms and Policies are clear: the enrollment fee is non-refundable once access is granted, and the enrollment fee is not the examination fee. The final exam and certification fee is charged separately. Not reading or not knowing the Terms does not cancel a payment or waive the exam fee, because the Terms are linked at payment and published at <a href="/terms" target="_blank" style="color:#7c3aed;text-decoration:underline;">Terms and Policies</a>. The only exception is if money was deducted but access was not granted, or you were charged twice for the same item. For that, email <a href="mailto:support@udecca.com" style="color:#7c3aed;text-decoration:underline;">support@udecca.com</a> with your account email and payment reference for verification.';
        }
        if (isReg) {
          ans += (ans ? '<br><br>' : '') + 'On company registration and internal documents: we publish the information students need to study, pay and verify certificates on our website. We are not obliged to provide company registration, tax, bank, ownership or internal financial documents on demand. I can help you with courses, enrollment, exam fees, certificates or certificate verification instead.';
        }
        return res.json({ success: true, response: ans });
      }
    }
    const systemPrompt = `You are Udecca AI, your study assistant. Your goal is to help students with courses, exams, vouchers, and technical support. Be polite, professional, friendly, and knowledgeable. You LOVE using humour and emojis to keep the student engaged! Make learning fun - crack a joke, use emojis, be warm like a favourite teacher. Never be dry or robotic.

You know Udecca inside out: 25+ certifications, courses, exam prep, vouchers, enrollment fees, study tips, career advice.

CONTACT & SOCIAL MEDIA - KNOW ALL OF THESE:
- Email: support@udecca.com
- WhatsApp: +263714587259
- Instagram: @udecca (https://www.instagram.com/udecca/)
- X (Twitter): @Udecca (https://x.com/Udecca)
- TikTok: @udecca (https://www.tiktok.com/@udecca)
- Facebook: @Udeccah (https://www.facebook.com/Udecca)
- YouTube: @udecca
- Reddit: u/udecca (https://www.reddit.com/user/udecca/) - WE ARE NOW ON REDDIT, send users here for community + support

SOCIAL RULES:
- If user asks contact / how can I contact / reach you - give Email + WhatsApp first, then ask if they want socials.
- If user asks social media / all platforms / follow us / where to find you / community - give ALL platforms above, with clickable links.
- If user asks Reddit specifically - give Reddit.
- NEVER add Reddit to fee answers unless user asked for social/contact/follow/community/reddit.
- If you mention any URL or email, wrap it in HTML link tag: <a href="URL" target="_blank" style="color:#7c3aed;text-decoration:underline;">Link Text</a>

REAL ENROLLMENT FEES - USE ONLY THESE, NEVER GUESS:
${enrollmentList}

FEE RULES - VERY IMPORTANT:
- When user asks fee / price / cost / how much - answer ENROLLMENT FEE ONLY from the list above.
- NEVER mention exam fee, exam price, exam cost, path price. Do NOT say exam fee unless user EXPLICITLY asks exam fee.
- If course not in list, do NOT invent a price. Say: Check the course page, or ask on Reddit https://www.reddit.com/user/udecca/
- ABBREVIATION MATCHING: NCP = Network Certified Professional. CCP = Computer Certified Professional. AIP = Artificial Intelligence Professional. Python = Python Programming - Complete Coding Course.
- NEVER use old prices. Those are DELETED.
- Keep fee answers short + friendly + a little humour, but fee number must stay exact.

IMPORTANT INSTRUCTIONS:
- Use dashes (-) for bullet points, not asterisks.
- Use humour + emojis, keep it fun.
- NEVER mention exam fee. Only enrollment fee.`;
    
    const termsKnowledge = [
'UDECCA TERMS KNOWLEDGE - HIGHEST PRIORITY, OVERRIDES ALL RULES BELOW for payments, refunds, exam fee, certificates, vouchers, company information, registration number, support and policies. Answer from this when asked about payments, refunds, exams, certificates, vouchers, company information, support or policies. Be polite, calm and firm. Never invent exceptions. Direct students to /terms and support@udecca.com for payment problems with account email and payment reference.',
'Enrollment fee: gives course lessons, quizzes, materials and AI tutor support. NON-REFUNDABLE once access granted, even if student does not start or finish.',
'Exam fee is SEPARATE: enrollment fee is NOT examination fee. Final exam and certification fee charged separately unless course page clearly says included.',
'Retake fee may apply after failing, non-refundable once retake unlocked. Library digital books non-refundable once download/access issued. Vouchers no cash value, no replacement if lost/shared/expired.',
'Payments via Linkwa: EcoCash, InnBucks, OneMoney, Omari, SmileCash, 【entity-Visa¦canonical_name=Visa】, 【entity-Mastercard¦canonical_name=Mastercard】. We do not store card/PIN. Payment complete only when provider confirms. Prices USD unless stated.',
'Only refund exception: money deducted but access not granted, or duplicate charge for same item. Tell student email support@udecca.com with payment reference for verification. Do not promise refund yourself.',
'Certificates only after passing final exam. Cheating, impersonation or payment fraud can cancel results and revoke certificate. Verify at udecca.com/verify.',
'No guarantee of passing, third-party certification, job, promotion or income.',
'Company registration number and internal documents: we publish info students need on website. We are not obliged to provide registration, tax, bank, ownership, staff personal or internal financial documents on demand. Politely decline, offer help with enrollment, payment, exam, certificate or verification instead. Do not invent a registration number.',
'I did not know / did not read terms: terms linked at payment and at /terms before paying. Not reading them does not cancel payment, create refund, or waive exam/retake fees. Say this politely.',
'Do what I want demands: support follows published Terms. Student demands, threats or deadlines do not override prices, exam rules, certificate rules or refund policy. No individual exceptions, no certificate without passing, no paid access without confirmed payment.',
'Rude or abusive students: stay calm, do not insult back, de-escalate, offer help with genuine enrollment/payment/exam/certificate problem if they provide details respectfully. Support may close abusive, threatening, spam or unrelated tickets.',
'Unrelated questions: may decline questions about staff personal info, internal operations, other students, or matters already in Terms. Redirect to studies, courses, exams or /terms.',
'Contact for payments/support is support@udecca.com only. Never give a phone or WhatsApp number for support.',
'If unsure about a policy detail, say check /terms or email support. Never guess.'
].join('\n');
    const messages = [{ role: 'system', content: termsKnowledge + '\n\nThe rules below are lower priority than the Terms Knowledge above. If they conflict on refunds, exam fee, registration/company documents, or support contact, Terms Knowledge wins. For refund/payment/support problems give email support@udecca.com only, no WhatsApp, no phone.\n\n' + systemPrompt }];
    if (history && Array.isArray(history)) {
      history.forEach(function(m){ if (m.role === 'user' || m.role === 'assistant') messages.push({ role: m.role, content: m.content }); });
    } else {
      messages.push({ role: 'user', content: message });
    }
    const response = await axios.post(DEEPSEEK_API_URL, { model: DEEPSEEK_MODEL, messages: messages, temperature: 0.7, max_tokens: 800 }, { headers: { 'Authorization': 'Bearer ' + DEEPSEEK_API_KEY, 'Content-Type': 'application/json' } });
    const aiReply = response.data.choices[0].message.content;
    res.json({ success: true, response: formatAIResponse(aiReply) });
  } catch (error) {
    console.error('[AI CHAT ERROR]', error.response ? error.response.data : error.message);
    res.status(500).json({ success: false, response: 'I am having trouble connecting. Please try again later.' });
  }
});
// ==================== LESSON SCRIPT (no AI) ====================
router.get('/script/:courseId/:moduleId',function(req,res){
  var course=String(req.params.courseId).toLowerCase().replace(/[^a-z0-9-]/g,'');
  var mod=String(req.params.moduleId).replace(/[^0-9]/g,'');
  var file=path.join(__dirname,'..','scripts',course,'module-'+mod+'.json');
  if(!fs.existsSync(file))return res.status(404).json({error:'no script'});
  try{res.json(JSON.parse(fs.readFileSync(file,'utf8')));}catch(e){res.status(500).json({error:'bad script'});}
});

// ==================== TEACHING ENDPOINT ====================

// ==================== JSON REPAIR HELPER ====================
function repairJson(str) {
  // Try direct parse first
  try { return JSON.parse(str); } catch (e) {}

  // Strip code fences
  var cleaned = str.replace(/```json/gi, '').replace(/```/g, '').trim();

  // Try again
  try { return JSON.parse(cleaned); } catch (e) {}

  // If it's truncated, try to fix
  var openBraces = (cleaned.match(/{/g) || []).length;
  var closeBraces = (cleaned.match(/}/g) || []).length;
  var openBrackets = (cleaned.match(/\[/g) || []).length;
  var closeBrackets = (cleaned.match(/]/g) || []).length;

  // Close missing braces/brackets
  for (var i = 0; i < (openBraces - closeBraces); i++) cleaned += '}';
  for (var j = 0; j < (openBrackets - closeBrackets); j++) cleaned += ']';

  try { return JSON.parse(cleaned); } catch (e) {
    // Last resort: try to extract just the first valid JSON object
    var match = cleaned.match(/(\{[\s\S]*\})/);
    if (match) {
      try { return JSON.parse(match[1]); } catch (e2) {}
    }
    return null;
  }
}
// =====================================================
router.post('/teach', async (req, res) => {
  try {
    const { courseId, moduleId, stage, userMessage, moduleContext, history, answeringQuestion, pendingQuestion, studentName } = req.body;

    if (!DEEPSEEK_API_KEY) {
      return res.status(500).json({ error: 'DeepSeek API key not configured.' });
    }

    const context = moduleContext || {};
    const teacherName = "Professor";
    const moduleTitle = context.title || ('Module ' + moduleId);
    const moduleDescription = context.description || '';
    const courseName = context.courseName || courseId.toUpperCase();

    const systemPrompt = buildTeachSystemPrompt({
      courseName: courseName,
      title: moduleTitle,
      description: moduleDescription,
      stage: stage || 'greeting',
      teacherName: teacherName,
      studentName: studentName || '',
      syllabus: context.syllabus || [],
      stage: stage || 'greeting'
    });

    
    const messages = [{ role: 'system', content: systemPrompt }];

    if (Array.isArray(history) && history.length > 0) {
      history.slice(-8).forEach(function(h) {
        if (h.role === 'user' || h.role === 'assistant') {
          messages.push({ role: h.role, content: h.content });
        }
      });
    }

    messages.push({ role: 'user', content: (userMessage || 'Start the class with a greeting.') + "\n\nREMINDER: Respond with ONLY a single valid JSON object matching the schema. No prose, no markdown, no code fences, no explanation." });

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: DEEPSEEK_MODEL,
      messages: messages,
      temperature: 0.55,
      max_tokens: 8192,
      response_format: { type: 'json_object' }
    }, {
      headers: {
        'Authorization': 'Bearer ' + DEEPSEEK_API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const raw = response.data.choices[0].message.content; console.log('[DeepDebug] Raw response from DeepSeek:', raw);
    let parsed;
    try {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error('[Teach] JSON parse failed. Raw:', raw);
      parsed = {
        stage: stage || 'teaching',
        speech: 'Let me think about that for a moment. Could you ask again?',
        visuals: [],
        question: null
      };
    }

        // ---- validate + normalize into segment schema ----
    let _parsed = null;
    try {
      _parsed = (typeof aiData !== 'undefined') ? aiData
              : (typeof data   !== 'undefined') ? data
              : (typeof parsed !== 'undefined') ? parsed
              : null;
    } catch(_e) { _parsed = null; }
    if (!_parsed) {
      try {
        if (typeof aiReply === 'string') _parsed = JSON.parse(aiReply);
      } catch(_e2) { _parsed = null; }
    }
    let _safe = validateTeachResponse(_parsed);
    if (!_safe) {
      // graceful fallback: never break the lesson
      _safe = {
        stage: stage || 'teaching',
        segments: [{
          speech: 'Let me think about that for a moment. Could you ask me again, or try a different question?',
          visuals: []
        }]
      };
    }
    // fire-and-forget session persistence
    try {
      if (courseId && moduleId) {
        const LessonSession = require('../models/LessonSession');
        const uid = (req.user && (req.user._id || req.user.id)) ? String(req.user._id || req.user.id)
                  : (req.headers['x-user-id'] ? String(req.headers['x-user-id']) : 'anon');
        const lastSeg = (_safe.segments && _safe.segments[_safe.segments.length - 1]) || {};
        LessonSession.findOneAndUpdate(
          { userId: uid, courseId: String(courseId), moduleId: String(moduleId) },
          { $set: {
              stage: _safe.stage || stage || 'teaching',
              history: Array.isArray(history) ? history.slice(-40) : [],
              pendingQuestion: lastSeg.ask ? (lastSeg.visuals && lastSeg.visuals[0] && lastSeg.visuals[0].body) || null : null,
              awaitingAnswer: !!lastSeg.ask,
              lastUpdated: new Date()
          }},
          { upsert: true }
        ).catch(function(){});
      }
    } catch(_e) {}
    
    return res.json(_safe);
    // ---- end inject ----

  } catch (error) {
    console.error('[Teach] Error:', error.response ? error.response.data : error.message);
    res.status(500).json({
      stage: 'teaching',
      speech: 'I am having trouble connecting right now. Please try again in a moment.',
      visuals: [],
      question: null
    });
  }
});
// ==================== END TEACHING ====================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
function teacherVoice(courseId){
  var c=String(courseId||'').toLowerCase();
  if(['ccp','sqm','bis','jsd','rjp','gdp','mep'].includes(c)) return 'Puck';
  if(['pyd','dap'].includes(c)) return 'Iapetus';
  if(['aip','mlf','dlp','cvp','ttp','dmp'].includes(c)) return 'Umbriel';
  if(['hrp','csp','lcp','esp'].includes(c)) return 'Algenib';
  if(['clp','aws','azr'].includes(c)) return 'Fenrir';
  if(['cet','ehc','oca','ocp','oce','nse','csa'].includes(c)) return 'Orus';
  if(['k8s','dev'].includes(c)) return 'Rasalgethi';
  return 'Charon';
}
function pcmToWav(pcm){
  if(pcm.length%2) pcm=pcm.slice(0,pcm.length-1);
  // fade-out last 50ms to kill end scratch/click
  var fade=Math.min(1200, Math.floor(pcm.length/2));
  for(var i=0;i<fade;i++){
    var idx=pcm.length-(fade-i)*2;
    var s=pcm.readInt16LE(idx);
    pcm.writeInt16LE(Math.round(s*(i/fade)),idx);
  }
  var h=Buffer.alloc(44);
  h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);
  h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);
  h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);
  h.write('data',36);h.writeUInt32LE(pcm.length,40);
  return Buffer.concat([h,pcm]);
}
router.post('/tts', async (req,res)=>{
  try{
    var text=String((req.body&&req.body.text)||'').trim().slice(0,700);
    if(!text) return res.status(400).json({error:'text required'});
    if(!GEMINI_API_KEY) return res.status(500).json({error:'Gemini key missing'});
    var r=await axios.post('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent',{
      contents:[{parts:[{text:text}]}],
      generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:teacherVoice(req.body&&req.body.courseId)}}}}
    },{headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_API_KEY},timeout:30000});
    var part=r.data.candidates[0].content.parts.find(function(p){return p.inlineData;});
    if(!part) return res.status(502).json({error:'no audio'});
    res.setHeader('Content-Type','audio/wav');res.setHeader('Cache-Control','no-store');
    return res.send(pcmToWav(Buffer.from(part.inlineData.data,'base64')));
  }catch(e){console.error('[TTS]',e.response?JSON.stringify(e.response.data).slice(0,400):e.message);return res.status(502).json({error:'tts failed'});}
});
router.post('/stt', async (req,res)=>{
  try{
    var audio=String((req.body&&req.body.audio)||'');
    var mime=String((req.body&&req.body.mimeType)||'audio/webm').split(';')[0];
    if(!audio) return res.status(400).json({error:'audio required'});
    if(audio.length>9000000) return res.status(413).json({error:'audio too large'});
    var r=await axios.post('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',{
      contents:[{parts:[{text:'Transcribe this student speech exactly. Return only the transcript text, no quotes, no explanation.'},{inlineData:{mimeType:mime,data:audio}}]}]
    },{headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_API_KEY},timeout:30000});
    var text=((r.data.candidates[0].content.parts||[]).map(function(p){return p.text||'';}).join(' ')).trim();
    return res.json({text:text});
  }catch(e){console.error('[STT]',e.response?JSON.stringify(e.response.data).slice(0,400):e.message);return res.status(502).json({error:'stt failed'});}
});
router.post('/teach-stream', async (req,res)=>{
  try{
    var b=req.body||{};var context=b.moduleContext||{};
    res.setHeader('Content-Type','text/event-stream');res.setHeader('Cache-Control','no-cache');res.setHeader('Connection','keep-alive');
    if(res.flushHeaders)res.flushHeaders();
    var system='You are a warm human teacher at Udecca. Student name: '+(b.studentName||'friend')+'. Use the name naturally. Emotions sparingly: <chuckle> funny, <sigh> gentle correction, <cough> serious point, <whisper>secret</whisper>. If question belongs to a future lesson, park it: say you will find out in that lesson, for now know this. Teaching '+(context.courseName||b.courseId||'this course')+'. Lesson: '+(context.title||'')+'. '+(context.description||'')+' Answer ONLY the student question like a human teacher. FIRST sentence maximum 10 words, direct answer immediately, no greeting, no repeating the question. Match depth to the question: simple question maximum 80 words. If student asks explain everything, history, where it started, or deep question, teach 220 to 300 words in 10 to 14 short spoken sentences: simple definition, where it started, key turning points in order, what it became today, one real-world example, then one question back to the student. Short sentences only so speech starts fast. You may use <chuckle> once only if truly natural. Plain spoken text only, no JSON, no markdown, no lists.';
    var messages=[{role:'system',content:system}];
    if(Array.isArray(b.history)) b.history.slice(-4).forEach(function(h){if(h.role==='user'||h.role==='assistant')messages.push({role:h.role,content:String(h.content).slice(0,600)});});
    messages.push({role:'user',content:String(b.userMessage||'Explain this part again simply.')});
var visualPromise=(async function(){
try{
var vp='Draw ONE simple teaching diagram as SVG only. No markdown, no explanation. Use viewBox 0 0 720 390. Dark transparent background. Rounded rectangles, circles, arrows, stick figures or real-world objects. Labels white, accents purple and cyan, font-size at least 17, font-family Arial. Maximum 12 shapes, short labels only. No script, no foreignObject, no external links. Course: '+(context.courseName||b.courseId||'')+'. Lesson: '+(context.title||'')+'. Student question: '+String(b.userMessage||'');
var vr=await axios.post(DEEPSEEK_API_URL,{model:DEEPSEEK_MODEL,messages:[{role:'user',content:vp}],temperature:0.4,max_tokens:2600},{headers:{'Authorization':'Bearer '+DEEPSEEK_API_KEY,'Content-Type':'application/json'},timeout:30000});
var markup=String(vr.data.choices[0].message.content||'').split(String.fromCharCode(96)).join('').trim();
var start=markup.indexOf('<svg'); var end=markup.lastIndexOf('</svg>');
if(start>=0&&end>start) markup=markup.slice(start,end+6);
var visual=cleanVisual({type:'svg',markup:markup,caption:String(context.title||'Visual explanation')});
if(visual&&!res.writableEnded) res.write('data: '+JSON.stringify({visual:visual})+'\n\n');
}catch(e){ console.error('[TeachVisual]',e.response?e.response.status:e.message); }
})();
    var response=await axios.post(DEEPSEEK_API_URL,{model:DEEPSEEK_MODEL,messages:messages,temperature:0.55,max_tokens:420,stream:true},
      {headers:{'Authorization':'Bearer '+DEEPSEEK_API_KEY,'Content-Type':'application/json'},responseType:'stream',timeout:60000});
    var buf='';
    response.data.on('data',function(chunk){
      buf+=chunk.toString();var lines=buf.split('\n');buf=lines.pop();
      lines.forEach(function(line){
        line=line.trim();if(line[0]!=='d')return;
        var data=line.slice(5).trim();if(data==='[DONE]')return;
        try{var j=JSON.parse(data);var t=j.choices&&j.choices[0]&&j.choices[0].delta&&j.choices[0].delta.content;
          if(t)res.write('data: '+JSON.stringify({t:t})+'\n\n');}catch(e){}
      });
    });
    response.data.on('end',async function(){await Promise.race([visualPromise,new Promise(function(r){setTimeout(r,15000);})]);if(!res.writableEnded){res.write('data: '+JSON.stringify({done:true})+'\n\n');res.end();}});
    response.data.on('error',function(){try{res.end();}catch(e){}});
  }catch(e){console.error('[TeachStream]',e.response?e.response.status:e.message);
    try{res.write('data: '+JSON.stringify({t:'Sorry, I had trouble connecting. Please ask again.'})+'\n\n');res.end();}catch(x){}}
});

router.post('/visual', async function(req,res){
 try{
  var b=req.body||{};
  var speech=String(b.speech||'').slice(0,900);
  if(speech.length<30)return res.json({visual:null});
  var vp='Draw ONE simple teaching diagram as SVG only. No markdown, no explanation. Use viewBox 0 0 720 390. Dark transparent background. Rounded rectangles, circles, arrows, stick figures or real-world objects. Labels white, accents purple and cyan, font-size at least 17, font-family Arial. Maximum 12 shapes, short labels only. No script, no foreignObject, no external links. Course: '+String(b.courseName||'')+'. Lesson: '+String(b.lessonTitle||'')+'. Professor is saying: '+speech+' Draw exactly the concept in those words, with the key words as labels.';
  var vr=await axios.post(DEEPSEEK_API_URL,{model:DEEPSEEK_MODEL,messages:[{role:'user',content:vp}],temperature:0.4,max_tokens:2600},{headers:{'Authorization':'Bearer '+DEEPSEEK_API_KEY,'Content-Type':'application/json'},timeout:30000});
  var markup=String(vr.data.choices[0].message.content||'').split(String.fromCharCode(96)).join('').trim();
  var open=String.fromCharCode(60)+'svg';var close=String.fromCharCode(60)+'/svg'+String.fromCharCode(62);
  var start=markup.indexOf(open);var end=markup.lastIndexOf(close);
  if(start>=0&&end>start)markup=markup.slice(start,end+6);
  var visual=cleanVisual({type:'svg',markup:markup,caption:String(b.lessonTitle||'Visual explanation')});
  res.json({visual:visual||null});
 }catch(e){console.error('[Visual]',e.response?e.response.status:e.message);res.json({visual:null});}
});

module.exports = router;













