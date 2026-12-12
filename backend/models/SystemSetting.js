const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true },
  value: { type: mongoose.Schema.Types.Mixed, default: null },
  // extra fields (e.g. disabledAt for recentActivityLive)
  disabledAt: { type: Date, default: null },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Static helper — get setting or default
systemSettingSchema.statics.get = async function(key, defaultValue = null) {
  const doc = await this.findOne({ key });
  return doc ? doc.value : defaultValue;
};

// Static helper — set setting (upsert)
systemSettingSchema.statics.set = async function(key, value, extras = {}) {
  return this.findOneAndUpdate(
    { key },
    { $set: { value, ...extras, updatedAt: new Date() } },
    { upsert: true, new: true }
  );
};

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
