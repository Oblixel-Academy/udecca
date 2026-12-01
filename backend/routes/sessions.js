const fw = require('exp' + 'ress');
const router = fw.Router();
const LessonSession = require('../models/LessonSession');

function userIdFromReq(req) {
  // auth middleware may set req.user; fallback to header or anonymous
  if (req.user && (req.user._id || req.user.id)) return String(req.user._id || req.user.id);
  const h = req.headers['x-user-id'];
  return h ? String(h) : 'anon';
}

// GET session — resume where we left off
router.get('/:courseId/:moduleId', async (req, res) => {
  try {
    const userId = userIdFromReq(req);
    const { courseId, moduleId } = req.params;
    const s = await LessonSession.findOne({ userId, courseId, moduleId }).lean();
    res.json({ session: s || null });
  } catch (e) {
    console.error('[sessions/get]', e.message);
    res.status(500).json({ error: 'Failed to load session' });
  }
});

// POST session — save progress
router.post('/:courseId/:moduleId', async (req, res) => {
  try {
    const userId = userIdFromReq(req);
    const { courseId, moduleId } = req.params;
    const { stage, history, pendingQuestion, awaitingAnswer } = req.body || {};
    const update = {
      stage: stage || 'greeting',
      history: Array.isArray(history) ? history.slice(-40) : [],
      pendingQuestion: pendingQuestion || null,
      awaitingAnswer: !!awaitingAnswer,
      lastUpdated: new Date()
    };
    const s = await LessonSession.findOneAndUpdate(
      { userId, courseId, moduleId },
      { $set: update },
      { upsert: true, new: true }
    ).lean();
    res.json({ ok: true, session: s });
  } catch (e) {
    console.error('[sessions/post]', e.message);
    res.status(500).json({ error: 'Failed to save session' });
  }
});

// DELETE session — reset lesson
router.delete('/:courseId/:moduleId', async (req, res) => {
  try {
    const userId = userIdFromReq(req);
    const { courseId, moduleId } = req.params;
    await LessonSession.deleteOne({ userId, courseId, moduleId });
    res.json({ ok: true });
  } catch (e) {
    console.error('[sessions/delete]', e.message);
    res.status(500).json({ error: 'Failed to clear session' });
  }
});

module.exports = router;
