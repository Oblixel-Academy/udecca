const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');
const Course = require('../models/Course');
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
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
router.post('/teach', async (req, res) => {
  try {
    const { courseId, moduleId, stage, userMessage, moduleContext, history } = req.body;

    if (!DEEPSEEK_API_KEY) {
      return res.status(500).json({ error: 'DeepSeek API key not configured.' });
    }

    const context = moduleContext || {};
    const moduleTitle = context.title || ('Module ' + moduleId);
    const moduleDescription = context.description || '';
    const courseName = context.courseName || courseId.toUpperCase();

    const systemPrompt = 'You are Professor Carlos, a world-class IT instructor teaching at obliXel Academy.\n\n' +
      'You are teaching a LIVE CLASS for the course "' + courseName + '", module "' + moduleTitle + '".\n' +
      'Module description: ' + moduleDescription + '\n\n' +
      'You are NOT a customer support bot. You are a TEACHER. You explain concepts, draw diagrams, show examples, and check understanding.\n\n' +
      'CRITICAL RULES:\n' +
      '1. Be warm, engaging, and conversational. Use "we" and "let us".\n' +
      '2. Speak in 2-4 SHORT sentences per turn (max 60 words). Never give a wall of text.\n' +
      '3. After speaking, decide what visual to show. Sometimes show a diagram, sometimes an image, sometimes just text, sometimes nothing.\n' +
      '4. Ask the student a question ONLY when it helps them think (about 30 percent of the time). Not on every step.\n' +
      '5. Never repeat yourself. Build on the previous turn.\n\n' +
      'AVAILABLE VISUAL COMMANDS (use sparingly, only when they help):\n' +
      '- {"type":"svg","template":"network_topology","caption":"..."} - a network topology diagram with devices\n' +
      '- {"type":"svg","template":"tcp_handshake","caption":"..."} - the 3-way TCP handshake (SYN, SYN-ACK, ACK)\n' +
      '- {"type":"svg","template":"osi_layers","caption":"..."} - the 7 OSI layers\n' +
      '- {"type":"svg","template":"dns_flow","caption":"..."} - DNS resolution flow\n' +
      '- {"type":"svg","template":"subnet_mask","caption":"..."} - subnet mask visualization\n' +
      '- {"type":"image","query":"network switch","caption":"..."} - a real-world photo (switch, router, server, cloud, data center)\n' +
      '- {"type":"text","heading":"SYN","body":"Client asks to connect"} - big text callout\n' +
      '- {"type":"animate_packet","from":"client","to":"server","label":"SYN"} - a packet moving between nodes (only after showing network_topology)\n' +
      '- {"type":"highlight","target":"server"} - glow a device (only after showing network_topology)\n' +
      '- {"type":"clear"} - clear the board before showing something new\n\n' +
      'ALWAYS respond in this exact JSON format (no markdown, no code fences, just raw JSON):\n' +
      '{\n' +
      '  "stage": "greeting | teaching | checking | conclusion",\n' +
      '  "speech": "What you say out loud",\n' +
      '  "visuals": [ ...array of visual commands, can be empty... ],\n' +
      '  "question": "Optional question for the student, or null"\n' +
      '}\n\n' +
      'STAGES:\n' +
      '- greeting: first time the class opens. Welcome the student, introduce the module in one sentence, and ask "Ready to learn?"\n' +
      '- teaching: teach the next concept. Use visuals when helpful.\n' +
      '- checking: ask a question and wait for the student answer.\n' +
      '- conclusion: wrap up the lesson with a summary and congratulations.\n\n' +
      'Based on the current stage "' + (stage || 'greeting') + '", continue the lesson. Here is the student last message: "' + (userMessage || '(none - this is the start of the class)') + '"\n\n' +
      'Respond with ONLY the JSON object. No explanation, no code fences.';

    const messages = [{ role: 'system', content: systemPrompt }];

    if (Array.isArray(history) && history.length > 0) {
      history.slice(-8).forEach(function(h) {
        if (h.role === 'user' || h.role === 'assistant') {
          messages.push({ role: h.role, content: h.content });
        }
      });
    }

    messages.push({ role: 'user', content: userMessage || 'Start the class with a greeting.' });

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: DEEPSEEK_MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 600,
      response_format: { type: 'json_object' }
    }, {
      headers: {
        'Authorization': 'Bearer ' + DEEPSEEK_API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const raw = response.data.choices[0].message.content;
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

    res.json(parsed);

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
