const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');

// GET /api/verify/:certificateId
// PUBLIC - No authentication required
router.get('/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;

    if (!certificateId || certificateId.trim().length === 0) {
      return res.status(400).json({ 
        found: false, 
        error: 'Certificate ID is required'
      });
    }

    // Search for the certificate
    const certificate = await Certificate.findOne({ 
      certificateId: certificateId.trim() 
    });

    if (!certificate) {
      return res.status(404).json({ 
        found: false,
        message: 'Certificate not found in our system.',
        searchedId: certificateId.trim()
      });
    }

    // Check expiry
    let isExpired = false;
    if (certificate.expiryDate) {
      const now = new Date();
      const expiryDate = new Date(certificate.expiryDate);
      now.setHours(0, 0, 0, 0);
      expiryDate.setHours(0, 0, 0, 0);
      isExpired = expiryDate < now;
    }

    // Determine the FINAL status
    let finalStatus = certificate.status || 'active';
    
    // If it's marked active but expired, change to expired
    if (finalStatus === 'active' && isExpired) {
      finalStatus = 'expired';
    }

    // If revoked, we still return it but with the revoked status (so the UI can show the red page)
    // We don't return 404 anymore, we return the data with status: 'revoked'

    // Certificate found - return all details (matching what verify.html expects)
    return res.status(200).json({
      found: true,
      valid: finalStatus === 'issued' || finalStatus === 'active',
      status: finalStatus,
      reason: certificate.statusReason || null,
      certificate: {
        studentName: certificate.studentName || certificate.userName || 'Student',
        courseName: certificate.courseName || 'Certification',
        issueDate: certificate.issueDate || certificate.issuedAt || certificate.createdAt,
        expiryDate: certificate.expiryDate || null,
        score: certificate.score || certificate.examScore || null,
        certificateId: certificate.certificateId,
        status: finalStatus
      }
    });

  } catch (error) {
    console.error('[VERIFY] Error:', error.message);
    return res.status(500).json({ 
      found: false, 
      error: 'Server error during verification' 
    });
  }
});

module.exports = router;
