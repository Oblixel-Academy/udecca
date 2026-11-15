const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  // Clear existing test books to avoid duplicates
  await db.collection('librarybooks').deleteMany({});
  console.log('Cleared old books');

  const books = [
    // AI & ML (4)
    { title: 'The AI Era', author: 'obliXel Faculty', category: 'AI & ML', description: 'A deep dive into LLMs, neural networks, and the future of machine learning.', price: 19.00, requiredCourseId: 'aip', coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Deep Learning Blueprint', author: 'obliXel Faculty', category: 'AI & ML', description: 'From perceptrons to transformers — build production ML systems.', price: 24.00, requiredCourseId: 'dlp', coverImage: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Prompt Engineering Mastery', author: 'obliXel Faculty', category: 'AI & ML', description: 'The complete guide to building LLM-powered applications.', price: 15.00, requiredCourseId: null, coverImage: 'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Machine Learning Maths', author: 'obliXel Faculty', category: 'AI & ML', description: 'Linear algebra, calculus, and statistics for ML practitioners.', price: 0, requiredCourseId: 'mlf', coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&q=70&fit=crop', pdfUrl: '' },

    // Networking (3)
    { title: 'NCP Study Guide', author: 'obliXel Faculty', category: 'Networking', description: 'Complete study companion for the Network Certified Professional exam.', price: 0, requiredCourseId: 'ncp', coverImage: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Cisco CCNA Companion', author: 'obliXel Faculty', category: 'Networking', description: 'Cisco exam prep: routing, switching, wireless, and automation.', price: 25.00, requiredCourseId: 'cnp', coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Network Security Handbook', author: 'obliXel Faculty', category: 'Networking', description: 'Firewalls, VPNs, zero trust, and modern network defense.', price: 22.00, requiredCourseId: 'nse', coverImage: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=70&fit=crop', pdfUrl: '' },

    // Cybersecurity (3)
    { title: 'Hacking 101', author: 'obliXel Faculty', category: 'Cybersecurity', description: 'Ethical hacking fundamentals — from recon to exploitation.', price: 29.00, requiredCourseId: 'oca', coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Red Team Operations', author: 'obliXel Faculty', category: 'Cybersecurity', description: 'Advanced adversary simulation and penetration testing.', price: 35.00, requiredCourseId: 'cet', coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Cloud Security Architect', author: 'obliXel Faculty', category: 'Cybersecurity', description: 'Multi-cloud security, IAM, and compliance mastery.', price: 32.00, requiredCourseId: 'csa', coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=70&fit=crop', pdfUrl: '' },

    // Development (3)
    { title: 'JavaScript: The Good Parts', author: 'obliXel Faculty', category: 'Development', description: 'Modern JS patterns, async, and architectural best practices.', price: 18.00, requiredCourseId: 'jsd', coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'React & Next.js Playbook', author: 'obliXel Faculty', category: 'Development', description: 'Build production-grade React apps with Next.js 14.', price: 0, requiredCourseId: 'rjp', coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Full-Stack Developer Guide', author: 'obliXel Faculty', category: 'Development', description: 'End-to-end web development — from database to deployment.', price: 27.00, requiredCourseId: 'fsw', coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=70&fit=crop', pdfUrl: '' },

    // Cloud (2)
    { title: 'AWS Solutions Architect Notes', author: 'obliXel Faculty', category: 'Cloud', description: 'Complete AWS certification prep with hands-on labs.', price: 28.00, requiredCourseId: 'aws', coverImage: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Kubernetes in Practice', author: 'obliXel Faculty', category: 'Cloud', description: 'Deploy, scale, and operate K8s clusters in production.', price: 24.00, requiredCourseId: 'k8s', coverImage: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&q=70&fit=crop', pdfUrl: '' },

    // Data Science (2)
    { title: 'SQL Mastery', author: 'obliXel Faculty', category: 'Data Science', description: 'From basic queries to advanced analytics with SQL.', price: 0, requiredCourseId: 'sqm', coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Data Visualisation Handbook', author: 'obliXel Faculty', category: 'Data Science', description: 'Power BI, Tableau, and the art of data storytelling.', price: 20.00, requiredCourseId: 'bis', coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=70&fit=crop', pdfUrl: '' },

    // Business & Marketing (3)
    { title: 'The Startup Playbook', author: 'obliXel Faculty', category: 'Business', description: 'From idea to exit — a founder\'s complete guide.', price: 22.00, requiredCourseId: 'esp', coverImage: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Digital Marketing Mastery', author: 'obliXel Faculty', category: 'Marketing', description: 'SEO, SEM, social media, and content that converts.', price: 19.00, requiredCourseId: 'dmp', coverImage: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=600&q=70&fit=crop', pdfUrl: '' },
    { title: 'Financial Intelligence', author: 'obliXel Faculty', category: 'Finance', description: 'Accounting, budgeting, and financial analysis for leaders.', price: 26.00, requiredCourseId: 'fmp', coverImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=70&fit=crop', pdfUrl: '' }
  ];

  // Add common fields
  const now = new Date();
  books.forEach(b => {
    b.isActive = true;
    b.createdAt = now;
    b.__v = 0;
  });

  await db.collection('librarybooks').insertMany(books);
  console.log('✅ Inserted ' + books.length + ' books');

  // Verify
  const all = await db.collection('librarybooks').find({}).toArray();
  console.log('\n=== Library (' + all.length + ' books) ===');
  all.forEach(b => console.log(`  📚 ${b.title} (${b.category}) - $${b.price}${b.price === 0 ? ' [FREE]' : ''}`));

  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
