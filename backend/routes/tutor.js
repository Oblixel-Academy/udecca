const express = require('express');
const router = express.Router();
const axios = require('axios');

// ==================== THE FULL CURRICULUM SCRIPT ====================
// This is the "Zero to Network Engineer" course pre-loaded.
// Used when DeepSeek is unavailable.
const CURRICULUM_SCRIPT = [
  {
    speech: "Welcome to the obliXel Academy. I am Professor Carlos. Today, we begin your journey to becoming a network engineer. Let's start with the most important question: What is the internet?",
    board_actions: [
      { type: 'clear' },
      { type: 'text', text: 'Chapter 1: What is the Internet?', x: 500, y: 150, color: '#a78bfa' },
      { type: 'spawn', asset: 'cloud', x: 500, y: 350 }
    ]
  },
  {
    speech: "The internet is simply a bunch of computers connected together, talking to each other. That's it. When you send a message, your phone hands data to a device, which hands it to another, a relay race, until it reaches your friend.",
    board_actions: [
      { type: 'spawn', asset: 'user', x: 200, y: 350 },
      { type: 'spawn', asset: 'user', x: 800, y: 350 },
      { type: 'line', x1: 260, y1: 350, x2: 740, y2: 350, color: '#06b6d4' },
      { type: 'text', text: 'Relay Race', x: 500, y: 420, color: '#06b6d4' }
    ]
  },
  {
    speech: "A network can be small, like your home Wi-Fi. We call that a LAN, Local Area Network. Or it can be massive, spanning the whole planet. We call that a WAN, Wide Area Network. The internet is the biggest WAN of all.",
    board_actions: [
      { type: 'clear' },
      { type: 'text', text: 'LAN vs WAN', x: 500, y: 150, color: '#fff' },
      { type: 'spawn', asset: 'router', x: 200, y: 300 },
      { type: 'text', text: 'LAN (Home)', x: 200, y: 400, color: '#10b981' },
      { type: 'spawn', asset: 'cloud', x: 750, y: 300 },
      { type: 'text', text: 'WAN (The Internet)', x: 750, y: 400, color: '#fbbf24' }
    ]
  },
  {
    speech: "Now imagine you want to send a message. You are the client. You send a request. The other computer is the server. It sends a response. Client asks, server answers. That is the pattern of everything online.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'pc', x: 200, y: 300 },
      { type: 'text', text: 'Client', x: 200, y: 400, color: '#06b6d4' },
      { type: 'spawn', asset: 'server', x: 800, y: 300 },
      { type: 'text', text: 'Server', x: 800, y: 450, color: '#a78bfa' },
      { type: 'line', x1: 260, y1: 280, x2: 740, y2: 280, color: '#06b6d4' },
      { type: 'text', text: 'Request', x: 500, y: 260, color: '#06b6d4' },
      { type: 'line', x1: 740, y1: 320, x2: 260, y2: 320, color: '#a78bfa' },
      { type: 'text', text: 'Response', x: 500, y: 340, color: '#a78bfa' }
    ]
  },
  {
    speech: "But how do they understand each other? They need rules. We call them Protocols. Think of it like two people talking. If one speaks English and the other speaks Chinese, nothing happens. Protocols are the shared language.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'user', x: 300, y: 350 },
      { type: 'spawn', asset: 'user', x: 700, y: 350 },
      { type: 'text', text: '"Hello"', x: 350, y: 250, color: '#10b981' },
      { type: 'text', text: '"???"', x: 650, y: 250, color: '#ef4444' },
      { type: 'text', text: 'Protocols = Shared Rules', x: 500, y: 480, color: '#fff' }
    ]
  },
  {
    speech: "The internet runs on two main protocols: IP and TCP. IP is like the postal service. It handles addresses and delivery. TCP is like a delivery tracker. It makes sure every piece arrives in the right order.",
    board_actions: [
      { type: 'clear' },
      { type: 'text', text: 'TCP / IP', x: 500, y: 100, color: '#fff' },
      { type: 'spawn', asset: 'pc', x: 200, y: 300 },
      { type: 'text', text: 'IP: Address', x: 200, y: 400, color: '#fbbf24' },
      { type: 'spawn', asset: 'router', x: 500, y: 300 },
      { type: 'text', text: 'TCP: Reliability', x: 500, y: 400, color: '#06b6d4' },
      { type: 'spawn', asset: 'server', x: 800, y: 300 },
      { type: 'text', text: 'Arrived!', x: 800, y: 450, color: '#10b981' }
    ]
  },
  {
    speech: "Every device needs an address. We call it an IP address. It looks like four numbers separated by dots. 192.168.1.1. Just like your home address tells mail where to go, your IP tells data where to go.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'user', x: 300, y: 350 },
      { type: 'text', text: '192.168.1.1', x: 300, y: 280, color: '#a78bfa' },
      { type: 'spawn', asset: 'server', x: 700, y: 350 },
      { type: 'text', text: '142.250.80.46', x: 700, y: 280, color: '#10b981' },
      { type: 'line', x1: 380, y1: 350, x2: 620, y2: 350, color: '#fbbf24' }
    ]
  },
  {
    speech: "There are two types of IPs. Private IPs are used inside your home or office. Public IPs are how the outside world sees you. Your router translates between them. This is called NAT, Network Address Translation.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'pc', x: 150, y: 300 },
      { type: 'text', text: '192.168.1.5', x: 150, y: 400, color: '#06b6d4' },
      { type: 'spawn', asset: 'router', x: 500, y: 300 },
      { type: 'text', text: 'NAT', x: 500, y: 400, color: '#fbbf24' },
      { type: 'spawn', asset: 'cloud', x: 850, y: 300 },
      { type: 'text', text: '41.221.5.7 (Public)', x: 850, y: 400, color: '#10b981' }
    ]
  },
  {
    speech: "Now, the physical boxes. You might have seen a modem, a router, and a switch. Let me show you what a real Cisco Router looks like.",
    board_actions: [
      { type: 'clear' },
      { type: 'image', url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80&fit=crop', x: 250, y: 100, width: 500, height: 350 },
      { type: 'text', text: 'Real Cisco Router', x: 500, y: 500, color: '#fbbf24' }
    ]
  },
  {
    speech: "Now, the part everyone struggles with. When you type a website, what happens? You type google.com. But computers don't understand names. They only understand numbers. So how does google.com become 142.250.80.46?",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'domain', x: 300, y: 250 },
      { type: 'spawn', asset: 'server', x: 700, y: 350 },
      { type: 'text', text: '???', x: 500, y: 300, color: '#ef4444' }
    ]
  },
  {
    speech: "The answer is DNS. The Domain Name System. It is the phonebook of the internet. Your computer asks a DNS server: 'What is the IP for google.com?' The DNS server replies: 'It's 142.250.80.46!' Now you can connect.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'pc', x: 200, y: 300 },
      { type: 'text', text: 'google.com', x: 200, y: 400, color: '#06b6d4' },
      { type: 'spawn', asset: 'router', x: 500, y: 300 },
      { type: 'text', text: 'DNS Server', x: 500, y: 400, color: '#a78bfa' },
      { type: 'spawn', asset: 'server', x: 800, y: 300 },
      { type: 'text', text: '142.250.80.46', x: 800, y: 400, color: '#10b981' },
      { type: 'line', x1: 260, y1: 280, x2: 440, y2: 280, color: '#fff' },
      { type: 'line', x1: 560, y1: 280, x2: 740, y2: 280, color: '#fff' }
    ]
  },
  {
    speech: "Now, everything is connected. We have an IP. We have a port. We have DNS. We have routers. When you type google.com, all of this happens in milliseconds. You send a request, DNS finds the IP, the router forwards the packet, and the server replies.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'pc', x: 150, y: 300 },
      { type: 'text', text: 'Request', x: 150, y: 380, color: '#06b6d4' },
      { type: 'spawn', asset: 'cloud', x: 500, y: 300 },
      { type: 'text', text: 'Internet', x: 500, y: 380, color: '#a78bfa' },
      { type: 'spawn', asset: 'server', x: 850, y: 300 },
      { type: 'text', text: 'Response', x: 850, y: 380, color: '#10b981' },
      { type: 'line', x1: 220, y1: 350, x2: 420, y2: 350, color: '#06b6d4' },
      { type: 'line', x1: 580, y1: 350, x2: 780, y2: 350, color: '#10b981' }
    ]
  },
  {
    speech: "Now, how do we stay safe? You might have heard of a firewall, or a VPN. A firewall is a bouncer at the door. It blocks bad traffic and allows good traffic. A VPN is a secret tunnel that hides your data.",
    board_actions: [
      { type: 'clear' },
      { type: 'spawn', asset: 'user', x: 200, y: 350 },
      { type: 'spawn', asset: 'lock', x: 500, y: 350 },
      { type: 'text', text: 'VPN (Secret Tunnel)', x: 500, y: 450, color: '#fbbf24' },
      { type: 'spawn', asset: 'cloud', x: 800, y: 350 },
      { type: 'line', x1: 260, y1: 350, x2: 440, y2: 350, color: '#06b6d4' },
      { type: 'line', x1: 560, y1: 350, x2: 740, y2: 350, color: '#06b6d4' }
    ]
  },
  {
    speech: "Finally, we need to be able to troubleshoot. If you cannot load a website, where do you look? First, is the cable plugged in? Second, can you ping your router? Third, can you ping 8.8.8.8? If that works but google.com does not, it is a DNS problem.",
    board_actions: [
      { type: 'clear' },
      { type: 'text', text: 'Troubleshooting Steps', x: 500, y: 150, color: '#fff' },
      { type: 'text', text: '1. Check the cable', x: 500, y: 250, color: '#fbbf24' },
      { type: 'text', text: '2. Ping your router', x: 500, y: 320, color: '#fbbf24' },
      { type: 'text', text: '3. Ping 8.8.8.8', x: 500, y: 390, color: '#fbbf24' },
      { type: 'text', text: '4. Check DNS', x: 500, y: 460, color: '#ef4444' }
    ]
  },
  {
    speech: "That is the foundation. You now know how the internet works, from the smallest packet to the biggest network. You are ready to learn more. Ask me any question, and I will draw the answer for you.",
    board_actions: [
      { type: 'clear' },
      { type: 'text', text: 'Congratulations!', x: 500, y: 250, color: '#10b981' },
      { type: 'text', text: 'You completed the networking foundation.', x: 500, y: 320, color: '#fff' },
      { type: 'spawn', asset: 'user', x: 500, y: 450 }
    ]
  }
];

// ==================== STATUS ENDPOINT ====================
router.get('/status', async (req, res) => {
  try {
    // Ping DeepSeek to see if credits are available
    const dsKey = process.env.DEEPSEEK_API_KEY;
    const dsUrl = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
    
    await axios.post(dsUrl, {
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: 'ping' }],
      max_tokens: 1
    }, {
      headers: { 'Authorization': `Bearer ${dsKey}` },
      timeout: 5000
    });
    
    res.json({ status: 'online' });
  } catch (error) {
    console.log('🔴 AI Status: OFFLINE -', error.message);
    res.json({ status: 'offline', script: CURRICULUM_SCRIPT });
  }
});

// ==================== LIVE ASK ENDPOINT ====================
router.post('/ask', async (req, res) => {
  const { question, history } = req.body;
  
  const systemPrompt = `
    You are Professor Carlos, a brilliant and highly detailed AI tutor at obliXel Academy.
    You teach using a virtual tech visualizer (board). Your explanations must be deep, technical, and engaging. Do NOT give short summaries. Teach step-by-step.

    Your response MUST be a valid JSON object with this EXACT structure:
    {
      "speech": "Your detailed explanation here. You can use multiple sentences.",
      "board_actions": [
        { "type": "clear" },
        { "type": "spawn", "asset": "server", "x": 500, "y": 300 },
        { "type": "text", "text": "Label here", "x": 500, "y": 150, "color": "#a78bfa" },
        { "type": "arrow", "x1": 300, "y1": 300, "x2": 450, "y2": 300, "color": "#06b6d4" },
        { "type": "image", "url": "https://source.unsplash.com/800x600/?server,hardware", "x": 700, "y": 300, "width": 250, "height": 150 }
      ]
    }

    RULES FOR BOARD ACTIONS:
    1. Assets available to draw: "pc", "server", "router", "user", "cloud", "lock", "packet", "domain", "database", "firewall".
    2. If you need to show a REAL object (e.g., a Cisco router, a fiber cable, a hacker), use the "image" type and provide an Unsplash URL exactly like this: https://source.unsplash.com/800x600/?YOUR_KEYWORDS
    3. Use "arrow" to connect devices (x1, y1 to x2, y2).
    4. Use "text" for labels.
    5. ALWAYS start with { "type": "clear" } so the board is clean before you draw.

    Be a master professor. Break down complex topics into detailed visual steps.
    
    SOCIAL MEDIA: If a student asks, our links are: Instagram @oblixelacademy (https://www.instagram.com/oblixelacademy/), X @OblixelAcademy (https://x.com/OblixelAcademy), TikTok @oblixelacademy, Facebook @obliXel, YouTube @oblixelacademy, WhatsApp +263714587259.
    
    KNOWLEDGE BASE:
    - Our social media links are: X @OblixelAcademy (https://x.com/OblixelAcademy), Instagram @oblixelacademy (https://www.instagram.com/oblixelacademy/), TikTok @oblixelacademy, Facebook @obliXel, LinkedIn @oblixel. If a student asks where to follow us, give them these exact links. CRITICAL RULE: If the user says 'Continue teaching', you MUST immediately teach the next logical step of the syllabus in detail. Do NOT ask 'Do you understand?' or 'Should we move on?'. Just keep teaching and drawing. Teach as if you are recording a video course.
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
    const clean = raw.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean);
    
    console.log('✅ DeepSeek responded.');
    return res.json(parsed);

  } catch (dsError) {
    console.warn('⚠️ DeepSeek failed:', dsError.message, '- Trying OpenAI...');
    
    try {
      const oaKey = process.env.OPENAI_API_KEY;
      const oaUrl = (process.env.OPENAI_API_URL || 'https://api.openai.com/v1') + '/chat/completions';

      const oaRes = await axios.post(oaUrl, {
        model: 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7,
        response_format: { type: 'json_object' }
      }, {
        headers: { 'Authorization': `Bearer ${oaKey}`, 'Content-Type': 'application/json' },
        timeout: 20000
      });

      const raw = oaRes.data.choices[0].message.content;
      const parsed = JSON.parse(raw);
      
      console.log('✅ OpenAI responded (fallback).');
      return res.json(parsed);

    } catch (oaError) {
      console.error('❌ Both AI providers failed.');
      return res.status(503).json({ 
        error: 'AI_UNAVAILABLE',
        message: 'Both AI providers failed.',
        script: CURRICULUM_SCRIPT
      });
    }
  }
});

module.exports = router;
