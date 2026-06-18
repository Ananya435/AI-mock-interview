const express = require('express')
const authMiddleware = require('../middleware/authMiddleware')
const {
  getQuestions,
  getDailyChallenge,
  getQuestion,
  saveQuestion,
  markPractice,
  completeQuestion,
  getSavedQuestions,
  getPracticeList,
} = require('../controllers/questionBankController')

const router = express.Router()

router.use(authMiddleware)

router.get('/', getQuestions)
router.get('/daily-challenge', getDailyChallenge)
router.get('/saved', getSavedQuestions)
router.get('/practice-list', getPracticeList)
router.get('/:id', getQuestion)
router.post('/save', saveQuestion)
router.post('/mark-practice', markPractice)
router.post('/complete', completeQuestion)

module.exports = router
