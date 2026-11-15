const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const email = 'biznetconnections@gmail.com';
  const courseId = 'ehp';
  const now = new Date();

  // 1. Find the user
  const user = await db.collection('users').findOne({ email });
  if (!user) {
    console.log('❌ User not found:', email);
    process.exit(1);
  }
  console.log('✅ Found user:', user.name, '| ID:', user._id);

  // 2. Find the course
  const course = await db.collection('courses').findOne({ courseId });
  if (!course) {
    console.log('❌ Course not found:', courseId);
    process.exit(1);
  }
  console.log('✅ Found course:', course.name);

  // 3. Check if already enrolled
  const existing = await db.collection('enrollments').findOne({ userId: user._id, courseId });
  if (existing) {
    console.log('ℹ️ User is already enrolled in this course. Status:', existing.status);
    process.exit(0);
  }

  // 4. Create the enrollment
  const enrollment = {
    userId: user._id,
    courseId: courseId,
    courseName: course.name,
    courseIcon: course.icon || 'fa-shield-halved',
    type: 'learning',
    status: 'enrolled', // Starts as enrolled
    progress: 0,
    moduleProgress: {
      completedCount: 0,
      totalModules: course.totalModules || 8,
      nextModuleName: 'Module 1'
    },
    certificateFirstName: '',
    certificateLastName: '',
    certificateFullName: '',
    certificateIdNumber: '',
    certificatePhone: '',
    certificateCountry: '',
    examAttempts: 0,
    score: 0,
    voucherCode: null,
    amountPaid: 0, // Manual enroll, no payment
    originalPrice: course.enrollPrice || 0,
    certificateId: null,
    retakeFeeRequired: false,
    examFeePaid: true, // Give them access to take the exam
    examFeePaidAt: now,
    examFeePaymentId: 'admin-enroll-' + now.getTime(),
    examFeeGrantReason: 'Admin manual enrollment',
    retakeFeePaid: false,
    retakeFeeAmount: 0,
    totalRetakeFeesPaid: 0,
    lastRetakePaymentId: null,
    cooldownUntil: null,
    lastExamDate: null,
    createdAt: now,
    updatedAt: now,
    __v: 0
  };

  await db.collection('enrollments').insertOne(enrollment);
  console.log(`✅ Enrolled ${user.name} in ${course.name}`);

  // 5. Update user's enrolled courses count
  const count = await db.collection('enrollments').countDocuments({ userId: user._id });
  await db.collection('users').updateOne(
    { _id: user._id },
    { $set: { enrolledCourses: count, updatedAt: now } }
  );
  console.log(`✅ Updated user's total enrollments to ${count}`);

  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
