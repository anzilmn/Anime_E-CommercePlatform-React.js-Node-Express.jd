const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const { protect, admin } = require('../middleware/auth');

const TRACKING_MESSAGES = {
  pending:           'Order placed successfully. Awaiting confirmation.',
  processing:        'Your order has been confirmed and is being processed.',
  packed:            'Items packed and ready for dispatch.',
  shipped:           'Order shipped! On its way to you.',
  out_for_delivery:  'Out for delivery — arriving today!',
  delivered:         'Order delivered successfully. Enjoy your anime merch!',
  cancelled:         'Order has been cancelled.'
};

// Validate coupon helper
async function applyCoupon(code, subtotal) {
  if (!code) return { discount: 0, coupon: null };
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw new Error('Invalid or expired coupon code');
  if (new Date() > coupon.expiresAt) throw new Error('Coupon has expired');
  if (coupon.usedCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');
  if (subtotal < coupon.minOrderAmount) throw new Error(`Minimum order ₹${coupon.minOrderAmount} required`);
  let discount = coupon.discountType === 'percentage'
    ? Math.round(subtotal * coupon.discountValue / 100)
    : coupon.discountValue;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return { discount, coupon };
}

// Create order
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, subtotal, shipping, tax, couponCode, pointsToRedeem = 0 } = req.body;

    // Coupon
    const { discount: couponDiscount, coupon } = await applyCoupon(couponCode, subtotal);

    // Points redemption (1 point = ₹0.10)
    const user = await User.findById(req.user._id);
    const maxRedeem = Math.min(pointsToRedeem, user.points, Math.floor(subtotal * 0.2 * 10)); // max 20% of subtotal
    const pointsDiscountAmount = Math.floor(maxRedeem / 10);
    const totalDiscount = couponDiscount + pointsDiscountAmount;
    const total = Math.max(0, subtotal + shipping + tax - totalDiscount);
    const pointsEarned = Math.floor(total / 100) * 5; // 5 pts per ₹100
    const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const order = await Order.create({
      user: req.user._id, items, shippingAddress, paymentMethod,
      subtotal, shipping, tax, couponCode, couponDiscount: totalDiscount,
      discountAmount: totalDiscount, total, pointsEarned, pointsRedeemed: maxRedeem,
      trackingNumber: 'ANZ' + Date.now().toString().slice(-8),
      estimatedDelivery,
      trackingHistory: [{ status: 'pending', message: TRACKING_MESSAGES.pending }],
      orderStatus: 'pending'
    });

    // Update product stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity, sold: item.quantity } });
    }

    // Update coupon usage
    if (coupon) await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });

    // Update user points
    const newPoints = user.points - maxRedeem + pointsEarned;
    const newTotal = user.totalPointsEarned + pointsEarned;
    const level = newTotal >= 10000 ? 'Diamond' : newTotal >= 5000 ? 'Platinum' : newTotal >= 2000 ? 'Gold' : newTotal >= 500 ? 'Silver' : 'Bronze';
    await User.findByIdAndUpdate(req.user._id, { points: newPoints, totalPointsEarned: newTotal, level });

    res.status(201).json({ success: true, order });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// Validate coupon (frontend check)
router.post('/validate-coupon', protect, async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    const { discount, coupon } = await applyCoupon(code, subtotal);
    res.json({ success: true, discount, type: coupon.discountType, value: coupon.discountValue, description: coupon.description });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// My orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('items.product').sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Single order tracking (user)
router.get('/track/:id', protect, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('items.product');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// All orders (admin)
router.get('/', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Update order status (admin) — auto adds tracking history
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { orderStatus, ...rest } = req.body;
    const update = { ...rest };
    if (orderStatus) {
      update.orderStatus = orderStatus;
      const order = await Order.findById(req.params.id);
      const history = order.trackingHistory || [];
      history.push({ status: orderStatus, message: TRACKING_MESSAGES[orderStatus] || `Status updated to ${orderStatus}`, timestamp: new Date() });
      update.trackingHistory = history;
    }
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ success: true, order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
