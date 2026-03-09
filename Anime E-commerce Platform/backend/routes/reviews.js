const router = require('express').Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// Get reviews for product (with sort)
router.get('/:productId', async (req, res) => {
  try {
    const { sort = 'newest' } = req.query;
    const sortMap = { newest: { createdAt: -1 }, highest: { rating: -1 }, lowest: { rating: 1 }, helpful: { helpful: -1 } };
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name avatar level')
      .sort(sortMap[sort] || { createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Add review
router.post('/', protect, async (req, res) => {
  try {
    const { product, rating, title, comment } = req.body;
    const existing = await Review.findOne({ user: req.user._id, product });
    if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this product' });

    // Check verified purchase
    const order = await Order.findOne({ user: req.user._id, 'items.product': product, orderStatus: 'delivered' });

    const review = await Review.create({ user: req.user._id, product, rating, title, comment, verifiedPurchase: !!order });

    // Recalculate product rating + breakdown
    const all = await Review.find({ product });
    const avg = (all.reduce((a, r) => a + r.rating, 0) / all.length).toFixed(1);
    const breakdown = { five: 0, four: 0, three: 0, two: 0, one: 0 };
    const map = { 5:'five', 4:'four', 3:'three', 2:'two', 1:'one' };
    all.forEach(r => breakdown[map[r.rating]]++);
    await Product.findByIdAndUpdate(product, { rating: parseFloat(avg), numReviews: all.length, ratingBreakdown: breakdown });

    const populated = await review.populate('user', 'name avatar level');
    res.status(201).json({ success: true, review: populated });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Mark review as helpful
router.put('/:id/helpful', protect, async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpful: 1 } }, { new: true });
    res.json({ success: true, helpful: review.helpful });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
