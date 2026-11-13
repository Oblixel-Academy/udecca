const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const LibraryBook = require('../models/LibraryBook');
const linkwa = require('../utils/linkwa');

// Helper: fix broken Linkwa checkout URLs (pay.linkwa.com → linkwa.co.zw)
function fixLinkwaUrl(url) {
  if (!url) return url;
  // If it's the broken pay.linkwa.com domain, try to rewrite it
  if (url.includes('pay.linkwa.com')) {
    // Extract the ID from the URL or use the original
    // pay.linkwa.com/checkout?amount=18&email=... doesn't have a short ID
    // But linkwa.co.zw/pay/ABC123 does. If we can't extract, return original.
    const match = url.match(/pay\.linkwa\.com\/checkout\?.*ref=([^&]+)/);
    if (match) {
      console.warn('[LINKWA] Detected broken pay.linkwa.com URL, ref:', match[1]);
      // We can't convert it directly, but we can return a fallback
    }
  }
  return url;
}
const LibraryPurchase = require('../models/LibraryPurchase');
const User = require('../models/User');
const crypto = require('crypto');
const authenticate = require('../middleware/auth');

// Ensure upload dirs exist
const uploadDir = path.join(__dirname, '../uploads/library');
if (!fs.existsSync(uploadDir)) { fs.mkdirSync(uploadDir, { recursive: true }); }

// Multer Storage Setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});

const upload = multer({ storage: storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB max

// --- GET ALL BOOKS (Public) ---
router.get('/', async (req, res) => {
  try {
    const books = await LibraryBook.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ books });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- ADMIN: UPLOAD NEW BOOK ---
router.post('/admin', authenticate, upload.fields([{ name: 'coverImage', maxCount: 1 }, { name: 'pdfFile', maxCount: 1 }]), async (req, res) => {
  try {
    // Basic admin check (adjust based on your middleware)
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { title, author, category, description, price, requiredCourseId } = req.body;
    
    const coverImage = req.files['coverImage'] ? '/uploads/library/' + req.files['coverImage'][0].filename : '';
    const pdfUrl = req.files['pdfFile'] ? '/uploads/library/' + req.files['pdfFile'][0].filename : '';

    const book = await LibraryBook.create({
      title, author, category, description,
      price: parseFloat(price) || 0,
      requiredCourseId: requiredCourseId || null,
      coverImage, pdfUrl
    });

    res.json({ success: true, book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- GET SINGLE BOOK ---
router.get('/:id', async (req, res) => {
  try {
    const book = await LibraryBook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ book });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- GUEST CHECKOUT (NO LOGIN REQUIRED) ---
router.post('/guest-checkout', async (req, res) => {
  try {
    const { fileId, email, name, phone } = req.body;
    const book = await LibraryBook.findById(fileId);
    if (!book) return res.status(404).json({ error: 'File not found' });

    // Check if a user with this email exists
    let user = await User.findOne({ email });
    if (!user) {
      // Create a Ghost Account
      const randomPassword = crypto.randomBytes(16).toString('hex');
      user = await User.create({
        name: name || 'Guest Buyer',
        email: email,
        phone: phone,
        password: randomPassword, // Will be hashed by mongoose pre-save hook
        role: 'student',
        isGuest: true
      });
    }

    // Create a pending purchase
    const purchase = await LibraryPurchase.create({
      userId: user._id,
      fileId: book._id,
      amountPaid: book.price || 0,
      status: book.price === 0 ? 'paid' : 'pending',
      downloadToken: crypto.randomBytes(32).toString('hex')
    });

    // If FREE, return success directly
    if (book.price === 0) {
      return res.json({ success: true, free: true, downloadToken: purchase.downloadToken, fileId: book._id });
    }

    // Call the real Linkwa API to create a payment link
    try {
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

      // Save the Linkwa checkout URL to the purchase
      purchase.linkwaReference = link.externalPaymentLinkId || purchase._id.toString();
      purchase.downloadToken = crypto.randomBytes(32).toString('hex');
      await purchase.save();

      // Fix the URL if Linkwa returned a broken domain
      var finalCheckoutUrl = link.checkoutUrl;
      if (finalCheckoutUrl && finalCheckoutUrl.includes('pay.linkwa.com')) {
        console.warn('[LIBRARY] Linkwa returned broken domain:', finalCheckoutUrl);
        // If we have a shortUrl, use that instead (it points to linkwa.co.zw/pay/ABC123)
        if (link.shortUrl && link.shortUrl.includes('linkwa.co.zw')) {
          finalCheckoutUrl = link.shortUrl;
          console.log('[LIBRARY] Using shortUrl instead:', finalCheckoutUrl);
        }
      }
      
      res.json({ 
        success: true, 
        paymentUrl: finalCheckoutUrl, 
        shortUrl: link.shortUrl,
        purchaseId: purchase._id 
      });
    } catch (linkwaErr) {
      console.error('[LIBRARY-LINKWA] Error:', linkwaErr.message);
      res.status(500).json({ error: 'Payment gateway error. Please try again or contact support.' });
    }

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- SECURE DOWNLOAD (Token or Logged-in) ---
router.get('/download/:fileId', async (req, res) => {
  try {
    const { token } = req.query;
    let purchase = null;

    if (token) {
      // Guest download via email token
      purchase = await LibraryPurchase.findOne({ downloadToken: token, fileId: req.params.fileId, status: 'paid' });
    } else {
      // Logged in user download (We will add auth middleware here later, for now checking headers)
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'secret');
        purchase = await LibraryPurchase.findOne({ userId: decoded.id, fileId: req.params.fileId, status: 'paid' });
      }
    }

    if (!purchase) {
      return res.status(403).json({ error: 'Payment required or invalid link.' });
    }

    const book = await LibraryBook.findById(req.params.fileId);
    if (!book || !book.pdfUrl) {
      return res.status(404).json({ error: 'File not found on server.' });
    }

    // Secure Download - NEVER expose the real path
    const filePath = path.join(__dirname, '..', book.pdfUrl);
    const fileName = book.title.replace(/[^a-z0-9]/gi, '_') + path.extname(book.pdfUrl);
    
    res.download(filePath, fileName, (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ error: 'Download failed.' });
      }
    });

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
