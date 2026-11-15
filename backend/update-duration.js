const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  await db.collection('courses').updateOne({ courseId: 'aip' }, { $set: { duration: '72 hours' } });
  const aip = await db.collection('courses').findOne({ courseId: 'aip' });
  console.log('AIP duration is now:', aip.duration);
  await mongoose.disconnect();
})().catch(e => console.error(e.message));
