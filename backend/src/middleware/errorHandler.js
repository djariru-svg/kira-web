const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error:', err.message);

  // Default error response
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred';

  // Don't expose sensitive error details to client
  if (statusCode === 500) {
    message = 'Internal server error. Please try again later.';
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
};

module.exports = errorHandler;
