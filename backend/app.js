require("dotenv").config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/database');

const app = express();


// ==================== LINKWA WEBHOOK (raw body, must be BEFORE express.json) ====================
app.post('/api/payments/linkwa/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['x-linkwa-signature'];
    const rawStr = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
    console.log('[WEBHOOK] === INCOMING ===');
    console.log('[WEBHOOK] Has signature:', !!signature);
    console.log('[WEBHOOK] Body length:', rawStr.length);
    try {
      const paymentsRouter = require('./routes/payments');
      const result = await paymentsRouter.handleLinkwaWebhook(req.body, signature);
      console.log('[WEBHOOK] === RESULT ===', JSON.stringify(result));
      res.status(result.status).json({ received: result.ok, message: result.message });
    } catch (err) {
      console.error('[WEBHOOK] Handler error:', err.message);
      console.error('[WEBHOOK] Stack:', err.stack);
      res.status(500).json({ received: false });
    }
  }
);
// ==================== END LINKWA WEBHOOK ====================
const PORT = process.env.PORT || 5002;

console.log(`\nÃƒÂ°Ã…Â¸"ÂÃ‚Â§ ENVIRONMENT CHECK:`);
console.log('   DEEPSEEK_API_KEY: ' + (process.env.DEEPSEEK_API_KEY ? 'Present' : 'MISSING'));
console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? 'âœ… Present' : 'ÂÃ…â€™ MISSING'}`);
console.log(`   MONGODB_URI: ${process.env.MONGODB_URI ? 'âœ… Present (Atlas)' : 'ÂÃ…â€™ MISSING'}`);
console.log('   ADMIN_EMAIL: ' + (process.env.ADMIN_EMAIL ? 'Present' : 'MISSING'));

app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:5002', process.env.FRONTEND_URL],
  credentials: true
}));
app.use(express.json({ limit: '12mb' }));
app.use('/api/sessions', require('./routes/sessions'));
app.use(express.urlencoded({ extended: true }));

console.log('ðŸ“¦ Loading route modules...');
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/library', require('./routes/library'));
app.use('/api/exams', require('./routes/exams'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/certificates', require('./routes/certificates'));
app.use('/api/ada', require('./routes/ada'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/tutor', require('./routes/tutor'));
app.use('/api/user', require('./routes/user'));
app.use('/api/python-course', require('./routes/python-course'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/investors', require('./routes/investors'));
app.use('/api/community', require('./routes/community'));
app.use('/api', require('./routes/verify'));

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'OK',
    version: '13.0',
    database: mongoose.connection.readyState === 1 ? 'MongoDB Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

const frontendPath = path.join(__dirname, '../frontend');
console.log(`ðŸ“Â Serving frontend from: ${frontendPath}`);

// Serve the Personal Plan page directly
app.get('/personal-plan', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/personal-plan.html'));
});

app.use(express.static(frontendPath));

app.get('/payment-complete', (req, res) => {
  res.sendFile(path.join(frontendPath, 'payment-complete.html'));
});

app.get('/payments', (req, res) => {
  res.sendFile(path.join(frontendPath, 'payments.html'));
});

app.get('/library-complete', (req, res) => {
  res.sendFile(path.join(frontendPath, 'library-complete.html'));
});

app.get('/exam-complete', (req, res) => {
  res.sendFile(path.join(frontendPath, 'exam-complete.html'));
});

app.get('/general-complete', (req, res) => {
  res.sendFile(path.join(frontendPath, 'general-complete.html'));
});

// ==================== COURSE SHARE LINKS ====================
// The main /course/:slug route serves the SPA â€” frontend handles deeplink
app.get('/course/:slug', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Short redirects: /ncp â†’ /course/network-certified-professional
// ONLY match paths that have NO additional slashes (blocks /js/*, /css/*, etc.)
// EXPLICIT: serve /js and /css statically BEFORE anything else can catch them
app.use('/js', express.static(require('path').join(__dirname, '../frontend/js')));
app.use('/css', express.static(require('path').join(__dirname, '../frontend/css')));
app.use('/images', express.static(require('path').join(__dirname, '../frontend/images')));
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));
app.get('/:shortId([a-z0-9\-]{2,20})', async (req, res, next) => {
  const shortId = req.params.shortId;

  // Hard-block everything that has a subpath or is a known static file
  const reserved = ['api', 'verify', 'payment-complete', 'payments', 'general-complete', 'course', 'uploads', 'js', 'css', 'images', 'favicon.ico', 'favicon', 'robots.txt', 'sitemap.xml', 'llms.txt', 'manifest.json', 'library', 'investors', 'investor-terms', 'investor-dashboard', 'terms'];
  if (reserved.includes(shortId)) return next();

  // If the URL has any dot (file extension) OR additional slashes, skip
  if (req.path.includes('.') || req.path.indexOf('/', 1) !== -1) return next();

  try {
    const Course = require('./models/Course');
    const course = await Course.findOne({ courseId: shortId, isActive: true });
    if (course && course.slug) {
      console.log(`[SHORT-URL] ${shortId} â†’ /course/${course.slug}`);
      return res.redirect(301, '/course/' + course.slug);
    }
  } catch (e) {}
  next();
});
// ==================== END COURSE SHARE LINKS ====================

// Crawler-friendly OG HTML for /course/:slug (for WhatsApp, Twitter, FB previews)
app.get('/course/:slug/og', async (req, res) => {
  try {
    const Course = require('./models/Course');
    const c = await Course.findOne({ slug: req.params.slug.toLowerCase(), isActive: true });
    if (!c) return res.status(404).send('Course not found');

    const price = c.price || c.examPrice || 0;
    const desc = (c.description || '').substring(0, 150);
    const url = `https://udecca.com/course/${c.slug}`;

    res.send(`<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<title>${c.name} â€” Udecca</title>
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${c.name} â€” Udecca">
<meta property="og:description" content="${desc} Â· Get certified for $${price}.">
<meta property="og:image" content="https://udecca.com/favicon-512x512.png">
<meta property="og:site_name" content="Udecca">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${c.name} â€” Udecca">
<meta name="twitter:description" content="${desc} Â· Get certified for $${price}.">
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
</head><body>
<script>location.href = "${url}";</script>
</body></html>`);
  } catch (e) { res.status(500).send('Error'); }
});
app.get('/terms', (req, res) => {
res.sendFile(path.join(frontendPath, 'terms.html'));
});
app.get('/investor-terms', (req, res) => {
res.sendFile(path.join(frontendPath, 'investor-terms.html'));
});
app.get('/investor-dashboard', (req, res) => {
  res.sendFile(path.join(frontendPath, 'investor-dashboard.html'));
});
app.get('/investors', (req, res) => {
res.sendFile(path.join(frontendPath, 'investors.html'));
});

app.get('/library', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get('/verify/:certificateId', (req, res) => {
  res.sendFile(path.join(frontendPath, 'verify.html'));
});

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api') && !req.path.startsWith('/verify')) {
    res.sendFile(path.join(frontendPath, 'index.html'));
  }
});

app.use((err, req, res, next) => {
  console.error('ÂÃ…â€™ Error:', err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API route ${req.originalUrl} not found` });
});

// ==================== SEED ====================
async function seedDatabase() {
  const mongoose = require('mongoose');
  const User = require('./models/User');
  const Course = require('./models/Course');
  const ExamQuestion = require('./models/ExamQuestion');

  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('ðŸ‘¤ No users found. Creating admin user...');
      const adminEmail = process.env.ADMIN_EMAIL || 'mutaurijoe@gmail.com';
      const adminPassword = process.env.ADMIN_PASSWORD || 'JOELMUTAURI@2005';
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        avatar: 'A',
        xp: 0,
        level: 1,
        streak: 0,
        totalSpent: 0,
        enrolledCourses: 0
      });
      console.log(`âœ… Admin user created: ${adminEmail}`);
    } else {
      console.log(`ðŸ‘¥ ${userCount} users in database`);
    }

    const existingCourses = await Course.find({}, { courseId: 1, modules: 1 }).lean();
    const existingMap = {}; existingCourses.forEach(x => { existingMap[x.courseId] = x; });
    const seedCoursesList = getSeedCourses();
    for (const c of seedCoursesList) {
      const ex = existingMap[c.courseId];
      if (ex && Array.isArray(c.modules)) c.modules = c.modules.map(m => { const old=(ex.modules||[]).find(x=>x.moduleId===m.moduleId); if(old){ if(!m.lessonContent&&old.lessonContent)m.lessonContent=old.lessonContent; if((!m.keyTerms||!m.keyTerms.length)&&old.keyTerms&&old.keyTerms.length)m.keyTerms=old.keyTerms; if(old.readingTime)m.readingTime=old.readingTime; if(!m.videoUrl&&old.videoUrl)m.videoUrl=old.videoUrl; } return m; });
      await Course.updateOne({ courseId: c.courseId }, { $set: c }, { upsert: true });
    }
    const keepIds = seedCoursesList.map(c => c.courseId);
    const del = await Course.deleteMany({ courseId: { $nin: keepIds } });
    console.log('🗑️ Removed old courses: ' + del.deletedCount);
    console.log('📚 Courses in database: ' + await Course.countDocuments());

    const questionCount = await ExamQuestion.countDocuments();
    if (questionCount < 50) {
      await ExamQuestion.deleteMany({});
      console.log('ðŸ“Â Seeding exam questions...');
      await ExamQuestion.insertMany(getSeedQuestions());
      console.log(`âœ… ${getSeedQuestions().length} exam questions seeded`);
    } else {
      console.log(`ðŸ“Â ${questionCount} exam questions in database`);
    }
  } catch (error) {
    console.error('ÂÃ…â€™ Seed error:', error.message);
  }
}

function getSeedCourses(){ return require('./udeccaCourses').getSeedCourses(); }

function getSeedQuestions() {
  return [
    { courseId:'ncp',text:'What does the OSI model stand for?',options:['Open System Interconnection','Open Source Integration','Operating System Interface','Online Service Integration'],correct:0},
    { courseId:'ncp',text:'Which OSI layer handles routing?',options:['Layer 1','Layer 2','Layer 3','Layer 4'],correct:2},
    { courseId:'ncp',text:'What protocol ensures reliable delivery?',options:['UDP','TCP','IP','ICMP'],correct:1},
    { courseId:'ncp',text:'Class C default subnet mask?',options:['255.0.0.0','255.255.0.0','255.255.255.0','255.255.255.255'],correct:2},
    { courseId:'ncp',text:'Link-state routing protocol?',options:['RIP','BGP','OSPF','EIGRP'],correct:2},
    { courseId:'ncp',text:'Layer 2 device?',options:['Router','Switch','Hub','Repeater'],correct:1},
    { courseId:'ncp',text:'VLAN purpose?',options:['Speed','Broadcast segmentation','Replace routers','Encryption'],correct:1},
    { courseId:'ncp',text:'Auto IP assignment?',options:['DNS','DHCP','HTTP','FTP'],correct:1},
    { courseId:'ncp',text:'Gigabit Ethernet speed?',options:['100 Mbps','500 Mbps','1000 Mbps','10000 Mbps'],correct:2},
    { courseId:'ncp',text:'NAT stands for?',options:['Network Address Translation','Network Access Terminal','Node Auth Token','Network Allocation Table'],correct:0},
    { courseId:'ncp',text:'Firewall function?',options:['Speed network','Filter traffic','Assign IPs','Manage users'],correct:1},
    { courseId:'ncp',text:'5GHz WiFi?',options:['802.11b','802.11g','802.11n','802.11a'],correct:3},
    { courseId:'ncp',text:'Ping tests?',options:['Bandwidth','Connectivity','Encryption','DNS'],correct:1},
    { courseId:'ncp',text:'DNS function?',options:['Assign IPs','Resolve names to IPs','Encrypt data','Route packets'],correct:1},
    { courseId:'ncp',text:'BGP used for?',options:['LAN routing','Internet routing','Wireless','Firewall'],correct:1},
    { courseId:'ncp',text:'Ethernet cable?',options:['Coaxial','Fiber','Cat5e/Cat6','HDMI'],correct:2},
    { courseId:'ncp',text:'Loopback IP?',options:['192.168.1.1','10.0.0.1','127.0.0.1','255.255.255.0'],correct:2},
    { courseId:'ncp',text:'Secure remote access?',options:['Telnet','SSH','FTP','HTTP'],correct:1},
    { courseId:'ncp',text:'DDoS meaning?',options:['Data encryption','Distributed Denial of Service','Domain deletion','Data override'],correct:1},
    { courseId:'ncp',text:'Error detection layer?',options:['Physical','Data Link','Network','Application'],correct:1},
    { courseId:'ncp',text:'Router function?',options:['Connect networks','Amplify signal','Store data','Display pages'],correct:0},
    { courseId:'ncp',text:'VPN stands for?',options:['Virtual Private Network','Very Personal Network','Virtual Protocol Node','Verified Public Network'],correct:0},
    { courseId:'ncp',text:'QoS meaning?',options:['Quality of Service','Quick OS','Query Optimization','Quantum Standard'],correct:0},
    { courseId:'ncp',text:'Subnet mask purpose?',options:['Identify network vs host','Encrypt data','Speed routing','Assign IPs'],correct:0},
    { courseId:'ncp',text:'MPLS used in?',options:['Frame Relay','ATM','MPLS VPN','ISDN'],correct:2},
    { courseId:'ccp',text:'Brain of computer?',options:['RAM','CPU','Hard Drive','Power Supply'],correct:1},
    { courseId:'ccp',text:'RAM stands for?',options:['Random Access Memory','Read Always Memory','Rapid App Module','Remote Access'],correct:0},
    { courseId:'ccp',text:'Input device?',options:['Monitor','Printer','Keyboard','Speaker'],correct:2},
    { courseId:'ccp',text:'Computer number system?',options:['Decimal','Octal','Binary','Hexadecimal'],correct:2},
    { courseId:'ccp',text:'BIOS meaning?',options:['Basic Input Output System','Binary Integrated OS','Basic Integrated Software','Boot Input Service'],correct:0},
    { courseId:'ccp',text:'Open source OS?',options:['Windows','macOS','Linux','iOS'],correct:2},
    { courseId:'ccp',text:'GUI stands for?',options:['Graphical User Interface','General Utility Interface','Graphical Unified Integration','Global User Input'],correct:0},
    { courseId:'ccp',text:'HTTP meaning?',options:['HyperText Transfer Protocol','High Tech Transfer','HyperText Transmission','Host Transfer Protocol'],correct:0},
    { courseId:'ccp',text:'Web dev language?',options:['C++','Java','JavaScript','Assembly'],correct:2},
    { courseId:'ccp',text:'What is a database?',options:['Organized data collection','Hardware component','Network protocol','Operating system'],correct:0},
    { courseId:'ccp',text:'SQL stands for?',options:['Structured Query Language','Simple Question Language','System Quality Logic','Standard Query Link'],correct:0},
    { courseId:'ccp',text:'Cloud computing?',options:['Satellite computing','Internet-based services','No electricity','Weather simulation'],correct:1},
    { courseId:'ccp',text:'IP address?',options:['Provider Address','Unique network identifier','Internal Processing','Protocol Application'],correct:1},
    { courseId:'ccp',text:'HTML meaning?',options:['HyperText Markup Language','High Tech Modern Language','HyperTransfer Markup','Host Technology Language'],correct:0},
    { courseId:'ccp',text:'Malware?',options:['Malicious software','Hardware fault','Network error','OS bug'],correct:0},
    { courseId:'ccp',text:'OS main function?',options:['Manage hardware/software','Only run apps','Only store files','Only connect internet'],correct:0},
    { courseId:'ccp',text:'USB meaning?',options:['Universal Serial Bus','United System Bridge','Universal Service Buffer','Unified Storage Base'],correct:0},
    { courseId:'ccp',text:'Firewall purpose?',options:['Network security','File storage','Print documents','Run applications'],correct:0},
    { courseId:'ccp',text:'CSS meaning?',options:['Cascading Style Sheets','Computer Style System','Creative Style Software','Cascading System Styles'],correct:0},
    { courseId:'ccp',text:'Phishing?',options:['Fishing online','Fraud for sensitive info','Network testing','Database query'],correct:1},
    { courseId:'ccp',text:'Antivirus purpose?',options:['Speed up PC','Detect/remove malware','Create documents','Manage emails'],correct:1},
    { courseId:'ccp',text:'SSD?',options:['Solid State Drive','Super Speed Disk','System Storage Device','Serial Storage Disk'],correct:0},
    { courseId:'ccp',text:'URL meaning?',options:['Uniform Resource Locator','Universal Reference Link','Unified Resource Language','User Reference Locator'],correct:0},
    { courseId:'ccp',text:'Encryption?',options:['Converting data to code','Deleting data','Copying data','Moving data'],correct:0},
    { courseId:'ccp',text:'Router function?',options:['Forward packets','Store files','Display pages','Run apps'],correct:0},
    { courseId:'oca',text:'CIA triad?',options:['Confidentiality, Integrity, Availability','Control, Integration, Authentication','Confidentiality, Integration, Authorization','Control, Integrity, Availability'],correct:0},
    { courseId:'oca',text:'What is a vulnerability?',options:['A threat actor','A weakness to exploit','An attack method','A security tool'],correct:1},
    { courseId:'oca',text:'Least privilege?',options:['Give admin to all','Minimum access needed','No passwords','Share all data'],correct:1},
    { courseId:'oca',text:'Social engineering?',options:['Building networks','Manipulating people','Engineering apps','Creating platforms'],correct:1},
    { courseId:'oca',text:'MFA?',options:['One password','Two+ verification methods','Single sign-on','No authentication'],correct:1},
    { courseId:'oca',text:'Ransomware?',options:['Free software','Malware demanding payment','Antivirus','Network tool'],correct:1},
    { courseId:'oca',text:'Zero-day?',options:['Known patch','Unknown vulnerability attack','Day one bug','Security update'],correct:1},
    { courseId:'oca',text:'HTTPS provides?',options:['Faster browsing','Encrypted communication','More ads','File storage'],correct:1},
    { courseId:'oca',text:'IDS?',options:['Door lock','Intrusion Detection System','File manager','Email client'],correct:1},
    { courseId:'oca',text:'Brute force?',options:['Physical attack','Trying all passwords','Network scan','Social engineering'],correct:1},
    { courseId:'clp',text:'IaaS?',options:['Infrastructure as a Service','Integration as a Service','Internet as a Service','Information as a Service'],correct:0},
    { courseId:'clp',text:'Cloud deployment model?',options:['Public cloud','Personal cloud','Desktop cloud','Mobile cloud'],correct:0},
    { courseId:'clp',text:'Containerization?',options:['Shipping','Packaging apps','Database','Network routing'],correct:1},
    { courseId:'clp',text:'AWS S3?',options:['Computing','Object storage','Database','Email'],correct:1},
    { courseId:'clp',text:'Kubernetes?',options:['Language','Container orchestration','Database','OS'],correct:1},
    { courseId:'clp',text:'Serverless?',options:['No servers','Cloud manages servers','Physical only','No cloud'],correct:1},
    { courseId:'clp',text:'Auto-scaling?',options:['Manual','Automatic adjustment','Fixed','No scaling'],correct:1},
    { courseId:'clp',text:'CDN?',options:['Content Delivery Network','Cloud Data Node','Central Database','Customer Data'],correct:0},
    { courseId:'clp',text:'PaaS?',options:['Platform as a Service','Product as a Service','Process as a Service','Payment as a Service'],correct:0},
    { courseId:'clp',text:'Hybrid cloud?',options:['Private only','Public + Private','Public only','No cloud'],correct:1},
    { courseId:'aip',text:'Machine learning?',options:['Hard-coded rules','Algorithms learning from data','Manual calculations','Database queries'],correct:1},
    { courseId:'aip',text:'Neural network?',options:['Brain scan','Brain-inspired system','Internet network','Phone network'],correct:1},
    { courseId:'aip',text:'Supervised learning?',options:['No data','Labeled data','No labels','Unsupervised'],correct:1},
    { courseId:'aip',text:'NLP?',options:['Natural Language Processing','Network Layer Protocol','New Learning Platform','National Language Program'],correct:0},
    { courseId:'aip',text:'Deep learning?',options:['Surface learning','Many neural layers','Basic algorithms','Manual learning'],correct:1}
  ];
}

// ==================== START ====================
async function startServer() {
  const dbConnection = await connectDB();
  if (dbConnection) {
    await seedDatabase();
  } else {
    console.warn('Ã¢Ã…Â¡Ã‚Â ÃƒÂ¯Ã‚Â¸Ã‚Â Running without MongoDB\n');
  }

  
// --- /api/courses alias for hero (MongoDB bannerImages) ---
app.get('/api/courses', async (req, res) => {
  try {
    const Course = require('./models/Course');
    const courses = await Course.find({}).lean();
    res.json(courses.map(c => ({ _id: c._id, title: c.title, bannerImage: c.bannerImage, imageUrl: c.imageUrl, image: c.image })));
  } catch(e) {
    // Fallback: try via existing router logic - return empty so frontend uses local+Unsplash
    console.error('alias /api/courses error', e.message);
    res.json([]);
  }
});




// Clean URL for Personal Plan

const server = app.listen(PORT, () => {
require("./metaVoiceRelay").attachMetaVoice(server);
    console.log(`\nÃƒÂ°Ã…Â¸Ã…Â¡Ã¢â€šÂ¬ Udecca v13.0 running on http://localhost:${PORT}`);
    console.log(`ðŸ“š API: http://localhost:${PORT}/api`);
    console.log(`ÃƒÂ°Ã…Â¸Ã…â€™Ã‚Â Frontend: http://localhost:${PORT}`);
    console.log(`ÃƒÂ°Ã…Â¸"ÂÃ‚Â Verify: http://localhost:${PORT}/verify/:id`);
    console.log(`   DeepSeek AI: ${process.env.DEEPSEEK_API_KEY ? 'âœ… Connected' : 'ÂÃ…â€™ Fallback'}\n`);
  });
}

startServer();
module.exports = app;






