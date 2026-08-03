const { query } = require('../db/connection');
const logger = require('../utils/logger');

const createContact = async (req, res, next) => {
  try {
    const { full_name, email, phone, message } = req.body;

    const result = await query(
      'INSERT INTO contact_messages (full_name, email, phone, message, is_read) VALUES (?, ?, ?, ?, ?)',
      [full_name, email, phone, message, false]
    );

    logger.info(`New contact message received: ID ${result.insertId}`);

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting us! We will get back to you soon.',
      data: {
        id: result.insertId,
        full_name,
        email
      }
    });
  } catch (error) {
    logger.error('Error creating contact message:', error.message);
    next(error);
  }
};

const getContact = async (req, res, next) => {
  try {
    const { id } = req.params;

    const messages = await query(
      'SELECT * FROM contact_messages WHERE id = ?',
      [id]
    );

    if (messages.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      data: messages[0]
    });
  } catch (error) {
    logger.error('Error fetching contact message:', error.message);
    next(error);
  }
};

module.exports = {
  createContact,
  getContact
};
