const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ERRORS } = require('../config/constants');

const protect = async (req, res, next) => {
  let token;

  // Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: ERRORS.UNAUTHORIZED,
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: ERRORS.USER_NOT_FOUND,
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: ERRORS.INVALID_TOKEN,
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this route',
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
