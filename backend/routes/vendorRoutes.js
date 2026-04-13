const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// GET /api/vendor/list — customer sees all vendors in their area
router.get('/list', protect, async (req, res) => {
  try {
    const { area } = req.query;
    const filter = { role: 'vendor', isActive: true };
    if (area) filter.area = { $regex: area, $options: 'i' };
    const vendors = await User.find(filter).select('name phone area address');
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
