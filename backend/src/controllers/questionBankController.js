const mongoose = require('mongoose')
const Question = require('../models/Question')
const SavedQuestion = require('../models/SavedQuestion')
const { success, error } = require('../utils/apiResponse')

const allowedDifficulties = ['easy', 'medium', 'hard']
const allowedTypes = ['technical', 'behavioral']
const allowedCompanies = ['Google', 'Amazon', 'Microsoft', 'Meta', 'Netflix', 'Startup', 'General']

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const getUserId = (req) => req.user?._id || req.user?.id

const buildQuestionFilter = (query = {}) => {
  const filter = {}
  const topic = String(query.topic || '').trim()
  const difficulty = String(query.difficulty || '').trim().toLowerCase()
  const type = String(query.type || '').trim().toLowerCase()
  const company = String(query.company || '').trim()
  const search = String(query.search || '').trim()

  if (topic) filter.topic = new RegExp(`^${escapeRegex(topic)}$`, 'i')
  if (allowedDifficulties.includes(difficulty)) filter.difficulty = difficulty
  if (allowedTypes.includes(type)) filter.type = type
  if (allowedCompanies.includes(company)) filter.company = company
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i')
    filter.$or = [
      { questionText: regex },
      { topic: regex },
      { company: regex },
      { tags: regex },
      { modelAnswer: regex },
    ]
  }

  return filter
}

const normalizePagination = (query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50)
  const skip = (page - 1) * limit
  return { page, limit, skip }
}

const attachSavedState = async (questions, userId) => {
  const list = questions.map((question) => question.toObject ? question.toObject() : question)
  if (!userId || list.length === 0) return list

  const questionIds = list.map((question) => question._id)
  const savedRows = await SavedQuestion.find({ userId, questionId: { $in: questionIds } }).lean()
  const savedByQuestion = new Map(savedRows.map((row) => [String(row.questionId), row]))

  return list.map((question) => {
    const saved = savedByQuestion.get(String(question._id))
    return {
      ...question,
      savedState: {
        isBookmarked: Boolean(saved?.isBookmarked),
        needsPractice: Boolean(saved?.needsPractice),
        isCompleted: Boolean(saved?.isCompleted),
      },
    }
  })
}

const upsertSavedQuestion = async ({ userId, questionId, updates }) => {
  if (!mongoose.Types.ObjectId.isValid(questionId)) return null

  const question = await Question.findById(questionId)
  if (!question) return null

  return SavedQuestion.findOneAndUpdate(
    { userId, questionId },
    { $set: updates, $setOnInsert: { savedAt: new Date() } },
    { new: true, upsert: true, runValidators: true }
  )
}

exports.getQuestions = async (req, res, next) => {
  try {
    const filter = buildQuestionFilter(req.query)
    const { page, limit, skip } = normalizePagination(req.query)

    const [questions, total] = await Promise.all([
      Question.find(filter).sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(limit),
      Question.countDocuments(filter),
    ])

    const questionsWithState = await attachSavedState(questions, getUserId(req))

    return success(res, {
      questions: questionsWithState,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    })
  } catch (err) {
    next(err)
  }
}

exports.getDailyChallenge = async (req, res, next) => {
  try {
    const userId = getUserId(req)
    const featuredQuestions = await Question.find({ isFeatured: true }).sort({ createdAt: 1 })
    const fallbackQuestions = featuredQuestions.length
      ? featuredQuestions
      : await Question.find().sort({ createdAt: 1 })

    if (!fallbackQuestions.length) {
      return error(res, 'No questions available for daily challenge', 404)
    }

    const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % fallbackQuestions.length
    const question = fallbackQuestions[dayIndex]
    const [questionWithState] = await attachSavedState([question], userId)

    return success(res, { question: questionWithState })
  } catch (err) {
    next(err)
  }
}

exports.getQuestion = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid question id', 400)

    const question = await Question.findById(id)
    if (!question) return error(res, 'Question not found', 404)

    const [questionWithState] = await attachSavedState([question], getUserId(req))
    return success(res, { question: questionWithState })
  } catch (err) {
    next(err)
  }
}

exports.saveQuestion = async (req, res, next) => {
  try {
    const userId = getUserId(req)
    const { questionId, isBookmarked } = req.body
    const saved = await upsertSavedQuestion({
      userId,
      questionId,
      updates: { isBookmarked: Boolean(isBookmarked) },
    })

    if (!saved) return error(res, 'Question not found', 404)
    return success(res, { message: Boolean(isBookmarked) ? 'Question bookmarked' : 'Bookmark removed', savedQuestion: saved })
  } catch (err) {
    next(err)
  }
}

exports.markPractice = async (req, res, next) => {
  try {
    const userId = getUserId(req)
    const { questionId, needsPractice } = req.body
    const saved = await upsertSavedQuestion({
      userId,
      questionId,
      updates: { needsPractice: Boolean(needsPractice) },
    })

    if (!saved) return error(res, 'Question not found', 404)
    return success(res, { message: Boolean(needsPractice) ? 'Added to practice list' : 'Removed from practice list', savedQuestion: saved })
  } catch (err) {
    next(err)
  }
}

exports.completeQuestion = async (req, res, next) => {
  try {
    const userId = getUserId(req)
    const { questionId, isCompleted = true } = req.body
    const saved = await upsertSavedQuestion({
      userId,
      questionId,
      updates: { isCompleted: Boolean(isCompleted), needsPractice: false },
    })

    if (!saved) return error(res, 'Question not found', 404)
    return success(res, { message: 'Question completion updated', savedQuestion: saved })
  } catch (err) {
    next(err)
  }
}

const getSavedQuestionList = async ({ req, res, next, savedFilter }) => {
  try {
    const userId = getUserId(req)
    const questionFilter = buildQuestionFilter(req.query)
    const { page, limit, skip } = normalizePagination(req.query)

    const savedRows = await SavedQuestion.find({ userId, ...savedFilter })
      .populate({ path: 'questionId', match: questionFilter })
      .sort({ updatedAt: -1 })

    const matchedQuestions = savedRows
      .filter((row) => row.questionId)
      .map((row) => ({
        ...row.questionId.toObject(),
        savedState: {
          isBookmarked: Boolean(row.isBookmarked),
          needsPractice: Boolean(row.needsPractice),
          isCompleted: Boolean(row.isCompleted),
        },
        savedAt: row.savedAt,
      }))

    return success(res, {
      questions: matchedQuestions.slice(skip, skip + limit),
      pagination: {
        page,
        limit,
        total: matchedQuestions.length,
        pages: Math.ceil(matchedQuestions.length / limit) || 1,
      },
    })
  } catch (err) {
    next(err)
  }
}

exports.getSavedQuestions = (req, res, next) => getSavedQuestionList({
  req,
  res,
  next,
  savedFilter: { isBookmarked: true },
})

exports.getPracticeList = (req, res, next) => getSavedQuestionList({
  req,
  res,
  next,
  savedFilter: { needsPractice: true },
})
