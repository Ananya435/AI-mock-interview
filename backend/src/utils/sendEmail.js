const { createSmtpTransporter, getSmtpConfig } = require('../config/smtp');

const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createSmtpTransporter();

  if (!transporter) {
    const error = new Error('Email service is not configured. Please contact admin.');
    error.status = 503; // Service Unavailable
    throw error;
  }

  const config = getSmtpConfig();

  try {
    return await transporter.sendMail({
      from: config.from,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error('❌ Nodemailer Error:', err.message);
    const error = new Error('Failed to send email. Please try again later.');
    error.status = 500;
    throw error;
  }
};

module.exports = sendEmail;
