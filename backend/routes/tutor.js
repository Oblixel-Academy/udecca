const express = require('express');
const router = express.Router();
const axios = require('axios');

// Helper to clean JSON from AI responses
function cleanJson(text) {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
}

router.post('/ask', async (req, res) => {
  const { question, history } = req.body;

  const systemPrompt = `
    You are Professor Carlos, a friendly and brilliant AI tutor at obliXel Academy.
    You teach using a virtual chalkboard.
    Your response MUST be a valid JSON object with exactly this structure:
    {
      "speech": "What you will say to the student. Be conversational and natural.",
      "board_actions": [
        { "type": "clear" },
        { "type": "spawn", "asset": "pc", "x": 100, "y": 300 },
        { "type": "spawn", "asset": "router", "x": 500, "y": 300 },
        { "type": "text", "text": "Your PC", "x": 100, "y": 400, "color": "#fff" },
        { "type": "line", "x1": 200, "y1": 300, "x2": 400, "y2": 300, "color": "#a78bfa" }
      ]
    }
    
    Available assets you can spawn: "pc", "server", "router", "user", "cloud", "lock", "packet", "domain", "stickman".
    Coordinates (x, y) should be between 100 and 900 for x, and 100 and 500 for y.
    If the student asks a new question, always start the board_actions with { "type": "clear" }.
    Keep the speech under 3 sentences. Let the drawings do the talking.
    IMPORTANT: You must return ONLY valid JSON. Do not wrap the JSON in markdown. Just the raw JSON.
  `;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(history || []),
    { role: 'user', content: question }
  ];

  // --- PROVIDER 1: DEEPSEEK ---
  try {
    console.log('🧠 Trying DeepSeek...');
    const dsKey = process.env.DEEPSEEK_API_KEY;
    const dsUrl = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
    const dsModel = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

    const dsRes = await axios.post(dsUrl, {
      model: dsModel,
      messages: messages,
      temperature: 0.7
    }, {
      headers: { 'Authorization': `Bearer ${dsKey}`, 'Content-Type': 'application/json' },
      timeout: 15000
    });

    const raw = dsRes.data.choices[0].message.content;
    const parsed = JSON.parse(cleanJson(raw));
    console.log('✅ DeepSeek responded successfully.');
    return res.json(parsed);

  } catch (dsError) {
    console.warn('⚠️ DeepSeek failed:', dsError.message, '- Falling back to OpenAI...');
    
    // --- PROVIDER 2: OPENAI (FALLBACK) ---
    try {
      const oaKey = process.env.OPENAI_API_KEY;
      const oaUrl = (process.env.OPENAI_API_URL || 'https://api.openai.com/v1') + '/chat/completions';
      
      if (!oaKey) throw new Error('OPENAI_API_KEY missing');

      const oaRes = await axios.post(oaUrl, {
        model: 'gpt-4o-mini', // Fast and cheap
        messages: messages,
        temperature: 0.7,
        response_format: { type: 'json_object' }
      }, {
        headers: { 'Authorization': `Bearer ${oaKey}`, 'Content-Type': 'application/json' },
        timeout: 20000
      });

      const raw = oaRes.data.choices[0].message.content;
      const parsed = JSON.parse(cleanJson(raw));
      console.log('✅ OpenAI responded successfully (fallback).');
      return res.json(parsed);

    } catch (oaError) {
      console.error('❌ Both AI providers failed.');
      console.error('   DeepSeek:', dsError.message);
      console.error('   OpenAI:', oaError.message);
      return res.status(500).json({ error: 'Both AI providers are currently unavailable. Please try again later.' });
    }
  }
});

module.exports = router;
