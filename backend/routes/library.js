const express = require('express');
const router = express.Router();
const multer = require('multer');
const mongoose = require('mongoose');
const LibraryBook = require('../models/LibraryBook');
const LibraryPurchase = require('../models/LibraryPurchase');
const User = require('../models/User');
const linkwa = require('../utils/linkwa');
const crypto = require('crypto');
const authenticate = require('../middleware/auth');

async function getBucket() {
  if (mongoose.connection.readyState !== 1) {
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 5000);
      mongoose.connection.once('open', () => { clearTimeout(t); resolve(); });
    });
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'libraryFiles' });
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 16 * 1024 * 1024 } });

async function uploadToGridFS(buffer, filename, contentType) {
  const bucket = await getBucket();
  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, { contentType });
    uploadStream.end(buffer);
    uploadStream.on('finish', () => {
      console.log('[GridFS] Uploaded:', filename, 'size:', buffer.length, 'id:', uploadStream.id.toString());
      resolve(uploadStream.id.toString());
    });
    uploadStream.on('error', (err) => { console.error('[GridFS] Upload error:', err); reject(err); });
  });
}

function formatBytes(bytes) {
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes > 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return bytes + ' B';
}

router.get('/', async (req, res) => {
  try {
    // Hide hidden items from students. Sort: pinned first, then order, then createdAt
    const books = await LibraryBook.find({ isActive: true, hidden: { $ne: true } })
      .sort({ pinned: -1, order: 1, createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/file/:fileId', async (req, res) => {
  try {
    const fileId = req.params.fileId;
    if (!fileId || fileId === 'null' || fileId === 'undefined') return res.status(404).send('File not found');
    const bucket = await getBucket();
    const _id = new mongoose.Types.ObjectId(fileId);
    const files = await bucket.find({ _id }).toArray();
    if (!files.length) return res.status(404).send('File not found');
    const file = files[0];
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=31536000');
    const readStream = bucket.openDownloadStream(_id);
    readStream.on('error', () => res.status(500).send('Error'));
    readStream.pipe(res);
  } catch (e) { console.error('[GridFS]', e.message); res.status(500).send('Server error'); }
});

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
    if (!purchase) return res.status(403).json({ error: 'Payment required.' });
    const book = await LibraryBook.findById(req.params.fileId);
    if (!book || !book.resourceFileId) return res.status(404).json({ error: 'File not found.' });
    const bucket = await getBucket();
    const _id = new mongoose.Types.ObjectId(book.resourceFileId);
    const files = await bucket.find({ _id }).toArray();
    if (!files.length) return res.status(404).json({ error: 'Missing.' });
    const file = files[0];
    const filename = (book.title || 'resource').replace(/[^a-z0-9]/gi, '_') + (file.filename ? '.' + file.filename.split('.').pop() : '');
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Content-Disposition', 'attachment; filename="' + filename + '"');
    const readStream = bucket.openDownloadStream(_id);
    readStream.on('error', () => res.status(500).json({ error: 'Download failed.' }));
    readStream.pipe(res);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/list', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    // Sort same as public: pinned first, then order
    const books = await LibraryBook.find().sort({ pinned: -1, order: 1, createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: REORDER ====================
router.post('/admin/reorder', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { orders } = req.body; // [{ id, order }, ...]
    if (!Array.isArray(orders)) return res.status(400).json({ error: 'orders array required' });

    await Promise.all(orders.map(item => 
      LibraryBook.findByIdAndUpdate(item.id, { order: item.order })
    ));

    res.json({ success: true, count: orders.length });
  } catch (e) { 
    console.error('[Reorder]', e); 
    res.status(500).json({ error: e.message }); 
  }
});

// ==================== ADMIN: TOGGLE FLAGS ====================
router.post('/admin/:id/toggle', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { field } = req.body; // 'featured' | 'hidden' | 'pinned'
    if (!['featured', 'hidden', 'pinned'].includes(field)) {
      return res.status(400).json({ error: 'Invalid field' });
    }
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    book[field] = !book[field];
    await book.save();
    res.json({ success: true, book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin', authenticate, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'resourceFile', maxCount: 1 }]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { title, author, category, description, price, fileType, featured, hidden, pinned } = req.body;
    console.log('[Upload] Received:', title, '| fileType:', fileType, '| thumbnail:', !!req.files['thumbnail'], '| resource:', !!req.files['resourceFile']);
    
    let thumbnailFileId = null, resourceFileId = null, fileSize = '';
    if (req.files && req.files['thumbnail']) {
      const tf = req.files['thumbnail'][0];
      thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype);
    }
    if (req.files && req.files['resourceFile']) {
      const rf = req.files['resourceFile'][0];
      resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype);
      fileSize = formatBytes(rf.size);
    }
    // Get highest order for new book
    const maxOrderBook = await LibraryBook.findOne().sort({ order: -1 });
    const nextOrder = (maxOrderBook && maxOrderBook.order) ? maxOrderBook.order + 1 : 0;

    const book = await LibraryBook.create({
      title, author, category, description,
      price: parseFloat(price) || 0,
      fileType: fileType || 'book',
      fileSize, thumbnailFileId, resourceFileId,
      order: nextOrder,
      featured: featured === 'true' || featured === true,
      hidden: hidden === 'true' || hidden === true,
      pinned: pinned === 'true' || pinned === true
    });
    res.json({ success: true, book });
  } catch (e) { console.error('[Upload error]', e); res.status(500).json({ error: e.message }); }
});

router.put('/admin/:id', authenticate, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'resourceFile', maxCount: 1 }]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    
    const { title, author, category, description, price, fileType, featured, hidden, pinned } = req.body;
    console.log('[Edit] Book:', book.title, '| thumbnail:', !!req.files['thumbnail'], '| resource:', !!req.files['resourceFile']);
    
    if (title) book.title = title;
    if (author) book.author = author;
    if (category) book.category = category;
    if (description !== undefined) book.description = description;
    if (price !== undefined) book.price = parseFloat(price) || 0;
    if (fileType) book.fileType = fileType;
    if (featured !== undefined) book.featured = featured === 'true' || featured === true;
    if (hidden !== undefined) book.hidden = hidden === 'true' || hidden === true;
    if (pinned !== undefined) book.pinned = pinned === 'true' || pinned === true;
    
    const bucket = await getBucket();
    if (req.files && req.files['thumbnail']) {
      const tf = req.files['thumbnail'][0];
      console.log('[Edit] Uploading thumbnail:', tf.originalname, 'size:', tf.size);
      if (book.thumbnailFileId) {
        try { await bucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) { console.warn('Could not delete old thumb:', e.message); }
      }
      book.thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype);
      console.log('[Edit] New thumbnailFileId:', book.thumbnailFileId);
    }
    if (req.files && req.files['resourceFile']) {
      const rf = req.files['resourceFile'][0];
      if (book.resourceFileId) {
        try { await bucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {}
      }
      book.resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype);
      book.fileSize = formatBytes(rf.size);
    }
    await book.save();
    console.log('[Edit] Saved. thumbnailFileId:', book.thumbnailFileId);
    res.json({ success: true, book });
  } catch (e) { console.error('[Edit error]', e); res.status(500).json({ error: e.message }); }
});

router.delete('/admin/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    const bucket = await getBucket();
    if (book.thumbnailFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) {} }
    if (book.resourceFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {} }
    await LibraryBook.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guest-checkout', async (req, res) => {
  try {
    const { fileId, email, name, phone } = req.body;
    const book = await LibraryBook.findById(fileId);
    if (!book) return res.status(404).json({ error: 'Not found' });
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name: name || 'Guest', email, phone, password: crypto.randomBytes(16).toString('hex'), role: 'student', isGuest: true });
    }
    const purchase = await LibraryPurchase.create({
      userId: user._id, fileId: book._id, amountPaid: book.price || 0,
      status: book.price === 0 ? 'paid' : 'pending',
      downloadToken: crypto.randomBytes(32).toString('hex')
    });
    if (book.price === 0) return res.json({ success: true, free: true, downloadToken: purchase.downloadToken, fileId: book._id });
    const appUrl = process.env.APP_URL || 'https://oblixelacademy.com';
    const link = await linkwa.createPaymentLink({
      amount: book.price, name: book.title, description: 'Library - ' + book.title,
      returnUrl: appUrl + '/library?success=true&purchase=' + purchase._id,
      cancelUrl: appUrl + '/library?cancelled=true',
      failureUrl: appUrl + '/library?failed=true',
      phone: phone || '', email: email, imageUrl: appUrl + '/favicon.svg'
    });
    if (!link.success) {
      console.error('[GUEST-CHECKOUT] Linkwa failed:', link);
      return res.status(400).json({ error: link.message || 'Payment failed', raw: link.raw });
    }
    purchase.linkwaReference = link.externalPaymentLinkId || purchase._id.toString();
    purchase.linkwaShortUrl = link.shortUrl || null;
    purchase.linkwaPaymentReference = null;
    purchase.downloadToken = crypto.randomBytes(32).toString('hex');
    await purchase.save();
    res.json({ success: true, paymentUrl: link.checkoutUrl, shortUrl: link.shortUrl, purchaseId: purchase._id });
  } catch (e) { console.error('[Guest]', e); res.status(500).json({ error: 'Payment error' }); }
});

// ==================== GET PURCHASE DETAILS ====================
router.get('/purchase/:purchaseId', async (req, res) => {
  try {
    const purchase = await LibraryPurchase.findById(req.params.purchaseId);
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
    const book = await LibraryBook.findById(purchase.fileId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({
      purchase: {
        _id: purchase._id,
        status: purchase.status,
        amountPaid: purchase.amountPaid,
        downloadToken: purchase.downloadToken,
        createdAt: purchase.createdAt
      },
      book: {
        _id: book._id,
        title: book.title,
        author: book.author,
        fileType: book.fileType,
        fileSize: book.fileSize,
        fileType_label: (book.fileType || 'book').charAt(0).toUpperCase() + (book.fileType || 'book').slice(1)
      }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== MY PURCHASES (logged-in user) ====================
router.get('/my-purchases', authenticate, async (req, res) => {
  try {
    const purchases = await LibraryPurchase.find({ userId: req.user._id, status: 'paid' });
    const fileIds = purchases.map(p => p.fileId.toString());
    res.json({ fileIds });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== VERIFY PURCHASE (Post-payment redirect) ====================
router.get('/purchase/:purchaseId/verify', async (req, res) => {
  try {
    const purchase = await LibraryPurchase.findById(req.params.purchaseId);
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });

    // Already paid — return immediately
    if (purchase.status === 'paid') {
      const book = await LibraryBook.findById(purchase.fileId);
      return res.json({
        paid: true,
        status: 'paid',
        purchase: {
          _id: purchase._id,
          status: purchase.status,
          amountPaid: purchase.amountPaid,
          downloadToken: purchase.downloadToken,
          createdAt: purchase.createdAt
        },
        book: book ? {
          _id: book._id,
          title: book.title,
          author: book.author,
          fileType: book.fileType,
          fileSize: book.fileSize
        } : null
      });
    }

    // Check Linkwa status if pending
    if (purchase.status === 'pending' && purchase.linkwaReference) {
      try {
        const linkwaPayment = await LibraryPurchase.findOne({ _id: purchase._id });
        // We need the shortUrl and payment_reference from Linkwa
        // These are stored when the payment was created
        // If not, we can still check via externalPaymentLinkId
        
        // Try to verify via stored reference
        // (The purchase stores linkwaReference from createPaymentLink)
        console.log('[Verify] Checking Linkwa for purchase:', purchase._id.toString());
        
        // If we stored a shortUrl during guest-checkout, we can query it
        // Otherwise we mark as pending and let the webhook handle it
        const linkwaStatus = await LibraryPurchase.findById(purchase._id);
        
        // If the DB has linkwaShortUrl and linkwaPaymentReference, query Linkwa
        // Otherwise, return pending
        if (purchase.linkwaShortUrl && purchase.linkwaPaymentReference) {
          const result = await linkwa.getPaymentStatus(purchase.linkwaShortUrl, purchase.linkwaPaymentReference);
          
          if (result.success && (result.status === 'PAID' || result.status === 'paid')) {
            purchase.status = 'paid';
            purchase.paidAt = new Date();
            purchase.completedAt = new Date();
            await purchase.save();
            
            const book = await LibraryBook.findById(purchase.fileId);
            return res.json({
              paid: true,
              status: 'paid',
              verified: true,
              purchase: {
                _id: purchase._id,
                status: purchase.status,
                amountPaid: purchase.amountPaid,
                downloadToken: purchase.downloadToken,
                createdAt: purchase.createdAt
              },
              book: book ? {
                _id: book._id,
                title: book.title,
                author: book.author,
                fileType: book.fileType,
                fileSize: book.fileSize
              } : null
            });
          }
        }
      } catch (e) {
        console.warn('[Verify] Linkwa check failed:', e.message);
      }
    }

    // Still pending — return with message
    const book = await LibraryBook.findById(purchase.fileId);
    return res.json({
      paid: false,
      status: purchase.status,
      message: 'Payment is still processing. Please wait a moment and refresh this page.',
      purchase: {
        _id: purchase._id,
        status: purchase.status,
        downloadToken: purchase.downloadToken
      },
      book: book ? {
        _id: book._id,
        title: book.title,
        author: book.author,
        fileType: book.fileType,
        fileSize: book.fileSize
      } : null
    });

  } catch (e) {
    console.error('[Verify]', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;