const mongoose = require('mongoose')

const InterviewSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    candidateName: { type: String, required: true, trim: true },
    interviewerName: { type: String, trim: true, default: 'AI Coach' },
    sessionType: { type: String, trim: true, default: 'Technical' },
    role: { type: String, trim: true, default: 'Software Engineer' },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    interviewMode: {
      type: String,
      enum: ['Technical', 'HR', 'Behavioral', 'Coding', 'System Design', 'Mixed'],
      default: 'Technical',
    },
    durationMinutes: { type: Number, min: 5, max: 180, default: 30 },
    questionCount: { type: Number, min: 3, max: 20, default: 5 },
    aiVoice: { type: Boolean, default: false },
    videoMode: { type: Boolean, default: false },
    resumeUrl: { type: String, trim: true, default: '' },
    resumeSummary: { type: String, trim: true, default: '' },
    jobDescription: { type: String, trim: true, default: '' },
    scheduledAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'canceled'],
      default: 'scheduled',
    },
    score: { type: Number, min: 0, max: 100, default: 0 },
    feedback: { type: String, trim: true, default: '' },
    topics: [{ type: String, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

module.exports = mongoose.models.InterviewSession || mongoose.model('InterviewSession', InterviewSessionSchema)
