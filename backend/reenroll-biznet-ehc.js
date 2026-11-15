const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const email = 'biznetconnections@gmail.com';
  const courseId = 'ehc'; // The renamed course
  const now = new Date();

  // 1. Find the user
  const user = await db.collection('users').findOne({ email });
  if (!user) { console.log('❌ User not found'); process.exit(1); }
  console.log('✅ Found user:', user.name);

  // 2. Delete ALL existing enrollments for this course (in case of duplicates)
  const delResult = await db.collection('enrollments').deleteMany({ 
    userId: user._id, 
    courseId: courseId 
  });
  console.log(`🗑️ Deleted ${delResult.deletedCount} existing enrollment(s) for EHC`);

  // Also check if the old 'ehp' enrollment exists and delete it
  const delOld = await db.collection('enrollments').deleteMany({ 
    userId: user._id, 
    courseId: 'ehp' 
  });
  if (delOld.deletedCount > 0) {
    console.log(`🗑️ Deleted ${delOld.deletedCount} old 'ehp' enrollment(s)`);
  }

  // 3. Find the course
  const course = await db.collection('courses').findOne({ courseId });
  if (!course) { console.log('❌ Course not found. Make sure the DB update to EHC ran.'); process.exit(1); }
  console.log('✅ Found course:', course.name);

  // 4. Create fresh enrollment
  const newEnrollment = {
    userId: user._id,
    courseId: courseId,
    courseName: course.name,
    courseIcon: course.icon || 'fa-shield-halved',
    type: 'learning',
    status: 'enrolled',
    progress: 0,
    moduleProgress: {
      completedCount: 0,
      totalModules: course.totalModules || 15,
      nextModuleName: course.modules[0] ? course.modules[0].name : 'Module 1'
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
    amountPaid: 0,
    originalPrice: course.enrollPrice || 0,
    certificateId: null,
    retakeFeeRequired: false,
    examFeePaid: true,
    examFeePaidAt: now,
    examFeePaymentId: 'admin-enroll-' + now.getTime(),
    examFeeGrantReason: 'Admin re-enrollment',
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

  await db.collection('enrollments').insertOne(newEnrollment);
  console.log(`✅ Enrolled ${user.name} in ${course.name} (Fresh start)`);

  // 5. Update user's total count
  const count = await db.collection('enrollments').countDocuments({ userId: user._id });
  await db.collection('users').updateOne(
    { _id: user._id },
    { $set: { enrolledCourses: count, updatedAt: now } }
  );
  console.log(`✅ User's total enrollments is now: ${count}`);

  await mongoose.disconnect();
  console.log('\n✅ DONE. Ask Tafara to refresh his dashboard.');
})().catch(e => { console.error('❌', e.message); process.exit(1); });
