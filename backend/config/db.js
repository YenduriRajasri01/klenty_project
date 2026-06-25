const mongoose = require('mongoose');

let useInMemory = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('⚠️ No MONGODB_URI found in environment. Falling back to IN-MEMORY database.');
    useInMemory = true;
    return;
  }

  try {
    // Set connection timeout to 3 seconds so the app falls back quickly if MongoDB isn't running
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('🚀 Connected to MongoDB successfully.');
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    console.warn('⚠️ Falling back to IN-MEMORY database.');
    useInMemory = true;
  }
}

function isInMemory() {
  return useInMemory;
}

module.exports = {
  connectDB,
  isInMemory
};
