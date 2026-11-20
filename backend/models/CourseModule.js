const mongoose = require('mongoose');

const courseModuleSchema = new mongoose.Schema({
  courseId: { type: String, required: true, index: true },
  moduleId: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  duration: { type: String, default: '45 min' },
  complexity: { type: String, default: 'Beginner' },
  learningObjectives: [{ type: String }],
  
  // The teaching script (what the professor says and draws)
  script: [{
    type: { type: String, enum: ['say', 'draw', 'wait_code', 'check_output', 'wait_next', 'terminal'] },
    speech: String,
    board_actions: [mongoose.Schema.Types.Mixed],
    editor_prompt: String,
    expected_output: String,
    hint: String,
    wait_for: String
  }],
  
  // Quiz questions (5 per module)
  quiz: [{
    question: String,
    options: [String],
    correctIndex: Number,
    explanation: String
  }],
  
  // Unlock rule
  passingScore: { type: Number, default: 70 },
  
  createdAt: { type: Date, default: Date.now }
});

courseModuleSchema.index({ courseId: 1, moduleId: 1 }, { unique: true });

module.exports = mongoose.model('CourseModule', courseModuleSchema);