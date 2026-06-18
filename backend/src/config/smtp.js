const nodemailer = require('nodemailer');

const truthy = new Set(['true', '1', 'yes']);

const normalizeAppPassword = (password) => String(password || '').replace(/\s+/g, '');

const formatSender = ({ from, user }) => {
  const sender = String(from || '').trim();
  if (!sender) return user;
  if (sender.includes('@')) return sender;
  if (!user) return sender;
  return `"${sender.replace(/^"|"$/g, '')}" <${user}>`;
};

const getSmtpConfig = () => {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE
    ? truthy.has(String(process.env.SMTP_SECURE).toLowerCase())
    : port === 465;

  return {
    host: process.env.SMTP_HOST,
    port,
    secure,
    user: process.env.SMTP_USER,
    pass: normalizeAppPassword(process.env.SMTP_PASS),
    from: formatSender({ from: process.env.SMTP_FROM, user: process.env.SMTP_USER }),
  };
};

const createSmtpTransporter = () => {
  const config = getSmtpConfig();

  if (!config.host || !config.user || !config.pass) {
    console.warn('⚠️ SMTP Warning: Email service is not fully configured. OTP features will be disabled.');
    return null;
  }

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
};

module.exports = {
  createSmtpTransporter,
  getSmtpConfig,
};
