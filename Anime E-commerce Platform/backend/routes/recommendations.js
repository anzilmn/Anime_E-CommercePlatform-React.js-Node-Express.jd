const router = require('express').Router();
const Product = require('../models/Product');
const Order = require('../models/Order');

// "You may also like" — same anime or same category
router.get('/similar/:productId', async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Not found' });
    const similar = await Product.find({
      _id: { $ne: product._id },
      $or: [{ animeSeries: product.animeSeries }, { category: product.category }]
    }).populate('category').limit(6).sort({ rating: -1 });
    res.json({ success: true, products: similar });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// "Customers also bought" — products ordered together
router.get('/also-bought/:productId', async (req, res) => {
  try {
    const orders = await Order.find({ 'items.product': req.params.productId }).select('items').limit(50);
    const coMap = {};
    for (const order of orders) {
      for (const item of order.items) {
        if (item.product?.toString() !== req.params.productId) {
          coMap[item.product] = (coMap[item.product] || 0) + 1;
        }
      }
    }
    const ids = Object.entries(coMap).sort((a,b) => b[1]-a[1]).slice(0,6).map(([id]) => id);
    const products = ids.length > 0
      ? await Product.find({ _id: { $in: ids } }).populate('category')
      : await Product.find({ _id: { $ne: req.params.productId } }).sort({ sold: -1 }).limit(6).populate('category');
    res.json({ success: true, products });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
