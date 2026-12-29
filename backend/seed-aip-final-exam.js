require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const Q=[
["Best prompt formula from course?",["Ask nicely and hope","Role + Task + Context + Format","Long words only","Copy from internet"],1],
["Weak prompt: 'Write about business'. Main problem?",["Too polite","No audience, purpose, format or limit","Too short only","Business is wrong topic"],1],
["Strong prompt for advert must include?",["Product, price, customer, place, how to buy","Only product name","Many emojis","Your password"],0],
["Role in prompt does what?",["Changes AI phone","Sets expertise, tone and point of view","Makes internet faster","Deletes context"],1],
["'Explain photosynthesis to Form 2 student using maize example' - maize example is?",["Format","Context / familiar example","Password","System rule"],1],
["Best format instruction?",["Make it nice","Table: Day, Post idea, Caption, Call to action","Write somehow","Use big words"],1],
["Limit instruction example?",["Under 100 words, simple English, no invented prices","Write forever","Use any price","Add everything"],0],
["Few-shot prompting means?",["Asking few times","Giving examples of wanted style/answer first","Shooting photos","Short prompt only"],1],
["Why give example reply style?",["AI copies pattern, tone and length","AI gets confused","It deletes task","No reason"],0],
["Chain prompting / steps means?",["One giant prompt","Break big task into ordered steps, build on each answer","Ask same thing 10 times","Use chain emoji"],1],
["First step for business plan prompt?",["Ask logo first","Research customer and problem first, then offer, price, marketing","Print certificate","Post advert before product"],1],
["Follow-up prompt 'Make it shorter, keep price and WhatsApp number' is good because?",["It is rude","It says what change and what keep","It starts new topic","No format"],1],
["AI answer too generic. Best rescue?",["Accept it","Add audience, place, example and format, ask again","Close app forever","Add password"],1],
["Work email prompt safest way?",["Let AI invent dates","Give rough notes, tell AI keep names dates amounts exactly","Send without reading","Use slang"],1],
["Meeting notes to action list best format?",["Poem","Table: Task, Owner, Deadline","One long paragraph","Voice note"],1],
["Study prompt that makes you learn?",["Do my homework","Teach in sections, quiz me, wait my answer, mark me","Give answers only","Write essay for me"],1],
["Business content plan prompt needs?",["Shop type, customer, budget, days, format table","Only 'post something'","Competitor password","Random topics"],0],
["System instructions are?",["Permanent rules for every answer","One-time greeting","Phone settings","Exam answers"],0],
["Persona prompt includes?",["Role, tone, knowledge, rules","Only name","Only emoji","Customer PIN"],0],
["Customer care persona rule example?",["Promise refund always","Never invent stock, if unsure say let me check","Share other customers numbers","Ignore customer"],1],
["Data prompt control instruction?",["Use only this data, show working, say if missing","Guess missing numbers","Invent best day","Hide totals"],0],
["Template with variables example?",["Write advert for [PRODUCT] price [PRICE] for [CUSTOMER]","Write advert","Hello AI","Make money"],0],
["'What assumptions did you make?' helps because?",["Exposes AI guessing","Makes answer longer only","Deletes prompt","Changes language"],0],
["Hallucination means?",["AI sees ghost","AI confidently invents false fact, price, date or reference","AI is tired","AI refuses"],1],
["Before sending AI advert to customers you must check?",["Names, prices, dates, promises","Nothing","Only emoji","Font only"],0],
["Never paste into AI?",["Product price","Password, PIN, bank card, ID number","Shop town","Lesson topic"],1],
["Safe way share customer problem?",["Paste full ID and phone","Replace name Customer A, remove private numbers","Send PIN","Send bank card"],1],
["AI gives wrong country context. Fix?",["Say Zimbabwe, USD, EcoCash, Harare delivery","Accept dollars from America prices","Delete course","Ask louder"],0],
["Final project prompt pack must have?",["8 tested prompts, role task context format, improved 2 rounds","1 copied prompt","Private data","No testing"],0],
["After passing final exam student should get?",["Nothing","Certificate they can download and verify by certificate number","Another password","Admin access"],1]
];
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const col=db.collection('examquestions');
 const del=await col.deleteMany({courseId:'learn-ai-prompting',moduleId:0});
 const docs=Q.map((q,i)=>({courseId:'learn-ai-prompting',moduleId:0,text:q[0],options:q[1],correct:q[2],difficulty:i<10?'easy':i<20?'medium':'hard',isActive:true,createdAt:new Date(),updatedAt:new Date()}));
 await col.insertMany(docs);
 console.log('DELETED OLD',del.deletedCount,'INSERTED FINAL',docs.length);
 console.log('FINAL COUNT',await col.countDocuments({courseId:'learn-ai-prompting',moduleId:0,isActive:true}));
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
