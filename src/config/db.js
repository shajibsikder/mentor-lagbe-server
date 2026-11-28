const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI from environment,
 * or fall back to an in-memory MongoDB instance in local development.
 */
async function connectDB() {
  try {
    let uri = process.env.MONGODB_URI;

    if (!uri || uri.includes('<username>')) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('MONGODB_URI must be set in production');
      }
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log('No MONGODB_URI provided — running with local in-memory MongoDB for dev testing');
    }

    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return Boolean(memoryServer);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

module.exports = { connectDB };
