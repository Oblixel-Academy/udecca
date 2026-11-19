const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const fixes = [
    { title: 'Unregistered Startup Funding Dossier', seed: 'unregistered-funding' },
    { title: 'The Master Client Service Agreement', seed: 'master-client-service' },
    { title: 'The Startup Employment, Contractor', seed: 'startup-employment' }
  ];

  for (const f of fixes) {
    const book = await db.collection('librarybooks').findOne({ title: { $regex: f.title.split(' ').slice(0, 3).join(' '), $options: 'i' } });
    if (!book) { console.log('❌ Not found:', f.title); continue; }
    if (book.thumbnail && book.thumbnail.startsWith('http')) { console.log('⏭️  Already has thumb:', book.title); continue; }
    
    const thumb = 'https://picsum.photos/seed/' + f.seed + '/600/400';
    await db.collection('librarybooks').updateOne(
      { _id: book._id },
      { $set: { thumbnail: thumb, coverImage: thumb } }
    );
    console.log('✅ Added thumb:', book.title);
  }

  await mongoose.disconnect();
})().catch(e => console.error('❌', e.message));
