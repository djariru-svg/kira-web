const { query } = require('../db/connection');
const logger = require('../utils/logger');
const emailService = require('../utils/emailService');

const createAppointment = async (req, res, next) => {
  try {
    const { full_name, email, phone, preferred_date, preferred_time, service, notes } = req.body;

    const result = await query(
      'INSERT INTO appointments (full_name, email, phone, preferred_date, preferred_time, service, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [full_name, email, phone, preferred_date, preferred_time, service, notes || null, 'pending']
    );

    logger.info(`New appointment created: ID ${result.insertId}`);

    const appointment = {
      id: result.insertId,
      full_name,
      email,
      phone,
      preferred_date,
      preferred_time,
      service,
      notes: notes || null,
      status: 'pending'
    };

    // Send confirmation email
    await emailService.sendAppointmentConfirmation(appointment);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully! We will confirm your appointment soon.',
      data: {
        id: result.insertId,
        full_name,
        email,
        preferred_date,
        preferred_time,
        service,
        status: 'pending'
      }
    });
  } catch (error) {
    logger.error('Error creating appointment:', error.message);
    next(error);
  }
};

const getAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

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

    res.json({
      success: true,
      data: appointments[0]
    });
  } catch (error) {
    logger.error('Error fetching appointment:', error.message);
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointment
};
