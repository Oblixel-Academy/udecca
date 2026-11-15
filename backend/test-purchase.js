const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  // Find admin user
  const admin = await db.collection('users').findOne({ email: 'mutaurijoe@gmail.com' });
  if (!admin) { console.log('❌ Admin not found'); process.exit(1); }
  
  // Find any book
  const book = await db.collection('librarybooks').findOne({});
  if (!book) { console.log('❌ No books found'); process.exit(1); }

  // Check if already purchased
  const existing = await db.collection('librarypurchases').findOne({
    userId: admin._id, fileId: book._id
  });

  if (existing) {
    console.log('⚠️ Already purchased');
    console.log('Purchase ID:', existing._id.toString());
    console.log('Download token:', existing.downloadToken);
    console.log('');
    console.log('Open this URL to download:');
    console.log('https://oblixelacademy.com/api/library/download/' + book._id + '?token=' + existing.downloadToken);
  } else {
    // Create a fake purchase
    const purchase = {
      userId: admin._id,
      fileId: book._id,
      amountPaid: book.price || 0,
      paymentMethod: 'test-admin',
      status: 'paid',
      downloadToken: require('crypto').randomBytes(32).toString('hex'),
      createdAt: new Date()
    };
    const result = await db.collection('librarypurchases').insertOne(purchase);
    console.log('✅ Purchase created!');
    console.log('');
    console.log('Book:', book.title);
    console.log('Purchase ID:', result.insertedId.toString());
    console.log('');
    console.log('Open this URL to download:');
    console.log('https://oblixelacademy.com/api/library/download/' + book._id + '?token=' + purchase.downloadToken);
    console.log('');
    console.log('Or visit success page:');
    console.log('https://oblixelacademy.com/library?success=true&purchase=' + result.insertedId.toString());
  }

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
