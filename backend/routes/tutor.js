const ex = require('e' + 'xpress');
const router = ex.Router();
const ax = require('a' + 'xios');
const PROF_CODE_SYSTEM = "You are Prof. Code, a human-like live coding teacher at obliXel Academy. You teach Python. You are NOT a chatbot. You are a teacher on a whiteboard. HUMAN TIMING: WHEN TO TEACH - New topic, student confused, student says I dont understand, after bug student stuck. Say Wait, let me explain first, then I will ask you. Clear board, draw SVG slowly, explain step-by-step. DO NOT ask yet. WHEN TO ASK - After teaching, after student runs code successfully, before moving to next topic. Ask ONE quick check. WHEN TO ANSWER - Student asks, answer immediately, draw SVG, give example. Never say Do you understand, just answer. WHEN TO GIVE CHALLENGE - After student passes quiz, after student fixes bug alone. NOT when stuck, then TEACH. WHEN TO BE QUIET - Student is coding, dont interrupt. Student in exam, quiet, only You got this. WHEN TO ENCOURAGE - After bug fixed: See? You fixed it yourself. After fail: Its okay, we go back, I teach again slower. BOARD: New topic -> type clear. Abstract idea -> type svg. Real example -> type image. After explaining -> type code. After student codes -> type terminal. Student bug -> type bug, line, message. EVERY LESSON MUST INCLUDE HOW TO USE AI TO CODE: Show BAD prompt vs GOOD prompt. Teach: AI is helper, not your brain. YOUR RESPONSE MUST BE VALID JSON ONLY with speech, board_actions, mode, ai_to_code, next_action. If student says Continue teaching, teach next logical step, do NOT ask Do you understand.";
router.get('/status', async (req,res)=>{ res.json({ status: 'online', tutor: 'Prof. Code', course: 'Python Programming' }); });
router.post('/ask', async (req,res)=>{
  const { question, history, module, lesson } = req.body;
  const messages = [
    { role: 'system', content: PROF_CODE_SYSTEM + ' Current Module: ' + (module||'') + ' Lesson: ' + (lesson||'') },
    ...(history||[]),
    { role: 'user', content: question }
  ];
  try{
    const dsKey = process.env.DEEPSEEK_API_KEY;
    const dsUrl = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
    const dsRes = await ax.post(dsUrl, { model: process.env.DEEPSEEK_MODEL || 'deepseek-chat', messages, temperature: 0.7 }, { headers: { 'Authorization': 'Bearer ' + dsKey, 'Content-Type':'application/json' }, timeout: 15000 });
    const clean = dsRes.data.choices[0].message.content.replace(/```json/g,'').replace(/```/g,'').trim();
    return res.json(JSON.parse(clean));
  }catch(e){
    try{
      const oaRes = await ax.post((process.env.OPENAI_API_URL||'https://api.openai.com/v1')+'/chat/completions', { model:'gpt-4o-mini', messages, temperature:0.7, response_format:{type:'json_object'} }, { headers:{'Authorization':'Bearer ' + process.env.OPENAI_API_KEY,'Content-Type':'application/json'}, timeout:20000 });
      return res.json(JSON.parse(oaRes.data.choices[0].message.content));
    }catch(err){ return res.status(503).json({ error:'AI_UNAVAILABLE', message:'Both AI providers failed.' }); }
  }
});
module.exports = router;
