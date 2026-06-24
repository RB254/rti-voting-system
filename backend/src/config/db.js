const mongoose = require("mongoose");
const { enableOfflineDb } = require("./offlineDb");

// Pre-load all models so they register with mongoose before we hook them
require("../models/User");
require("../models/Election");
require("../models/Vote");
require("../models/AuditLog");
require("../models/Department");
require("../models/Notification");
require("../models/Organization");
require("../models/Report");
require("../models/Settings");

const connectDB = async () => {
  const dbUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!dbUri) {
    console.error("Database connection error: MONGO_URI / MONGODB_URI environment variable is missing.");
    console.log("Activating Local JSON File Fallback DB...");
    enableOfflineDb();
    return;
  }

  try {
    console.log("Connecting to MongoDB Atlas...");
    const conn = await mongoose.connect(dbUri, {
      serverSelectionTimeoutMS: 8000, // Timeout after 8 seconds of latency
      socketTimeoutMS: 45000,         // Close sockets after 45 seconds of inactivity
      heartbeatFrequencyMS: 10000,    // Send heartbeats every 10 seconds
      family: 4                       // Force IPv4 to avoid local DNS delays
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Failure: ${error.message}`);
    console.log("Activating Local JSON File Fallback DB...");
    enableOfflineDb();
  }
};

module.exports = connectDB;

