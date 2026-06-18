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
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
    SMTP_SECURE,
  } = process.env;

  const port = Number(SMTP_PORT || 587);
  const secure = SMTP_SECURE
    ? truthy.has(String(SMTP_SECURE).toLowerCase())
    : port === 465;

  return {
    host: SMTP_HOST,
    port,
    secure,
    auth: SMTP_USER && SMTP_PASS
      ? {
          user: SMTP_USER,
          pass: normalizeAppPassword(SMTP_PASS),
        }
      : undefined,
    from: formatSender({ from: SMTP_FROM, user: SMTP_USER }),
  };
};

const isSmtpConfigured = () => {
  const config = getSmtpConfig();
  return Boolean(config.host && config.port && config.from);
};

const createTransporter = () => {
  if (!isSmtpConfigured()) {
    return null;
  }

  const config = getSmtpConfig();
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });
};

const verifySmtpConnection = async () => {
  const transporter = createTransporter();
  if (!transporter) {
    const error = new Error('SMTP environment variables are missing. Check backend/.env.');
    error.status = 500;
    throw error;
  }

  await transporter.verify();
  return getSmtpConfig();
};

const sendMail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('SMTP environment variables are missing. Email skipped.');
    return null;
  }

  const config = getSmtpConfig();
  return transporter.sendMail({
    from: config.from,
    to,
    subject,
    text,
    html,
  });
};

const sendWelcomeEmail = async (user) => {
  const name = user.name || 'there';

  return sendMail({
    to: user.email,
    subject: 'Welcome to AI Mock Interviews',
    text: `Hi ${name},\n\nYour AI Mock Interviews account is ready. You can now upload your resume and start practicing interviews.\n\nThanks,\nAI Mock Interviews`,
    html: `
      <p>Hi ${name},</p>
      <p>Your AI Mock Interviews account is ready. You can now upload your resume and start practicing interviews.</p>
      <p>Thanks,<br>AI Mock Interviews</p>
    `,
  });
};

module.exports = {
  getSmtpConfig,
  isSmtpConfigured,
  sendMail,
  sendWelcomeEmail,
  verifySmtpConnection,
};
