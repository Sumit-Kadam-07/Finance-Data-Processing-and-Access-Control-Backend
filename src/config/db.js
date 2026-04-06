const mongoose = require('mongoose');
const dns = require('dns');

// Force Node.js DNS lookups to use a public resolver for SRV records when local DNS fails.
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('Missing MONGODB_URI in .env. Add it before starting the server.');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
