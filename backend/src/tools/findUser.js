require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node findUser.js <email>');
    process.exit(2);
  }

  await connectDB();
  try {
    const user = await User.findOne({ email }).lean();
    if (!user) {
      console.log('NOT_FOUND');
      process.exit(0);
    }
    console.log(JSON.stringify(user, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('ERROR', err.message);
    process.exit(1);
  }
}

main();
