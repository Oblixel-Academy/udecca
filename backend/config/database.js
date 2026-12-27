const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function connectDB() {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      dbName: process.env.MONGODB_DB || 'udecca',
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000
    });

    console.log(`\nâœ… MongoDB Connected: ${conn.connection.host}`);
    console.log(`ðŸ“š Database: ${conn.connection.db.databaseName}`);
    console.log(`ðŸ“Š Collections: ${Object.keys(conn.connection.collections).length} loaded\n`);

    mongoose.connection.on('error', (err) => {
      console.error('âŒ MongoDB error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('âš ï¸ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('âœ… MongoDB reconnected');
    });

    return conn;
  } catch (error) {
    console.error('âŒ MongoDB connection failed:', error.message);
    return null;
  }
}

module.exports = connectDB;

