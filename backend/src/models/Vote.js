const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema({
  electionId: { type: String, required: true },
  positionId: { type: String, required: true },
  candidateId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Vote", voteSchema);
