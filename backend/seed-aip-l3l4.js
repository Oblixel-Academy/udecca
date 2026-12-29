require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const img=(s,c)=>`<figure style="margin:16px 0"><img src="${s}" alt="${c}" style="width:100%;border-radius:14px;display:block"><figcaption style="font-size:12px;color:#6a6f73;margin-top:6px">${c}</figcaption></figure>`;
const box=(t,b)=>`<div style="background:#f7f9fa;border:1px solid #e5e7eb;border-left:4px solid #7c3aed;border-radius:10px;padding:12px 14px;margin:14px 0"><strong>${t}</strong><p style="margin:6px 0 0">${b}</p></div>`;
const I={
persona:'https://www.sethco.ai/wp-content/uploads/2026/03/Gemini_Generated_Image_l1528rl1528rl152-1024x535.png',
fewshot:'https://media.beehiiv.com/cdn-cgi/image/fit=scale-down,format=auto,onerror=redirect,quality=80/uploads/asset/file/8faaf8ad-3a1a-4186-90a0-7c937a731c29/image.png?t=1760243874',
format:'https://media.beehiiv.com/cdn-cgi/image/fit=scale-down,format=auto,onerror=redirect,quality=80/uploads/asset/file/546b6049-9d84-451a-a37d-94aedb730c07/image.png?t=1766544984',
limits:'https://www.learnstackos.com/_next/image?url=%2Fimages%2Farticles%2Ftell-ai-what-not-to-do.webp&w=1080&q=75',
loop:'https://api.readsol.com/storage/uploads/2026/11/VWgHGn1BzMXhCKbPwmPBvTuHqbsFPtKjkpLhwJAP.webp',
chain:'https://algorithmine.com/_next/image?url=https%3A%2F%2Fapi.algorithmine.com%2Fapi%2Fimages%2F69fede65c52f40089d7412ed717d2ae4&w=3840&q=75'
};
const N={
3:`<h2 id="role">1. Role prompting: give AI a job</h2><p>Look at picture: same AI, sliders for empathy, tone, formality, humour, and roles like Business Advisor, Friendly Mentor, Creative Assistant. That is role prompting. You choose who AI must be before it answers.</p>${img(I.persona,'AI persona diagram: adjust role, tone and formality, get Business Advisor, Mentor or Creative Assistant.')}<p>Role changes three things: <strong>depth</strong> how expert, <strong>tone</strong> how it speaks, <strong>judgement</strong> what it notices.</p><pre>Same question, 3 roles:
You are a teacher for kids: explain saving money.
You are a bank advisor: explain saving money.
You are a Harare market trader: explain saving money.</pre><p>Teacher uses simple examples. Bank advisor talks interest and accounts. Trader talks daily cash, stock, and not eating capital. Role is powerful, use it every time.</p><p><strong>Good roles:</strong> senior accountant, Form 4 maths teacher, social media marketer for small shops, customer care agent, CV writer, business mentor in Zimbabwe.</p>
<h2 id="fewshot">2. Examples teach faster: few-shot</h2><p>Diagram shows examples first, then your new input, then model output following pattern. Showing beats explaining.</p>${img(I.fewshot,'Few-shot diagram: Example 1, Example 2, then your input, AI copies the pattern.')}<pre>Write captions in this style:
Shoes: Walk like you own the road.
Watch: Time respects those who respect it.
Now write for: bag, phone, perfume.</pre><p>One example is one-shot, few examples is few-shot, no example is zero-shot. For style, format, classification, examples win.</p><pre>Classify customer message: happy, angry, or asking price.
Example: Thank you, received my order = happy
Example: This is taking too long! = angry
Now classify: How much is delivery to Borrowdale?</pre>
<h2 id="format">3. Control format, control usefulness</h2><p>Picture left: wall of text, messy and unscannable. Right: clean table, ready to use. Same information, format makes it useful or useless.</p>${img(I.format,'Structured output: wall of text vs clean table. Ask for table, list or headings.')}<ul><li><strong>Table:</strong> compare prices, plans, pros and cons.</li><li><strong>Bullet list:</strong> quick points, checklist.</li><li><strong>Numbered steps:</strong> instructions, process.</li><li><strong>Headings:</strong> long notes, reports.</li><li><strong>Email / script / post:</strong> ready to copy and send.</li></ul><pre>Compare 3 business ideas for Harare, $300 budget.
Table columns: Idea, Startup cost, Daily profit chance, Risk, First step.
No long paragraphs.</pre>
<h2 id="limits">4. Limits: tell AI what NOT to do</h2><p>Illustration shows forbidden items crossed out before AI produces clean document. Limits stop rambling, invention and wrong tone.</p>${img(I.limits,'Tell AI what not to do: cross out forbidden things, get clean result.')}<pre>Rules:
- Maximum 5 points
- Simple English, no big words
- Prices in USD only
- Do not promise refund or delivery date
- Use only facts I gave, if missing say missing</pre><p>Limits are not rude, they are professional instructions. Boss gives rules to worker same way.</p>
<h2 id="combine">5. Combine all core concepts</h2><pre>You are a business mentor in Zimbabwe. (Role)
I have $300, sell to students, WhatsApp only. (Context)
Give 3 business ideas. (Task)
Table: idea, cost, risk, first step. (Format)
Example style: Phone accessories, $150 stock, low risk, buy from Gulf Complex. (Example)
Maximum 3 ideas, no loans, no rent shop. (Limits)</pre><p>That one prompt uses everything from Lesson 1 to 3. This is core skill.</p>
<h2 id="try3">6. Practice drill</h2><p>1. Ask same question with 3 roles, compare. 2. Give 2 caption examples, ask 5 more. 3. Ask comparison as paragraph, then as table, feel difference.</p>${box('Lesson 3 summary','Role sets expert level, examples teach pattern, format makes answer usable, limits stop nonsense.')}`,
4:`<h2 id="loop">1. Practice loop: draft, feedback, improve</h2><p>Picture shows messy draft going round loop becoming clean, structured, checked final document. Hands-on prompting is this loop, not one perfect prompt.</p>${img(I.loop,'Refinement loop: messy draft, cleaner draft, structured draft, polished final with checkmarks.')}<ol><li><strong>Prompt:</strong> first version.</li><li><strong>Read critically:</strong> what is wrong, missing, too long?</li><li><strong>Fix one thing:</strong> shorter, add example, change tone.</li><li><strong>Repeat:</strong> 3 to 5 rounds is normal professional work.</li></ol>
<h2 id="fix">2. Fixing bad answers</h2><ul><li>Too long: Cut to half, keep main points only.</li><li>Too boring: Add real-life Zimbabwe example.</li><li>Too hard: Explain like I am 12, simple English.</li><li>Wrong tone: Friendly, like talking to customer on WhatsApp.</li><li>Too generic: Make it for Harare, USD, EcoCash, students.</li><li>Missing prices: Add price table.</li></ul><pre>Good start. Now fix:
1. Shorter
2. Add USD prices
3. End with question
Keep headline same.</pre>
<h2 id="chain">3. Chain of thought: think step by step</h2><p>Diagram: Problem, intermediate thought, analysis, next step, conclusion. For maths, money and logic, do not let AI jump to answer.</p>${img(I.chain,'Chain of thought diagram: problem, intermediate thought, analysis, next step, conclusion.')}<pre>A shop buys 40 shirts at $6 each, sells at $10,
transport $25. Profit?
Think step by step, show working, then final answer.</pre><p>Step-by-step working reduces mistakes and lets you check where error is. Use for calculations, decisions, planning, debugging.</p>
<h2 id="hands">4. Hands-on project A: advert</h2><pre>Round 1: You are marketer. Advert for hair salon,
Braeside Harare, braids from $15, WhatsApp booking.
Round 2: Shorter, add prices table: braids, weave, nails.
Round 3: 3 versions: friendly, urgent weekend special, for students.
Round 4: Pick best, add emojis, call to action.</pre>
<h2 id="hands2">5. Hands-on project B: study</h2><pre>Round 1: You are Form 4 biology teacher.
Explain osmosis, simple example with potato.
Round 2: Quiz me 5 questions, one at a time, wait my answer.
Round 3: Mark me, explain mistakes, give memory trick.</pre><p>Notice AI becomes teacher, not answer machine. That is how you actually learn.</p>
<h2 id="hands3">6. Hands-on project C: business decision</h2><pre>I have $500. Compare selling phone accessories
vs selling second-hand clothes in Harare.
Table: startup, profit, risk, speed to first sale.
Think step by step, then recommend one and why.
What assumptions did you make?</pre><p>Last question is gold: What assumptions did you make? It exposes guessing.</p>
<h2 id="check4">7. Self-check prompt</h2><pre>Before final answer, check your work.
List any fact, price or date you are unsure about.
Do not invent.</pre><p>Use this for important work. Still verify yourself, AI can be confidently wrong.</p>
<h2 id="try4">8. Practice drill</h2><p>Pick advert, study or business project above. Do minimum 4 rounds. Save every prompt and note what improved each round. That notebook is evidence of skill.</p>${box('Lesson 4 summary','Prompt, read, fix one thing, repeat. Think step by step for logic. Ask assumptions and self-check.')}`
};
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const c=await db.collection('courses').findOne({courseId:'learn-ai-prompting'});
 if(!c) throw new Error('Course not found');
 for(const m of c.modules){ if(N[m.moduleId]){ m.lessonContent=N[m.moduleId]; m.readingTime=25; } }
 await db.collection('courses').updateOne({courseId:'learn-ai-prompting'},{$set:{modules:c.modules}});
 console.log('DONE L3 chars',N[3].length,'images',(N[3].match(/<img/g)||[]).length,'L4 chars',N[4].length,'images',(N[4].match(/<img/g)||[]).length);
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
