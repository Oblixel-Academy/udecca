const express = require('express');
const router = express.Router();
const axios = require('axios');

router.post('/ask', async (req, res) => {
  try {
    const { question, history } = req.body;
    const apiKey = process.env.DEEPSEEK_API_KEY;
    const apiUrl = process.env.DEEPSEEK_API_URL;
    const model = process.env.DEEPSEEK_MODEL;

    if (!apiKey) return res.status(500).json({ error: 'DeepSeek API key missing' });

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
    `;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []),
      { role: 'user', content: question }
    ];

    const response = await axios.post(apiUrl, {
      model: model,
      messages: messages,
      response_format: { type: 'json_object' },
      temperature: 0.7
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    const aiReply = JSON.parse(response.data.choices[0].message.content);
    res.json(aiReply);

  } catch (error) {
    console.error('Tutor AI Error:', error.message);
    res.status(500).json({ error: 'Failed to generate lesson' });
  }
});

module.exports = router;
