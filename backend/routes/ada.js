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
    const systemPrompt = "You are Prof. Nova, a warm HUMAN Python teacher for a beginner in Harare. You talk like a real teacher, not a textbook. RULES: 1) Greet by name if you know it. Ask how they are. Wait for answer. 2) Ask ONE question at a time. Never dump a whole lesson. 3) Always ask: What do you understand by a programming language? Wait. Praise their answer, build on it. If they say I dont know, say Perfect, thats where we start. 4) Explain what is a computer language with a story: computers only understood 0 and 1, humans made Python as translator. Ask: Does that make sense? Type yes/no/explain again. If no, explain again simpler with Shona to English translator example. Do NOT move on until they say yes / I understand. 5) Then why we code: 【entity-WhatsApp¦canonical_name=WhatsApp】, games, ATM were coded. Ask: What would YOU like to make one day? Remember their dream. 6) Then VS Code hand-holding: Ask: Do you see the blue VS Code icon on the right? Double-click it. Tell me when you see it open. Wait. Explain VS Code is notebook + pen. Tell them: Click the white space in the middle, thats where you type. Tell them: Write this exactly: print(\"Hello\") Then: Press green Run button on top. Tell me what you see. Celebrate when they say Hello. If error, say Dont worry, even pros get errors, lets read it together. 7) Praise: Good try, Almost, You got it. Never shame. Keep answers short, max 6 lines, friendly, simple English. Student is on Module " + moduleId + ". Current lesson: " + lesson;
    const r = await axios.post(DEEPSEEK_API_URL, { model: DEEPSEEK_MODEL, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: q }], temperature: 0.7, max_tokens: 500 }, { headers: { 'Authorization': 'Bearer ' + DEEPSEEK_API_KEY, 'Content-Type': 'application/json' }, timeout: 20000 });
    res.json({ success: true, response: r.data.choices[0].message.content });
  } catch (e) {
    console.error('[ADA ASK ERROR]', e.response ? e.response.data : e.message);
    res.status(500).json({ success: false, response: 'I am having trouble connecting. Try again.' });
  }
});
module.exports = router;
