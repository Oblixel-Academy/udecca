const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');

function formatAIResponse(text) {
  if (!text) return '';
  let formatted = text;
  formatted = formatted.replace(/\n([A-Z][A-Za-z\s]{2,40})\n/g, '\n\n$1 \n');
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

router.post('/chat', authenticate, async (req, res) => {
  try {
    const { message } = req.body;
    const cleanMessage = message ? message.trim().toLowerCase() : '';
    let response = '';

    if (cleanMessage.includes('hello') || cleanMessage.includes('hi') || cleanMessage.includes('hey')) {
      response = 'Hello! I am your obliXel AI study assistant. How can I help you today?';
    } else if (cleanMessage.includes('help')) {
      response = 'I can help you with:\n- Course information (NCP, CCP)\n- Exam preparation\n- Voucher codes\n- Certificate claiming\n\nWhat would you like to know?';
    } else if (cleanMessage.includes('ncp') || cleanMessage.includes('network')) {
      response = 'Network Certified Professional (NCP):\n- 8 comprehensive modules\n- Networking certification\n- $379 Exam Only / $599 Learning Path\n- Covers OSI model, routing, switching, security';
    } else if (cleanMessage.includes('ccp') || cleanMessage.includes('computer')) {
      response = 'Computer Certified Professional (CCP):\n- 8 comprehensive modules\n- Computing certification\n- $429 Exam Only / $679 Learning Path\n- Covers hardware, OS, programming, databases';
    } else if (cleanMessage.includes('voucher')) {
      response = 'About Vouchers:\n- Vouchers provide instant enrollment\n- Each voucher code works ONCE\n- Enter your code at checkout\n- Some vouchers give FREE enrollment\n\nContact support if your voucher is not working.';
    } else {
      response = 'Welcome to OBliXel Academy!\n\nHere is what I can help with:\n- Course information (NCP, CCP, and more)\n- Exam preparation and requirements\n- Voucher codes and enrollment\n- Certificate codes and claiming\n- Technical support\n\nWhat would you like to know about?';
    }

    const formattedResponse = formatAIResponse(response);
    res.json({ success: true, response: formattedResponse });

  } catch (error) {
    console.error('[AI CHAT ERROR]', error);
    res.status(500).json({ success: false, response: 'An error occurred while processing your request.' });
  }
});

module.exports = router;