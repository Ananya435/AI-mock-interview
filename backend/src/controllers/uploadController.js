const { uploadBufferToCloudinary } = require('../utils/cloudinaryUpload');
const { extractResumeText } = require('../utils/resumeTextExtractor');
const { parseResumeText } = require('../utils/aiService');
const { success } = require('../utils/apiResponse');

exports.uploadResume = async (req, res, next) => {
  try {
    const resumeText = await extractResumeText(req.file);
    const parsedResume = await parseResumeText(resumeText);
    const uploadResult = await uploadBufferToCloudinary(req.file);

    return success(
      res,
      {
        message: 'Resume uploaded and parsed successfully',
        data: {
          resumeUrl: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          originalName: req.file.originalname,
          resumeText,
          parsedResume,
        },
      },
      201
    );
  } catch (err) {
    next(err);
  }
};
