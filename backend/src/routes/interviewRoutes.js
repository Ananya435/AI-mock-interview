const express = require('express');
const interviewController = require('../controllers/interviewController');

const router = express.Router();

router.post('/', interviewController.createInterview);
router.get('/', interviewController.getInterviews);
router.get('/:id', interviewController.getInterviewById);
router.post('/:id/generate', interviewController.generateQuestions);
router.post('/:id/answers', interviewController.saveAnswer);
router.post('/:id/feedback', interviewController.generateFeedback);

module.exports = router;
