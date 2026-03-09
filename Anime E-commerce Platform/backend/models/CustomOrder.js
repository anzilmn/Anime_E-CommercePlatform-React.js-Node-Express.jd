const mongoose = require('mongoose');

const customOrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: String,
  customization: {
    type: { type: String, enum: ['name_print','design_upload','size_custom','color_custom','text_custom'] },
    details: String,
    imageUrl: String,
    additionalNotes: String
  },
  basePrice: Number,
  customizationFee: { type: Number, default: 299 },
  status: { type: String, enum: ['pending','approved','in_production','ready','rejected'], default: 'pending' },
  adminNote: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CustomOrder', customOrderSchema);
