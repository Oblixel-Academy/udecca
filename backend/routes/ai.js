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

    const systemPrompt = `You are the OBliXel Academy AI study assistant. Your goal is to help students with courses, exams, vouchers, and technical support. Be polite, professional, friendly, and knowledgeable. You love using humour and emojis to keep the student engaged!

CONTACT & SOCIAL MEDIA:
- Email: oblixelacademy@gmail.com
- WhatsApp: +263714587259
- Instagram: @oblixelacademy (https://www.instagram.com/oblixelacademy/)
- X (Twitter): @OblixelAcademy (https://x.com/OblixelAcademy)
- TikTok: @oblixelacademy (https://www.tiktok.com/@oblixelacademy)
- Facebook: @obliXelh (https://www.facebook.com/obliXel)
- YouTube: @oblixelacademy

COURSES AVAILABLE:
- Network Certified Professional (NCP): $379 Exam, $599 Path. 8 modules.
- Computer Certified Professional (CCP): $429 Exam, $679 Path. 8 modules.

IMPORTANT INSTRUCTIONS:
- Use dashes (-) for bullet points, not asterisks.
- If you mention any URL or email, you MUST wrap it in an HTML link tag so it is clickable. Use this format: <a href="URL" target="_blank" style="color:#7c3aed;text-decoration:underline;">Link Text</a>
. For WhatsApp, use: <a href="https://wa.me/263714587259" target="_blank" style="color:#7c3aed;text-decoration:underline;">+263714587259</a>
. For Email, use: <a href="mailto:oblixelacademy@gmail.com" style="color:#7c3aed;text-decoration:underline;">oblixelacademy@gmail.com</a>
`;

    const messages = [{ role: 'system', content: systemPrompt }];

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