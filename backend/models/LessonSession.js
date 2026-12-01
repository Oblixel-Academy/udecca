const mongoose = require('mongoose');

const LessonSessionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  courseId: { type: String, required: true, index: true },
  moduleId: { type: String, required: true, index: true },
  stage: { type: String, default: 'greeting' },
  history: { type: Array, default: [] },
  pendingQuestion: { type: String, default: null },
  awaitingAnswer: { type: Boolean, default: false },
  lastUpdated: { type: Date, default: Date.now }
});

LessonSessionSchema.index({ userId: 1, courseId: 1, moduleId: 1 }, { unique: true });

module.exports = mongoose.model('LessonSession', LessonSessionSchema);
