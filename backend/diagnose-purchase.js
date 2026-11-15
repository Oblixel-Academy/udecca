const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const fileId = '6af846a5d5763fca4b4dd8c3';
  const token = 'b6c36ef5a70a93d88f921d861e18f53b313c0d98dbb6422637f7504d4dcefab5';

  console.log('=== CHECKING PURCHASE ===');
  console.log('fileId:', fileId);
  console.log('token:', token);
  console.log('');

  // Try exact match
  const exact = await db.collection('librarypurchases').findOne({
    fileId: new mongoose.Types.ObjectId(fileId),
    downloadToken: token,
    status: 'paid'
  });
  console.log('Exact match (ObjectId + token + paid):', exact ? '✅ FOUND' : '❌ NOT FOUND');
  if (exact) {
    console.log('  Purchase:', JSON.stringify(exact, null, 2));
  }

  // Try just token
  const byToken = await db.collection('librarypurchases').findOne({ downloadToken: token });
  console.log('');
  console.log('Match by token only:', byToken ? '✅ FOUND' : '❌ NOT FOUND');
  if (byToken) {
    console.log('  fileId in DB:', byToken.fileId, '(type:', typeof byToken.fileId, ')');
    console.log('  fileId in DB string:', byToken.fileId.toString());
    console.log('  matches URL fileId:', byToken.fileId.toString() === fileId);
    console.log('  status in DB:', byToken.status);
  }

  // Try just fileId
  const byFileId = await db.collection('librarypurchases').findOne({ fileId: new mongoose.Types.ObjectId(fileId) });
  console.log('');
  console.log('Match by fileId only:', byFileId ? '✅ FOUND' : '❌ NOT FOUND');
  if (byFileId) {
    console.log('  downloadToken in DB:', byFileId.downloadToken);
    console.log('  matches URL token:', byFileId.downloadToken === token);
    console.log('  status:', byFileId.status);
  }

  await mongoose.disconnect();
})().catch(e => console.error(e.message));
