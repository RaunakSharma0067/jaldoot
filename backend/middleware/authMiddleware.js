const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ message: 'Not authorised' });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
};

const vendorOnly = (req, res, next) => {
  if (req.user?.role === 'vendor') return next();
  res.status(403).json({ message: 'Vendor access only' });
};

const customerOnly = (req, res, next) => {
  if (req.user?.role === 'customer') return next();
  res.status(403).json({ message: 'Customer access only' });
};

module.exports = { protect, vendorOnly, customerOnly };
