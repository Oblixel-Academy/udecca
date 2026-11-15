const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  // Check if books already exist
  const existing = await db.collection('librarybooks').countDocuments();
  console.log('Existing books:', existing);

  if (existing === 0) {
    const testBooks = [
      {
        title: 'The AI Era',
        author: 'obliXel Faculty',
        category: 'AI & ML',
        description: 'A deep dive into LLMs, neural networks, and the future of machine learning.',
        price: 19.00,
        requiredCourseId: 'aip',
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=70&fit=crop',
        pdfUrl: '',
        isActive: true,
        createdAt: new Date()
      },
      {
        title: 'NCP Study Guide',
        author: 'obliXel Faculty',
        category: 'Networking',
        description: 'Complete study companion for the Network Certified Professional exam.',
        price: 0, // FREE
        requiredCourseId: 'ncp',
        coverImage: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fit=crop',
        pdfUrl: '',
        isActive: true,
        createdAt: new Date()
      },
      {
        title: 'Hacking 101',
        author: 'obliXel Faculty',
        category: 'Cybersecurity',
        description: 'Ethical hacking fundamentals — from recon to exploitation.',
        price: 29.00,
        requiredCourseId: 'oca',
        coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70&fit=crop',
        pdfUrl: '',
        isActive: true,
        createdAt: new Date()
      }
    ];

    await db.collection('librarybooks').insertMany(testBooks);
    console.log('✅ Added 3 test books');
  } else {
    console.log('ℹ️  Books already exist, skipping insert');
  }

  const all = await db.collection('librarybooks').find({}).toArray();
  console.log('\n=== Library Books ===');
  all.forEach(b => console.log(`  📚 ${b.title} (${b.category}) - $${b.price}`));

  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
