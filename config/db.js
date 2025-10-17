const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MongoDB connection string not found in env (MONGODB or MONGODB_URI)');
  }
  try {
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || 'blog_app'
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    // Throw error instead of exiting so test runners can handle setup/teardown
    throw err;
  }
}

module.exports = connectDB;