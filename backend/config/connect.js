const mongoose = require("mongoose");

const connectionOfDb = async () => {
  const mongoUri = process.env.MONGO_DB || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MongoDB connection string is missing. Set MONGO_DB or MONGO_URI.");
  }

  try {
    await mongoose.connect(mongoUri, {
      dbName: 'video-course-application',
    });
    console.log("Connected to MongoDB");
  } catch (err) {
    throw new Error(`Could not connect to MongoDB: ${err.message || err}`);
  }
};

module.exports = connectionOfDb;
