const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const { protect, vendorOnly, customerOnly } = require('../middleware/authMiddleware');
const { sendBookingConfirmation, sendVendorAlert, sendReminderEmail } = require('../config/email');

// POST /api/bookings — customer creates booking
router.post('/', protect, customerOnly, async (req, res) => {
  try {
    const { vendorId, bottles, bottleSize, deliveryDate, timeSlot, address, area, notes } = req.body;
    const vendor = await User.findById(vendorId);
    if (!vendor || vendor.role !== 'vendor')
      return res.status(404).json({ message: 'Vendor not found' });

    const booking = await Booking.create({
      customer: req.user._id, vendor: vendorId,
      bottles, bottleSize, deliveryDate, timeSlot, address, area, notes
    });

    // Send emails (non-blocking)
    try {
      await sendBookingConfirmation(req.user.email, booking, req.user.name, vendor.name);
      await sendVendorAlert(vendor.email, booking, req.user.name, vendor.name);
    } catch (emailErr) {
      console.error('Email error:', emailErr.message);
    }

    res.status(201).json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/my — customer sees their own bookings
router.get('/my', protect, customerOnly, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('vendor', 'name phone area')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/vendor — vendor sees their incoming orders
router.get('/vendor', protect, vendorOnly, async (req, res) => {
  try {
    const { status, date } = req.query;
    const filter = { vendor: req.user._id };
    if (status) filter.status = status;
    if (date) filter.deliveryDate = date;
    const bookings = await Booking.find(filter)
      .populate('customer', 'name phone address area email')
      .sort({ deliveryDate: 1, createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookings/:id/status — vendor updates status
router.put('/:id/status', protect, vendorOnly, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('vendor', 'name');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.vendor._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not your booking' });

    booking.status = req.body.status;
    if (req.body.status === 'delivered') booking.payment.isPaid = true;
    await booking.save();
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/bookings/:id — customer cancels
router.delete('/:id', protect, customerOnly, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (booking.customer.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not your booking' });
    if (['delivered', 'out_for_delivery'].includes(booking.status))
      return res.status(400).json({ message: 'Cannot cancel — already dispatched' });
    booking.status = 'cancelled';
    await booking.save();
    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/stats — vendor dashboard stats
router.get('/stats', protect, vendorOnly, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [total, pending, confirmed, delivered, todayOrders] = await Promise.all([
      Booking.countDocuments({ vendor: req.user._id }),
      Booking.countDocuments({ vendor: req.user._id, status: 'pending' }),
      Booking.countDocuments({ vendor: req.user._id, status: 'confirmed' }),
      Booking.countDocuments({ vendor: req.user._id, status: 'delivered' }),
      Booking.countDocuments({ vendor: req.user._id, deliveryDate: today }),
    ]);
    const revenue = await Booking.aggregate([
      { $match: { vendor: req.user._id, status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$payment.amount' } } }
    ]);
    res.json({ total, pending, confirmed, delivered, todayOrders, revenue: revenue[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
