const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vendor:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  bottles:      { type: Number, required: true, min: 1, max: 20 },
  bottleSize:   { type: String, enum: ['20L', '10L', '5L'], default: '20L' },
  deliveryDate: { type: String, required: true }, // "2025-06-01"
  timeSlot:     { type: String, required: true }, // "Morning (7-10 AM)"
  address:      { type: String, required: true },
  area:         { type: String, required: true },
  notes:        { type: String, default: '' },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },

  payment: {
    method:  { type: String, default: 'COD' },
    amount:  { type: Number },
    isPaid:  { type: Boolean, default: false },
  },

  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

// Auto-calculate amount: 20L=40rs, 10L=25rs, 5L=15rs
bookingSchema.pre('save', function(next) {
  const priceMap = { '20L': 40, '10L': 25, '5L': 15 };
  this.payment.amount = this.bottles * (priceMap[this.bottleSize] || 40);
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
