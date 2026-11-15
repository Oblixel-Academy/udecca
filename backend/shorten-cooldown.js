const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const userId = '6ac34db039fd0ddcd9942e9e'; // biznetconnections
  const userObjId = new mongoose.Types.ObjectId(userId);
  const courseId = 'aip';

  // Calculate new cooldown: right now + 2 minutes
  const newCooldown = new Date();
  newCooldown.setMinutes(newCooldown.getMinutes() + 2);

  console.log('=== BEFORE ===');
  const before = await db.collection('enrollments').findOne({ userId: userObjId, courseId: courseId });
  if (before) {
    console.log(`  AIP: status=${before.status}, cooldownUntil=${before.cooldownUntil}`);
  } else {
    console.log('❌ Enrollment not found');
    process.exit(1);
  }

  // Update to 2 minutes from now
  const result = await db.collection('enrollments').updateOne(
    { userId: userObjId, courseId: courseId },
    { 
      $set: { 
        cooldownUntil: newCooldown,
        updatedAt: new Date()
      } 
    }
  );

  console.log('\n=== RESULT ===');
  console.log('Modified:', result.modifiedCount);
  
  console.log('\n=== AFTER ===');
  const after = await db.collection('enrollments').findOne({ userId: userObjId, courseId: courseId });
  console.log(`  AIP: status=${after.status}, cooldownUntil=${after.cooldownUntil}`);
  console.log(`\n✅ Cooldown set to 2 minutes from now (${newCooldown.toISOString()})`);

  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
