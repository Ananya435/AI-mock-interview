const cloudinary = require('../config/cloudinary');
const DemoItem = require('../models/DemoItem');
const { success, error } = require('../utils/apiResponse');
const { verifySmtpConnection } = require('../utils/mailer');

exports.healthCheck = (req, res) => {
  return success(res, { message: 'Backend server is healthy' });
};

exports.testConnection = (req, res) => {
  return success(res, { message: 'Frontend and backend are connected' });
};

exports.mongoStatus = async (req, res, next) => {
  try {
    const count = await DemoItem.countDocuments();
    return success(res, {
      message: 'MongoDB connection verified',
      demoItemCount: count,
    });
  } catch (err) {
    next(err);
  }
};

exports.cloudinaryStatus = async (req, res, next) => {
  try {
    const config = cloudinary.config();
    if (!config.cloud_name) {
      throw new Error('Cloudinary does not have a configured cloud name');
    }

    const ping = await cloudinary.api.ping();

    return success(res, {
      message: 'Cloudinary connection verified',
      cloudName: config.cloud_name,
      status: ping.status,
    });
  } catch (err) {
    next(err);
  }
};

exports.smtpStatus = async (req, res, next) => {
  try {
    const config = await verifySmtpConnection();

    return success(res, {
      message: 'SMTP connection verified',
      host: config.host,
      port: config.port,
      secure: config.secure,
      from: config.from,
    });
  } catch (err) {
    next(err);
  }
};
