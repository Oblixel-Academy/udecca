const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const ehp = await db.collection('courses').findOne({ courseId: 'ehp' });
  console.log('Course Name:', ehp.name);
  console.log('Total Modules:', ehp.totalModules);
  
  if (ehp.modules && ehp.modules.length > 0) {
    ehp.modules.forEach((m, i) => {
      console.log(`Module ${i+1}: ${m.name} | Type: ${m.contentType} | Video: ${m.videoUrl ? 'Yes' : 'No'}`);
    });
  } else {
    console.log('No modules found in the database for this course.');
  }

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
