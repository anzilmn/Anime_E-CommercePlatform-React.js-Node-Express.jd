const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  phone: String,
  address: { street: String, city: String, state: String, zipCode: String, country: String },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  points: { type: Number, default: 0 },
  totalPointsEarned: { type: Number, default: 0 },
  level: { type: String, enum: ['Bronze','Silver','Gold','Platinum','Diamond'], default: 'Bronze' },
  createdAt: { type: Date, default: Date.now }
});

userSchema.methods.matchPassword = async function(p) {
  return await bcrypt.compare(p, this.password);
};
userSchema.methods.computeLevel = function() {
  const p = this.totalPointsEarned;
  if (p >= 10000) return 'Diamond';
  if (p >= 5000)  return 'Platinum';
  if (p >= 2000)  return 'Gold';
  if (p >= 500)   return 'Silver';
  return 'Bronze';
};

module.exports = mongoose.model('User', userSchema);
