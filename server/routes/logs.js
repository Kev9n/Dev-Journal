const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Log = require('../models/Log');
const auth = require('../middleware/auth');

// All routes below require a valid JWT
router.use(auth);

// ─── GET /api/logs — get all logs for current user ─────────────────────────
router.get('/', async (req, res) => {
  try {
    const { topic, mood, search, limit = 50, page = 1 } = req.query;
    const query = { user: req.userId };

    if (topic && topic !== 'all') query.topics = topic;
    if (mood && mood !== 'all') query.mood = mood;
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const logs = await Log.find(query)
      .sort({ date: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Log.countDocuments(query);

    res.json({ logs, total, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/logs/:id — get a single log ────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const log = await Log.findOne({ _id: req.params.id, user: req.userId });
    if (!log) return res.status(404).json({ error: 'Log not found.' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/logs — create a new log ────────────────────────────────────
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0];
      
      const logData = {
        ...req.body,
        user: req.userId,
        date: req.body.date || today,
        // Map 'content' to 'description' if provided
        description: req.body.content || req.body.description || '',
      };
      delete logData.content; // Remove content field as we've mapped it to description
      
      const log = await Log.create(logData);
      res.status(201).json(log);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// ─── PUT /api/logs/:id — update a log ─────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const log = await Log.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, // ensures user owns this log
      req.body,
      { new: true, runValidators: true }
    );
    if (!log) return res.status(404).json({ error: 'Log not found.' });
    res.json(log);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── DELETE /api/logs/:id — delete a log ──────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const log = await Log.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!log) return res.status(404).json({ error: 'Log not found.' });
    res.json({ message: 'Deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
