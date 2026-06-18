const express = require('express');
const {
  healthCheck,
  testConnection,
  mongoStatus,
  cloudinaryStatus,
  smtpStatus,
} = require('../controllers/sampleController');

const router = express.Router();

router.get('/health', healthCheck);
router.get('/test', testConnection);
router.get('/demo/mongo', mongoStatus);
router.get('/demo/cloudinary', cloudinaryStatus);
router.get('/demo/smtp', smtpStatus);

module.exports = router;
