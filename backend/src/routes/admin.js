const express = require('express');
const adminController = require('../controllers/adminController');
const { validateLogin, handleValidationErrors } = require('../middleware/validation');
const { authenticateAdmin } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Admin login - no authentication required
router.post(
  '/login',
  loginLimiter,
  validateLogin,
  handleValidationErrors,
  adminController.login
);

// Protected admin routes - require JWT authentication

// Get dashboard stats
router.get(
  '/stats',
  authenticateAdmin,
  adminController.getDashboardStats
);

// Get all appointments (with filters and pagination)
router.get(
  '/appointments',
  authenticateAdmin,
  adminController.getAppointments
);

// Update appointment status
router.patch(
  '/appointments/:id',
  authenticateAdmin,
  adminController.updateAppointmentStatus
);

// Get all contact messages (with filters and pagination)
router.get(
  '/messages',
  authenticateAdmin,
  adminController.getMessages
);

// Mark message as read
router.patch(
  '/messages/:id/read',
  authenticateAdmin,
  adminController.markMessageAsRead
);

// Reply to message
router.post(
  '/messages/:id/reply',
  authenticateAdmin,
  adminController.replyToMessage
);

module.exports = router;
