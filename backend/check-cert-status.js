const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const certificateId = 'OBX-CCP-W5NVGF';
  
  // Find the exact document
  const cert = await db.collection('certificates').findOne({ certificateId });
  
  if (!cert) {
    console.log('❌ Certificate NOT FOUND in database. Searching by partial ID...');
    const partial = await db.collection('certificates').find({ certificateId: { $regex: 'W5NVGF', $options: 'i' } }).toArray();
    console.log('Found with partial match:', partial.length);
    if(partial.length > 0) console.log(partial[0]);
  } else {
    console.log('=== DATABASE RECORD ===');
    console.log('Certificate ID:', cert.certificateId);
    console.log('Status:', cert.status || 'undefined (defaults to active in UI)');
    console.log('Reason:', cert.statusReason || 'none');
  }

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
