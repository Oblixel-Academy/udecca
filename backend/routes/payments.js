const express = require('express');
const statusThrottle = new Map();
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Payment = require('../models/Payment');
const Voucher = require('../models/Voucher');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const authenticate = require('../middleware/auth');
const linkwa = require('../utils/linkwa');
const GeneralPayment = require('../models/GeneralPayment');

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

// ==================== HELPERS ====================

function buildGeneralCallbackUrls(sessionId) {
  const appUrl = process.env.APP_URL || 'http://localhost:5002';
  return {
    returnUrl:  appUrl + '/general-complete?reference=' + sessionId,
    cancelUrl:  appUrl + '/general-complete?reason=cancelled&reference=' + sessionId,
    failureUrl: appUrl + '/general-complete?reason=failed&reference=' + sessionId,
  };
}
function buildEnrollCallbackUrls(sessionId) {
  const appUrl = process.env.APP_URL || 'http://localhost:5002';
  return {
    returnUrl:  `${appUrl}/payment-complete?reference=${sessionId}`,
    cancelUrl:  `${appUrl}/payment-complete?reason=cancelled&reference=${sessionId}`,
    failureUrl: `${appUrl}/payment-complete?reason=failed&reference=${sessionId}`,
  };
}
function buildCallbackUrls(sessionId) {
  const appUrl = process.env.APP_URL || 'http://localhost:5002';
  return {
    returnUrl: `${appUrl}/exam-complete?reference=${sessionId}`,
    cancelUrl: `${appUrl}/exam-complete?reason=cancelled&reference=${sessionId}`,
    failureUrl: `${appUrl}/exam-complete?reason=failed&reference=${sessionId}`,
  };
}

async function enrollUser({ userId, course, type, amountPaid, originalPrice, voucherCode, paymentMethod }) {
  const existing = await Enrollment.findOne({ userId, courseId: course.courseId });
  if (existing) return { alreadyEnrolled: true, enrollment: existing };

  const enrollment = await Enrollment.create({
    userId,
    courseId: course.courseId,
    courseName: course.name,
    courseIcon: course.icon,
    type,
    status: 'enrolled',
    progress: 0,
    moduleProgress: {
      completedCount: 0,
      totalModules: course.totalModules,
      nextModuleName: course.modules.length > 0 ? course.modules[0].name : 'Module 1',
    },
    examAttempts: 0,
    voucherCode: voucherCode || null,
    amountPaid: Math.round(amountPaid * 100) / 100,
    originalPrice: Math.round(originalPrice * 100) / 100,
  });

  await Course.findOneAndUpdate(
    { courseId: course.courseId },
    { $inc: { enrolledCount: 1 } }
  );

  await User.findByIdAndUpdate(userId, {
    $inc: { totalSpent: amountPaid, enrolledCourses: 1 }
  });

  console.log(`[PAYMENT] Enrolled via ${paymentMethod}: user ${userId} -> ${course.name} ($${amountPaid})`);
  return { alreadyEnrolled: false, enrollment };
}

// ==================== VALIDATE VOUCHER ====================
async function __applyPaidPayment(payment){
  if(payment.type==='retake'){await __applyRetakePayment(payment);return;}
  const items=(payment.items&&payment.items.length)?payment.items:[{courseId:payment.courseId,amount:payment.amount}];
  for(const it of items){const course=await Course.findOne({courseId:it.courseId});
    if(course)await enrollUser({userId:payment.userId,course,type:'enroll_only',amountPaid:it.amount,originalPrice:it.amount,voucherCode:null,paymentMethod:'linkwa'});}
}
router.post('/validate-voucher', async (req, res) => {
  const { code, courseId } = req.body;
  if (!code) return res.status(400).json({ error: 'Voucher code is required' });

  try {
    const voucher = await Voucher.findOne({
      code: code.toUpperCase(),
      active: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
    });

    if (!voucher) return res.json({ valid: false, message: 'Invalid voucher code.' });
    if (voucher.usedCount >= voucher.maxUses)
      return res.json({ valid: false, message: 'This voucher has already been used.' });

    if (courseId && voucher.courseId !== 'all' && voucher.courseId !== courseId.toLowerCase()) {
      const vc = await Course.findOne({ courseId: voucher.courseId });
      return res.json({ valid: false, message: `This voucher is only valid for ${vc ? vc.name : voucher.courseId}.` });
    }

    let discountText = '';
    if (voucher.discountType === 'free') discountText = 'FREE enrollment!';
    else if (voucher.discountType === 'percentage') discountText = `${voucher.discountValue}% off`;
    else if (voucher.discountType === 'fixed') discountText = `$${voucher.discountValue} off`;

    res.json({
      valid: true,
      voucher: {
        code: voucher.code,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        courseId: voucher.courseId,
        maxUses: voucher.maxUses,
        usedCount: voucher.usedCount
      },
      message: `Voucher applied! ${discountText}`
    });
  } catch (error) {
    console.error('[VOUCHER] Validation error:', error.message);
    res.status(500).json({ error: 'Failed to validate voucher' });
  }
});

// ==================== CREATE CHECKOUT (VOUCHER AUTO-ENROLL) ====================
router.post('/create-checkout', authenticate, async (req, res) => {
  const { courseId, type, voucherCode, billingInfo } = req.body;
  const userId = req.user._id;

  if (!courseId || !type) return res.status(400).json({ error: 'Course ID and type are required' });

  try {
    const course = await Course.findOne({ courseId: courseId.toLowerCase(), isActive: true });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const existing = await Enrollment.findOne({ userId, courseId: courseId.toLowerCase() });

    if (type === 'retake') {
      if (!existing) return res.status(400).json({ error: 'Must be enrolled' });
      if (!existing.retakeFeeRequired) return res.status(400).json({ error: 'No retake fee required' });
      const base = course.price || course.enrollPrice || course.pathPrice || course.examPrice || 0;
      const retakeFee = Math.round(base * 0.30 * 100) / 100;
      const sessionId = uuidv4();
      await Payment.create({
        sessionId,
        userId,
        courseId: courseId.toLowerCase(),
        type: 'retake',
        originalAmount: retakeFee,
        discountAmount: 0,
        amount: retakeFee,
        status: 'pending',
        paymentMethod: 'linkwa',
        billingInfo: billingInfo || { firstName: req.user.name || 'Student', lastName: '', email: req.user.email, phone: '', country: 'Zimbabwe' }
      });
      return res.json({ sessionId, amount: retakeFee, courseId: courseId.toLowerCase(), type: 'retake', retake: true });
    }
    // --- Exam Fee branch (v16) ---
    // Requires user to already be enrolled in this course
    if (type === 'exam_fee') {
      if (!existing) return res.status(400).json({ error: 'Must be enrolled first' });
      if (existing.examFeePaid) return res.status(400).json({ error: 'Exam fee already paid' });

      const examFee = course.examPrice || 40;
      const examSessionId = `OMX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const appUrl = process.env.APP_URL || 'http://localhost:5002';
      const urls = buildCallbackUrls(examSessionId);

      console.log('[INITIATE-EXAM-FEE] Amount:', examFee, 'Course:', course.courseId);

      const examLink = await linkwa.createPaymentLink({
        amount: examFee,
        name: course.name + ' - Exam Fee',
        description: 'Certification exam fee for ' + course.name,
        returnUrl: urls.returnUrl,
        cancelUrl: urls.cancelUrl,
        failureUrl: urls.failureUrl,
        phone: phone || req.user.phone,
        email: req.user.email,
        imageUrl: 'https://www.udecca.com/images/udecca-logo.jpg'
      });

      if (!examLink.success) return res.status(400).json({ error: examLink.message || 'Linkwa failed' });

      await Payment.create({
        sessionId: examSessionId,
        userId,
        courseId: courseId.toLowerCase(),
        type: 'exam_fee',
        originalAmount: examFee,
        discountAmount: 0,
        amount: examFee,
        status: 'pending',
        paymentMethod: 'linkwa',
        linkwaCheckoutUrl: examLink.checkoutUrl,
        linkwaExternalLinkId: examLink.externalPaymentLinkId,
        linkwaShortUrl: examLink.shortUrl || null,
        billingInfo: { firstName: req.user.name || 'Student', lastName: '', email: req.user.email, phone: phone || req.user.phone || '', country: 'Zimbabwe' }
      });

      return res.json({
        success: true,
        sessionId: examSessionId,
        shortUrl: examLink.shortUrl,
        checkoutUrl: examLink.checkoutUrl,
        amount: examFee,
        type: 'exam_fee'
      });
    }
    // v17 — allow exam-only payments when already enrolled (learning tier)
    var isExamPayment = type === 'exam_only' || type === 'exam_fee';
    var isEnrollmentPayment = !isExamPayment && type !== 'retake';

    if (existing && isEnrollmentPayment) {
      return res.status(400).json({ error: 'Already enrolled', alreadyEnrolled: true, courseId });
    }

    if (isExamPayment) {
      if (!existing) return res.status(400).json({ error: 'Must enroll in the course first' });
      if (existing.examFeePaid) return res.status(400).json({ error: 'Exam fee already paid', alreadyPaid: true });
    }

    let amount = course.price || course.enrollPrice || course.pathPrice || course.examPrice || 0;
    let discount = 0;
    let voucherInfo = null;

    if (!voucherCode) {
      return res.status(400).json({
        error: 'No voucher code provided. Use Linkwa payment instead.',
        useLinkwa: true
      });
    }

    const voucher = await Voucher.findOne({
      code: voucherCode.toUpperCase(),
      active: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
    });

    if (!voucher) return res.status(400).json({ error: 'Invalid or expired voucher code.' });
    if (voucher.usedCount >= voucher.maxUses)
      return res.status(400).json({ error: 'This voucher has already been used.', code: 'VOUCHER_EXHAUSTED' });

    if (voucher.courseId !== 'all' && voucher.courseId !== courseId.toLowerCase()) {
      const vc = await Course.findOne({ courseId: voucher.courseId });
      return res.status(400).json({ error: `This voucher is only valid for ${vc ? vc.name : voucher.courseId}.` });
    }

    if (voucher.discountType === 'free') discount = amount;
    else if (voucher.discountType === 'percentage') discount = Math.round((amount * (voucher.discountValue / 100)) * 100) / 100;
    else if (voucher.discountType === 'fixed') discount = Math.min(voucher.discountValue, amount);

    voucherInfo = voucher;

    const finalAmount = Math.round(Math.max(0, amount - discount) * 100) / 100;
    const sessionId = uuidv4();

    await Payment.create({
      sessionId,
      userId,
      courseId: courseId.toLowerCase(),
      type,
      originalAmount: Math.round(amount * 100) / 100,
      discountAmount: Math.round(discount * 100) / 100,
      amount: finalAmount,
      voucherCode: voucherCode.toUpperCase(),
      voucherDiscountType: voucherInfo.discountType,
      voucherDiscountValue: voucherInfo.discountValue,
      status: 'completed',
      paymentMethod: 'voucher',
      billingInfo: billingInfo || {
        firstName: req.user.name || 'Student',
        lastName: '',
        email: req.user.email,
        phone: '',
        country: 'Zimbabwe'
      },
      completedAt: new Date()
    });

    const { enrollment } = await enrollUser({
      userId, course, type,
      amountPaid: finalAmount,
      originalPrice: amount,
      voucherCode: voucherCode.toUpperCase(),
      paymentMethod: 'voucher'
    });

    await Voucher.findOneAndUpdate(
      { code: voucherCode.toUpperCase(), $expr: { $lt: ['$usedCount', '$maxUses'] } },
      { 
        $inc: { usedCount: 1 },
        $push: { redemptions: { userId, courseId: courseId.toLowerCase(), usedAt: new Date() } }
      }
    );
    const uv = await Voucher.findOne({ code: voucherCode.toUpperCase() });
    if (uv && uv.usedCount >= uv.maxUses) { uv.active = false; await uv.save(); }

    res.json({
      success: true,
      autoEnrolled: true,
      message: `Voucher applied! You've been enrolled in ${course.name}.`,
      sessionId,
      amount: finalAmount,
      originalAmount: amount,
      discount,
      courseName: course.name,
      courseId,
      enrollmentId: enrollment._id
    });
  } catch (error) {
    console.error('[PAYMENT] Create checkout error:', error.message);
    res.status(500).json({ error: 'Failed to create checkout: ' + error.message });
  }
});

﻿// ==================== CART PAYMENT ====================
router.post('/cart/initiate', authenticate, async (req, res) => {
  try {
    const ids=[...new Set((req.body.courseIds||[]).map(x=>String(x).toLowerCase()))];
    if(!ids.length) return res.status(400).json({error:'Cart is empty'});
    const courses=await Course.find({courseId:{$in:ids},isActive:true});
    if(courses.length!==ids.length) return res.status(404).json({error:'A course in your cart was not found'});
    const enrolled=await Enrollment.find({userId:req.user._id,courseId:{$in:ids}}).select('courseId');
    const owned=new Set(enrolled.map(e=>e.courseId));
    const items=courses.filter(c=>!owned.has(c.courseId)).map(c=>({courseId:c.courseId,name:c.name,amount:Math.round((c.price||c.enrollPrice||c.pathPrice||c.examPrice||0)*100)/100}));
    if(!items.length) return res.status(400).json({error:'You already own every course in your cart',alreadyEnrolled:true});
    const total=Math.round(items.reduce((sum,i)=>sum+i.amount,0)*100)/100;
    const sessionId='OMX-'+Date.now()+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
    const appUrl=process.env.APP_URL||'http://localhost:5002';
    const urls=buildEnrollCallbackUrls(sessionId);
    const link=await linkwa.createPaymentLink({amount:total,name:'Udecca - '+items.length+' course'+(items.length>1?'s':''),description:items.map(i=>i.name).join(', '),returnUrl:urls.returnUrl,cancelUrl:urls.cancelUrl,failureUrl:urls.failureUrl,phone:req.body.phone||req.user.phone,email:req.user.email,imageUrl:'https://www.udecca.com/images/udecca-logo.jpg'});
    if(!link.success) return res.status(400).json({error:link.message||'Linkwa failed'});
    await Payment.create({sessionId,userId:req.user._id,courseId:items[0].courseId,type:'cart',items,originalAmount:total,discountAmount:0,amount:total,status:'pending',paymentMethod:'linkwa',linkwaCheckoutUrl:link.checkoutUrl,linkwaExternalLinkId:link.externalPaymentLinkId,linkwaShortUrl:link.shortUrl||null,billingInfo:{firstName:req.user.name||'Student',lastName:'',email:req.user.email,phone:'',country:'Zimbabwe'}});
    console.log('[CART] Linkwa initiated:',sessionId,items.length,'courses total',total);
    return res.json({sessionId,checkoutUrl:link.checkoutUrl,total,items,removed:[...owned]});
  } catch(e){console.error('[CART]',e.message);return res.status(500).json({error:'Failed to start cart payment'});}
});

// ==================== GENERAL PAYMENTS (/payments) - NO LOGIN ====================
router.post('/general/initiate', async (req, res) => {
  const { category, amount, name, phone, email, note } = req.body;
  const allowed = ['services','student','scholarship','donations','other'];
  if (!allowed.includes(category)) return res.status(400).json({ error: 'Pick what you are paying for' });
  const amt = Number(amount);
  if (!amt || amt < 1) return res.status(400).json({ error: 'Enter amount, min $1' });
  if (!name || !name.trim()) return res.status(400).json({ error: 'Enter your name' });
  try {
    const sessionId = `GPAY-${Date.now()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
    const appUrl = process.env.APP_URL || 'http://localhost:5002';
    const urls = buildGeneralCallbackUrls(sessionId);
    const label = { services:'Services', student:'Student Fees', scholarship:'Scholarship', donations:'Donations', other:'Other' }[category];
    const link = await linkwa.createPaymentLink({
      amount: amt,
      name: `Udecca - ${label}`,
      description: `General payment: ${label}${note ? ' - ' + note : ''}`,
      returnUrl: urls.returnUrl, cancelUrl: urls.cancelUrl, failureUrl: urls.failureUrl,
      phone: phone || '', email: email || '', imageUrl: 'https://www.udecca.com/images/udecca-logo.jpg'
    });
    if (!link.success) return res.status(400).json({ error: link.message || 'Linkwa failed' });
    await GeneralPayment.create({
      sessionId, category, amount: amt, name: name.trim(),
      phone: phone || '', email: email || '', note: note || '',
      status: 'pending', paymentMethod: 'linkwa',
      linkwaCheckoutUrl: link.checkoutUrl,
      linkwaExternalLinkId: link.externalPaymentLinkId,
      linkwaShortUrl: link.shortUrl || null
    });
    return res.json({ success: true, sessionId, checkoutUrl: link.checkoutUrl, amount: amt, category });
  } catch (e) {
    console.error('[GENERAL] Initiate error:', e.message);
    return res.status(500).json({ error: 'Failed to start payment' });
  }
});

// ==================== INITIATE LINKWA PAYMENT ====================
router.post('/initiate', authenticate, async (req, res) => {
  console.log('[INITIATE] Request from', req.user.email, 'body:', JSON.stringify(req.body));
  const { courseId, type, phone } = req.body;
  const userId = req.user._id;

  if (!courseId || !type) return res.status(400).json({ error: 'Course ID and type are required' });

  try {
    const course = await Course.findOne({ courseId: courseId.toLowerCase(), isActive: true });
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const existing = await Enrollment.findOne({ userId, courseId: courseId.toLowerCase() });

    // --- Retake branch ---
    if (type === 'retake') {
      if (!existing) return res.status(400).json({ error: 'Must be enrolled to pay retake' });
      if (!existing.retakeFeeRequired) return res.status(400).json({ error: 'No retake fee required' });
      const base = course.price || course.enrollPrice || course.pathPrice || course.examPrice || 0;
      const retakeFee = Math.round(base * 0.30 * 100) / 100;
      const retakeSessionId = `OMX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const appUrl = process.env.APP_URL || 'http://localhost:5002';
      const urls = buildCallbackUrls(retakeSessionId);

      console.log('[INITIATE-RETAKE] Amount:', retakeFee, 'Course:', course.courseId);

      const retakeLink = await linkwa.createPaymentLink({
        amount: retakeFee,
        name: course.name + ' - Retake Fee',
        description: 'Retake fee for ' + course.name,
        returnUrl: urls.returnUrl,
        cancelUrl: urls.cancelUrl,
        failureUrl: urls.failureUrl,
        phone: phone || req.user.phone,
        email: req.user.email,
        imageUrl: 'https://www.udecca.com/images/udecca-logo.jpg'
      });

      if (!retakeLink.success) return res.status(400).json({ error: retakeLink.message || 'Linkwa failed' });

      await Payment.create({
        sessionId: retakeSessionId,
        userId,
        courseId: courseId.toLowerCase(),
        type: 'retake',
        originalAmount: retakeFee,
        discountAmount: 0,
        amount: retakeFee,
        status: 'pending',
        paymentMethod: 'linkwa',
        linkwaCheckoutUrl: retakeLink.checkoutUrl,
        linkwaExternalLinkId: retakeLink.externalPaymentLinkId,
        linkwaShortUrl: retakeLink.shortUrl || null,
        billingInfo: { firstName: req.user.name || 'Student', lastName: '', email: req.user.email, phone: phone || req.user.phone || '', country: 'Zimbabwe' }
      });

      return res.json({
        success: true,
        sessionId: retakeSessionId,
        shortUrl: retakeLink.shortUrl,
        checkoutUrl: retakeLink.checkoutUrl,
        amount: retakeFee,
        type: 'retake'
      });
    }


    // v17 — allow exam-only payments when already enrolled (learning tier)
    var isExamPayment = type === 'exam_only' || type === 'exam_fee';
    var isEnrollmentPayment = !isExamPayment && type !== 'retake';

    if (existing && isEnrollmentPayment) {
      return res.status(400).json({ error: 'Already enrolled', alreadyEnrolled: true, courseId });
    }

    if (isExamPayment) {
      if (!existing) return res.status(400).json({ error: 'Must enroll in the course first' });
      if (existing.examFeePaid) return res.status(400).json({ error: 'Exam fee already paid', alreadyPaid: true });
    }

    let amount = course.price || course.enrollPrice || course.pathPrice || course.examPrice || 0;
    console.log('[INITIATE] Type:', type, '| Amount:', amount, '| price:', course.price);
    const sessionId = `OMX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const appUrl = process.env.APP_URL || 'http://localhost:5002';
    const urls = buildEnrollCallbackUrls(sessionId);

    console.log('[INITIATE] Calling Linkwa with amount:', amount, 'for course:', course.courseId);

    const link = await linkwa.createPaymentLink({
      amount,
      name: course.name,
      description: `Enrollment for ${course.name} (${course.abbreviation || course.courseId})`,
      returnUrl: urls.returnUrl,
      cancelUrl: urls.cancelUrl,
      failureUrl: urls.failureUrl,
      phone: phone || req.user.phone,
      email: req.user.email,
      imageUrl: 'https://www.udecca.com/images/udecca-favicon.jpg'
    });

    if (!link.success) {
      return res.status(400).json({ error: link.message || 'Linkwa payment failed to initiate' });
    }

    await Payment.create({
      sessionId,
      userId,
      courseId: courseId.toLowerCase(),
      type,
      originalAmount: Math.round(amount * 100) / 100,
      discountAmount: 0,
      amount: Math.round(amount * 100) / 100,
      status: 'pending',
      paymentMethod: 'linkwa',
      linkwaCheckoutUrl: link.checkoutUrl,
      linkwaExternalLinkId: link.externalPaymentLinkId,
      linkwaShortUrl: link.shortUrl || null,
      billingInfo: {
        firstName: req.user.name || 'Student',
        lastName: '',
        email: req.user.email,
        phone: phone || req.user.phone || '',
        country: 'Zimbabwe'
      }
    });

    console.log(`[PAYMENT] Linkwa initiated: ${sessionId} for ${course.name} ($${amount})`);

    res.json({
      success: true,
      sessionId,
      checkoutUrl: link.checkoutUrl,
      amount,
      courseName: course.name,
      status: 'pending'
    });
  } catch (error) {
    console.error('[PAYMENT] Initiate error:', error.message);
    res.status(500).json({ error: 'Failed to initiate payment: ' + error.message });
  }
});

// ==================== GENERAL PAYMENT STATUS + RECEIPT ====================
router.get('/general/status/:sessionId', async (req, res) => {
  const p = await GeneralPayment.findOne({ sessionId: req.params.sessionId });
  if (!p) return res.status(404).json({ error: 'Payment not found' });
  const sUrl = req.query.short_url || p.linkwaShortUrl;
  const pRef = req.query.payment_reference || p.linkwaPaymentReference;
  if (p.status !== 'completed' && sUrl && pRef) {
    try {
      const r = await linkwa.getPaymentStatus(sUrl, pRef);
      if (r.success && (r.status === 'PAID' || r.status === 'paid')) {
        p.status = 'completed'; p.paidAt = new Date(); p.completedAt = new Date();
        p.linkwaShortUrl = sUrl; p.linkwaPaymentReference = pRef;
        await p.save();
      }
    } catch(e) { console.log('[GENERAL] Linkwa check failed:', e.message); }
  }
  return res.json({
    success: true, sessionId: p.sessionId, category: p.category,
    amount: p.amount, name: p.name, phone: p.phone, email: p.email, note: p.note,
    status: p.status, paidAt: p.paidAt || p.completedAt, paymentMethod: p.paymentMethod,
    linkwaPaymentReference: p.linkwaPaymentReference || null
  });
});

// ==================== CHECK PAYMENT STATUS ====================
router.get('/status/:sessionId', async (req, res) => {
  console.log('[STATUS] Checking:', req.params.sessionId, 'query:', JSON.stringify(req.query));
  const { sessionId } = req.params;
  const { short_url, payment_reference } = req.query;

  try {
    let currentUser = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(req.headers.authorization.split(' ')[1], process.env.JWT_SECRET);
        currentUser = await User.findById(decoded.id).select('-password');
      } catch (e) { /* ignore */ }
    }

    let payment = await Payment.findOne({ sessionId });

    // 🚨 SELF-HEALING: If pending, ask Linkwa directly
    if (payment && payment.status === 'pending' && payment.linkwaExternalLinkId) {
        console.log('[STATUS] Payment is pending. Checking Linkwa for external ID:', payment.linkwaExternalLinkId);
        try {
          const stmt = await require('../utils/linkwa').getStatementCached({ currencyCode: 'USD', perPage: 100, page: 1 });
          if (stmt.success) {
            const items = stmt.data || stmt.items || stmt.statement || stmt.payments || [];
            const match = items.find(function(it) {
              const ref = it.external_payment_link_id || it.externalPaymentLinkId || it.external_link_id;
              const st = (it.status || '').toUpperCase();
              return ref === payment.linkwaExternalLinkId && (st === 'PAID' || st === 'COMPLETED' || st === 'SUCCESS');
            });
            if (match) {
              console.log('[STATUS] Linkwa says PAID! Updating DB...');
              payment.status = 'completed';
              payment.paidAt = new Date();
              payment.completedAt = new Date();
              if (match.short_url) payment.linkwaShortUrl = match.short_url;
              if (match.payment_reference) payment.linkwaPaymentReference = match.payment_reference;
              await payment.save();
              try {
                const Enrollment = require('../models/Enrollment');
                const enr = await Enrollment.findOne({ userId: payment.userId, courseId: payment.courseId });
                if (enr && !enr.examFeePaid) {
                  enr.examFeePaid = true; enr.examFeePaidAt = new Date(); await enr.save();
                  console.log('[STATUS] Enrollment examFeePaid flipped true');
                }
              } catch (e) { console.warn('[STATUS] Enrollment flip failed:', e.message); }
            }
          } else {
            console.warn('[STATUS] /statement skipped (rate limit or error):', stmt.message);
          }
        } catch (err) {
          console.error('[STATUS] Linkwa check failed:', err.message);
        }
      }
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const hasLinkwaProof = short_url && payment_reference;
    const isOwner = currentUser && String(payment.userId) === String(currentUser._id);
    const isAdmin = currentUser && currentUser.role === 'admin';

    if (!isOwner && !isAdmin && !hasLinkwaProof) {
      return res.status(403).json({ error: 'Not authorized to view this payment' });
    }

    if (payment.status === 'completed' || payment.status === 'failed') {
      const c = await Course.findOne({ courseId: payment.courseId });
      return res.json({
        sessionId: payment.sessionId,
        status: payment.status,
        amount: payment.amount,
        courseId: payment.courseId,
        paidAt: payment.paidAt || payment.completedAt,
        courseName: c ? c.name : null
      });
    }

    // === METHOD 1: If short_url + payment_reference were passed in URL, use direct API === 
    const sUrl = short_url || payment.linkwaShortUrl;
    const pRef = payment_reference || payment.linkwaPaymentReference;
    let verified = false;

    if (sUrl && pRef) {
      try {
        const result = await linkwa.getPaymentStatus(sUrl, pRef);
        if (result.success && (result.status === 'PAID' || result.status === 'paid')) {
          verified = true;
          payment.linkwaShortUrl = sUrl;
          payment.linkwaPaymentReference = pRef;
        }
      } catch (e) { console.warn('[STATUS] Direct API failed:', e.message); }
    }

    // === METHOD 2: Fallback — use /statement (matches by external_payment_link_id) === 
    if (!verified && payment.linkwaExternalLinkId) {
      try {
        const stmt = await linkwa.getStatement({ currencyCode: 'USD', perPage: 100, page: 1 });
        if (stmt.success) {
          const items = stmt.data || stmt.payments || stmt.statement || stmt.items || [];
          const match = items.find(function(it) {
            const ref = it.external_payment_link_id || it.externalPaymentLinkId || it.external_link_id;
            const st = (it.status || '').toUpperCase();
            return ref === payment.linkwaExternalLinkId && (st === 'PAID' || st === 'COMPLETED');
          });
          if (match) {
            verified = true;
            if (match.short_url) payment.linkwaShortUrl = match.short_url;
            if (match.payment_reference) payment.linkwaPaymentReference = match.payment_reference;
          }
        }
      } catch (e) { console.warn('[STATUS] Statement fallback failed:', e.message); }
    }

    if (verified) {
      payment.status = 'completed';
      payment.paidAt = new Date();
      payment.completedAt = new Date();
      await payment.save();

      if (payment.type === 'retake') {
        await __applyRetakePayment(payment);
      } else {
        const course = await Course.findOne({ courseId: payment.courseId });
        if (course) {
          await enrollUser({
            userId: payment.userId,
            course: course,
            type: payment.type,
            amountPaid: payment.amount,
            originalPrice: payment.originalAmount,
            voucherCode: null,
            paymentMethod: 'linkwa'
          });
        }
      }
    }

    const c = await Course.findOne({ courseId: payment.courseId });
    res.json({
      sessionId: payment.sessionId,
      status: payment.status,
      amount: payment.amount,
      courseId: payment.courseId,
      courseName: c ? c.name : null,
      paidAt: payment.paidAt
    });
  } catch (error) {
    console.error('[PAYMENT] Status error:', error.message);
    res.status(500).json({ error: 'Failed to check status' });
  }
});

// ==================== RECOVER ACCESS (fix "paid but no course") ====================
router.post('/recover', async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) return res.status(400).json({ success: false, message: 'sessionId required' });

  try {
    let payment = await Payment.findOne({ sessionId });

    // 🚨 SELF-HEALING: If pending, ask Linkwa directly
    if (payment && payment.status === 'pending' && payment.linkwaExternalLinkId) {
      console.log('[STATUS] Payment is pending. Checking Linkwa for external ID:', payment.linkwaExternalLinkId);
      try {
        const axios = require('axios');
        const BASE_URL = process.env.LINKWA_BASE_URL || 'https://linkwa.co.zw/api/v1/third-party';
        const API_KEY = process.env.LINKWA_API_KEY;

        const response = await axios.get(BASE_URL + '/statement?currency_code=USD&per_page=50&page=1', {
          headers: { 'Authorization': 'Bearer ' + API_KEY, 'Accept': 'application/json' },
          timeout: 20000
        });

        const items = response.data.items || response.data.data || response.data.statement || response.data.payments || [];
        const match = items.find(it => 
          it.external_payment_link_id === payment.linkwaExternalLinkId || 
          it.externalPaymentLinkId === payment.linkwaExternalLinkId
        );

        if (match && (match.status === 'PAID' || match.status === 'paid' || match.status === 'SUCCESS')) {
          console.log('[STATUS] ✅ Linkwa says PAID! Updating DB...');
          payment.status = 'completed';
          payment.paidAt = new Date();
          payment.completedAt = new Date();
          if (match.short_url) payment.linkwaShortUrl = match.short_url;
          if (match.payment_reference) payment.linkwaPaymentReference = match.payment_reference;
          await payment.save();
        }
      } catch (err) {
        console.error('[STATUS] Linkwa check failed:', err.message);
      }
    }
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    if (payment.status === 'completed') {
      const c = await Course.findOne({ courseId: payment.courseId });
      return res.json({
        success: true,
        status: 'completed',
        amount: payment.amount,
        courseId: payment.courseId,
        courseName: c ? c.name : null,
        message: 'Already completed'
      });
    }

    const sUrl = payment.linkwaShortUrl;
    const pRef = payment.linkwaPaymentReference;

    if (!sUrl || !pRef) {
      return res.json({
        success: false,
        status: payment.status,
        message: 'No Linkwa reference stored yet. Please wait a minute and try again.'
      });
    }

    const result = await linkwa.getPaymentStatus(sUrl, pRef);

    if (result.success && (result.status === 'PAID' || result.status === 'paid')) {
      payment.status = 'completed';
      payment.paidAt = new Date();
      payment.completedAt = new Date();
      await payment.save();

      if (payment.type === 'exam_fee') {
        // __examFeeHook — unlock exam on payment
        try {
          const enr = await Enrollment.findOne({ userId: payment.userId, courseId: payment.courseId });
          if (enr) {
            enr.examFeePaid = true;
            enr.examFeePaidAt = new Date();
            enr.examFeePaymentId = payment.sessionId;
            await enr.save();
            console.log('[WEBHOOK] Exam fee paid → unlocked exam for', payment.courseId, 'user', payment.userId);
          }
        } catch (e) {
          console.error('[WEBHOOK] exam_fee hook error:', e.message);
        }
      } else if (payment.type === 'retake') {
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
            paymentMethod: 'linkwa-recover'
          });
        }
      }

      const c = await Course.findOne({ courseId: payment.courseId });
      return res.json({
        success: true,
        status: 'completed',
        amount: payment.amount,
        courseId: payment.courseId,
        courseName: c ? c.name : null,
        message: 'Payment confirmed, enrollment activated'
      });
    }

    return res.json({
      success: false,
      status: payment.status,
      message: 'Linkwa still shows this payment as not completed. If you were charged, please WhatsApp support.'
    });
  } catch (error) {
    console.error('[RECOVER] error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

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
    const gp = await GeneralPayment.findOne({ linkwaExternalLinkId: externalId });
    if (gp && gp.status !== 'completed') {
      gp.status = 'completed'; gp.paidAt = new Date(); gp.completedAt = new Date();
      gp.webhookPayload = body;
      if (body.short_url) gp.linkwaShortUrl = body.short_url;
      if (body.payment_reference) gp.linkwaPaymentReference = body.payment_reference;
      await gp.save();
      console.log('[WEBHOOK] General payment paid:', gp.sessionId, gp.category, gp.amount);
      return { ok: true, status: 200, message: 'General payment processed' };
    }
    if (gp) return { ok: true, status: 200, message: 'Already paid' };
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
  } else if (payment.type === 'exam_fee') { // __examFeeBranch_fixed
    try {
      const enr = await Enrollment.findOne({ userId: payment.userId, courseId: payment.courseId });
      if (enr) {
        enr.examFeePaid = true;
        enr.examFeePaidAt = new Date();
        enr.examFeePaymentId = payment.sessionId;
        await enr.save();
        console.log('[WEBHOOK] Exam fee paid -> unlocked exam for', payment.courseId, 'user', payment.userId);
      } else {
        console.warn('[WEBHOOK] exam_fee paid but no enrollment for', payment.courseId, 'user', payment.userId);
      }
    } catch (e) {
      console.error('[WEBHOOK] exam_fee hook error:', e.message);
    }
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

  console.log('[WEBHOOK] Processed', payment.type, 'for', payment.courseId, 'user', payment.userId);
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


// ==================== RECOVER RETAKE PAYMENT (v16) ====================
// User claims they paid the retake fee but state didn't update
router.post('/recover-retake', authenticate, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user._id;

    if (!courseId) return res.status(400).json({ success: false, message: 'courseId required' });

    const enrollment = await Enrollment.findOne({ userId, courseId: courseId.toLowerCase() });
    if (!enrollment) return res.status(404).json({ success: false, message: 'Not enrolled in this course' });

    if (enrollment.retakeFeePaid) {
      return res.json({ success: true, message: 'Access already restored' });
    }

    // Check for a pending/completed retake payment for this course
    const recentPayment = await Payment.findOne({
      userId,
      courseId: courseId.toLowerCase(),
      type: 'retake',
      status: { $in: ['completed', 'paid', 'pending'] }
    }).sort({ createdAt: -1 });

    if (!recentPayment) {
      return res.json({ success: false, message: 'No retake payment found. If you were charged, contact support.' });
    }

    // If Linkwa shows it was paid, unlock
    if (recentPayment.status === 'completed' || recentPayment.status === 'paid') {
      enrollment.retakeFeePaid = true;
      enrollment.retakeFeeRequired = false;
      enrollment.status = 'enrolled';
      await enrollment.save();
      console.log('[RECOVER] Retake unlocked for', userId, 'course', courseId);
      return res.json({ success: true, message: 'Retake access restored' });
    }

    // If pending, ask Linkwa directly
    if (recentPayment.linkwaShortUrl && recentPayment.linkwaPaymentReference) {
      const result = await linkwa.getPaymentStatus(recentPayment.linkwaShortUrl, recentPayment.linkwaPaymentReference);
      if (result.success && (result.status === 'PAID' || result.status === 'paid')) {
        recentPayment.status = 'completed';
        recentPayment.paidAt = new Date();
        recentPayment.completedAt = new Date();
        await recentPayment.save();

        enrollment.retakeFeePaid = true;
        enrollment.retakeFeeRequired = false;
        enrollment.status = 'enrolled';
        await enrollment.save();

        console.log('[RECOVER] Retake confirmed via Linkwa for', userId, 'course', courseId);
        return res.json({ success: true, message: 'Payment confirmed and retake unlocked' });
      }
    }

    return res.json({ success: false, message: 'Payment is still pending. Try again in a moment or contact support.' });
  } catch (e) {
    console.error('[RECOVER-RETAKE]', e.message);
    res.status(500).json({ success: false, message: e.message });
  }
});

// ==================== RECEIPT ENDPOINT ====================
router.get('/receipt/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;
    const LibraryPurchase = require('../models/LibraryPurchase');
    const LibraryBook = require('../models/LibraryBook');
    const GeneralPayment = require('../models/GeneralPayment');

    if (type === 'library') {
      const purchase = await LibraryPurchase.findById(id);
      if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
      const book = await LibraryBook.findById(purchase.fileId);
      const user = await User.findById(purchase.userId);
      return res.json({
        receiptNumber: 'UDC-LIB-' + purchase._id.toString().slice(-8).toUpperCase(),
        date: purchase.createdAt ? new Date(purchase.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A',
        customerName: user ? user.name : 'Guest',
        customerEmail: user ? user.email : '',
        customerPhone: user ? user.phone : '',
        item: book ? book.title : 'Library Item',
        items: [
          { label: 'Item', value: book ? book.title : 'N/A' },
          { label: 'Type', value: book ? (book.fileType || 'Book') : 'N/A' },
          { label: 'Size', value: book ? (book.fileSize || 'N/A') : 'N/A' }
        ],
        amount: purchase.amountPaid || 0,
        currency: 'USD',
        paymentMethod: 'Linkwa',
        transactionId: purchase.linkwaReference || purchase._id.toString(),
        status: purchase.status === 'paid' ? 'PAID' : 'PENDING'
      });
    }

    if (type === 'exam') {
      const payment = await Payment.findOne({ sessionId: id });
      if (!payment) return res.status(404).json({ error: 'Payment not found' });
      const user = await User.findById(payment.userId);
      const course = await Course.findOne({ courseId: payment.courseId });
      return res.json({
        receiptNumber: 'UDC-EXM-' + payment._id.toString().slice(-8).toUpperCase(),
        date: (payment.paidAt || payment.createdAt) ? new Date(payment.paidAt || payment.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A',
        customerName: user ? user.name : 'Guest',
        customerEmail: user ? user.email : '',
        customerPhone: user ? user.phone : '',
        item: course ? course.name : 'Final Exam',
        items: [
          { label: 'Course', value: course ? course.name : 'N/A' },
          { label: 'Exam', value: 'Final Exam' },
          { label: 'Type', value: payment.type || 'exam' }
        ],
        amount: payment.amount || 0,
        currency: 'USD',
        paymentMethod: 'Linkwa',
        transactionId: payment.linkwaExternalLinkId || payment.sessionId,
        status: (payment.status === 'completed' || payment.status === 'paid') ? 'PAID' : 'PENDING'
      });
    }

    return res.status(400).json({ error: 'Invalid receipt type' });
  } catch (e) {
    console.error('[Receipt] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});
// ==================== END RECEIPT ====================

module.exports = router;
module.exports.handleLinkwaWebhook = handleLinkwaWebhook;

// force deploy 2026-10-07T00:12:29

