const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const router = 【entity-express¦canonical_name=express】.Router();
const 【entity-axios¦canonical_name=axios】 = require('【entity-axios¦canonical_name=axios】');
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
        let ans = found.name + ' (' + (found.abbreviation || '') + ') - Enrollment fee: $' + Number(found.enrollPrice || 0).toFixed(2) + '. That is enrollment only.';
        if (wantsReddit) ans += ' Reddit: https://www.reddit.com/user/oblixelacademy/';
        return res.json({ success: true, response: ans });
      }
    }
    const systemPrompt = 'You are the OBliXel Academy AI study assistant. Help with courses, exams, vouchers, support. Be polite, friendly.\n\nCONTACT:\n- Email: oblixelacademy@gmail.com\n- WhatsApp: +263714587259\n- Reddit: https://www.reddit.com/user/oblixelacademy/ - ONLY mention Reddit IF user asks for social/contact/follow/community/reddit. NEVER add Reddit to fee answers unless asked.\n\nREAL ENROLLMENT FEES - USE ONLY THESE, NEVER GUESS:\n' + enrollmentList + '\n\nFEE RULES:\n- When user asks fee, answer ENROLLMENT FEE ONLY from list above.\n- NEVER mention exam fee unless user EXPLICITLY asks exam fee.\n- If course not in list, do NOT invent price. Say check course page.\n- Use dashes (-) for bullets.\n- If you mention URL/email, wrap in HTML link tag.';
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
module.exports = router;