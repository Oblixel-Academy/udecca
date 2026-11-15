const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const admin = await db.collection('users').findOne({ email: 'mutaurijoe@gmail.com' });
  if (!admin) { console.log('❌ Admin not found'); process.exit(1); }

  const book = await db.collection('librarybooks').findOne({ _id: new mongoose.Types.ObjectId('6af846a5d5763fca4b4dd8c3') });
  if (!book) { console.log('❌ Book not found'); process.exit(1); }

  console.log('📚 Book:', book.title);
  console.log('💰 Price: $' + book.price);
  console.log('📁 resourceFileId:', book.resourceFileId || 'NULL (no file uploaded)');
  console.log('');

  // Check if purchase exists
  let existing = await db.collection('librarypurchases').findOne({
    userId: admin._id,
    fileId: book._id
  });

  if (existing) {
    console.log('⚠️  Purchase already exists. Here are the URLs:');
    console.log('');
    console.log('🔗 Success page:');
    console.log('https://oblixelacademy.com/library?success=true&purchase=' + existing._id);
    console.log('');
    console.log('🔗 Direct download (will work if resourceFileId is set):');
    console.log('https://oblixelacademy.com/api/library/download/' + book._id + '?token=' + existing.downloadToken);
  } else {
    const crypto = require('crypto');
    const purchase = {
      userId: admin._id,
      fileId: book._id,
      amountPaid: book.price || 0,
      paymentMethod: 'test-admin-fake',
      status: 'paid',
      downloadToken: crypto.randomBytes(32).toString('hex'),
      createdAt: new Date()
    };
    const result = await db.collection('librarypurchases').insertOne(purchase);

    console.log('✅ Fake purchase created!');
    console.log('');
    console.log('🔗 Success page (OPEN THIS):');
    console.log('https://oblixelacademy.com/library?success=true&purchase=' + result.insertedId.toString());
    console.log('');
    console.log('🔗 Direct download URL:');
    console.log('https://oblixelacademy.com/api/library/download/' + book._id + '?token=' + purchase.downloadToken);
  }

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
