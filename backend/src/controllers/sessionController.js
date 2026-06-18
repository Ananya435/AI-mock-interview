const crypto = require('crypto')
const mongoose = require('mongoose')
const InterviewSession = require('../models/InterviewSession')
const { generateTailoredInterviewQuestions } = require('../utils/aiService')
const { success, error } = require('../utils/apiResponse')

const memorySessions = []

const isDbConnected = () => mongoose.connection.readyState === 1

const normalizeTopics = (topics) => {
  if (Array.isArray(topics)) return topics.map((topic) => String(topic).trim()).filter(Boolean)
  if (!topics) return []
  return String(topics)
    .split(',')
    .map((topic) => topic.trim())
    .filter(Boolean)
}

const getSessionById = async (id) => {
  if (isDbConnected()) {
    return InterviewSession.findById(id)
  }

  return memorySessions.find((item) => item.id === id)
}

const normalizeQuestionDifficulty = (difficulty) => {
  const value = String(difficulty || '').trim().toLowerCase()
  if (value === 'beginner') return 'easy'
  if (value === 'advanced') return 'hard'
  return 'medium'
}

const normalizeQuestionType = (type) => {
  const value = String(type || '').trim().toLowerCase()
  if (value === 'behavioral' || value === 'hr') return 'behavioral'
  if (value === 'mixed') return 'mixed'
  return 'technical'
}

const inferSeniority = (difficulty) => {
  const value = String(difficulty || '').trim().toLowerCase()
  if (value === 'beginner') return 'junior'
  if (value === 'advanced') return 'senior'
  return 'mid'
}

exports.createSession = async (req, res, next) => {
  try {
    const {
      title,
      candidateName,
      interviewerName,
      sessionType,
      role,
      difficulty,
      interviewMode,
      durationMinutes,
      questionCount,
      aiVoice,
      videoMode,
      resumeUrl,
      resumeSummary,
      jobDescription,
      scheduledAt,
      topics,
    } = req.body

    if (!title || !candidateName) {
      return error(res, 'Title and candidate name are required', 400)
    }

    const sessionPayload = {
      title: title.trim(),
      candidateName: candidateName.trim(),
      interviewerName: interviewerName?.trim() || 'AI Coach',
      sessionType: sessionType?.trim() || 'Technical',
      role: role?.trim() || 'Software Engineer',
      difficulty: difficulty?.trim() || 'Intermediate',
      interviewMode: interviewMode?.trim() || sessionType?.trim() || 'Technical',
      durationMinutes: Number(durationMinutes) || 30,
      questionCount: Number(questionCount) || 5,
      aiVoice: Boolean(aiVoice),
      videoMode: Boolean(videoMode),
      resumeUrl: resumeUrl?.trim() || '',
      resumeSummary: resumeSummary?.trim() || '',
      jobDescription: jobDescription?.trim() || '',
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      topics: normalizeTopics(topics),
      status: 'scheduled',
      score: 0,
      feedback: '',
    }

    let session
    if (isDbConnected()) {
      session = await InterviewSession.create(sessionPayload)
    } else {
      session = {
        id: crypto.randomUUID(),
        ...sessionPayload,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      memorySessions.unshift(session)
    }

    return success(res, { message: 'Session created', session }, 201)
  } catch (err) {
    next(err)
  }
}

exports.getSessions = async (req, res, next) => {
  try {
    let sessions
    if (isDbConnected()) {
      sessions = await InterviewSession.find().sort({ createdAt: -1 })
    } else {
      sessions = memorySessions
    }
    return success(res, { sessions })
  } catch (err) {
    next(err)
  }
}

exports.getSession = async (req, res, next) => {
  try {
    const { id } = req.params
    const session = await getSessionById(id)
    if (!session) {
      return error(res, 'Session not found', 404)
    }
    return success(res, { session })
  } catch (err) {
    next(err)
  }
}

exports.generateSessionQuestions = async (req, res, next) => {
  try {
    const { id } = req.params
    const session = await getSessionById(id)

    if (!session) {
      return error(res, 'Session not found', 404)
    }

    const techStack = session.topics?.length ? session.topics : normalizeTopics(session.sessionType)
    const projects = [session.resumeSummary, session.jobDescription].filter(Boolean)

    const questions = await generateTailoredInterviewQuestions({
      role: session.role,
      techStack,
      seniority: inferSeniority(session.difficulty),
      difficulty: normalizeQuestionDifficulty(session.difficulty),
      type: normalizeQuestionType(session.interviewMode || session.sessionType),
      projects,
      count: session.questionCount,
    })

    return success(res, {
      message: 'Questions generated',
      questions,
    })
  } catch (err) {
    next(err)
  }
}

exports.updateSession = async (req, res, next) => {
  try {
    const { id } = req.params
    const { score, feedback, status } = req.body

    const updates = {}
    if (typeof score === 'number') updates.score = Math.min(Math.max(score, 0), 100)
    if (typeof feedback === 'string') updates.feedback = feedback.trim()
    if (typeof status === 'string') updates.status = status.trim()

    let session
    if (isDbConnected()) {
      session = await InterviewSession.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
    } else {
      const existing = memorySessions.find((item) => item.id === id)
      if (existing) {
        Object.assign(existing, updates, { updatedAt: new Date() })
        session = existing
      }
    }

    if (!session) {
      return error(res, 'Session not found', 404)
    }

    return success(res, { message: 'Session updated', session })
  } catch (err) {
    next(err)
  }
}
