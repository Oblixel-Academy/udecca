const express = require('express');
const router = express.Router();
const multer = require('multer');
const mongoose = require('mongoose');
const Grid = require('gridfs-stream');
const LibraryBook = require('../models/LibraryBook');
const LibraryPurchase = require('../models/LibraryPurchase');
const User = require('../models/User');
const linkwa = require('../utils/linkwa');
const crypto = require('crypto');
const authenticate = require('../middleware/auth');

// ==================== GRIDFS SETUP ====================
let gfs, gridfsBucket;

function initGridFS() {
  const db = mongoose.connection.db;
  gridfsBucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'libraryFiles' });
  gfs = Grid(db, mongoose.mongo);
  gfs.collection('libraryFiles');
  console.log('[GridFS] Initialized for libraryFiles bucket');
}

// Wait for DB connection before init
if (mongoose.connection.readyState === 1) {
  initGridFS();
} else {
  mongoose.connection.once('open', initGridFS);
}

// Multer MEMORY storage (upload into buffer, then GridFS)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 16 * 1024 * 1024 } }); // 16MB max (GridFS doc limit)

// Helper: upload buffer to GridFS, return fileId
async function uploadToGridFS(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const writeStream = gridfsBucket.openUploadStream(filename, { contentType });
    writeStream.end(buffer);
    writeStream.on('finish', () => resolve(writeStream.id.toString()));
    writeStream.on('error', reject);
  });
}

// Helper: format bytes
function formatBytes(bytes) {
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes > 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return bytes + ' B';
}

// ==================== GET ALL BOOKS (Public) ====================
router.get('/', async (req, res) => {
  try {
    const books = await LibraryBook.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== SERVE FILE FROM GRIDFS ====================
router.get('/file/:fileId', async (req, res) => {
  try {
    const fileId = req.params.fileId;
    if (!fileId || fileId === 'null' || fileId === 'undefined') {
      return res.status(404).send('File not found');
    }
    const _id = new mongoose.Types.ObjectId(fileId);
    const files = await gridfsBucket.find({ _id }).toArray();
    if (!files.length) return res.status(404).send('File not found');

    const file = files[0];
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=31536000'); // 1 year cache

    const readStream = gridfsBucket.openDownloadStream(_id);
    readStream.on('error', () => res.status(500).send('Error reading file'));
    readStream.pipe(res);
  } catch (e) {
    console.error('[GridFS Download]', e.message);
    res.status(500).send('Server error');
  }
});

// ==================== SECURE DOWNLOAD (for buyers) ====================
router.get('/download/:fileId', async (req, res) => {
  try {
    const { token } = req.query;
    let purchase = null;

    if (token) {
      purchase = await LibraryPurchase.findOne({ downloadToken: token, fileId: req.params.fileId, status: 'paid' });
    } else {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'secret');
        purchase = await LibraryPurchase.findOne({ userId: decoded.id, fileId: req.params.fileId, status: 'paid' });
      }
    }

    if (!purchase) return res.status(403).json({ error: 'Payment required or invalid link.' });

    const book = await LibraryBook.findById(req.params.fileId);
    if (!book || !book.resourceFileId) return res.status(404).json({ error: 'File not found on server.' });

    const fileId = new mongoose.Types.ObjectId(book.resourceFileId);
    const files = await gridfsBucket.find({ _id: fileId }).toArray();
    if (!files.length) return res.status(404).json({ error: 'File missing from storage.' });

    const file = files[0];
    const filename = (book.title || 'resource').replace(/[^a-z0-9]/gi, '_') + (file.filename ? '.' + file.filename.split('.').pop() : '');

    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Content-Disposition', 'attachment; filename="' + filename + '"');

    const readStream = gridfsBucket.openDownloadStream(fileId);
    readStream.on('error', () => res.status(500).json({ error: 'Download failed.' }));
    readStream.pipe(res);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ==================== ADMIN: LIST ALL ====================
router.get('/admin/list', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const books = await LibraryBook.find().sort({ createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: UPLOAD NEW ====================
router.post('/admin', authenticate, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'resourceFile', maxCount: 1 }
]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { title, author, category, description, price, fileType } = req.body;

    let thumbnailFileId = null;
    let resourceFileId = null;
    let fileSize = '';

    if (req.files['thumbnail']) {
      const tf = req.files['thumbnail'][0];
      thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype);
    }
    if (req.files['resourceFile']) {
      const rf = req.files['resourceFile'][0];
      resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype);
      fileSize = formatBytes(rf.size);
    }

    const book = await LibraryBook.create({
      title, author, category, description,
      price: parseFloat(price) || 0,
      fileType: fileType || 'book',
      fileSize,
      thumbnailFileId,
      resourceFileId
    });

    res.json({ success: true, book });
  } catch (e) {
    console.error('[Library Upload]', e);
    res.status(500).json({ error: e.message });
  }
});

// ==================== ADMIN: EDIT ====================
router.put('/admin/:id', authenticate, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'resourceFile', maxCount: 1 }
]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Resource not found' });

    const { title, author, category, description, price, fileType } = req.body;
    if (title) book.title = title;
    if (author) book.author = author;
    if (category) book.category = category;
    if (description !== undefined) book.description = description;
    if (price !== undefined) book.price = parseFloat(price) || 0;
    if (fileType) book.fileType = fileType;

    if (req.files['thumbnail']) {
      const tf = req.files['thumbnail'][0];
      // Delete old thumbnail from GridFS
      if (book.thumbnailFileId) {
        try { await gridfsBucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) {}
      }
      book.thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype);
    }
    if (req.files['resourceFile']) {
      const rf = req.files['resourceFile'][0];
      if (book.resourceFileId) {
        try { await gridfsBucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {}
      }
      book.resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype);
      book.fileSize = formatBytes(rf.size);
    }

    await book.save();
    res.json({ success: true, book });
  } catch (e) {
    console.error('[Library Edit]', e);
    res.status(500).json({ error: e.message });
  }
});

// ==================== ADMIN: DELETE ====================
router.delete('/admin/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Resource not found' });

    // Delete files from GridFS
    if (book.thumbnailFileId) {
      try { await gridfsBucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) {}
    }
    if (book.resourceFileId) {
      try { await gridfsBucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {}
    }

    await LibraryBook.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GUEST CHECKOUT ====================
router.post('/guest-checkout', async (req, res) => {
  try {
    const { fileId, email, name, phone } = req.body;
    const book = await LibraryBook.findById(fileId);
    if (!book) return res.status(404).json({ error: 'File not found' });

    let user = await User.findOne({ email });
    if (!user) {
      const randomPassword = crypto.randomBytes(16).toString('hex');
      user = await User.create({
        name: name || 'Guest Buyer',
        email: email,
        phone: phone,
        password: randomPassword,
        role: 'student',
        isGuest: true
      });
    }

    const purchase = await LibraryPurchase.create({
      userId: user._id,
      fileId: book._id,
      amountPaid: book.price || 0,
      status: book.price === 0 ? 'paid' : 'pending',
      downloadToken: crypto.randomBytes(32).toString('hex')
    });

    if (book.price === 0) {
      return res.json({ success: true, free: true, downloadToken: purchase.downloadToken, fileId: book._id });
    }

    const appUrl = process.env.APP_URL || 'https://oblixelacademy.com';
    const link = await linkwa.createPaymentLink({
      amount: book.price,
      name: book.title,
      description: 'obliXel Library - ' + book.title,
      returnUrl: appUrl + '/library?success=true&purchase=' + purchase._id,
      cancelUrl: appUrl + '/library?cancelled=true',
      failureUrl: appUrl + '/library?failed=true',
      phone: phone || '',
      email: email,
      imageUrl: appUrl + '/favicon.svg'
    });

    if (!link.success) {
      return res.status(400).json({ error: link.message || 'Linkwa payment failed to initiate' });
    }

    purchase.linkwaReference = link.externalPaymentLinkId || purchase._id.toString();
    purchase.downloadToken = crypto.randomBytes(32).toString('hex');
    await purchase.save();

    res.json({ success: true, paymentUrl: link.checkoutUrl, shortUrl: link.shortUrl, purchaseId: purchase._id });
  } catch (e) {
    console.error('[Library Guest Checkout]', e);
    res.status(500).json({ error: 'Payment gateway error.' });
  }
});

module.exports = router;