const nodemailer = require('nodemailer');
const logger = require('./logger');

let transporter;

const initializeEmailService = () => {
  try {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        logger.warn('Email service not available:', error.message);
      } else {
        logger.info('✅ Email service initialized successfully');
      }
    });
  } catch (error) {
    logger.warn('Email service initialization skipped:', error.message);
  }
};

const sendAppointmentConfirmation = async (appointment) => {
  if (!transporter) {
    logger.warn('Email service not initialized, skipping confirmation email');
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@kiraclinic.rw',
      to: appointment.email,
      subject: 'Appointment Booking Confirmation - KIRA Clinic',
      html: `
        <div style="font-family: 'Poppins', 'Open Sans', sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 8px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">KIRA Clinic</h1>
            <p style="margin: 10px 0 0 0; font-size: 14px;">Healthcare Excellence in Nyagatare</p>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #059669; margin-top: 0;">Appointment Confirmed!</h2>
            <p>Dear <strong>${appointment.full_name}</strong>,</p>
            <p>Your appointment has been successfully booked. Here are your appointment details:</p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 5px 0;"><strong>📅 Date:</strong> ${new Date(appointment.preferred_date).toLocaleDateString()}</p>
              <p style="margin: 5px 0;"><strong>🕐 Time:</strong> ${appointment.preferred_time}</p>
              <p style="margin: 5px 0;"><strong>🏥 Service:</strong> ${appointment.service}</p>
              <p style="margin: 5px 0;"><strong>📱 Status:</strong> <span style="background: #fbbf24; color: #78350f; padding: 2px 8px; border-radius: 4px;">Pending Confirmation</span></p>
            </div>
            
            ${appointment.notes ? `<p><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
            
            <p style="color: #666; font-size: 14px; margin-top: 20px;">
              <strong>📍 Location:</strong> KIRA Clinic, Nyagatare District, Rwanda<br>
              <strong>📞 Contact:</strong> +250 788 123 456<br>
              <strong>📧 Email:</strong> info@kiraclinic.rw
            </p>
            
            <p style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; color: #92400e;">
              <strong>⏱️ Important:</strong> Please arrive 15 minutes before your scheduled time. If you need to reschedule, contact us at least 24 hours in advance.
            </p>
            
            <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              This is an automated message from KIRA Clinic. Please do not reply to this email. For inquiries, visit our website or call us directly.
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Appointment confirmation email sent to: ${appointment.email}`);
    return true;
  } catch (error) {
    logger.error('Failed to send appointment confirmation email:', error.message);
    return false;
  }
};

const sendAppointmentStatusUpdate = async (appointment, newStatus) => {
  if (!transporter) {
    logger.warn('Email service not initialized, skipping status update email');
    return false;
  }

  try {
    const statusMessages = {
      confirmed: { text: 'Confirmed', color: '#10b981', icon: '✅' },
      cancelled: { text: 'Cancelled', color: '#ef4444', icon: '❌' },
      pending: { text: 'Pending', color: '#f59e0b', icon: '⏳' }
    };

    const status = statusMessages[newStatus] || statusMessages.pending;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@kiraclinic.rw',
      to: appointment.email,
      subject: `Appointment Status Update - KIRA Clinic`,
      html: `
        <div style="font-family: 'Poppins', 'Open Sans', sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 8px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">KIRA Clinic</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #059669; margin-top: 0;">Appointment Status Update</h2>
            <p>Dear <strong>${appointment.full_name}</strong>,</p>
            <p>Your appointment status has been updated:</p>
            
            <div style="background: #f0fdf4; border-left: 4px solid ${status.color}; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 20px;"><strong>${status.icon} ${status.text}</strong></p>
            </div>
            
            <p style="margin: 20px 0;"><strong>Appointment Details:</strong></p>
            <ul style="color: #666;">
              <li>Date: ${new Date(appointment.preferred_date).toLocaleDateString()}</li>
              <li>Time: ${appointment.preferred_time}</li>
              <li>Service: ${appointment.service}</li>
            </ul>
            
            ${newStatus === 'cancelled' ? `<p style="background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px; color: #7f1d1d;">Your appointment has been cancelled. Please contact us to reschedule.</p>` : ''}
            ${newStatus === 'confirmed' ? `<p style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px; color: #166534;">Your appointment is confirmed! We look forward to seeing you.</p>` : ''}
            
            <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              For more information, contact us at +250 788 123 456 or visit our website.
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Status update email sent to: ${appointment.email}`);
    return true;
  } catch (error) {
    logger.error('Failed to send status update email:', error.message);
    return false;
  }
};

const sendContactReply = async (contactMessage, replyMessage) => {
  if (!transporter) {
    logger.warn('Email service not initialized, skipping contact reply email');
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@kiraclinic.rw',
      to: contactMessage.email,
      subject: 'Re: Your Inquiry - KIRA Clinic',
      html: `
        <div style="font-family: 'Poppins', 'Open Sans', sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 8px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">KIRA Clinic</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #059669; margin-top: 0;">Thank You for Your Inquiry</h2>
            <p>Dear <strong>${contactMessage.full_name}</strong>,</p>
            <p>Thank you for contacting KIRA Clinic. We have reviewed your message and would like to respond:</p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px; color: #166534;">
              <p style="margin: 0; white-space: pre-wrap;">${replyMessage}</p>
            </div>
            
            <p style="color: #666; margin-top: 20px;">If you have any further questions, please feel free to reply to this email or contact us directly.</p>
            
            <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              <strong>📞 Contact:</strong> +250 788 123 456<br>
              <strong>📍 Location:</strong> Nyagatare District, Rwanda<br>
              <strong>🕐 Hours:</strong> Monday - Friday: 8:00 AM - 5:00 PM
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Reply email sent to: ${contactMessage.email}`);
    return true;
  } catch (error) {
    logger.error('Failed to send reply email:', error.message);
    return false;
  }
};

const sendAppointmentReminder = async (appointment) => {
  if (!transporter) {
    logger.warn('Email service not initialized, skipping reminder email');
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@kiraclinic.rw',
      to: appointment.email,
      subject: 'Appointment Reminder - KIRA Clinic',
      html: `
        <div style="font-family: 'Poppins', 'Open Sans', sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 8px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">KIRA Clinic</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #059669; margin-top: 0;">📅 Appointment Reminder</h2>
            <p>Dear <strong>${appointment.full_name}</strong>,</p>
            <p>This is a friendly reminder that you have an appointment scheduled with us tomorrow:</p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 5px 0;"><strong>📅 Date:</strong> ${new Date(appointment.preferred_date).toLocaleDateString()}</p>
              <p style="margin: 5px 0;"><strong>🕐 Time:</strong> ${appointment.preferred_time}</p>
              <p style="margin: 5px 0;"><strong>🏥 Service:</strong> ${appointment.service}</p>
            </div>
            
            <p style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; color: #92400e;">
              <strong>⏱️ Remember:</strong> Please arrive 15 minutes early and bring any required documentation. If you need to reschedule, contact us as soon as possible.
            </p>
            
            <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              <strong>📞 Phone:</strong> +250 788 123 456<br>
              <strong>📍 Address:</strong> KIRA Clinic, Nyagatare District, Rwanda
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Reminder email sent to: ${appointment.email}`);
    return true;
  } catch (error) {
    logger.error('Failed to send reminder email:', error.message);
    return false;
  }
};

module.exports = {
  initializeEmailService,
  sendAppointmentConfirmation,
  sendAppointmentStatusUpdate,
  sendContactReply,
  sendAppointmentReminder
};
