const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const certificateId = 'OBX-CCP-W5NVGF';
  
  const result = await db.collection('certificates').updateOne(
    { certificateId: certificateId },
    { 
      $set: { 
        status: 'active', 
        statusReason: null
      } 
    }
  );

  console.log('Matched:', result.matchedCount, '| Modified:', result.modifiedCount);

  const cert = await db.collection('certificates').findOne({ certificateId });
  console.log('Current Status:', cert.status);
  console.log('Current Reason:', cert.statusReason);

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
