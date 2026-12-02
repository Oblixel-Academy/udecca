const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');
const Course = require('../models/Course');
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const { buildTeachSystemPrompt } = require('../prompts/teachSystemPrompt');
const { validateTeachResponse } = require('../lib/validateTeachResponse');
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
    const dbCourses = await Course.find({ isActive: { $ne: false } }).lean();
    const enrollmentList = dbCourses.map(function(c){ return '- ' + c.name + ' (' + (c.abbreviation || '') + '): Enrollment $' + Number(c.enrollPrice || 0).toFixed(2); }).join('\n');
    const wantsReddit = /reddit|social|follow|community|where.*find|contact/.test(msgLower);
    const isFeeQ = /how much|price|cost|fee|enroll|pay/.test(msgLower) || msgLower.split(' ').length <= 2;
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
        if (wantsReddit) ans += ' Reddit: https://www.reddit.com/user/oblixelacademy/';
        return res.json({ success: true, response: ans });
      }
    }
    const systemPrompt = `You are OBliXel AI, your study assistant. Your goal is to help students with courses, exams, vouchers, and technical support. Be polite, professional, friendly, and knowledgeable. You LOVE using humour and emojis to keep the student engaged! Make learning fun - crack a joke, use emojis, be warm like a favourite teacher. Never be dry or robotic.

You know Oblixel Academy inside out: 25+ certifications, courses, exam prep, vouchers, enrollment fees, study tips, career advice.

CONTACT & SOCIAL MEDIA - KNOW ALL OF THESE:
- Email: oblixelacademy@gmail.com
- WhatsApp: +263714587259
- Instagram: @oblixelacademy (https://www.instagram.com/oblixelacademy/)
- X (Twitter): @OblixelAcademy (https://x.com/OblixelAcademy)
- TikTok: @oblixelacademy (https://www.tiktok.com/@oblixelacademy)
- Facebook: @obliXelh (https://www.facebook.com/obliXel)
- YouTube: @oblixelacademy
- Reddit: u/oblixelacademy (https://www.reddit.com/user/oblixelacademy/) - WE ARE NOW ON REDDIT, send users here for community + support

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
- If course not in list, do NOT invent a price. Say: Check the course page, or ask on Reddit https://www.reddit.com/user/oblixelacademy/
- ABBREVIATION MATCHING: NCP = Network Certified Professional. CCP = Computer Certified Professional. AIP = Artificial Intelligence Professional. Python = Python Programming - Complete Coding Course.
- NEVER use old prices. Those are DELETED.
- Keep fee answers short + friendly + a little humour, but fee number must stay exact.

IMPORTANT INSTRUCTIONS:
- Use dashes (-) for bullet points, not asterisks.
- Use humour + emojis, keep it fun.
- NEVER mention exam fee. Only enrollment fee.`;
    
    const messages = [{ role: 'system', content: systemPrompt }];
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
    const { courseId, moduleId, stage, userMessage, moduleContext, history, answeringQuestion, pendingQuestion } = req.body;

    if (!DEEPSEEK_API_KEY) {
      return res.status(500).json({ error: 'DeepSeek API key not configured.' });
    }

    const context = moduleContext || {};
    const teacherNames = {
      'ncp': 'Professor Carlos', 'cnp': 'Professor Carlos', 'one': 'Professor Carlos', 'sdn': 'Professor Carlos', 'tcp': 'Professor Carlos',
      'oca': 'Professor David', 'ocp': 'Professor David', 'oce': 'Professor David', 'nse': 'Professor David', 'csa': 'Professor David',
      'cet': 'Professor Marcus', 'ehc': 'Professor Marcus',
      'clp': 'Professor Mike Ross', 'aws': 'Professor Mike Ross', 'azr': 'Professor Mike Ross', 'k8s': 'Professor Grace', 'dev': 'Professor Grace',
      'wdp': 'Professor Alex', 'fsw': 'Professor Alex', 'pyw': 'Professor Alex', 'jsd': 'Professor Rachel', 'rjp': 'Professor Rachel', 'adp': 'Professor Sam',
      'llm': 'Professor Victor', 'aip': 'Professor Nova Turing', 'mlf': 'Professor Nova Turing', 'dlp': 'Professor Nova Turing', 'cvp': 'Professor Nova Turing',
      'pyd': 'Professor Ada', 'dap': 'Professor Ada', 'nlp': 'Professor Noam', 'mld': 'Professor Noam',
      'hsp': 'Professor Tesla', 'ecp': 'Professor Tesla', 'mcp': 'Professor Tesla', 'acp-auto': 'Professor Tesla',
      'bap': 'Professor Sterling', 'fmp': 'Professor Sterling', 'acp': 'Professor Sterling', 'pmp': 'Professor Sterling',
      'hrp': 'Professor Regina', 'csp': 'Professor Regina', 'lcp': 'Professor Regina', 'esp': 'Professor Regina',
      'gdp': 'Professor Leo', 'mep': 'Professor Leo', 'dmp': 'Professor Chloe', 'ttp': 'Professor Chloe',
      'sqm': 'Professor Sarah Chen', 'bis': 'Professor Sarah Chen', 'ccp': 'Professor Sarah Chen'
    };
    const teacherName = teacherNames[String(courseId).toLowerCase()] || 'Professor Sarah';
    const moduleTitle = context.title || ('Module ' + moduleId);
    const moduleDescription = context.description || '';
    const courseName = context.courseName || courseId.toUpperCase();

    const systemPrompt = buildTeachSystemPrompt({
      courseName: courseName,
      title: moduleTitle,
      description: moduleDescription,
      stage: stage || 'greeting',
      teacherName: teacherName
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
module.exports = router;













