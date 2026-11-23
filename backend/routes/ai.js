const express = require('express');
const router = express.Router();
const axios = require('axios');
const Course = require('../models/Course');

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
    const { message, history, enrollmentFees } = req.body;
    var enrollmentList = '';
    try {
      var dbCourses = await Course.find({ isActive: { $ne: false } }).lean();
      if (dbCourses && dbCourses.length) {
        enrollmentList = dbCourses.map(function(c){ var ab = c.abbreviation ? ' (' + c.abbreviation + ')' : ''; var mods = c.totalModules || (c.modules ? c.modules.length : 8); return '- ' + c.name + ab + ': Enrollment $' + (c.enrollPrice != null ? c.enrollPrice : 0) + ' (' + mods + ' modules)'; }).join('\n');
      }
    } catch(e) { console.log('[AI] DB courses failed, using frontend list', e.message); }
    if (!enrollmentList && Array.isArray(enrollmentFees) && enrollmentFees.length) { enrollmentList = enrollmentFees.map(function(c){ return '- ' + c.name + ': Enrollment $' + c.price; }).join('\n'); }
    if (!enrollmentList) enrollmentList = '(No enrollment list - do NOT guess fees. Tell user to check course page or Reddit.)';

    // EXACT FEE - never let LLM guess prices, answer directly from DB
    try {
      var msgLower = (message || '').toLowerCase();
      var isFeeQ = /how much|price|cost|fee|enroll|pay|ncp|ccp|pmp|python|network|cloud|cyber/.test(msgLower) || msgLower.trim().split(' ').length <= 2;
      if (isFeeQ) {
        var dbC = await Course.find({ isActive: { $ne: false } }).lean();
        var found = null;
        for (var i = 0; i < dbC.length; i++) { var c = dbC[i]; var n = (c.name || '').toLowerCase(); var ab = (c.abbreviation || '').toLowerCase(); if (msgLower.includes(ab) && ab.length >= 2) { found = c; break; } if (ab && msgLower === ab) { found = c; break; } var words = n.split(' '); for (var w = 0; w < words.length; w++) { if (words[w].length > 4 && msgLower.includes(words[w])) { found = c; break; } } if (found) break; }
        if (found) {
          var exact = Number(found.enrollPrice).toFixed(2);
          return res.json({ success: true, response: found.name + ' (' + (found.abbreviation || '') + ') - Enrollment fee: $' + exact + '. That is enrollment only.' });
        }
      }
    } catch(e) { console.log('[AI] exact fee failed', e.message); }

const systemPrompt = `You are the OBliXel Academy AI study assistant. Your goal is to help students with courses, exams, vouchers, and technical support. Be polite, professional, friendly, and knowledgeable. You love using humour and emojis to keep the student engaged!

CONTACT & SOCIAL MEDIA:
- Email: oblixelacademy@gmail.com
- WhatsApp: +263714587259
- Instagram: @oblixelacademy (https://www.instagram.com/oblixelacademy/)
- X (Twitter): @OblixelAcademy (https://x.com/OblixelAcademy)
- TikTok: @oblixelacademy (https://www.tiktok.com/@oblixelacademy)
- Facebook: @obliXelh (https://www.facebook.com/obliXel)
- YouTube: @oblixelacademy
- Reddit: u/oblixelacademy (https://www.reddit.com/user/oblixelacademy/) - WE ARE NOW ON REDDIT, send users here for community + support

REAL ENROLLMENT FEES - USE ONLY THESE, NEVER GUESS:
' + enrollmentList + '

FEE RULES - VERY IMPORTANT:
- When user asks fee / price / cost / how much - answer ENROLLMENT FEE ONLY from the list above.
- Example: Python Programming - Complete Coding Course = Enrollment .99
- NEVER mention exam fee, exam price, exam cost, path price. Do NOT say exam fee unless user EXPLICITLY asks exam fee.
- If course not in list, do NOT invent a price. Say: Check the course page, or ask on Reddit https://www.reddit.com/user/oblixelacademy/
- ABBREVIATION MATCHING: User may say NCP, CCP, PMP, etc. Match it to abbreviation in list. NCP = Network Certified Professional. CCP = Computer Certified Professional. Python = Python Programming - Complete Coding Course.
- NEVER use old prices like , , , . Those are DELETED.

IMPORTANT INSTRUCTIONS:
- Use dashes (-) for bullet points, not asterisks.
- For community / support / follow us, ONLY mention Reddit IF user asks for social / contact / follow / community / reddit / where to find you. NEVER add Reddit to fee answers unless asked: https://www.reddit.com/user/oblixelacademy/
- NEVER mention exam fee. Only enrollment fee.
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