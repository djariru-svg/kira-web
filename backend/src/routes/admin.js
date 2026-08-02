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

module.exports = router;
