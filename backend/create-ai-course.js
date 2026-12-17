const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const now = new Date();

  const courseId = 'ai-tutor';
  
  // Check if course exists
  let course = await db.collection('courses').findOne({ courseId });

  if (!course) {
    console.log('Creating new AI Tutor course...');
    const newCourse = {
      courseId: courseId,
      name: 'Learn with Professor Oblixel (AI Demo)',
      abbreviation: 'AI-TUTOR',
      slug: 'ai-interactive-tutor',
      level: 'Foundation',
      description: 'Experience the future of learning. Ask questions, get live explanations, and see concepts drawn on the board by our 2D AI Teacher.',
      longDescription: 'This is a live interactive classroom powered by a real-time animated AI character.',
      examPrice: 0,
      enrollPrice: 0,
      pathPrice: 0,
      price: 0,
      icon: 'fa-robot',
      bannerImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&q=80',
      category: 'AI',
      color: 'purple',
      duration: 'Interactive',
      totalModules: 1, // Special case
      enrolledCount: 1,
      isActive: true,
      displayOrder: 0,
      createdAt: now,
      updatedAt: now
    };

    const result = await db.collection('courses').insertOne(newCourse);
    course = { ...newCourse, _id: result.insertedId };
    console.log('✅ Created course:', course.name);
  } else {
    console.log('ℹ️ Course already exists:', course.name);
  }

  // Enroll the admin so they can access it
  const admin = await db.collection('users').findOne({ email: 'mutaurijoe@gmail.com' });
  if (admin) {
    const existingEnrollment = await db.collection('enrollments').findOne({ userId: admin._id, courseId });
    
    if (!existingEnrollment) {
      await db.collection('enrollments').insertOne({
        userId: admin._id,
        courseId: courseId,
        courseName: course.name,
        courseIcon: course.icon,
        type: 'learning',
        status: 'certified', // Auto-unlock
        progress: 0,
        moduleProgress: { completedCount: 0, totalModules: 1, nextModuleName: 'Start Tutor' },
        examAttempts: 0,
        amountPaid: 0,
        originalPrice: 0,
        createdAt: now,
        updatedAt: now
      });
      console.log('✅ Auto-enrolled admin in AI Tutor course.');
    } else {
      console.log('ℹ️ Admin already enrolled.');
    }
  }

  await mongoose.disconnect();
})().catch(e => { console.error('❌', e.message); process.exit(1); });
