const path = require('path');
const cloudinary = require('../config/cloudinary');

const uploadBufferToCloudinary = (file, folder = 'ai-mock-interviews/resumes') => {
  if (!file) {
    const error = new Error('Resume file is required');
    error.status = 400;
    throw error;
  }

  const extension = path.extname(file.originalname || '').replace('.', '');
  const publicId = `${Date.now()}-${path.basename(file.originalname || 'resume', path.extname(file.originalname || ''))}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'auto',
        format: extension || undefined,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

module.exports = {
  uploadBufferToCloudinary,
};
