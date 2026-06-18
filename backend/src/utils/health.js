const express = require('express');
const router = express.Router();
const { getSmtpConfig } = require('../config/smtp');

router.get('/health', (req, res) => {
  const config = getSmtpConfig();
  const isEmailConfigured = !!(config.host && config.user && config.pass);

  res.status(200).json({
    success: true,
    message: "Backend is running",
    environment: process.env.NODE_ENV || "development",
    emailService: isEmailConfigured ? "configured" : "not_configured"
  });
});

module.exports = router;