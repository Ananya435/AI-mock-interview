const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const normalizeText = (text) =>
  String(text || '')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const extractResumeText = async (file) => {
  if (!file) {
    const error = new Error('Resume file is required');
    error.status = 400;
    throw error;
  }

  const extension = path.extname(file.originalname || '').toLowerCase();

  if (file.mimetype === 'application/pdf' || extension === '.pdf') {
    const result = await pdfParse(file.buffer);
    return normalizeText(result.text);
  }

  if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    extension === '.docx'
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return normalizeText(result.value);
  }

  const error = new Error('Resume text extraction supports PDF and DOCX files');
  error.status = 400;
  throw error;
};

module.exports = {
  extractResumeText,
};
