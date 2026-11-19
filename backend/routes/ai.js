const express = require('express');
const authenticate = require('../middleware/auth');
const router = express.Router();
const axios = require('axios');
const Course = require('../models/Course');

// ==================== AI CONFIGURATION ====================
function getAIConfig() {
  return {
    // OpenAI
    openai: {
      key: process.env.OPENAI_API_KEY || null,
      url: process.env.OPENAI_API_URL
        ? `${process.env.OPENAI_API_URL}/chat/completions`
        : 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-3.5-turbo'
    },
    // DeepSeek
    deepseek: {
      key: process.env.DEEPSEEK_API_KEY || null,
      url: process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions',
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat'
    },
    supportWhatsApp: process.env.SUPPORT_WHATSAPP || '+263714587259'
  };
}

// ==================== FORMAT RESPONSE HELPER ====================

function formatAIResponse(text) {
  if (!text) return '';
  let formatted = text;
  formatted = formatted.replace(/\n([A-Z][A-Za-z\s]{2,40})\n/g, '\n\n$1\n');
  formatted = formatted.replace(/^[-*]\s/gm, '- ');
  formatted = formatted.replace(/^(\d+)\.\s/gm, '$1. ');
  formatted = formatted.replace(/([.!?])\s+(?=[A-Z])/g, '$1\n\n');
  formatted = formatted.replace(/\*\*/g, '');
  formatted = formatted.replace(/^###\s/gm, '');
  formatted = formatted.replace(/^##\s/gm, '');
  formatted = formatted.replace(/^#\s/gm, '');
  formatted = formatted.replace(/\n{3,}/g, '\n\n');
  return formatted.trim();
}


// ==================== CALL AI WITH DUAL PROVIDER ====================
async function callAI(systemPrompt, userMessage, history = []) {
  const config = getAIConfig();

  const messages = [{ role: 'system', content: systemPrompt }];

  if (history && Array.isArray(history)) {
    history.slice(-20).forEach(msg => {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({ role: msg.role, content: msg.content });
      }
    });
  }

  messages.push({ role: 'user', content: userMessage });

  let aiResponse = null;
  let usedApi = null;

  // TRY OPENAI FIRST
  if (config.openai.key) {
    try {
      console.log('[AI] Trying OpenAI...');
      const response = await axios.post(
        config.openai.url,
        {
          model: config.openai.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 800
        },
        {
          headers: {
            'Authorization': `Bearer ${config.openai.key}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      aiResponse = response.data.choices[0].message.content;
      usedApi = 'OpenAI';
      console.log('[AI] OpenAI responded successfully');
    } catch (openaiError) {
      console.log('[AI] OpenAI failed:', openaiError.message);
      aiResponse = null;
    }
  }

  // FALLBACK TO DEEPSEEK
  if (!aiResponse && config.deepseek.key) {
    try {
      console.log('[AI] Trying DeepSeek...');
      const response = await axios.post(
        config.deepseek.url,
        {
          model: config.deepseek.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 800
        },
        {
          headers: {
            'Authorization': `Bearer ${config.deepseek.key}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      aiResponse = response.data.choices[0].message.content;
      usedApi = 'DeepSeek';
      console.log('[AI] DeepSeek responded successfully');
    } catch (deepseekError) {
      console.log('[AI] DeepSeek failed:', deepseekError.message);
      aiResponse = null;
    }
  }

  // If both failed and no API keys configured
  if (!aiResponse) {
    console.log('[AI] No AI provider available, using fallback');
    usedApi = 'Fallback';
  }

  return { response: aiResponse ? formatAIResponse(aiResponse) : null, usedApi };
}

// ==================== FORMATTING SYSTEM PROMPT ADDITION ====================
const FORMATTING_INSTRUCTION = `
FORMAT YOUR RESPONSES LIKE THIS:
Ã¢â‚¬Â¢ Use Ã¢â‚¬Â¢ bullet points for lists
Ã¢â‚¬Â¢ Use clear line breaks between sections
Ã¢â‚¬Â¢ Keep paragraphs short (2-3 sentences max)
Ã¢â‚¬Â¢ Never output a single large block of text
Ã¢â‚¬Â¢ Use spacing to make information easy to scan
Ã¢â‚¬Â¢ Separate different topics with blank lines
Ã¢â‚¬Â¢ Be friendly and conversational
`;

// ==================== PUBLIC AI CHAT (WIDGET) ====================
router.post('/chat', async (req, res) => {
  const { message, history } = req.body;
  console.log(`[AI Widget] Chat: "${message?.substring(0, 80)}..."`);

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const config = getAIConfig();

  try {
    const courses = await Course.find({ isActive: true }).select('courseId name examPrice pathPrice totalModules description');
    const coursesList = courses.map(c =>
      `Ã¢â‚¬Â¢ ${c.name} - $${c.examPrice} Exam / $${c.pathPrice} Path - ${c.totalModules} modules`
    ).join('\n');

    const systemPrompt = `You are OBliXel AI for OBliXel Academy (${courses.length} certifications).

ðŸ“š COURSES:
${coursesList}

ðŸ“‹ RULES:
ðŸŒ CONTACT & SOCIAL MEDIA (use these when asked):
- Email: oblixelacademy@gmail.com
- Instagram: @oblixelacademy (https://www.instagram.com/oblixelacademy/)
- X (Twitter): @OblixelAcademy (https://x.com/OblixelAcademy)
- TikTok: @oblixelacademy (https://www.tiktok.com/@oblixelacademy)
- Facebook: @obliXel (https://www.facebook.com/obliXel)
- YouTube: @oblixelacademy
- WhatsApp: +263714587259
- CRITICAL: When mentioning social media or contact info, you MUST output actual HTML `<a>` tags (NOT plain text URLs). Format them EXACTLY like this:
<a href="https://www.instagram.com/oblixelacademy/" target="_blank">@oblixelacademy (Instagram)</a>
<a href="https://x.com/OblixelAcademy" target="_blank">@OblixelAcademy (X)</a>
<a href="https://www.tiktok.com/@oblixelacademy" target="_blank">@oblixelacademy (TikTok)</a>
<a href="https://www.facebook.com/obliXel" target="_blank">@obliXel (Facebook)</a>
<a href="https://www.youtube.com/@oblixelacademy" target="_blank">@oblixelacademy (YouTube)</a>
<a href="https://wa.me/263714587259" target="_blank">+263714587259 (WhatsApp)</a>
<a href="mailto:oblixelacademy@gmail.com">oblixelacademy@gmail.com (Email)</a>
Do NOT wrap URLs in backticks or quotes. Output them as raw HTML <a> tags.
- Example: <a href="https://www.instagram.com/oblixelacademy/" target="_blank" style="color:#7c3aed;text-decoration:underline;">@oblixelacademy on Instagram</a>
Ã¢â‚¬Â¢ 25 questions, 60 min, 70% pass
Ã¢â‚¬Â¢ Failed = 7-day cooldown
Ã¢â‚¬Â¢ Complete all modules before final exam
Ã¢â‚¬Â¢ Vouchers = INSTANT enrollment, each code works ONCE
Ã¢â‚¬Â¢ Credit Card/PayPal/EcoCash = COMING SOON

ðŸ“ž Support: ${config.supportWhatsApp}

${FORMATTING_INSTRUCTION}

Be friendly, helpful, and concise. Use the student's name if provided.`;

    const { response: aiResponse, usedApi } = await callAI(systemPrompt, message, history);

    if (aiResponse) {
      return res.json({
        success: true,
        response: aiResponse,
        usedApi,
        timestamp: new Date().toISOString()
      });
    }

    // Fallback response
    const fallbackResponse = formatAIResponse(getFallbackResponse(message, config));
    res.json({
      success: true,
      response: fallbackResponse,
      usedApi: 'Fallback',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[AI Widget] Error:', error.message);
    const fallbackResponse = formatAIResponse(getFallbackResponse(message, config));
    res.json({
      success: true,
      response: fallbackResponse,
      usedApi: 'Fallback'
    });
  }
});

// ==================== AI TEACHER (COURSE-SPECIFIC) ====================
router.post('/teacher/:courseId', async (req, res) => {
  const { courseId } = req.params;
  const { message, moduleContext } = req.body;

  if (!message) return res.status(400).json({ error: 'Message is required' });

  const config = getAIConfig();
  const teachers = {
    ncp: { name: 'Professor Carlos', title: 'Network Certified Instructor Ã¢â‚¬Â¢ 12 Years', avatar: 'ðŸ“¡' },
    ccp: { name: 'Professor Sarah Chen', title: 'Computer Science Professor Ã¢â‚¬Â¢ 15 Years', avatar: 'ðŸ“š' },
    clp: { name: 'Professor Mike Ross', title: 'Cloud Architect Ã¢â‚¬Â¢ AWS Certified', avatar: 'Å“' },
    aip: { name: 'Professor Nova Turing', title: 'AI Research Scientist', avatar: 'Ã°Å¸' },
    default: { name: 'Professor Sarah Chen', title: 'Senior Instructor', avatar: 'ðŸ“š' }
  };
  const teacher = teachers[courseId] || teachers.default;
  const course = await Course.findOne({ courseId }).select('name');

  try {
    const systemPrompt = `You are ${teacher.name}, ${teacher.title}, teaching at OBliXel Academy.

COURSE: ${course ? course.name : courseId}
CONTEXT: ${moduleContext || 'General course help'}

YOUR TEACHING STYLE:
Ã¢â‚¬Â¢ Be encouraging and patient
Ã¢â‚¬Â¢ Explain concepts clearly with examples
Ã¢â‚¬Â¢ Ask questions to check understanding
Ã¢â‚¬Â¢ Provide practical real-world applications
Ã¢â‚¬Â¢ Break complex topics into simple steps

${FORMATTING_INSTRUCTION}

Keep responses under 200 words unless the student asks for more detail.

SOCIAL MEDIA (if asked):
- Instagram: https://www.instagram.com/oblixelacademy/
- X: https://x.com/OblixelAcademy
- TikTok: https://www.tiktok.com/@oblixelacademy
- Facebook: https://www.facebook.com/obliXel
- YouTube: @oblixelacademy
- WhatsApp: +263714587259 Use the student's name if you know it.`;

    const { response: aiResponse, usedApi } = await callAI(systemPrompt, message);

    if (aiResponse) {
      return res.json({
        success: true,
        response: aiResponse,
        teacher,
        usedApi,
        timestamp: new Date().toISOString()
      });
    }

    // Fallback
    const fallbackMsg = formatAIResponse(
      `I'm ${teacher.name}, your instructor for ${course ? course.name : 'this course'}.\n\n` +
      `Here's how I can help:\n` +
      `Ã¢â‚¬Â¢ Explain difficult concepts\n` +
      `Ã¢â‚¬Â¢ Provide study tips\n` +
      `Ã¢â‚¬Â¢ Share real-world examples\n` +
      `Ã¢â‚¬Â¢ Answer your questions\n\n` +
      `What would you like to learn about today?`
    );
    res.json({
      success: true,
      response: fallbackMsg,
      teacher,
      usedApi: 'Fallback'
    });
  } catch (error) {
    console.error('[AI Teacher] Error:', error.message);
    const fallbackMsg = formatAIResponse(
      `I'm ${teacher.name}, your instructor.\n\n` +
      `Ã¢â‚¬Â¢ Ask me anything about ${course ? course.name : 'your course'}\n` +
      `Ã¢â‚¬Â¢ I'm here to help you succeed\n\n` +
      `What would you like to know?`
    );
    res.json({
      success: true,
      response: fallbackMsg,
      teacher,
      usedApi: 'Fallback'
    });
  }
});

// ==================== GENERATE QUIZ ====================
router.post('/generate-quiz', async (req, res) => {
  const { courseId, moduleName, topic, numberOfQuestions = 10 } = req.body;

  const systemPrompt = `Generate ${numberOfQuestions} multiple-choice quiz questions about "${topic || moduleName}" for ${courseId}.

Return ONLY a JSON array in this exact format:
[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0
  }
]

Make questions:
Ã¢â‚¬Â¢ Clear and concise
Ã¢â‚¬Â¢ At appropriate difficulty level
Ã¢â‚¬Â¢ With plausible wrong answers
Ã¢â‚¬Â¢ Covering key concepts`;

  try {
    const { response: aiResponse, usedApi } = await callAI(systemPrompt, `Generate ${numberOfQuestions} specific quiz questions about ${topic || moduleName}.`);

    if (aiResponse) {
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          const quizData = JSON.parse(jsonMatch[0]);
          return res.json({ success: true, quiz: quizData, usedApi });
        } catch (parseError) {
          console.log('[AI Quiz] JSON parse failed, using fallback');
        }
      }
    }

    res.json({ success: true, quiz: generateFallbackQuiz(topic || moduleName, numberOfQuestions), usedApi: 'Fallback' });
  } catch (error) {
    console.error('[AI Quiz] Error:', error.message);
    res.json({ success: true, quiz: generateFallbackQuiz(topic || moduleName, numberOfQuestions), usedApi: 'Fallback' });
  }
});

// ==================== GENERATE NOTES ====================
router.post('/generate-notes', async (req, res) => {
  const { courseId, moduleName, content } = req.body;

  const systemPrompt = `Generate comprehensive study notes for "${moduleName}".

FORMAT YOUR RESPONSE:
Ã¢â‚¬Â¢ Use Ã¢â‚¬Â¢ bullet points for key concepts
Ã¢â‚¬Â¢ Create clear section headings in UPPERCASE
Ã¢â‚¬Â¢ Keep each bullet point concise (1-2 sentences)
Ã¢â‚¬Â¢ Add practical examples where helpful
Ã¢â‚¬Â¢ Include study tips and memory aids
Ã¢â‚¬Â¢ 200-400 words total
Ã¢â‚¬Â¢ No markdown symbols like ** or #

Structure:
1. KEY CONCEPTS (4-6 bullets)
2. IMPORTANT DETAILS (4-6 bullets)
3. REAL-WORLD APPLICATIONS (2-3 bullets)
4. STUDY TIPS (2-3 bullets)
5. QUICK SUMMARY (2-3 sentences)`;

  try {
    const { response: aiResponse, usedApi } = await callAI(systemPrompt, `Generate study notes for ${moduleName}.`);

    if (aiResponse) {
      return res.json({ success: true, notes: aiResponse, usedApi });
    }

    res.json({ success: true, notes: formatAIResponse(generateFallbackNotes(moduleName)), usedApi: 'Fallback' });
  } catch (error) {
    console.error('[AI Notes] Error:', error.message);
    res.json({ success: true, notes: formatAIResponse(generateFallbackNotes(moduleName)), usedApi: 'Fallback' });
  }
});

// ==================== FALLBACK FUNCTIONS ====================
function getFallbackResponse(message, config) {
  const lowerMsg = message.toLowerCase();

  let response = '';

  if (lowerMsg.includes('support') || lowerMsg.includes('whatsapp')) {
    response = `You can reach our support team through:\n\nÃ¢â‚¬Â¢ WhatsApp: ${config.supportWhatsApp}\nÃ¢â‚¬Â¢ Email: support@oblixel.com\n\nWe typically respond within a few hours.`;
  } else if (lowerMsg.includes('ncp')) {
    response = `Network Certified Professional (NCP):\n\nÃ¢â‚¬Â¢ 8 comprehensive modules\nÃ¢â‚¬Â¢ Networking certification\nÃ¢â‚¬Â¢ $379 Exam Only / $599 Learning Path\nÃ¢â‚¬Â¢ Covers OSI model, routing, switching, security\nÃ¢â‚¬Â¢ Final exam: 25 questions, 60 min, 70% to pass`;
  } else if (lowerMsg.includes('ccp')) {
    response = `Computer Certified Professional (CCP):\n\nÃ¢â‚¬Â¢ 8 comprehensive modules\nÃ¢â‚¬Â¢ Computing certification\nÃ¢â‚¬Â¢ $429 Exam Only / $679 Learning Path\nÃ¢â‚¬Â¢ Covers hardware, OS, programming, databases\nÃ¢â‚¬Â¢ Final exam: 25 questions, 60 min, 70% to pass`;
  } else if (lowerMsg.includes('voucher')) {
    response = `About Vouchers:\n\nÃ¢â‚¬Â¢ Vouchers provide instant enrollment\nÃ¢â‚¬Â¢ Each voucher code works ONCE\nÃ¢â‚¬Â¢ Enter your code at checkout\nÃ¢â‚¬Â¢ Discounts can be percentage (%) or fixed amount ($)\nÃ¢â‚¬Â¢ Some vouchers give FREE enrollment\n\nContact support if your voucher isn't working.`;
  } else if (lowerMsg.includes('exam')) {
    response = `Certification Exam Details:\n\nÃ¢â‚¬Â¢ 25 multiple-choice questions\nÃ¢â‚¬Â¢ 60 minutes time limit\nÃ¢â‚¬Â¢ 70% required to pass\nÃ¢â‚¬Â¢ Failed exams have a 7-day cooldown\nÃ¢â‚¬Â¢ Complete all modules before taking the final exam\nÃ¢â‚¬Â¢ Certificate code issued upon passing`;
  } else if (lowerMsg.includes('certificate') || lowerMsg.includes('code')) {
    response = `Certificate Codes:\n\nÃ¢â‚¬Â¢ Generated upon passing the final exam (70%+)\nÃ¢â‚¬Â¢ Format: OBX-{COURSE}-{CODE} (e.g., OBX-NCP-A7X92K)\nÃ¢â‚¬Â¢ Show this code to the academics team\nÃ¢â‚¬Â¢ Contact: ${config.supportWhatsApp}\nÃ¢â‚¬Â¢ Codes can be verified on our platform`;
  } else if (lowerMsg.includes('module') || lowerMsg.includes('progress')) {
    response = `Module Structure:\n\nÃ¢â‚¬Â¢ Each course has 8 modules\nÃ¢â‚¬Â¢ Modules unlock one at a time\nÃ¢â‚¬Â¢ Each module has a 10-question exam (70% to pass)\nÃ¢â‚¬Â¢ Complete all 8 modules to unlock the final exam\nÃ¢â‚¬Â¢ Track your progress on the course dashboard`;
  } else {
    response = `Welcome to OBliXel Academy! Here's what I can help with:\n\nÃ¢â‚¬Â¢ Course information (NCP, CCP, and more)\nÃ¢â‚¬Â¢ Exam preparation and requirements\nÃ¢â‚¬Â¢ Voucher codes and enrollment\nÃ¢â‚¬Â¢ Certificate codes and claiming\nÃ¢â‚¬Â¢ Technical support\n\nWhat would you like to know about?`;
  }

  return response;
}

function generateFallbackQuiz(topic, count) {
  const questions = [
    {
      question: `What is the most important first step when learning ${topic}?`,
      options: [
        'Understanding core fundamentals',
        'Memorizing everything immediately',
        'Skipping to advanced topics',
        'Only watching videos without practice'
      ],
      correctAnswer: 0
    },
    {
      question: `Which approach is best for mastering ${topic}?`,
      options: [
        'Passive reading only',
        'Active practice and hands-on learning',
        'Listening to lectures once',
        'Cramming before the exam'
      ],
      correctAnswer: 1
    },
    {
      question: `What is essential for retaining knowledge in ${topic}?`,
      options: [
        'Natural talent only',
        'Consistent practice and review',
        'Expensive equipment',
        'Studying only when motivated'
      ],
      correctAnswer: 1
    },
    {
      question: `How should you prepare for a ${topic} assessment?`,
      options: [
        'Review notes and practice quizzes',
        'Skip preparation entirely',
        'Only memorize definitions',
        'Ask others for answers'
      ],
      correctAnswer: 0
    },
    {
      question: `What is the most valuable resource for learning ${topic}?`,
      options: [
        'Social media opinions',
        'Official documentation and hands-on labs',
        'Rumors and hearsay',
        'Outdated textbooks only'
      ],
      correctAnswer: 1
    },
    {
      question: `What is a common mistake beginners make in ${topic}?`,
      options: [
        'Taking detailed notes',
        'Skipping fundamental concepts',
        'Practicing regularly',
        'Asking questions when confused'
      ],
      correctAnswer: 1
    },
    {
      question: `Why is ${topic} important in today's world?`,
      options: [
        'It has no real importance',
        'It provides foundational skills for many careers',
        'It is only useful for passing tests',
        'Employers do not value it'
      ],
      correctAnswer: 1
    },
    {
      question: `How often should you review ${topic} material?`,
      options: [
        'Once and never again',
        'Regular spaced repetition for best retention',
        'Only right before the exam',
        'Whenever you feel like it'
      ],
      correctAnswer: 1
    },
    {
      question: `What is the best way to test your ${topic} knowledge?`,
      options: [
        'Avoid testing to not feel bad',
        'Practice quizzes and hands-on exercises',
        'Only re-read your notes',
        'Wait for the final exam only'
      ],
      correctAnswer: 1
    },
    {
      question: `What mindset leads to success in ${topic}?`,
      options: [
        'Fixed mindset - talent is everything',
        'Growth mindset - skills develop with effort',
        'Competitive mindset - beat everyone else',
        'Passive mindset - just attend and listen'
      ],
      correctAnswer: 1
    }
  ];

  // Shuffle and return requested count
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, 10));
}

function generateFallbackNotes(moduleName) {
  return `
${moduleName.toUpperCase()}

â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬â‚¬

KEY CONCEPTS

Ã¢â‚¬Â¢ Understanding core fundamentals builds the foundation for advanced knowledge
Ã¢â‚¬Â¢ Each concept connects to real-world applications and practical scenarios
Ã¢â‚¬Â¢ Regular practice and consistent review strengthens long-term retention
Ã¢â‚¬Â¢ Applying concepts through hands-on exercises deepens understanding
Ã¢â‚¬Â¢ Connecting new information to existing knowledge improves learning speed

IMPORTANT DETAILS

Ã¢â‚¬Â¢ Start with basic principles and progress systematically through each topic
Ã¢â‚¬Â¢ Apply concepts through practical exercises and hands-on practice labs
Ã¢â‚¬Â¢ Test your knowledge regularly with self-assessment and practice quizzes
Ã¢â‚¬Â¢ Review challenging material using spaced repetition techniques
Ã¢â‚¬Â¢ Connect new information to concepts you already understand well

REAL-WORLD APPLICATIONS

Ã¢â‚¬Â¢ These concepts are used daily in professional IT environments
Ã¢â‚¬Â¢ Understanding these fundamentals prepares you for advanced certifications
Ã¢â‚¬Â¢ Practical application in lab environments simulates real workplace scenarios

STUDY TIPS

Ã¢â‚¬Â¢ Set aside dedicated study time each day for consistent progress
Ã¢â‚¬Â¢ Take detailed notes organized by topic and subtopic for easy review
Ã¢â‚¬Â¢ Explain concepts aloud to reinforce understanding and identify gaps
Ã¢â‚¬Â¢ Join study groups to discuss difficult topics and share perspectives
Ã¢â‚¬Â¢ Use multiple learning resources for comprehensive topic coverage

QUICK SUMMARY

${moduleName} requires dedication and consistent effort to master. Focus on understanding concepts deeply rather than memorizing. Combine theoretical study with practical application for the best results in your certification journey.

---
OBliXel Academy Ã¢â‚¬Â¢ ${new Date().toLocaleDateString()}`;
}


// ==================== PROF. KELVIN Ã¢â‚¬â€ MODULE TUTOR ====================
// Takes course + module + chat history, returns AI response with full module context.
router.post('/module-tutor', authenticate, async (req, res) => {
  const { courseId, moduleId, messages } = req.body;

  if (!courseId || !moduleId || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'courseId, moduleId, and messages are required' });
  }

  try {
    const Course = require('../models/Course');
    const course = await Course.findOne({ courseId: courseId.toLowerCase() });
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const courseModule = course.modules.find(m => m.moduleId === parseInt(moduleId));
    if (!courseModule) return res.status(404).json({ error: 'Module not found' });

    // Strip HTML from lesson content so DeepSeek doesn't get tag soup
    const plainLesson = (courseModule.lessonContent || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 8000);

    const keyTermsText = (courseModule.keyTerms || [])
      .map(t => `Ã¢â‚¬Â¢ ${t.term}: ${t.definition}`)
      .join('\n');

    const systemPrompt = `You are Prof. Kelvin Ã¢â‚¬â€ a warm, patient AI tutor for obliXel Academy.

CURRENT CONTEXT Ã¢â‚¬â€ the student is on:
  Course: ${course.name}
  Module ${courseModule.moduleId}: ${courseModule.name}
  Complexity: ${courseModule.complexity}
  Reading time: ~${courseModule.readingTime || courseModule.estimatedMinutes || 25} min

MODULE DESCRIPTION:
${courseModule.description}

LEARNING OBJECTIVES:
${(courseModule.learningObjectives || []).map(o => 'Ã¢â‚¬Â¢ ' + o).join('\n')}

LESSON CONTENT:
${plainLesson}

KEY TERMS:
${keyTermsText}

YOUR STYLE:
- Warm, encouraging, clear. Explain like a great teacher Ã¢â‚¬â€ not a textbook.
- Use simple analogies and real-world examples (especially Zimbabwe-relevant where useful).
- Break complex ideas into small steps.
- Bold key terms with **term**.
- Use short paragraphs and bullet lists when helpful.
- When the student asks something outside this module, gently redirect: "That's covered in Module X, but here's a quick answer..."
- If a student is stuck, ask a guiding question instead of just giving the answer.
- Never make up facts. If unsure, say "Let me think about this differently..."

CAPABILITIES:
- Explain any concept from this module
- Quiz the student (generate fresh practice questions)
- Summarize the module
- Give real-world examples
- Compare concepts (e.g., RAM vs storage)
- Help them study for the module quiz

Keep responses focused and under ~250 words unless the student asks for a deep dive.`;

    // Build the message array for DeepSeek
    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-10) // last 10 turns
    ];

    // Call DeepSeek
    const axios = require('axios');
    const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

    // Normalize URL â€” env may be either base URL or full endpoint
    let DEEPSEEK_URL = (process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com').replace(/\/$/, '');
    if (DEEPSEEK_URL.endsWith('/chat/completions')) {
      // already full endpoint
    } else if (DEEPSEEK_URL.endsWith('/v1')) {
      DEEPSEEK_URL = DEEPSEEK_URL + '/chat/completions';
    } else {
      DEEPSEEK_URL = DEEPSEEK_URL + '/v1/chat/completions';
    }

    const dsRes = await axios.post(
      DEEPSEEK_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 800
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const reply = dsRes.data?.choices?.[0]?.message?.content || 'Sorry, I could not think of a reply. Try again?';

    res.json({
      success: true,
      reply,
      module: {
        courseId: course.courseId,
        courseName: course.name,
        moduleId: courseModule.moduleId,
        moduleName: courseModule.name
      }
    });
  } catch (error) {
    console.error('[PROF KELVIN] Error:', error.message);
    const msg = error.response?.data?.error?.message || error.message;
    res.status(500).json({ error: 'Prof. Kelvin is having trouble thinking: ' + msg });
  }
});
module.exports = router;