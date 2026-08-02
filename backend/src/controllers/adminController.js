const { query } = require('../db/connection');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const logger = require('../utils/logger');
const emailService = require('../utils/emailService');

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Find admin user
    const admins = await query(
      'SELECT id, username, password_hash FROM admins WHERE username = ?',
      [username]
    );

    if (admins.length === 0) {
      logger.warn(`Login attempt with non-existent username: ${username}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const admin = admins[0];

    // Verify password
    const passwordMatch = await bcryptjs.compare(password, admin.password_hash);

    if (!passwordMatch) {
      logger.warn(`Failed login attempt for user: ${username}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );

    logger.info(`Admin login successful: ${username}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: admin.id,
        username: admin.username
      }
    });
  } catch (error) {
    logger.error('Error during login:', error.message);
    next(error);
  }
};

const getAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, date } = req.query;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM appointments';
    let conditions = [];
    let params = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (date) {
      conditions.push('DATE(preferred_date) = ?');
      params.push(date);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const appointments = await query(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM appointments';
    if (conditions.length > 0) {
      countSql += ' WHERE ' + conditions.join(' AND ');
    }
    const countParams = params.slice(0, -2);
    const countResult = await query(countSql, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching appointments:', error.message);
    next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    // Get appointment details first
    const appointments = await query(
      'SELECT * FROM appointments WHERE id = ?',
      [id]
    );

    if (appointments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    const appointment = appointments[0];

    const result = await query(
      'UPDATE appointments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Send status update email
    await emailService.sendAppointmentStatusUpdate(appointment, status);

    logger.info(`Appointment ${id} status updated to: ${status}`);

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      data: { id, status }
    });
  } catch (error) {
    logger.error('Error updating appointment status:', error.message);
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { is_read, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM contact_messages';
    let conditions = [];
    let params = [];

    if (is_read !== undefined) {
      conditions.push('is_read = ?');
      params.push(is_read === 'true');
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const messages = await query(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM contact_messages';
    if (conditions.length > 0) {
      countSql += ' WHERE ' + conditions.join(' AND ');
    }
    const countParams = params.slice(0, -2);
    const countResult = await query(countSql, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching messages:', error.message);
    next(error);
  }
};

const markMessageAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'UPDATE contact_messages SET is_read = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    logger.info(`Contact message ${id} marked as read`);

    res.json({
      success: true,
      message: 'Message marked as read',
      data: { id }
    });
  } catch (error) {
    logger.error('Error marking message as read:', error.message);
    next(error);
  }
};

const replyToMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply || reply.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Reply message is required'
      });
    }

    // Get message details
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

    const message = messages[0];

    // Send reply email
    await emailService.sendContactReply(message, reply);

    // Mark as read
    await query(
      'UPDATE contact_messages SET is_read = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    logger.info(`Reply sent to message ${id}`);

    res.json({
      success: true,
      message: 'Reply sent successfully',
      data: { id }
    });
  } catch (error) {
    logger.error('Error replying to message:', error.message);
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    // Total appointments
    const totalAppointments = await query(
      'SELECT COUNT(*) as total FROM appointments'
    );

    // Pending appointments
    const pendingAppointments = await query(
      'SELECT COUNT(*) as total FROM appointments WHERE status = ?',
      ['pending']
    );

    // Confirmed appointments
    const confirmedAppointments = await query(
      'SELECT COUNT(*) as total FROM appointments WHERE status = ?',
      ['confirmed']
    );

    // Unread messages
    const unreadMessages = await query(
      'SELECT COUNT(*) as total FROM contact_messages WHERE is_read = ?',
      [false]
    );

    // Total messages
    const totalMessages = await query(
      'SELECT COUNT(*) as total FROM contact_messages'
    );

    // Appointments this month
    const appointmentsThisMonth = await query(
      'SELECT COUNT(*) as total FROM appointments WHERE MONTH(preferred_date) = MONTH(CURDATE()) AND YEAR(preferred_date) = YEAR(CURDATE())'
    );

    res.json({
      success: true,
      data: {
        appointments: {
          total: totalAppointments[0].total,
          pending: pendingAppointments[0].total,
          confirmed: confirmedAppointments[0].total,
          thisMonth: appointmentsThisMonth[0].total
        },
        messages: {
          total: totalMessages[0].total,
          unread: unreadMessages[0].total
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching dashboard stats:', error.message);
    next(error);
  }
};

module.exports = {
  login,
  getAppointments,
  updateAppointmentStatus,
  getMessages,
  markMessageAsRead,
  replyToMessage,
  getDashboardStats
};
