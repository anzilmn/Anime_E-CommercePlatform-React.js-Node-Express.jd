const router = require('express').Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.get('/my', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('points totalPointsEarned level name');
    const nextLevel = { Bronze:'Silver', Silver:'Gold', Gold:'Platinum', Platinum:'Diamond', Diamond:'Diamond' };
    const thresholds = { Bronze:0, Silver:500, Gold:2000, Platinum:5000, Diamond:10000 };
    const next = nextLevel[user.level];
    const needed = thresholds[next] - user.totalPointsEarned;
    res.json({ success: true, points: user.points, totalEarned: user.totalPointsEarned, level: user.level, nextLevel: next, pointsToNextLevel: Math.max(0, needed) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
