const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const CourseModule = require('../models/CourseModule');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const authenticate = require('../middleware/auth');

// ==================== SEED THE PYTHON COURSE (Admin only, one-time) ====================
router.post('/admin/seed-python', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && !req.user.isMainAdmin) return res.status(403).json({ error: 'Admin only' });
    
    // Create course if not exists
    let course = await Course.findOne({ courseId: 'python' });
    if (!course) {
      course = await Course.create({
        courseId: 'python',
        name: 'Python Programming',
        description: 'Learn Python from zero to AI-powered coder',
        longDescription: 'Master Python fundamentals, prompt engineering, and build real projects with Professor Adam.',
        instructor: 'Professor Adam',
        category: 'Programming',
        level: 'Beginner',
        price: 99,
        originalPrice: 149,
        duration: '15 hours',
        totalModules: 20,
        icon: '🐍',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800',
        certificateName: 'Udecca Certified Python Programmer',
        certificateAbbr: 'PCP'
      });
      console.log('[Python Course] Created course');
    }
    
    // Seed Module 1 as example (rest will be added via admin or bulk)
    const existing = await CourseModule.findOne({ courseId: 'python', moduleId: 1 });
    if (!existing) {
      await CourseModule.create({
        courseId: 'python',
        moduleId: 1,
        title: 'Hello, World!',
        description: 'Write your first Python program',
        duration: '30 min',
        complexity: 'Beginner',
        learningObjectives: ['Understand what Python is', 'Write your first program', 'Use print()'],
        script: [
          {
            type: 'say',
            speech: 'Welcome to Python Programming! I am Professor Adam. Today we write your very first program. Python is a language that lets you tell computers what to do.',
            board_actions: [{ type: 'text', text: 'Module 1: Hello, World!', x: 500, y: 200, color: '#a78bfa' }],
            wait_for: 'next'
          },
          {
            type: 'say',
            speech: 'The simplest Python program is just one line. It uses the print function to display text on screen. Let me show you.',
            board_actions: [{ type: 'text', text: 'print("Hello, World!")', x: 500, y: 300, color: '#06b6d4' }],
            wait_for: 'next'
          },
          {
            type: 'wait_code',
            speech: 'Now try it yourself. In the editor, type print("Hello, World!") and click Run.',
            editor_prompt: 'print("Hello, World!")',
            expected_output: 'Hello, World!',
            hint: 'Don\'t forget the quotes around the text!'
          },
          {
            type: 'say',
            speech: 'Perfect! You just ran your first Python program. The print function displays whatever is inside the quotes. Try changing the text to say your name instead.',
            board_actions: [{ type: 'terminal', output: 'Hello, World!' }],
            wait_for: 'next'
          }
        ],
        quiz: [
          { question: 'What does the print() function do?', options: ['Saves to a file', 'Displays text on screen', 'Deletes text', 'Prints on paper'], correctIndex: 1, explanation: 'print() displays text in the terminal.' },
          { question: 'Which is the correct way to print Hello?', options: ['print(Hello)', 'print("Hello")', 'print Hello', 'display("Hello")'], correctIndex: 1, explanation: 'Text must be inside quotes.' },
          { question: 'What happens if you forget the quotes?', options: ['It prints anyway', 'It prints Hello as a variable', 'SyntaxError', 'Nothing'], correctIndex: 2, explanation: 'Python needs quotes around text.' },
          { question: 'Which is a valid string?', options: ['"Hello"', "'Hello'", 'Both A and B', 'Neither'], correctIndex: 2, explanation: 'Both single and double quotes work.' },
          { question: 'What symbol starts a comment in Python?', options: ['//', '#', '/*', '--'], correctIndex: 1, explanation: 'Comments start with #.' }
        ],
        passingScore: 70
      });
      console.log('[Python Course] Created Module 1');
    }
    
    res.json({ success: true, course, module1: 'created' });
  } catch (e) {
    console.error('[Python Seed]', e);
    res.status(500).json({ error: e.message });
  }
});

// ==================== GET COURSE ====================
router.get('/course', async (req, res) => {
  try {
    const course = await Course.findOne({ courseId: 'python' });
    if (!course) return res.status(404).json({ error: 'Python course not found' });
    res.json({ course });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GET ALL MODULES ====================
router.get('/modules', async (req, res) => {
  try {
    const modules = await CourseModule.find({ courseId: 'python' }).sort({ moduleId: 1 });
    res.json({ modules });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GET SINGLE MODULE ====================
router.get('/modules/:moduleId', async (req, res) => {
  try {
    const module = await CourseModule.findOne({ courseId: 'python', moduleId: parseInt(req.params.moduleId) });
    if (!module) return res.status(404).json({ error: 'Module not found' });
    res.json({ module });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== SUBMIT QUIZ ====================
router.post('/modules/:moduleId/quiz', authenticate, async (req, res) => {
  try {
    const { answers } = req.body;
    const module = await CourseModule.findOne({ courseId: 'python', moduleId: parseInt(req.params.moduleId) });
    if (!module) return res.status(404).json({ error: 'Module not found' });
    
    let correct = 0;
    module.quiz.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    
    const score = Math.round((correct / module.quiz.length) * 100);
    const passed = score >= module.passingScore;
    
    // Update enrollment progress
    if (passed) {
      let enrollment = await Enrollment.findOne({ userId: req.user._id, courseId: 'python' });
      if (!enrollment) {
        enrollment = await Enrollment.create({
          userId: req.user._id,
          courseId: 'python',
          status: 'enrolled',
          progress: { completedModules: [] }
        });
      }
      if (!enrollment.progress) enrollment.progress = { completedModules: [] };
      if (!enrollment.progress.completedModules.includes(parseInt(req.params.moduleId))) {
        enrollment.progress.completedModules.push(parseInt(req.params.moduleId));
      }
      await enrollment.save();
    }
    
    res.json({
      success: true,
      score,
      passed,
      correct,
      total: module.quiz.length,
      nextModule: passed ? parseInt(req.params.moduleId) + 1 : null
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==================== GET PROGRESS ====================
router.get('/progress', authenticate, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({ userId: req.user._id, courseId: 'python' });
    const completed = enrollment && enrollment.progress && enrollment.progress.completedModules
      ? enrollment.progress.completedModules
      : [];
    res.json({ completedModules: completed, totalModules: 20 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;