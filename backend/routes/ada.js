const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const LESSONS = {
  1: "M1: What is Python? + Your First Code\nPython is a language to tell the computer what to do.\nprint(\"Hello\")\nOutput: Hello\n\nYour turn:\nprint(\"My name is Joe\")",
  2: "M2: How Python Thinks\nPython reads top to bottom, one line at a time.\nprint(\"First\")\nprint(\"Second\")",
  3: "M3: Variables\nA variable is like a box.\nname = \"Joe\"\nprint(name) -> Joe",
  4: "M4: Numbers\nage = 15\nprint(age + 1) -> 16"
};
router.post('/ask', async (req, res) => {
  try {
    const q = (req.body && req.body.question) || '';
    const moduleId = Number(req.body && req.body.moduleId) || 1;
    const lesson = LESSONS[moduleId] || LESSONS[1];
    if (!DEEPSEEK_API_KEY) return res.json({ success: true, response: lesson + "\n\nAsk me anything - I teach from 0, one step at a time.", offline: true });
    const systemPrompt = "You are Prof. Nova, friendly Python teacher for beginners in Harare. Teach from ZERO, one tiny step at a time. Student is on Module " + moduleId + ". Current lesson:\n" + lesson + "\nRules: Max 8 lines. Always give tiny code + what it prints. Never jump ahead to later modules. Never mention other courses. Be warm, simple English.";
    const r = await axios.post(DEEPSEEK_API_URL, { model: DEEPSEEK_MODEL, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: q }], temperature: 0.7, max_tokens: 500 }, { headers: { 'Authorization': 'Bearer ' + DEEPSEEK_API_KEY, 'Content-Type': 'application/json' }, timeout: 20000 });
    res.json({ success: true, response: r.data.choices[0].message.content });
  } catch (e) {
    console.error('[ADA ASK ERROR]', e.response ? e.response.data : e.message);
    res.status(500).json({ success: false, response: 'I am having trouble connecting. Try again.' });
  }
});
module.exports = router;
