const DATA=[
['AI',14,['AI Prompting','Claude AI','ChatGPT','AI Agents','Gemini AI','Midjourney','AI for Business','AI Video Creation','AI Automation','Advanced Prompt Engineering','AI Chatbots','Machine Learning','Deep Learning','Generative AI']],
['Programming',16,['Python','JavaScript','Java','C++','C#','PHP','Go','Rust','Kotlin','Swift','TypeScript','Ruby','Dart','R Programming','MATLAB','Scratch Programming']],
['Web Development',12,['HTML and CSS','React','Next.js','Vue.js','Angular','Node.js','Express.js','WordPress','Shopify','Web Design','Full-Stack Development','Tailwind CSS']],
['Data Science',12,['SQL','MySQL','PostgreSQL','Excel for Data Analysis','Power BI','Tableau','Pandas','NumPy','Data Analysis','Data Science','Statistics','MongoDB']],
['Cloud',10,['AWS','Microsoft Azure','Google Cloud','Docker','Kubernetes','Linux','DevOps','Terraform','Git and GitHub','Networking Fundamentals']],
['Cybersecurity',10,['Cybersecurity','Ethical Hacking','Penetration Testing','SOC Analyst Skills','Network Security','Kali Linux','Wireshark','Digital Forensics','Cloud Security','IT Security']],
['Business',10,['Digital Marketing','SEO','Social Media Marketing','Facebook Ads','Google Ads','Affiliate Marketing','Dropshipping','Entrepreneurship','Project Management','Accounting']],
['Design',8,['UI/UX Design','Figma','Graphic Design','Photoshop','Illustrator','Canva','Video Editing','Premiere Pro']],
['Office',6,['Microsoft Excel','Microsoft Word','PowerPoint','Google Sheets','Computer Basics','Typing and Productivity']],
['Career',4,['CV Writing','Interview Skills','Public Speaking','Freelancing']]
];
const icons={AI:'fa-robot',Programming:'fa-code','Web Development':'fa-laptop-code','Data Science':'fa-database',Cloud:'fa-cloud',Cybersecurity:'fa-shield-halved',Business:'fa-briefcase',Design:'fa-pen-nib',Office:'fa-file-excel',Career:'fa-rocket'};
const colors=['purple','teal','cyan','blue','green','orange','pink'];
function slug(s){return 'learn-'+s.toLowerCase().replace(/c\+\+/g,'cpp').replace(/c#/g,'csharp').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function getSeedCourses(){
  const out=[]; let order=0;
  for(const [cat,,titles] of DATA) for(const t of titles){
    order++;
    const price=[14.99,19.99,24.99,12.99][order%4];
    const lessons=t==='Ethical Hacking'?['Introduction to Ethical Hacking','Setting Up Your Hacking Lab','Linux for Hackers','Networking for Hackers','How the Internet and Websites Work','Reconnaissance: Finding Information Legally','Scanning with Nmap','Vulnerabilities and CVEs','Password Attacks and Defense','Social Engineering and Phishing Defense','Web Application Hacking Basics','SQL Injection and Defense','Cross-Site Scripting (XSS) and Defense','Wi-Fi Security Testing','Man-in-the-Middle Attacks and Defense','Malware: How It Works and How to Stop It','Privilege Escalation Concepts','Reporting Like a Professional','Bug Bounty and Careers','Final Project and Certificate']:['Introduction to '+t,'Getting Started','Core Concepts','Hands-On Practice','Real-World Projects','Advanced Techniques','Common Mistakes and Fixes','Final Project and Certificate'];
    out.push({
      courseId:slug(t), slug:slug(t), name:'Learn '+t, abbreviation:t.slice(0,18),
      level:order%3===0?'Professional':order%3===1?'Foundation':'Associate',
      description:'Learn '+t+' step by step with practical lessons, real projects, quizzes and a certificate. Beginner friendly, taught in simple language.',
      longDescription:'A complete Udecca course on '+t+'. Build real skills lesson by lesson, practice with projects, and earn your certificate.',
      price, examPrice:price, enrollPrice:price, pathPrice:Math.round(price*2.5), bundlePrice:price,
      icon:icons[cat]||'fa-book', category:cat, color:colors[order%colors.length],
      enrolledCount:800+((order*137)%5200), duration:t==='Ethical Hacking'?'10 weeks':(4+(order%7))+' weeks', totalModules:lessons.length,
      rating:Number((4.5+((order%5)/10)).toFixed(1)), instructor:'Udecca Faculty',
      displayOrder:order, isActive:true,
      learningOutcomes:['Understand '+t+' from zero','Build practical projects','Pass quizzes and earn a certificate'],
      careerPaths:[cat+' roles','Freelance work','Remote jobs'],
      modules:lessons.map((name,i)=>({moduleId:i+1,name,duration:'30 min',estimatedMinutes:30,quizQuestions:10,videoUrl:''}))
    });
  }
  return out;
}
module.exports={getSeedCourses};

