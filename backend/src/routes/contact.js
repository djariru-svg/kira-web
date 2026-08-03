const express = require('express');
const contactController = require('../controllers/contactController');
const { validateContact, handleValidationErrors } = require('../middleware/validation');
const { publicLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Public endpoint - create contact message
router.post(
  '/',
  publicLimiter,
  validateContact,
  handleValidationErrors,
  contactController.createContact
);

// Public endpoint - get single message (for reference)
router.get('/:id', contactController.getContact);

module.exports = router;
