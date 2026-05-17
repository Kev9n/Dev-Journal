const router = require('express').Router();
const Log = require('../models/Log');
const auth = require('../middleware/auth');

router.use(auth);

// ─── GET /api/stats — full analytics for current user ─────────────────────
router.get('/', async (req, res) => {
  try {
    const logs = await Log.find({ user: req.userId }).sort({ date: -1 });

    if (logs.length === 0) {
      return res.json({
        streak: 0, totalLogs: 0, totalMins: 0, totalSolved: 0,
        topicCount: {}, moodCount: {}, last30: {}, weekly: [],
      });
    }

    // ── Streak ──────────────────────────────────────────────────────────────
    const uniqueDates = [...new Set(logs.map(l => l.date))].sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let check = today;

    for (const d of uniqueDates) {
      if (d === check) {
        streak++;
        const dt = new Date(check);
        dt.setDate(dt.getDate() - 1);
        check = dt.toISOString().split('T')[0];
      } else if (d < check) {
        break;
      }
    }

    // ── Totals ──────────────────────────────────────────────────────────────
    const totalMins = logs.reduce((a, l) => a + (l.duration || 0), 0);
    const totalSolved = logs.reduce((a, l) => a + (l.solved || 0), 0);

    // ── Topic count ─────────────────────────────────────────────────────────
    const topicCount = {};
    logs.forEach(l => l.topics.forEach(t => {
      topicCount[t] = (topicCount[t] || 0) + 1;
    }));

    // ── Mood count ──────────────────────────────────────────────────────────
    const moodCount = {};
    logs.forEach(l => {
      if (l.mood) moodCount[l.mood] = (moodCount[l.mood] || 0) + 1;
    });

    // ── Last 30 days (date → total minutes) ─────────────────────────────────
    const last30 = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    logs
      .filter(l => new Date(l.date) >= thirtyDaysAgo)
      .forEach(l => {
        last30[l.date] = (last30[l.date] || 0) + (l.duration || 0);
      });

    // ── Weekly totals (last 8 weeks) ─────────────────────────────────────────
    const weekly = Array.from({ length: 8 }, (_, w) => {
      const end = new Date();
      end.setDate(end.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);

      const mins = logs
        .filter(l => {
          const d = new Date(l.date);
          return d >= start && d <= end;
        })
        .reduce((a, l) => a + (l.duration || 0), 0);

      return {
        week: `W-${w}`,
        mins,
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0],
      };
    }).reverse();

    res.json({
      streak,
      totalLogs: logs.length,
      totalMins,
      totalSolved,
      topicCount,
      moodCount,
      last30,
      weekly,
      longestStreak: streak, // could compute separately if needed
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
