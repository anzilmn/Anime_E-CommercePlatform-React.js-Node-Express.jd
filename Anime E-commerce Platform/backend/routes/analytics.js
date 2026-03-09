const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

router.get('/', protect, admin, async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalProducts, orders] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments(),
      Order.find().select('total createdAt orderStatus items')
    ]);

    const totalRevenue = orders.filter(o => o.orderStatus !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);

    // Monthly revenue (last 6 months)
    const monthlyRevenue = {};
    orders.forEach(o => {
      if (o.orderStatus === 'cancelled') return;
      const month = new Date(o.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (o.total || 0);
    });
    const salesData = Object.entries(monthlyRevenue).slice(-6).map(([month, revenue]) => ({ month, revenue: Math.round(revenue) }));

    // Orders per day (last 7 days)
    const dailyOrders = {};
    const now = Date.now();
    orders.forEach(o => {
      const diffDays = Math.floor((now - new Date(o.createdAt)) / 86400000);
      if (diffDays > 6) return;
      const day = new Date(o.createdAt).toLocaleDateString('en-IN', { weekday: 'short' });
      dailyOrders[day] = (dailyOrders[day] || 0) + 1;
    });
    const dailyData = Object.entries(dailyOrders).map(([day, count]) => ({ day, count }));

    // Best selling anime
    const animeMap = {};
    for (const o of orders) {
      for (const item of (o.items || [])) {
        if (item.animeSeries) animeMap[item.animeSeries] = (animeMap[item.animeSeries] || 0) + (item.quantity || 1);
      }
    }
    const productsForAnime = await Product.find().select('animeSeries sold');
    productsForAnime.forEach(p => {
      if (p.animeSeries) animeMap[p.animeSeries] = (animeMap[p.animeSeries] || 0) + (p.sold || 0);
    });
    const bestAnime = Object.entries(animeMap).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, sold]) => ({ name, sold }));

    // Order status breakdown
    const statusBreakdown = { pending:0, processing:0, packed:0, shipped:0, out_for_delivery:0, delivered:0, cancelled:0 };
    orders.forEach(o => { if (statusBreakdown[o.orderStatus] !== undefined) statusBreakdown[o.orderStatus]++; });

    const topProducts = await Product.find().sort({ sold: -1 }).limit(8).select('name sold price image animeSeries rating').populate('category', 'name');

    res.json({ success: true, stats: { totalOrders, totalUsers, totalProducts, totalRevenue }, salesData, dailyData, topProducts, bestAnime, statusBreakdown });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
