const express = require('express')
const {
  createSession,
  getSessions,
  getSession,
  updateSession,
  generateSessionQuestions,
} = require('../controllers/sessionController')

const router = express.Router()

router.post('/', createSession)
router.get('/', getSessions)
router.get('/:id', getSession)
router.get('/:id/questions', generateSessionQuestions)
router.patch('/:id', updateSession)

module.exports = router
