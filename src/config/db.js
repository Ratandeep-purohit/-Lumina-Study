const mongoose = require('mongoose');

async function connectDb(uri) {
  try {
    // Use recommended options for Mongoose 9
    await mongoose.connect(uri);
    return mongoose.connection;
  } catch (err) {
    // Let the caller decide how to handle connection errors
    throw err;
  }
}

module.exports = { connectDb };

