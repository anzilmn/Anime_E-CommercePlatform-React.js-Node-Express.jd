const router = require('express').Router();
const CustomOrder = require('../models/CustomOrder');
const { protect, admin } = require('../middleware/auth');

router.post('/', protect, async (req, res) => {
  try {
    const co = await CustomOrder.create({ user: req.user._id, ...req.body });
    res.status(201).json({ success: true, customOrder: co });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/my', protect, async (req, res) => {
  try {
    const orders = await CustomOrder.find({ user: req.user._id }).populate('product', 'name image').sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/', protect, admin, async (req, res) => {
  try {
    const orders = await CustomOrder.find().populate('user', 'name email').populate('product', 'name').sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, admin, async (req, res) => {
  try {
    const co = await CustomOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, customOrder: co });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
