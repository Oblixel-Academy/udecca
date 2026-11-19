const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const titles = [
    'Board Resolution Template for Funding',
    'Unregistered Startup Funding Dossier',
    'The Master Client Service Agreement',
    'The Startup Employment'
  ];

  for (const t of titles) {
    const book = await db.collection('librarybooks').findOne({ title: { $regex: t, $options: 'i' } });
    if (!book) {
      console.log('❌ NOT FOUND:', t);
      continue;
    }
    console.log('📁 ' + book.title);
    console.log('   ID: ' + book._id);
    console.log('   isActive: ' + book.isActive);
    console.log('   hidden: ' + book.hidden);
    console.log('   pinned: ' + book.pinned);
    console.log('   order: ' + book.order);
    console.log('   fileType: ' + book.fileType);
    console.log('   price: $' + book.price);
    console.log('   resourceFileId: ' + (book.resourceFileId || 'null'));
    console.log('   thumbnail: ' + (book.thumbnail || 'null'));
    console.log('   coverImage: ' + (book.coverImage || 'null'));
    console.log('');
  }

  await mongoose.disconnect();
})().catch(e => console.error('❌ Error:', e.message));
