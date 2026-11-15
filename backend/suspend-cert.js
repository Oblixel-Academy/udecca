const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const certificateId = 'OBX-CCP-W5NVGF';
  
  // Find the certificate
  const cert = await db.collection('certificates').findOne({ certificateId });
  if (!cert) {
    console.log('❌ Certificate not found:', certificateId);
    process.exit(1);
  }

  console.log('=== BEFORE ===');
  console.log('Status:', cert.status || 'active');
  console.log('Reason:', cert.statusReason || 'none');

  // Suspend it
  await db.collection('certificates').updateOne(
    { certificateId },
    { 
      $set: { 
        status: 'suspended', 
        statusReason: 'Testing suspension feature - please contact support.',
        statusUpdatedBy: 'admin@oblixelacademy.com',
        statusUpdatedAt: new Date()
      } 
    }
  );

  console.log('\n=== AFTER ===');
  const updated = await db.collection('certificates').findOne({ certificateId });
  console.log('Status:', updated.status);
  console.log('Reason:', updated.statusReason);
  console.log('\n✅ Certificate suspended. Open the verify link to test.');

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
