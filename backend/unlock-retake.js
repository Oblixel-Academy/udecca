const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const userId = '6ac34db039fd0ddcd9942e9e'; // biznetconnections
  const userObjId = new mongoose.Types.ObjectId(userId);
  const courseId = 'aip';
  const now = new Date();

  console.log('=== BEFORE ===');
  const before = await db.collection('enrollments').findOne({ userId: userObjId, courseId: courseId });
  if (before) {
    console.log(`  AIP: status=${before.status}, cooldown=${before.cooldownUntil}, retakeFeePaid=${before.retakeFeePaid}, examFeePaid=${before.examFeePaid}`);
  } else {
    console.log('❌ Enrollment not found');
    process.exit(1);
  }

  // Unlock the retake completely
  const result = await db.collection('enrollments').updateOne(
    { userId: userObjId, courseId: courseId },
    { 
      $set: { 
        status: 'failed',             // Keeps it in the "can retake" state
        cooldownUntil: null,          // Removes the 59-minute lock
        retakeFeeRequired: false,     // Turns off the payment wall
        retakeFeePaid: true,          // Marks it as paid
        examFeePaid: true,            // Ensure exam fee is marked paid
        updatedAt: now
      } 
    }
  );

  console.log('\n=== RESULT ===');
  console.log('Modified:', result.modifiedCount);
  
  console.log('\n=== AFTER ===');
  const after = await db.collection('enrollments').findOne({ userId: userObjId, courseId: courseId });
  console.log(`  AIP: status=${after.status}, cooldown=${after.cooldownUntil}, retakeFeePaid=${after.retakeFeePaid}, examFeePaid=${after.examFeePaid}`);
  
  console.log(`\n✅ DONE — AIP Retake unlocked and paid. User can take the exam immediately.`);

  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
