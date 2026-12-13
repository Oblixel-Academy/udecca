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

async function uploadToGridFS(buffer, filename, contentType) {
  const bucket = await getBucket();
  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, { contentType });
    uploadStream.end(buffer);
    uploadStream.on('finish', () => {
      console.log('[GridFS] Uploaded:', filename, '| id:', uploadStream.id.toString());
      resolve(uploadStream.id.toString());
    });
    uploadStream.on('error', reject);
  });
}

function formatBytes(bytes) {
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes > 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return bytes + ' B';
}


// __sendBookEmailEndpoint — read GridFS stream into buffer
async function _streamToBuffer(stream) {
  return new Promise(function(resolve, reject) {
    var chunks = [];
    stream.on('data', function(c) { chunks.push(c); });
    stream.on('end', function() { resolve(Buffer.concat(chunks)); });
    stream.on('error', reject);
  });
}

// Helper — read book PDF + send email + save sent-at
async function sendBookEmailForPurchase(purchase, toEmail) {
  var sendLibraryBook = require('../services/emailService').sendLibraryBook;
  var getBucket = require('../utils/gridfs').getBucket;
  var mongoose = require('mongoose');
  var book = await LibraryBook.findById(purchase.fileId).lean();
  if (!book) throw new Error('Book not found');
  var fileId = null, fileName = (book.title || 'book').replace(/[^a-z0-9.\-_]/gi, '_') + '.pdf';
  if (book.resourceFiles && book.resourceFiles.length > 0) { fileId = book.resourceFiles[0].fileId; fileName = book.resourceFiles[0].filename || fileName; }
  else if (book.resourceFileId) { fileId = book.resourceFileId; }
  if (!fileId) throw new Error('No file attached');
  var bucket = await getBucket();
  var _id = new mongoose.Types.ObjectId(String(fileId));
  var stream = bucket.openDownloadStream(_id);
  var pdfBuffer = await _streamToBuffer(stream);
  var User = require('../models/User');
  var user = await User.findById(purchase.userId).lean();
  var name = (user && (user.firstName || user.name)) || 'there';
  var result = await sendLibraryBook({
    to: toEmail, name: name, bookTitle: book.title, bookAuthor: book.author,
    pdfBuffer: pdfBuffer, fileName: fileName, amount: purchase.amountPaid,
    purchaseRef: purchase._id.toString(), date: purchase.createdAt
  });
  if (result.success) {
    await LibraryPurchase.findByIdAndUpdate(purchase._id, { emailSentTo: toEmail, emailSentAt: new Date() });
    console.log('[Library] Book email sent to', toEmail);
  }
  return result;
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 16 * 1024 * 1024 } });

// ==================== PUBLIC: LIST ALL ====================
router.get('/', async (req, res) => {
  try {
    const books = await LibraryBook.find({ isActive: true, hidden: { $ne: true } })
      .sort({ pinned: -1, order: 1, createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== SERVE FILE FROM GRIDFS ====================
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

// ==================== SECURE DOWNLOAD ====================
router.get('/download/:bookId', async (req, res) => {
  try {
    const { token, auth, fileIndex } = req.query;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : auth;
    let purchase = null;
    if (token) {
      purchase = await LibraryPurchase.findOne({ downloadToken: token, fileId: req.params.bookId, status: 'paid' });
    } else if (bearerToken) {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET || 'secret');
      purchase = await LibraryPurchase.findOne({ userId: decoded.id, fileId: req.params.bookId, status: 'paid' });
    }
    if (!purchase) return res.status(403).json({ error: 'Payment required.' });
    const book = await LibraryBook.findById(req.params.bookId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    let targetFileId = null;
    let targetFilename = (book.title || 'resource').replace(/[^a-z0-9.\-_]/gi, '_') + '.pdf';
    if (fileIndex !== undefined && book.resourceFiles && book.resourceFiles.length > 0) {
      const idx = parseInt(fileIndex);
      const rf = book.resourceFiles[idx];
      if (!rf) return res.status(404).json({ error: 'File index out of range' });
      targetFileId = rf.fileId;
      targetFilename = rf.filename || targetFilename;
    } else if (book.resourceFiles && book.resourceFiles.length > 0) {
      targetFileId = book.resourceFiles[0].fileId;
      targetFilename = book.resourceFiles[0].filename || targetFilename;
    } else if (book.resourceFileId) {
      targetFileId = book.resourceFileId;
    } else {
      return res.status(404).json({ error: 'No file attached' });
    }
    const bucket = await getBucket();
    const _id = new mongoose.Types.ObjectId(targetFileId);
    const files = await bucket.find({ _id }).toArray();
    if (!files.length) return res.status(404).json({ error: 'File missing from storage' });
    const file = files[0];
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Content-Disposition', 'attachment; filename="' + targetFilename + '"');
    const readStream = bucket.openDownloadStream(_id);
    readStream.on('error', () => res.status(500).json({ error: 'Download failed' }));
    readStream.pipe(res);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GET SINGLE BOOK ====================
router.get('/:id', async (req, res) => {
  try {
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== PURCHASE VERIFY ====================
router.get('/purchase/:purchaseId/verify', async (req, res) => {
  try {
    const purchase = await LibraryPurchase.findById(req.params.purchaseId);
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });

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
          fileSize: book.fileSize,
          resourceFileId: book.resourceFileId,
          resourceFiles: book.resourceFiles || [],
          totalFiles: book.totalFiles || 0,
          totalSize: book.totalSize || ''
        } : null
      });
    }

    if (purchase.status === 'pending' && purchase.linkwaReference) {
      try {
        const stmt = await linkwa.getStatement({ currencyCode: 'USD', perPage: 100, page: 1 });
        if (stmt.success) {
          const items = stmt.data || stmt.payments || stmt.statement || stmt.items || [];
          const match = items.find(function(it) {
            const ref = it.external_payment_link_id || it.externalPaymentLinkId || it.external_link_id;
            const st = (it.status || '').toUpperCase();
            return ref === purchase.linkwaReference && st === 'PAID';
          });
          if (match) {
            purchase.status = 'paid';
            purchase.paidAt = new Date();
            purchase.completedAt = new Date();
            if (match.short_url) purchase.linkwaShortUrl = match.short_url;
            if (match.payment_reference) purchase.linkwaPaymentReference = match.payment_reference;
            await purchase.save();
            const book = await LibraryBook.findById(purchase.fileId);
            return res.json({
              paid: true,
              status: 'paid',
              verified: true,
              purchase: {
                _id: purchase._id,
                status: 'paid',
                amountPaid: purchase.amountPaid,
                downloadToken: purchase.downloadToken,
                createdAt: purchase.createdAt
              },
              book: book ? {
                _id: book._id,
                title: book.title,
                author: book.author,
                fileType: book.fileType,
                fileSize: book.fileSize,
                resourceFileId: book.resourceFileId,
                resourceFiles: book.resourceFiles || [],
                totalFiles: book.totalFiles || 0,
                totalSize: book.totalSize || ''
              } : null
            });
          }
        }
      } catch (e) {
        console.warn('[Verify] Linkwa statement poll failed:', e.message);
      }
    }

    const book = await LibraryBook.findById(purchase.fileId);
    return res.json({
      paid: false,
      status: purchase.status,
      message: 'Payment still processing. Checking again shortly.',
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
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// ==================== ADMIN: LIST ====================
router.get('/admin/list', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const books = await LibraryBook.find().sort({ pinned: -1, order: 1, createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== SEND BOOK BY EMAIL ====================
// ==================== SEND BOOK BY EMAIL (PUBLIC, RATE LIMITED) ====================
router.post('/send-book-email', async function(req, res) {
  try {
    var purchaseId = req.body.purchaseId;
    var email = req.body.email;
    if (!purchaseId || !email) return res.status(400).json({ error: 'purchaseId and email required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Invalid email' });
    var purchase = await LibraryPurchase.findById(purchaseId);
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
    if (purchase.status !== 'paid') return res.status(400).json({ error: 'Purchase not confirmed' });
    // Rate limit — max 1 email per purchase per 60s
    var now = new Date();
    if (purchase.emailSentAt && (now - new Date(purchase.emailSentAt)) < 60 * 1000 && purchase.emailSentTo === email.toLowerCase().trim()) {
      return res.status(429).json({ error: 'Please wait a moment before sending again' });
    }
    var result = await sendBookEmailForPurchase(purchase, email.toLowerCase().trim());
    if (!result.success) return res.status(500).json({ error: result.message || 'Email failed' });
    res.json({ success: true, message: 'Book sent to ' + email });
  } catch (e) {
    console.error('[send-book-email]', e.message);
    res.status(500).json({ error: e.message });
  }
});

// ==================== TRACK DOWNLOAD ====================
router.post('/track-download/:purchaseId', authenticate, async function(req, res) {
  try {
    var purchase = await LibraryPurchase.findById(req.params.purchaseId);
    if (!purchase) return res.status(404).json({ error: 'Not found' });
    if (String(purchase.userId) !== String(req.user._id)) return res.status(403).json({ error: 'Not yours' });
    purchase.downloadedAt = purchase.downloadedAt || new Date();
    purchase.downloadCount = (purchase.downloadCount || 0) + 1;
    await purchase.save();
    res.json({ success: true, downloadedAt: purchase.downloadedAt });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ==================== ADMIN: UPLOAD NEW ====================
router.post('/admin', authenticate, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'resourceFile', maxCount: 1 }, { name: 'resourceFiles', maxCount: 20 }]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { title, author, category, description, price, fileType, featured, hidden, pinned } = req.body;
    console.log('[Upload] Received:', title, '| resourceFiles:', req.files['resourceFiles'] ? req.files['resourceFiles'].length : 0);
    let thumbnailFileId = null; let resourceFiles = []; let resourceFileId = null; let fileSize = ''; let totalFileSize = 0;
    if (req.files['thumbnail']) { const tf = req.files['thumbnail'][0]; thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype); }
    if (req.files['resourceFiles']) { for (const file of req.files['resourceFiles']) { const fileId = await uploadToGridFS(file.buffer, file.originalname, file.mimetype); resourceFiles.push({ fileId, filename: file.originalname, size: formatBytes(file.size), uploadedAt: new Date() }); totalFileSize += file.size; } }
    if (req.files['resourceFile']) { const rf = req.files['resourceFile'][0]; resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype); fileSize = formatBytes(rf.size); }
    const maxOrderBook = await LibraryBook.findOne().sort({ order: -1 });
    const nextOrder = (maxOrderBook && maxOrderBook.order) ? maxOrderBook.order + 1 : 0;
    const book = await LibraryBook.create({ title, author, category, description, price: parseFloat(price) || 0, fileType: fileType || 'book', fileSize: fileSize || (resourceFiles.length > 0 ? formatBytes(totalFileSize) : ''), thumbnailFileId, resourceFileId, resourceFiles, totalFiles: resourceFiles.length, totalSize: resourceFiles.length > 0 ? formatBytes(totalFileSize) : '', order: nextOrder, featured: featured === 'true' || featured === true, hidden: hidden === 'true' || hidden === true, pinned: pinned === 'true' || pinned === true });
    res.json({ success: true, book });
  } catch (e) { console.error('[Upload error]', e); res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: EDIT ====================
router.put('/admin/:id', authenticate, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'resourceFile', maxCount: 1 }, { name: 'resourceFiles', maxCount: 20 }]), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    const { title, author, category, description, price, fileType, featured, hidden, pinned } = req.body;
    if (title) book.title = title; if (author) book.author = author; if (category) book.category = category;
    if (description !== undefined) book.description = description;
    if (price !== undefined) book.price = parseFloat(price) || 0;
    if (fileType) book.fileType = fileType;
    if (featured !== undefined) book.featured = featured === 'true' || featured === true;
    if (hidden !== undefined) book.hidden = hidden === 'true' || hidden === true;
    if (pinned !== undefined) book.pinned = pinned === 'true' || pinned === true;
    const bucket = await getBucket();
    if (req.files['thumbnail']) { const tf = req.files['thumbnail'][0]; if (book.thumbnailFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) {} } book.thumbnailFileId = await uploadToGridFS(tf.buffer, tf.originalname, tf.mimetype); }
    if (req.files['resourceFiles'] && req.files['resourceFiles'].length > 0) {
      for (const oldFile of book.resourceFiles) { try { await bucket.delete(new mongoose.Types.ObjectId(oldFile.fileId)); } catch (e) {} }
      if (book.resourceFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {} book.resourceFileId = null; }
      book.resourceFiles = []; let totalFileSize = 0;
      for (const file of req.files['resourceFiles']) { const fileId = await uploadToGridFS(file.buffer, file.originalname, file.mimetype); book.resourceFiles.push({ fileId, filename: file.originalname, size: formatBytes(file.size), uploadedAt: new Date() }); totalFileSize += file.size; }
      book.totalFiles = book.resourceFiles.length; book.totalSize = formatBytes(totalFileSize); book.fileSize = book.totalSize;
    } else if (req.files['resourceFile']) {
      if (book.resourceFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {} }
      const rf = req.files['resourceFile'][0]; book.resourceFileId = await uploadToGridFS(rf.buffer, rf.originalname, rf.mimetype); book.fileSize = formatBytes(rf.size);
    }
    await book.save(); res.json({ success: true, book });
  } catch (e) { console.error('[Edit]', e); res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: DELETE ====================
router.delete('/admin/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    const bucket = await getBucket();
    if (book.thumbnailFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.thumbnailFileId)); } catch (e) {} }
    if (book.resourceFileId) { try { await bucket.delete(new mongoose.Types.ObjectId(book.resourceFileId)); } catch (e) {} }
    for (const f of book.resourceFiles) { try { await bucket.delete(new mongoose.Types.ObjectId(f.fileId)); } catch (e) {} }
    await LibraryBook.findByIdAndDelete(req.params.id); res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: TOGGLE FLAGS ====================
router.post('/admin/:id/toggle', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { field } = req.body;
    if (!['featured', 'hidden', 'pinned'].includes(field)) return res.status(400).json({ error: 'Invalid field' });
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    book[field] = !book[field]; await book.save(); res.json({ success: true, book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== ADMIN: REORDER ====================
router.post('/admin/reorder', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const { orders } = req.body;
    if (!Array.isArray(orders)) return res.status(400).json({ error: 'orders array required' });
    await Promise.all(orders.map(o => LibraryBook.findByIdAndUpdate(o.id, { order: o.order })));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== MY PURCHASES ====================
router.get('/my-purchases', authenticate, async (req, res) => {
  try {
    const purchases = await LibraryPurchase.find({ userId: req.user._id, status: 'paid' });
    res.json({ fileIds: purchases.map(p => p.fileId.toString()) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GUEST CHECKOUT ====================
router.post('/guest-checkout', async (req, res) => {
  try {
    const { fileId, email, name, phone } = req.body;
    const book = await LibraryBook.findById(fileId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    let user = await User.findOne({ email });
    if (!user) { user = await User.create({ name: name || 'Guest', email, phone, password: crypto.randomBytes(16).toString('hex'), role: 'student', isGuest: true }); }
    const purchase = await LibraryPurchase.create({ userId: user._id, fileId: book._id, amountPaid: book.price || 0, status: book.price === 0 ? 'paid' : 'pending', downloadToken: crypto.randomBytes(32).toString('hex') });
    if (book.price === 0) { return res.json({ success: true, free: true, downloadToken: purchase.downloadToken, fileId: book._id }); }
    const appUrl = process.env.APP_URL || 'https://oblixelacademy.com';
    const link = await linkwa.createPaymentLink({ amount: book.price, name: book.title, description: 'Library - ' + book.title, returnUrl: appUrl + '/library-complete?purchase=' + purchase._id, cancelUrl: appUrl + '/library-complete?purchase=' + purchase._id + '&reason=cancelled', failureUrl: appUrl + '/library-complete?purchase=' + purchase._id + '&reason=failed', phone: phone || '', email: email, imageUrl: appUrl + '/favicon.svg' });
    if (!link.success) return res.status(400).json({ error: link.message || 'Payment failed' });
    purchase.linkwaExternalLinkId = link.externalPaymentLinkId; purchase.linkwaReference = link.externalPaymentLinkId || purchase._id.toString();
    purchase.linkwaShortUrl = link.shortUrl || null;
    await purchase.save();
    res.json({ success: true, paymentUrl: link.checkoutUrl, shortUrl: link.shortUrl, purchaseId: purchase._id });
  } catch (e) { console.error('[Guest]', e); res.status(500).json({ error: 'Payment error: ' + e.message }); }
});


// ==================== ADMIN: RESYNC PENDING PURCHASES ====================
router.post('/admin/resync-pending', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    const pending = await LibraryPurchase.find({ status: 'pending' });
    const stmt = await linkwa.getStatement({ currencyCode: 'USD', perPage: 100, page: 1 });
    if (!stmt.success) return res.status(500).json({ error: 'Linkwa statement failed: ' + (stmt.message || 'unknown') });
    const items = stmt.data || stmt.payments || stmt.statement || stmt.items || [];
    let fixed = 0; const results = [];
    for (const p of pending) {
      const match = items.find(it => {
        const ref = it.external_payment_link_id || it.externalPaymentLinkId;
        const st = (it.status || '').toUpperCase();
        return ref === p.linkwaReference && st === 'PAID';
      });
      if (match) {
        p.status = 'paid'; p.paidAt = new Date(); p.completedAt = new Date();
        if (match.short_url) p.linkwaShortUrl = match.short_url;
        if (match.payment_reference) p.linkwaPaymentReference = match.payment_reference;
        await p.save(); fixed++;
        results.push({ id: p._id, fixed: true });
      } else { results.push({ id: p._id, fixed: false }); }
    }
    res.json({ success: true, total: pending.length, fixed, results });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;