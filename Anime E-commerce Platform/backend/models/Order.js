const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  status: String,
  message: String,
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String, image: String, price: Number, quantity: Number,
    customNote: String
  }],
  shippingAddress: {
    name: String, email: String, phone: String,
    street: String, city: String, state: String, zipCode: String, country: String
  },
  paymentMethod: { type: String, default: 'COD' },
  paymentStatus: { type: String, enum: ['pending','paid','failed'], default: 'pending' },
  orderStatus: {
    type: String,
    enum: ['pending','processing','packed','shipped','out_for_delivery','delivered','cancelled'],
    default: 'pending'
  },
  trackingHistory: [trackingSchema],
  trackingNumber: String,
  couponCode: String,
  couponDiscount: { type: Number, default: 0 },
  subtotal: Number, shipping: Number, tax: Number,
  discountAmount: { type: Number, default: 0 },
  total: Number,
  pointsEarned: { type: Number, default: 0 },
  pointsRedeemed: { type: Number, default: 0 },
  estimatedDelivery: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
