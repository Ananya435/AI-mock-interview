const mongoose = require('mongoose')

const QuestionSchema = new mongoose.Schema({
  questionText: { type: String, required: true, trim: true },
  topic: { type: String, required: true, trim: true },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral'],
    required: true,
  },
  company: {
    type: String,
    enum: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Netflix', 'Startup', 'General'],
    default: 'General',
  },
  hints: [{ type: String, trim: true }],
  modelAnswer: { type: String, required: true, trim: true },
  tags: [{ type: String, trim: true }],
  isFeatured: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: false } })

QuestionSchema.index({ topic: 1, difficulty: 1, type: 1, company: 1 })
QuestionSchema.index({ questionText: 'text', topic: 'text', tags: 'text', company: 'text' })

module.exports = mongoose.models.Question || mongoose.model('Question', QuestionSchema)
