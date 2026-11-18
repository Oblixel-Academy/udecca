const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Payment = require('../models/Payment');
const Voucher = require('../models/Voucher');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const authenticate = require('../middleware/auth');
const linkwa = require('../utils/linkwa');

async function __applyRetakePayment(payment) {
  if (payment.type !== 'retake') return;
  try {
    const enr = await Enrollment.findOne({ userId: payment.userId, courseId: payment.courseId });
    if (!enr) { console.log('[RETAKE] No enrollment'); return; }
    enr.retakeFeePaid = true;
    enr.retakeFeeRequired = false;
    enr.lastRetakePaymentId = payment.sessionId;
    enr.totalRetakeFeesPaid = (enr.totalRetakeFeesPaid || 0) + (payment.amount || 0);
    await enr.save();
    console.log('[RETAKE] Unlocked attempt for', payment.courseId, 'user', payment.userId);
  } catch (e) { console.error('[RETAKE] Error:', e.message); }
}

function buildCallbackUrls(sessionId) {
  const appUrl = process.env.APP_URL || 'http://localhost:5001';
  return {
    returnUrl:  `${appUrl}/payment-complete?reference=${sessionId}`,
    cancelUrl:  `${appUrl}/payment-complete?reason=cancelled&reference=${sessionId}`,
    failureUrl: `${appUrl}/payment-complete?reason=failed&reference=${sessionId}`,
  };
}

async function enrollUser({ userId, course, type, amountPaid, originalPrice, voucherCode, paymentMethod }) {
  const existing = await Enrollment.findOne({ userId, courseId: course.courseId });
  if (existing) return { alreadyEnrolled: true, enrollment: existing };
  const enrollment = await Enrollment.create({
    userId, courseId: course.courseId, type: type || 'paid',
    amountPaid, originalPrice, voucherCode, paymentMethod,
    status: 'enrolled', enrolledAt: new Date()
  });
  return { alreadyEnrolled: false, enrollment };
}

// ==================== LINKWA WEBHOOK ====================
async function handleLinkwaWebhook(rawBodyBuffer, signature) {
  const raw = rawBodyBuffer.toString('utf8');

  if (!linkwa.verifySignature(raw, signature)) {
    console.warn('[WEBHOOK] Invalid signature');
    return { ok: false, status: 401, message: 'Invalid signature' };
  }

  let body;
  try { body = JSON.parse(raw); } catch (e) { return { ok: false, status: 400, message: 'Invalid JSON' }; }

  console.log('[WEBHOOK] Linkwa event:', body.status, body.external_payment_link_id);

  if (body.status !== 'PAID' && body.status !== 'paid') {
    return { ok: true, status: 200, message: 'Not a paid event' };
  }

  const externalId = body.external_payment_link_id;
  if (!externalId) return { ok: true, status: 200, message: 'No external link id' };

  const payment = await Payment.findOne({ linkwaExternalLinkId: externalId });
  if (!payment) {
    const LibraryPurchase = require('../models/LibraryPurchase');
    const libPurchase = await LibraryPurchase.findOne({ linkwaReference: externalId });
    if (libPurchase && libPurchase.status !== 'paid') {
      libPurchase.status = 'paid';
      libPurchase.paidAt = new Date();
      libPurchase.completedAt = new Date();
      libPurchase.webhookPayload = body;
      if (body.short_url) libPurchase.linkwaShortUrl = body.short_url;
      if (body.payment_reference) libPurchase.linkwaPaymentReference = body.payment_reference;
      await libPurchase.save();
      console.log('[WEBHOOK] Library purchase paid:', libPurchase._id);
      return { ok: true, status: 200, message: 'Library purchase processed' };
    }
    if (libPurchase) return { ok: true, status: 200, message: 'Already paid' };
    console.warn('[WEBHOOK] No matching payment for external link id:', externalId);
    return { ok: true, status: 200, message: 'No matching payment' };
  }
  if (payment.status === 'completed') return { ok: true, status: 200, message: 'Already processed' };

  if (Number(body.amount) !== Number(payment.amount)) {
    payment.status = 'failed';
    payment.failureReason = `Amount mismatch: expected ${payment.amount}, got ${body.amount}`;
    await payment.save();
    console.error('[WEBHOOK] Amount mismatch for', payment.sessionId);
    return { ok: true, status: 200, message: 'Amount mismatch' };
  }

  payment.status = 'completed';
  payment.paidAt = new Date();
  payment.completedAt = new Date();
  payment.webhookPayload = body;
  if (body.short_url) payment.linkwaShortUrl = body.short_url;
  if (body.payment_reference) payment.linkwaPaymentReference = body.payment_reference;
  await payment.save();

  if (payment.type === 'retake') {
    await __applyRetakePayment(payment);
  } else {
    const course = await Course.findOne({ courseId: payment.courseId });
    if (course) {
      await enrollUser({
        userId: payment.userId,
        course,
        type: payment.type,
        amountPaid: payment.amount,
        originalPrice: payment.originalAmount,
        voucherCode: null,
        paymentMethod: 'linkwa'
      });
    }
  }

  console.log('[WEBHOOK] Enrolled user via Linkwa webhook');
  return { ok: true, status: 200, message: 'Processed' };
}

// ==================== ADMIN: BALANCE + STATEMENT ====================
router.get('/admin/balance', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const result = await linkwa.getBalance();
  if (!result.success) return res.status(400).json({ error: result.message });
  res.json(result);
});

router.get('/admin/statement', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const currencyCode = req.query.currency_code || 'USD';
  const perPage = parseInt(req.query.per_page) || 25;
  const page = parseInt(req.query.page) || 1;
  const result = await linkwa.getStatement({ currencyCode, perPage, page });
  if (!result.success) return res.status(400).json({ error: result.message });
  res.json(result);
});

// ==================== PAYMENT HISTORY ====================
router.get('/my-payments', authenticate, async (req, res) => {
  try {
    const payments = await Payment.find({
      userId: req.user._id,
      status: { $in: ['completed', 'paid'] }
    }).sort({ completedAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load payment history' });
  }
});

module.exports = router;
module.exports.handleLinkwaWebhook = handleLinkwaWebhook;