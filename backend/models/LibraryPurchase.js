const mongoose = require('mongoose');

const libraryPurchaseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'LibraryBook', required: true },
  amountPaid: { type: Number, required: true },
  paymentMethod: { type: String },
  linkwaReference: { type: String },
  linkwaShortUrl: { type: String, default: null },
  linkwaPaymentReference: { type: String, default: null },
  status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  downloadToken: { type: String }, // For guest email links
  emailSentTo: { type: String, default: null },
  emailSentAt: { type: Date, default: null },
  downloadedAt: { type: Date, default: null },
  downloadCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LibraryPurchase', libraryPurchaseSchema);