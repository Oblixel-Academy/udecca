const express = require('express');
const router = express.Router();
const axios = require('axios');

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

function formatAIResponse(text) {
  if (!text) return '';
  let formatted = text;
  formatted = formatted.replace(/^[-*m]]+\s/gm, '- '); // Convert bullets to dashes
  formatted = formatted.replace(/^#+\s/gm, ''); // Remove headings if any
  formatted = formatted.replace(/\*\s*\*/g, ''); // Remove bold markrs if any
  return formatted.trim();
}

router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!DEEPSEEK_API_KEY) {
        return res.status(500).json({ response: 'System Error: DEEPSEEK_API_KEY is missing in the environment variables.' });
    }

    // Build the message array for DeepSeek
    const messages = [
      { role: 'system', content: 'You are the OBliXel Academy AI study assistant. Your goal is to help students with courses, exams, vouchers, and technical support. Be polite, professional, and knowledgeable.\n\nCourses available:\n- Network Certified Professional (NCP): $379 Exam, $599 Path. 8 modules.\n- Computer Certified Professional (CCP): $429 Exam, $679 Path. 8 modules.\n\nRules:\n- Use dashes (-) for bullet points, not asterisks.\n- Keep responses clean and readable.' }
    ];

    if (history && Array.isArray(history)) {
      history.forEach(msg => {
        if (msg.role === 'user' || msg.role === 'assistant') {
          messages.push({ role: msg.role, content: msg.content });
        }
      });
    } else {
      messages.push({ role: 'user', content: message });
    }

    const response = await axios.post(DEEPSEEK_API_URL, {
      model: DEEPSEEK_MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 800
    }, {
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const aiReply = response.data.choices[0].message.content;
    const formattedReply = formatAIResponse(aiReply);

    res.json({ success: true, response: formattedReply });

  } catch (error) {
    console.error('[AI CHAT ERROR]', error.response ? error.response.data : error.message);
    res.status(500).json({ success: false, response: 'I am having trouble connecting to my brain right now. Please try again later.' });
  }
});

module.exports = router;