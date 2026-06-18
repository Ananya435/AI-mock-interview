const mongoose = require('mongoose')

const SavedQuestionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  isBookmarked: { type: Boolean, default: false },
  needsPractice: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },
  savedAt: { type: Date, default: Date.now },
}, { timestamps: true })

SavedQuestionSchema.index({ userId: 1, questionId: 1 }, { unique: true })
SavedQuestionSchema.index({ userId: 1, isBookmarked: 1, needsPractice: 1, isCompleted: 1 })

module.exports = mongoose.models.SavedQuestion || mongoose.model('SavedQuestion', SavedQuestionSchema)
