const mongoose = require('mongoose');
const dns = require('dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const normalizeMongoUri = (uri) => {
  let normalized = uri;

  if (!/authSource=/i.test(normalized)) {
    normalized += normalized.includes('?') ? '&authSource=admin' : '?authSource=admin';
  }
  if (!/retryWrites=/i.test(normalized)) {
    normalized += normalized.includes('?') ? '&retryWrites=true' : '?retryWrites=true';
  }
  if (!/w=/i.test(normalized)) {
    normalized += normalized.includes('?') ? '&w=majority' : '?w=majority';
  }

  return normalized;
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in .env');
  }

  const connectUri = normalizeMongoUri(uri);

  try {
    const redactedUri = connectUri.replace(/:[^:@]+@/, ':****@');
    console.log('Connecting to MongoDB:', redactedUri);

    await mongoose.connect(connectUri, {
      serverSelectionTimeoutMS: 20000,
      connectTimeoutMS: 20000,
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.warn('Continuing without MongoDB. Auth registration will use an in-memory fallback until the database becomes available.');
  }
};

module.exports = connectDB;
