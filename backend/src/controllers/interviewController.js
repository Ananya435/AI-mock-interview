const Interview = require('../models/Interview');
const Question = require('../models/Question');
const { generateInterviewQuestions, generateAnswerFeedback } = require('../utils/aiService');
const { success, error } = require('../utils/apiResponse');

const normalizeTechnologies = (technologies) => {
  if (Array.isArray(technologies)) {
    return technologies.map((technology) => String(technology).trim()).filter(Boolean);
  }

  if (!technologies) return [];

  return String(technologies)
    .split(',')
    .map((technology) => technology.trim())
    .filter(Boolean);
};

const findInterview = async (id) => {
  const interview = await Interview.findById(id);
  if (!interview) {
    const notFound = new Error('Interview not found');
    notFound.status = 404;
    throw notFound;
  }
  return interview;
};

exports.createInterview = async (req, res, next) => {
  try {
    const payload = {
      userName: req.body.userName,
      email: req.body.email,
      role: req.body.role,
      experience: req.body.experience,
      technologies: normalizeTechnologies(req.body.technologies),
      difficulty: req.body.difficulty || 'Medium',
      interviewType: req.body.interviewType || 'Technical',
      resumeUrl: req.body.resumeUrl || '',
    };

    const interview = await Interview.create(payload);

    return success(
      res,
      {
        message: 'Interview created successfully',
        data: interview,
      },
      201
    );
  } catch (err) {
    next(err);
  }
};

exports.generateQuestions = async (req, res, next) => {
  try {
    const interview = await findInterview(req.params.id);

    const questions = await generateInterviewQuestions({
      role: interview.role,
      experience: interview.experience,
      technologies: interview.technologies,
      difficulty: interview.difficulty,
    });

    const savedQuestions = await Question.insertMany(
      questions.map((question) => ({
        interviewId: interview._id,
        question,
      }))
    );

    return success(res, {
      message: 'Questions generated successfully',
      data: {
        questions: savedQuestions,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.saveAnswer = async (req, res, next) => {
  try {
    await findInterview(req.params.id);

    const { question, answer } = req.body;
    if (!question || !answer) {
      return error(res, 'Question and answer are required', 400);
    }

    const savedAnswer = await Question.create({
      interviewId: req.params.id,
      question,
      answer,
    });

    return success(
      res,
      {
        message: 'Answer saved successfully',
        data: savedAnswer,
      },
      201
    );
  } catch (err) {
    next(err);
  }
};

exports.generateFeedback = async (req, res, next) => {
  try {
    await findInterview(req.params.id);

    const { question, answer, questionId } = req.body;
    if (!question || !answer) {
      return error(res, 'Question and answer are required', 400);
    }

    const feedbackResult = await generateAnswerFeedback({ question, answer });

    let savedQuestion;
    if (questionId) {
      savedQuestion = await Question.findOneAndUpdate(
        { _id: questionId, interviewId: req.params.id },
        {
          question,
          answer,
          feedback: feedbackResult.feedback,
          score: feedbackResult.score,
        },
        { new: true, runValidators: true }
      );
    }

    if (!savedQuestion) {
      savedQuestion = await Question.create({
        interviewId: req.params.id,
        question,
        answer,
        feedback: feedbackResult.feedback,
        score: feedbackResult.score,
      });
    }

    return success(res, {
      message: 'Feedback generated successfully',
      data: {
        feedback: savedQuestion.feedback,
        score: savedQuestion.score,
        question: savedQuestion,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find().sort({ createdAt: -1 });

    return success(res, {
      message: 'Interviews fetched successfully',
      data: interviews,
    });
  } catch (err) {
    next(err);
  }
};

exports.getInterviewById = async (req, res, next) => {
  try {
    const interview = await findInterview(req.params.id);
    const questions = await Question.find({ interviewId: interview._id }).sort({ createdAt: 1 });

    return success(res, {
      message: 'Interview fetched successfully',
      data: {
        interview,
        questions,
      },
    });
  } catch (err) {
    next(err);
  }
};
