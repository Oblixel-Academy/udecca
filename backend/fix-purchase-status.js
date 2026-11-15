const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const fileId = new mongoose.Types.ObjectId('6af846a5d5763fca4b4dd8c3');

  const result = await db.collection('librarypurchases').updateOne(
    { fileId: fileId, status: 'pending' },
    { $set: { status: 'paid', paidAt: new Date(), completedAt: new Date() } }
  );

  console.log('Updated:', result.modifiedCount, 'purchase(s)');

  const purchase = await db.collection('librarypurchases').findOne({ fileId: fileId });
  console.log('');
  console.log('=== AFTER FIX ===');
  console.log('Status:', purchase.status);
  console.log('Download token:', purchase.downloadToken);
  console.log('');
  console.log('🔗 Test download URL:');
  console.log('https://oblixelacademy.com/api/library/download/' + fileId + '?token=' + purchase.downloadToken);
  console.log('');
  console.log('🔗 Test success page:');
  console.log('https://oblixelacademy.com/library?success=true&purchase=' + purchase._id);

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
