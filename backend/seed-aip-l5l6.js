require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const img=(s,c)=>`<figure style="margin:16px 0"><img src="${s}" alt="${c}" style="width:100%;border-radius:14px;display:block"><figcaption style="font-size:12px;color:#6a6f73;margin-top:6px">${c}</figcaption></figure>`;
const box=(t,b)=>`<div style="background:#f7f9fa;border:1px solid #e5e7eb;border-left:4px solid #7c3aed;border-radius:10px;padding:12px 14px;margin:14px 0"><strong>${t}</strong><p style="margin:6px 0 0">${b}</p></div>`;
const I={
email:'https://formeigyo.mugenkaitaku.com/img/a_sales-email-subject-line_c.jpg',
shop:'https://get-locals.ca/img/SMM.png',
quiz:'https://images.ctfassets.net/qjx9ft491zqv/9tfjFjBuEIVf1MTtaelhX/0d0ffa9308c97ade6dc23aef7ce5fd09/ai-quiz-practice-for-students.png',
system:'https://github.mootoo.workers.dev/rahulguha/promptly/raw/main/img/prompt_anatomy.png',
data:'https://itgtechnology.vn/wp-content/uploads/2025/12/phan-mem-nhan-su-tien-luong-02.jpg',
support:'https://atbridges.ai/img/frontend/chatbot/customer-support.webp'
};
const N={
5:`<h2 id="work">1. Prompting for work: emails and reports</h2><p>Picture shows person composing email: subject line, body, send button. AI is best here when you give rough notes and let it clean language, not invent facts.</p>${img(I.email,'Composing a professional email: subject, body, send. Give AI your rough notes to clean.')}<pre>Turn these rough notes into professional email.
Keep dates, names, amounts exactly.
Polite, clear, under 150 words. Add subject line.
Notes: meeting moved tue 10am, bring sales report,
boss wants q3 numbers, room 2</pre><p>Other work prompts: summarise meeting notes into action list who does what by when, turn report into 5 bullet points for manager, rewrite CV bullet points with numbers, prepare interview questions.</p><pre>Summarise these meeting notes.
Table: Task, Owner, Deadline.
Only use notes, if owner missing write Unassigned.</pre>
<h2 id="business">2. Prompting for business: shop on the phone</h2><p>Illustration: shop inside smartphone, social icons around, discount, cart, delivery. That is modern small business in Zimbabwe too: WhatsApp, Facebook, TikTok shop window.</p>${img(I.shop,'Shop inside a phone with social media, discount and cart: prompting for online selling.')}<p>Business prompt must always give: product, price, customer, place, how to buy.</p><pre>You are social media marketer for small shop Harare.
Product: ladies handbags $12-20, new stock Friday.
Customers: working women 25-40.
Write Facebook post + WhatsApp broadcast version.
Friendly, urgency, order on WhatsApp, delivery CBD free.</pre><p>More business uses: product descriptions, reply angry customer, price list table, weekly content plan 7 posts, competitor comparison, promotion ideas with small budget.</p><pre>Make 7-day content plan for phone accessories shop.
Table: Day, Post idea, Caption hook, Call to action.
Budget $0, only phone photos.</pre>
<h2 id="study">3. Prompting for study: AI tutor and quiz</h2><p>Picture: student answering AI quiz practice on laptop, photosynthesis questions. That is correct study use: AI questions you, you answer, AI marks.</p>${img(I.quiz,'AI quiz practice: student answering questions, AI marking. Learn by answering, not copying.')}<pre>You are Form 4 biology teacher.
Teach photosynthesis in 3 short sections.
After each section quiz me 2 questions, wait my answer.
Mark me, explain mistakes simple, use maize example.</pre><p>Study prompts that work: explain like I am 12, make flashcards question and answer, give memory trick, mark my essay and show 3 improvements, make revision timetable from my subjects and exam date.</p>${box('Warning','Asking AI do my homework gives paper, not knowledge. Exam room has no AI. Use AI to teach and test you.')}
<h2 id="job">4. Prompting for job hunting</h2><pre>You are CV writer. Shop assistant, 2 years, Harare supermarket,
till, stock counting, customer service.
Write CV summary 3 sentences + 6 bullet points with numbers.
Then give 10 interview questions and strong answer tips.</pre>
<h2 id="real">5. Real project: one week content + replies</h2><p>Combine: Monday advert, Tuesday customer reply templates, Wednesday price list, Thursday quiz yourself on product knowledge, Friday promotion. Save all prompts. That is real-world prompting system for a business.</p>
<h2 id="try5">6. Practice drill</h2><p>Do one work prompt, one business prompt, one study prompt today. Real ones from your life, not textbook. Save best version of each.</p>${box('Lesson 5 summary','Work: clean rough notes. Business: product price customer place how to buy. Study: teach and quiz me.')}`,
6:`<h2 id="system">1. System instructions: permanent rules</h2><p>Diagram shows layers: System Prompt on top, Meta Role persona, Task template, Answer Guidance, Variable Values. Advanced prompting is building layers once, reusing many times.</p>${img(I.system,'Prompt anatomy layers: system prompt, persona role, task template, answer guidance, values.')}<pre>System rules for every answer:
- Simple English
- Zimbabwe context, USD, EcoCash
- Short paragraphs, bullet points
- Ask me if information missing, do not invent
- End with next action step</pre><p>Set once in tools that allow custom instructions, benefit every chat. No system setting? Paste rules at start of chat, same effect.</p>
<h2 id="persona">2. Build a reusable persona</h2><p>Picture: support chatbot with headset, chat panel beside it. Persona is that assistant character: role + knowledge + tone + rules.</p>${img(I.support,'Customer support chatbot persona: headset, friendly tone, chat replies.')}<pre>You are Tariro, customer care for phone shop in Harare.
Tone: friendly, patient, simple English, some Shona greeting.
Knowledge: prices list below, delivery CBD $2, outskirts $5.
Rules: never promise refund, never invent stock,
if unsure say: Let me check with manager.
Now reply to customer: [paste message]</pre><p>Build personas for: tutor, marketer, accountant assistant, sales agent, interview coach. Save persona text, reuse daily.</p>
<h2 id="data">3. Prompting with data</h2><p>Laptop shows spreadsheet tables and charts: bar, pie, line. AI can summarise and find patterns if you paste data and control it.</p>${img(I.data,'Spreadsheet dashboard with tables and charts: paste data, ask AI for patterns.')}<pre>Here is my sales this week: [paste table]
Use only this data.
1. Total sales and best day
2. Best selling product
3. One pattern you notice
4. One action for next week
If data missing, say missing. Show working.</pre><p>Also: convert list to table, clean names and phone numbers format, group expenses by category, compare this month vs last month. Always check totals yourself.</p>
<h2 id="template">4. Templates with variables</h2><pre>Template advert:
Write WhatsApp advert for [PRODUCT], price [PRICE],
for [CUSTOMER] in [TOWN], benefit [BENEFIT],
order by [HOW TO BUY]. Short, exciting.</pre><p>Fill brackets each time, 10 seconds, consistent quality. Businesses and teachers win with templates.</p>
<h2 id="advanced">5. Advanced moves</h2><ul><li><strong>Ask assumptions:</strong> What did you assume? Exposes guessing.</li><li><strong>Give options:</strong> Give 3 versions, serious friendly urgent, I choose.</li><li><strong>Score yourself:</strong> Rate answer 1-10 for clarity, then improve weakest part.</li><li><strong>Devil advocate:</strong> Argue against my business idea, find risks.</li><li><strong>Step back:</strong> Before answering, list what information is missing.</li></ul><pre>Before you answer, list missing information.
Then ask me those questions. Do not guess.</pre>
<h2 id="try6">6. Practice drill</h2><p>Build one persona for your real need, one template with brackets, and run one data prompt with your own list or prices. Save all three.</p>${box('Lesson 6 summary','System rules once, persona reusable, data with control, templates with variables, ask assumptions.')}`
};
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const c=await db.collection('courses').findOne({courseId:'learn-ai-prompting'});
 if(!c) throw new Error('Course not found');
 for(const m of c.modules){ if(N[m.moduleId]){ m.lessonContent=N[m.moduleId]; m.readingTime=25; } }
 await db.collection('courses').updateOne({courseId:'learn-ai-prompting'},{$set:{modules:c.modules}});
 console.log('DONE L5 chars',N[5].length,'images',(N[5].match(/<img/g)||[]).length,'L6 chars',N[6].length,'images',(N[6].match(/<img/g)||[]).length);
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
