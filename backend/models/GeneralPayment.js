const mongoose = require('mongoose');
const GeneralPaymentSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  category: { type: String, enum: ['services','student','scholarship','donations','other'], required: true },
  amount: { type: Number, required: true },
  name: String,
  phone: String,
  email: String,
  note: String,
  status: { type: String, enum: ['pending','completed','failed'], default: 'pending' },
  paymentMethod: { type: String, default: 'linkwa' },
  linkwaCheckoutUrl: String,
  linkwaExternalLinkId: String,
  linkwaShortUrl: String,
  linkwaPaymentReference: String,
  webhookPayload: mongoose.Schema.Types.Mixed,
  paidAt: Date,
  completedAt: Date
}, { timestamps: true });
module.exports = mongoose.model('GeneralPayment', GeneralPaymentSchema);
