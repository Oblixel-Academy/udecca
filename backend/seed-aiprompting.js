require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const CID='learn-ai-prompting';
const N={
1:`<h2 id="what">What is a prompt?</h2><p>A prompt is the instruction you give an AI. The AI does not read your mind, it reads your words. Weak words give weak answers, clear words give strong answers.</p><p><strong>Weak:</strong> Write about business.</p><p><strong>Strong:</strong> Write a 150-word Facebook post for a Harare bakery selling fresh bread, friendly tone, end with a call to order on WhatsApp.</p><h2 id="golden">The golden rule</h2><p>Tell the AI four things: <strong>who it is, what to do, who it is for, and how the answer must look</strong>. We call this Role + Task + Audience + Format.</p><pre>You are a maths teacher. Explain fractions to a 12-year-old using pizza examples. Use short paragraphs and end with 3 practice questions.</pre><h2 id="try">Try this now</h2><p>Take one weak prompt you used before. Rewrite it with Role + Task + Audience + Format. Compare the two answers.</p>`,
2:`<h2 id="start">Start with the end</h2><p>Before typing, decide what finished looks like. A list? A table? A letter? 100 words or 1000? If you do not decide, the AI decides for you.</p><h2 id="context">Give context</h2><p>Context is background: your country, your customer, your level, your budget. Example: I run a small shop in Zimbabwe, prices in USD, customers pay by EcoCash.</p><h2 id="steps">Ask step by step</h2><p>Big tasks fail in one prompt. Break them: first outline, then draft, then improve. Like building a house: foundation, walls, roof.</p><pre>Step 1: Give me an outline only. Do not write the full essay yet.</pre><h2 id="try">Try this now</h2><p>Ask AI for an outline of a CV, then ask it to write section by section.</p>`,
3:`<h2 id="role">Role prompting</h2><p>You are an expert... changes the level of the answer. You are a senior accountant explains differently from you are a teacher for kids.</p><h2 id="examples">Examples teach faster</h2><p>Show 1-2 examples of what you want, then ask for more in the same style. This is called few-shot prompting.</p><pre>Example: Product: shoes. Caption: Walk like you own the road. Now write captions for: watch, bag, phone.</pre><h2 id="format">Control the format</h2><p>Say table, bullet list, JSON, headings, word limit. Format instructions are followed very well.</p><h2 id="limits">Set limits</h2><p>Do not use big words. Maximum 5 points. Only use facts I gave you. Limits stop rambling and invention.</p>`,
4:`<h2 id="practice">Practice loop</h2><p>Prompt, read, fix one thing, prompt again. Professionals iterate 3-5 times. First answer is a draft, not the final.</p><h2 id="fix">Fixing bad answers</h2><p>Too long? Say: cut to half, keep main points. Too boring? Say: add a real-life example. Wrong tone? Say: make it friendly, like talking to a friend.</p><pre>Good start. Now make it shorter, add prices in USD, and end with a question.</pre><h2 id="chain">Chain of thought</h2><p>For maths and logic add: think step by step, show working, then give final answer. Accuracy improves.</p><h2 id="try">Try this now</h2><p>Generate a business idea, then improve it 3 times with follow-up prompts.</p>`,
5:`<h2 id="work">Prompting for work</h2><p>Emails, reports, proposals, meeting notes. Give AI your rough notes and ask it to clean them, keep facts unchanged.</p><pre>Turn these rough notes into a professional email. Keep all dates and amounts exactly. Polite tone.</pre><h2 id="business">Prompting for business</h2><p>Adverts, product descriptions, customer replies, price lists. Always give product, customer, price, and where to buy.</p><h2 id="study">Prompting for study</h2><p>Ask AI to quiz you, explain like a teacher, make flashcards, and mark your answers. Do not ask it to just do homework, ask it to teach.</p><h2 id="try">Try this now</h2><p>Write one work prompt, one business prompt, one study prompt. Save the best in your notes.</p>`,
6:`<h2 id="system">System instructions</h2><p>Advanced tools let you set permanent rules: always answer in simple English, always use USD, always ask before assuming. Set once, benefit every time.</p><h2 id="persona">Build a persona</h2><p>Combine role, knowledge, tone and rules into a reusable assistant, for example a customer-support assistant for your shop.</p><h2 id="data">Prompt with data</h2><p>Paste a table or list and ask AI to summarise, find patterns, or convert format. Tell it: use only this data, if missing say missing.</p><h2 id="check">Self-check prompts</h2><pre>Before answering, check your answer for mistakes. List any fact you are unsure about.</pre><p>This reduces confident wrong answers.</p>`,
7:`<h2 id="vague">Mistake 1: Too vague</h2><p>Help me with marketing gives generic advice. Fix: give business type, town, budget, goal.</p><h2 id="trust">Mistake 2: Trusting everything</h2><p>AI can invent facts, dates and prices. This is hallucination. Verify important facts from a trusted source.</p><h2 id="private">Mistake 3: Sharing secrets</h2><p>Never paste passwords, bank details, ID numbers or customer private data into AI chats.</p><h2 id="one">Mistake 4: One prompt only</h2><p>Giving up after first answer. Fix with follow-ups: shorter, clearer, add example, change tone.</p>`,
8:`<h2 id="project">Your final project</h2><p>Build a prompt pack for one real goal: your business, your studies, or your job search. Minimum 10 prompts, each with Role + Task + Audience + Format.</p><h2 id="test">Test and improve</h2><p>Run every prompt. Keep outputs that work, fix prompts that fail. Write what you changed and why.</p><h2 id="exam">Exam readiness</h2><p>Revise: golden rule, context, examples, format, limits, iteration, hallucination, privacy. Then take the final exam. Pass and earn your certificate.</p><pre>My prompt pack goal is... My audience is... My 10 prompts are...</pre>`
};
const KT={1:[['Prompt','Instruction you give AI'],['Role','Who AI must act as'],['Format','Shape of the answer']],2:[['Context','Background information'],['Outline','Plan before writing']],3:[['Few-shot','Teaching with examples'],['Limits','Rules that stop rambling']],4:[['Iterate','Improve step by step'],['Chain of thought','Think step by step']],5:[['Audience','Who the answer is for']],6:[['Persona','Reusable AI character'],['Hallucination','AI inventing facts']],7:[['Hallucination','Confident wrong answer'],['Privacy','Keeping secrets out of AI']],8:[['Prompt pack','Saved set of proven prompts']]};
// [moduleId, question, options, correctIndex]  moduleId 0 = final exam
const Q=[
[1,'What is a prompt?',['A computer virus','Instruction you give AI','A type of phone','A password'],1],
[1,'Golden rule includes?',['Role Task Audience Format','Luck','Long words','Emojis'],0],
[1,'Weak prompt example?',['Write about business','Write 100-word post for bakery','Explain to a child','Use a table'],0],
[1,'AI reads your?',['Mind','Words','Dreams','Future'],1],
[1,'Format means?',['Colour of phone','Shape of answer','Speed','Price'],1],
[2,'Before prompting decide?',['Weather','What finished looks like','Music','Lunch'],1],
[2,'Context is?',['Background information','A secret code','Font size','Battery'],0],
[2,'Big tasks should be?',['One huge prompt','Broken into steps','Avoided','Typed fast'],1],
[2,'First step for essay?',['Outline','Conclusion only','Print','Delete'],0],
[2,'Good context example?',['Small shop in Zimbabwe, USD','Hello','Yes','Ok'],0],
[3,'Role prompting starts with?',['You are an expert','Please please','Maybe','Asap'],0],
[3,'Few-shot means?',['Few words','Teaching with examples','Fast typing','Short AI'],1],
[3,'Format control example?',['Use a table','Be nice','Try hard','Think'],0],
[3,'Limits help stop?',['Rambling and invention','Electricity','Internet','Typing'],0],
[3,'Examples teach?',['Slower','Faster','Never','Only maths'],1],
[4,'First AI answer is?',['Final always','A draft','Law','Certificate'],1],
[4,'Answer too long, say?',['Cut to half','Longer please','Delete AI','Nothing'],0],
[4,'Chain of thought phrase?',['Think step by step','Hurry up','Guess','Skip working'],0],
[4,'Iterate means?',['Give up','Improve step by step','Copy paste','Print'],1],
[4,'Too boring, ask for?',['Real-life example','More boring','Blank page','Silence'],0],
[5,'Work prompting can clean?',['Rough notes into email','Shoes','Car','Room'],0],
[5,'Business prompt must give?',['Product customer price','Only hello','Secret','Nothing'],0],
[5,'Study prompting best is?',['Do my homework','Teach and quiz me','Give answers only','Sleep'],1],
[5,'Keep facts unchanged means?',['Invent dates','Keep dates and amounts exact','Change prices','Remove names'],1],
[5,'Advert prompt needs?',['Where to buy','Weather','Age of AI','Font'],0],
[6,'System instructions are?',['Permanent rules','Passwords','Games','Songs'],0],
[6,'Persona is?',['Reusable AI character','Real person','Phone case','Exam'],0],
[6,'Prompt with data, tell AI?',['Use only this data','Invent missing data','Ignore data','Delete data'],0],
[6,'Self-check prompt reduces?',['Confident wrong answers','Speed only','Words','Questions'],0],
[6,'Customer assistant persona needs?',['Role tone rules','Luck','Music','Photo'],0],
[7,'Hallucination is?',['AI inventing facts','Good answer','Fast internet','New phone'],0],
[7,'Never paste into AI?',['Passwords and bank details','Business idea','Essay topic','Product name'],0],
[7,'Vague prompt gives?',['Generic advice','Perfect answer','Money','Certificate'],0],
[7,'Important facts must be?',['Verified','Trusted blindly','Printed','Shared'],0],
[7,'One prompt only is?',['Professional','A mistake','Required','Faster always'],1],
[8,'Final project is?',['Prompt pack','Drawing','Song','Game'],0],
[8,'Prompt pack minimum here?',['10 prompts','1 prompt','1000 prompts','0'],0],
[8,'Each prompt should have?',['Role Task Audience Format','Emoji only','Secret','Price'],0],
[8,'After testing prompts you should?',['Fix failing prompts','Delete all','Stop','Guess'],0],
[8,'Pass final exam to earn?',['Certificate','Phone','Car','Job guarantee'],0],
[0,'Best prompt structure?',['Role Task Audience Format','One word','All caps','Question only'],0],
[0,'AI inventing facts is called?',['Hallucination','Iteration','Format','Context'],0],
[0,'Few-shot prompting uses?',['Examples','Secrets','Luck','Speed'],0],
[0,'To get a table you should?',['Ask for table format','Hope','Type table 10 times','Use caps'],0],
[0,'Context helps AI to?',['Understand background','Read mind','Charge phone','Print'],0],
[0,'First answer should be treated as?',['Draft','Law','Final','Truth'],0],
[0,'Never share with AI?',['Passwords','Business type','Town','Goal'],0],
[0,'Chain of thought improves?',['Maths and logic accuracy','Battery','Font','Volume'],0],
[0,'Role example?',['You are a maths teacher','Hello AI','Please','Ok go'],0],
[0,'Vague prompts produce?',['Generic answers','Perfect answers','Certificates','Money'],0],
[0,'Limits example?',['Maximum 5 points','Be good','Try','Think'],0],
[0,'Audience example?',['For a 12-year-old','Table','USD','Short'],0],
[0,'Iterating means?',['Improving with follow-ups','Restarting phone','Copying','Deleting'],0],
[0,'Study prompt should ask AI to?',['Quiz and teach','Do everything silently','Hide answers forever','Sleep'],0],
[0,'Business advert needs?',['Product customer price where to buy','Only product','Only price','Nothing'],0],
[0,'System instructions set?',['Permanent rules','One answer','Password','Exam date'],0],
[0,'Persona combines?',['Role knowledge tone rules','Photo and song','Name only','Age only'],0],
[0,'When data is missing AI should?',['Say missing','Invent it','Guess price','Hide'],0],
[0,'Self-check prompt asks AI to?',['Check mistakes and unsure facts','Answer faster','Use emojis','Stop'],0],
[0,'Outline first helps to?',['Plan before writing','Skip work','Print','Delete'],0],
[0,'Tone instruction example?',['Friendly tone','Table','100 words','USD'],0],
[0,'Word limit is a?',['Format/limit instruction','Role','Secret','Context'],0],
[0,'Good prompt for email includes?',['Rough notes and polite tone','Only hello','Password','Bank details'],0],
[0,'Prompt pack is?',['Saved proven prompts','Bag','Exam paper','Phone app'],0],
[0,'Verify important AI facts because?',['AI can hallucinate','AI is always wrong','Internet is slow','Typing is hard'],0]
];
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const course=await db.collection('courses').findOne({courseId:CID});
 if(!course) throw new Error('Course not found');
 for(const m of course.modules){ m.lessonContent=N[m.moduleId]||m.lessonContent; m.keyTerms=(KT[m.moduleId]||[]).map(x=>({term:x[0],definition:x[1]})); m.readingTime=15; m.quizQuestions=5; }
 await db.collection('courses').updateOne({courseId:CID},{$set:{modules:course.modules}});
 await db.collection('examquestions').deleteMany({courseId:CID});
 const docs=Q.map(q=>({courseId:CID,moduleId:q[0],text:q[1],options:q[2],correct:q[3],difficulty:q[0]===0?'medium':'easy',isActive:true,createdAt:new Date(),updatedAt:new Date()}));
 await db.collection('examquestions').insertMany(docs);
 console.log('DONE notes modules=',course.modules.filter(m=>m.lessonContent).length,'quiz=',docs.filter(d=>d.moduleId>0).length,'exam=',docs.filter(d=>d.moduleId===0).length);
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
