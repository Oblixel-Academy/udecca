require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const img=(s,c)=>`<figure style="margin:16px 0"><img src="${s}" alt="${c}" style="width:100%;border-radius:14px;display:block"><figcaption style="font-size:12px;color:#6a6f73;margin-top:6px">${c}</figcaption></figure>`;
const box=(t,b)=>`<div style="background:#f7f9fa;border:1px solid #e5e7eb;border-left:4px solid #7c3aed;border-radius:10px;padding:12px 14px;margin:14px 0"><strong>${t}</strong><p style="margin:6px 0 0">${b}</p></div>`;
const I={
vague:'https://blog.onlinejobs.ph/wp-content/uploads/2016/01/Vague.jpg',
hallu:'https://anovate.ai/blog-assets/how-to-prevent-ai-hallucinations/Hero.png',
privacy:'https://lp.digiwunderdemo.de/wp-content/uploads/2023/08/Private-data-bro.png',
verify:'https://museprompt.site/uploads/fact-check-ai-draft-2.jpg',
portfolio:'https://theartofeducation.edu/wp-content/uploads/2021/03/MARCH_LessonSharingEtiquette_PHOTO1.jpg'
};
const N={
7:`<h2 id="vague">1. Mistake 1: vague prompt</h2><p>Picture: people around giant question mark, confused. That is AI with vague prompt, and you reading generic answer.</p>${img(I.vague,'Vague communication: giant question mark, everyone confused. Fix with role task context format.')}<p><strong>Fix:</strong> Role + Task + Context/Audience + Format, every time. Make it better is not instruction. Rewrite as WhatsApp advert for students, $20, friendly is instruction.</p>
<h2 id="hallu">2. Mistake 2: trusting hallucination</h2><p>Diagram left red: incorrect facts, outdated, made-up references, confident but wrong. Right blue: grounding, verification, human review. AI can sound sure while inventing price, date, law, book title.</p>${img(I.hallu,'AI hallucination vs prevention: incorrect facts and made-up references vs verification and human review.')}<pre>Use only facts I gave.
If unsure, say unsure.
List claims I must verify myself.</pre><p><strong>Fix:</strong> verify money, dates, medical, legal, exam facts from trusted source yourself. AI draft, human decides.</p>
<h2 id="privacy">3. Mistake 3: sharing private data</h2><p>Illustration: padlock, hidden password, bank cards, ID folder, location. Never paste those into AI.</p>${img(I.privacy,'Privacy: padlock, password, bank cards, ID, location. Never paste private data into AI.')}<ul><li>Never: passwords, PIN, EcoCash PIN, bank card, ID number.</li><li>Careful: customer phone numbers, home address, private documents.</li><li>Safe way: replace names with Customer A, remove numbers, keep only needed part.</li></ul>
<h2 id="copy">4. Mistake 4: copy without reading</h2><p>Image: magnifying glass over draft, red pen crossing errors. That is your job before sending AI work to boss or customer.</p>${img(I.verify,'Fact-check draft: magnifying glass, red corrections. Read and check before you send.')}<p>Check names, prices, dates, tone, promises. One wrong price in advert costs real money and trust.</p>
<h2 id="more">5. More common mistakes</h2><ul><li><strong>One giant prompt:</strong> break into steps.</li><li><strong>No audience:</strong> answer fits nobody.</li><li><strong>Accept first draft:</strong> do 3 rounds improve.</li><li><strong>Homework copying:</strong> learn nothing, fail exam.</li><li><strong>Wrong country:</strong> say Zimbabwe, USD, EcoCash.</li><li><strong>Blaming AI:</strong> fix prompt, context, format, limits.</li></ul>
<h2 id="rescue">6. Rescue prompts</h2><pre>That was too generic. Make it for [audience] in [place].
What assumptions did you make?
Give shorter version, table format.
Check your answer, list possible mistakes.</pre>
<h2 id="try7">7. Practice drill</h2><p>Take one bad answer you got before. Name mistake: vague, hallucination, format, audience? Rewrite prompt fixing it. Save before and after.</p>${box('Lesson 7 summary','Vague in, generic out. Verify facts. Protect private data. Read before send.')}`,
8:`<h2 id="project">1. Final project: your prompt pack</h2><p>Photo shows final portfolio checklist in hands: review every item, tick ready to go. Your final project is same: checklist of prompts you built and tested.</p>${img(I.portfolio,'Final portfolio checklist: review each item, tick ready. Build your prompt pack same way.')}<p>Choose one track: <strong>Business, Study, or Work.</strong> Build prompt pack of minimum 8 prompts you actually tested.</p>
<h2 id="business8">2. Business track example</h2><ol><li>Advert prompt with product price customer place</li><li>WhatsApp broadcast version</li><li>Price list table prompt</li><li>Angry customer reply persona</li><li>7-day content plan prompt</li><li>Promotion idea prompt small budget</li><li>Product description template with variables</li><li>Sales data summary prompt</li></ol>
<h2 id="study8">3. Study track example</h2><ol><li>Explain like I am 12 prompt</li><li>Teach in sections prompt</li><li>Quiz me one at a time prompt</li><li>Mark me and explain mistakes prompt</li><li>Flashcards prompt</li><li>Memory trick prompt</li><li>Revision timetable prompt</li><li>Essay feedback prompt</li></ol>
<h2 id="work8">4. Work track example</h2><ol><li>Rough notes to professional email</li><li>Meeting notes to action table</li><li>Report to bullet summary</li><li>CV summary and bullets</li><li>Interview questions and answers</li><li>Customer reply templates</li><li>Data summary prompt</li><li>Presentation outline prompt</li></ol>
<h2 id="quality">5. Quality checklist before exam</h2><ul><li>Every prompt has role, task, context, format</li><li>At least 2 prompts use examples</li><li>At least 2 use table or list format</li><li>At least 1 persona or template with variables</li><li>You improved each prompt minimum 2 rounds</li><li>No private data in pack</li><li>You can explain why each prompt works</li></ul>
<h2 id="exam">6. Exam and certificate</h2><p>Complete this lesson, then final exam unlocks. Exam tests: formula, role, examples, format, limits, context, steps, hallucination, privacy, fixing bad answers. Revise summaries at end of each lesson, they are exam map.</p><pre>Revision prompt:
You are examiner. Quiz me on AI prompting,
one question at a time, wait my answer,
mark me and explain. Topics: role, context,
format, examples, limits, hallucination, privacy.</pre>
<h2 id="next">7. After certificate</h2><p>Use prompt pack weekly, add new prompts, remove weak ones. Skill grows by real use: business sales, study marks, work speed. Certificate proves learning, prompt pack proves ability.</p>${box('Course summary','Role + Task + Context + Format. Examples teach, limits control, steps build, follow-up improves, verify always.')}
<p><strong>Well done.</strong> Finish project checklist, mark lesson complete, take final exam.</p>`
};
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const c=await db.collection('courses').findOne({courseId:'learn-ai-prompting'});
 if(!c) throw new Error('Course not found');
 for(const m of c.modules){ if(N[m.moduleId]){ m.lessonContent=N[m.moduleId]; m.readingTime=25; } }
 await db.collection('courses').updateOne({courseId:'learn-ai-prompting'},{$set:{modules:c.modules}});
 console.log('DONE L7 chars',N[7].length,'images',(N[7].match(/<img/g)||[]).length,'L8 chars',N[8].length,'images',(N[8].match(/<img/g)||[]).length);
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
