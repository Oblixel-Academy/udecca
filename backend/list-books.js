const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  
  const books = await db.collection('librarybooks').find({}).toArray();
  console.log('📚 Total books in library:', books.length);
  console.log('');
  books.forEach((b, i) => {
    console.log((i+1) + '. ' + b.title + ' | $' + (b.price || 0) + ' | ID: ' + b._id);
  });
  
  await mongoose.disconnect();
})().catch(e => console.error(e.message));
