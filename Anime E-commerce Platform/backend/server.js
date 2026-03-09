require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',            require('./routes/auth'));
app.use('/api/products',        require('./routes/products'));
app.use('/api/categories',      require('./routes/categories'));
app.use('/api/orders',          require('./routes/orders'));
app.use('/api/users',           require('./routes/users'));
app.use('/api/reviews',         require('./routes/reviews'));
app.use('/api/wishlist',        require('./routes/wishlist'));
app.use('/api/analytics',       require('./routes/analytics'));
app.use('/api/coupons',         require('./routes/coupons'));
app.use('/api/rewards',         require('./routes/rewards'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/custom-orders',   require('./routes/custom-orders'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Anzil Store API Running v2' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await seedInitial();
    app.listen(process.env.PORT, () => console.log(`🚀 Anzil Store API v2 on port ${process.env.PORT}`));
  })
  .catch(err => console.error('MongoDB Error:', err));

async function seedInitial() {
  const User = require('./models/User');
  const Category = require('./models/Category');
  const Product = require('./models/Product');
  const Coupon = require('./models/Coupon');

  const adminExists = await User.findOne({ username: 'admin' });
  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('admin', 10);
    await User.create({ username:'admin', email:'admin@anzil.com', password:hash, role:'admin', name:'Admin User' });
    console.log('✅ Admin created');
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    const cats = await Category.insertMany([
      { name:'Clothing', slug:'clothing', icon:'👘', description:'Anime-inspired apparel' },
      { name:'Swords', slug:'swords', icon:'⚔️', description:'Replica blades & weapons' },
      { name:'Figures', slug:'figures', icon:'🗿', description:'Collectible figures & statues' },
      { name:'Gadgets', slug:'gadgets', icon:'🔮', description:'Anime-themed tech & gadgets' },
      { name:'Toys', slug:'toys', icon:'🎮', description:'Plushies, models & playsets' },
      { name:'Accessories', slug:'accessories', icon:'💎', description:'Keychains, bags & wearables' },
    ]);
    await Product.insertMany([
      { name:'Demon Slayer Tanjiro Hoodie', price:2999, originalPrice:3999, category:cats[0]._id, animeSeries:'Demon Slayer', rating:4.8, numReviews:124, stock:50, description:'Premium Tanjiro hoodie with water-breathing pattern.', image:'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=400', featured:true, trending:true, badge:'HOT', isLimited:false },
      { name:'Naruto Kunai Replica Set', price:1599, originalPrice:2200, category:cats[1]._id, animeSeries:'Naruto', rating:4.6, numReviews:89, stock:30, description:'Metal kunai replica set from Naruto.', image:'https://images.unsplash.com/photo-1590736969596-1b1ed7db8e93?w=400', featured:true, trending:false, badge:'NEW' },
      { name:'Attack on Titan Levi Figure', price:4500, originalPrice:5500, category:cats[2]._id, animeSeries:'Attack on Titan', rating:4.9, numReviews:201, stock:5, description:'1/8 scale Levi Ackerman figure.', image:'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400', featured:true, trending:true, badge:'LIMITED', isLimited:true, limitedStock:5, limitedUntil: new Date(Date.now()+7*86400000) },
      { name:'One Piece Luffy Straw Hat', price:899, originalPrice:1200, category:cats[0]._id, animeSeries:'One Piece', rating:4.7, numReviews:156, stock:80, description:"Authentic Luffy straw hat replica.", image:'https://images.unsplash.com/photo-1531259736756-6caccf485f24?w=400', featured:false, trending:true, badge:'' },
      { name:'Dragon Ball Z Goku Figure', price:3200, originalPrice:4000, category:cats[2]._id, animeSeries:'Dragon Ball Z', rating:4.5, numReviews:88, stock:20, description:'Super Saiyan Goku LED figure.', image:'https://images.unsplash.com/photo-1560680641-e7c9c96f3ebb?w=400', featured:false, trending:false, badge:'' },
      { name:'SAO Kirito Elucidator Blade', price:7999, originalPrice:9500, category:cats[1]._id, animeSeries:'Sword Art Online', rating:4.8, numReviews:67, stock:10, description:"Kirito's Elucidator replica.", image:'https://images.unsplash.com/photo-1531887892754-04c20a86c5be?w=400', featured:true, trending:true, badge:'BESTSELLER', allowCustomOrder:true, customOrderNote:'Can be engraved with your name' },
      { name:'My Hero Academia Deku Hoodie', price:2499, originalPrice:3200, category:cats[0]._id, animeSeries:'My Hero Academia', rating:4.6, numReviews:112, stock:45, description:'Official Deku costume hoodie.', image:'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400', featured:false, trending:true, badge:'', allowCustomOrder:true, customOrderNote:'Name print on sleeve available' },
      { name:'Naruto Chakra LED Lamp', price:1899, originalPrice:2400, category:cats[3]._id, animeSeries:'Naruto', rating:4.4, numReviews:73, stock:35, description:'Colour-changing leaf village LED lamp.', image:'https://images.unsplash.com/photo-1518051870910-a46e30d9db16?w=400', featured:false, trending:false, badge:'' },
      { name:'Pokemon Pikachu Plush XL', price:1299, originalPrice:1600, category:cats[4]._id, animeSeries:'Pokemon', rating:4.9, numReviews:234, stock:60, description:'50cm Pikachu plush.', image:'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400', featured:false, trending:true, badge:'POPULAR' },
      { name:'Bleach Zanpakuto Set', price:5500, originalPrice:6800, category:cats[1]._id, animeSeries:'Bleach', rating:4.7, numReviews:45, stock:8, description:"Ichigo's Zangetsu with stand.", image:'https://images.unsplash.com/photo-1555597673-b21d5c935865?w=400', featured:false, trending:false, badge:'' },
      { name:'Evangelion Unit-01 Figure', price:8900, originalPrice:10000, category:cats[2]._id, animeSeries:'Evangelion', rating:4.8, numReviews:38, stock:3, description:'1/6 scale Eva Unit-01 with LED.', image:'https://images.unsplash.com/photo-1575364289537-a6f1f7e44a85?w=400', featured:true, trending:false, badge:'RARE', isLimited:true, limitedStock:3, limitedUntil: new Date(Date.now()+3*86400000) },
      { name:'Anime Gaming Mousepad XL', price:799, originalPrice:999, category:cats[3]._id, animeSeries:'Mixed', rating:4.3, numReviews:189, stock:100, description:'Extra-large anime collage desk pad.', image:'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', featured:false, trending:true, badge:'' },
      { name:'Jujutsu Kaisen Gojo Hoodie', price:2899, originalPrice:3600, category:cats[0]._id, animeSeries:'Jujutsu Kaisen', rating:4.7, numReviews:145, stock:40, description:'Infinity-themed streetwear hoodie.', image:'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400', featured:true, trending:true, badge:'NEW' },
      { name:'Nichirin Keychain Set — 9 Hashira', price:999, originalPrice:1400, category:cats[5]._id, animeSeries:'Demon Slayer', rating:4.7, numReviews:302, stock:75, description:'All 9 Hashira sword keychains.', image:'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=400', featured:false, trending:true, badge:'BESTSELLER' },
      { name:'Dragon Ball All 7 Stars Set', price:2499, originalPrice:3200, category:cats[4]._id, animeSeries:'Dragon Ball Z', rating:4.9, numReviews:323, stock:55, description:'UV-glow resin Dragon Ball set.', image:'https://images.unsplash.com/photo-1560680641-e7c9c96f3ebb?w=400', featured:true, trending:true, badge:'POPULAR' },
    ]);
    console.log('✅ Categories & products seeded');
  }

  const couponCount = await Coupon.countDocuments();
  if (couponCount === 0) {
    await Coupon.insertMany([
      { code:'ANIME20', description:'20% off on all orders', discountType:'percentage', discountValue:20, minOrderAmount:500, maxDiscount:500, usageLimit:200, expiresAt: new Date(Date.now()+30*86400000) },
      { code:'WELCOME100', description:'₹100 off for new users', discountType:'flat', discountValue:100, minOrderAmount:300, usageLimit:500, expiresAt: new Date(Date.now()+60*86400000) },
      { code:'OTAKU15', description:'15% off for true otakus', discountType:'percentage', discountValue:15, minOrderAmount:999, maxDiscount:300, usageLimit:100, expiresAt: new Date(Date.now()+14*86400000) },
      { code:'DEMONSLAYER', description:'25% off Demon Slayer items', discountType:'percentage', discountValue:25, minOrderAmount:1500, maxDiscount:800, usageLimit:50, expiresAt: new Date(Date.now()+7*86400000) },
    ]);
    console.log('✅ Coupons seeded');
  }
}
