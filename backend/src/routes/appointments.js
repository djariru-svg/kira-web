const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const { validateAppointment, handleValidationErrors } = require('../middleware/validation');
const { publicLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Public endpoint - create appointment
router.post(
  '/',
  publicLimiter,
  validateAppointment,
  handleValidationErrors,
  appointmentController.createAppointment
);

// Public endpoint - get single appointment (for confirmation reference)
router.get('/:id', appointmentController.getAppointment);

module.exports = router;
