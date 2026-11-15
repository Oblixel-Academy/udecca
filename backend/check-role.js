const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const user = await db.collection('users').findOne({ email: 'mutaurijoe@gmail.com' });
  if (!user) { console.log('❌ User not found'); process.exit(1); }
  
  console.log('=== DB STATE ===');
  console.log('Email:', user.email);
  console.log('Role:', user.role);
  console.log('isMainAdmin:', user.isMainAdmin);
  
  await mongoose.disconnect();
})().catch(e => console.error(e.message));
