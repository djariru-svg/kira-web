const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const authenticateAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authentication required.'
      });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logger.warn('JWT token expired');
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }

    logger.warn('JWT verification failed:', error.message);
    res.status(403).json({
      success: false,
      message: 'Invalid token. Access denied.'
    });
  }
};

module.exports = {
  authenticateAdmin
};
