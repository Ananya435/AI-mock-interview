const express = require('express');
const uploadResumeMiddleware = require('../middleware/uploadMiddleware');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

router.post('/resume', uploadResumeMiddleware.single('resume'), uploadController.uploadResume);

module.exports = router;
