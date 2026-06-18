const multer = require('multer');

const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value already exists';
  }

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File size must be less than 5MB' : err.message;
  }

  if (message.toLowerCase().includes('openai') || message.toLowerCase().includes('gemini')) {
    statusCode = statusCode === 500 ? 502 : statusCode;
    message = 'AI service error. Please try again.';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
