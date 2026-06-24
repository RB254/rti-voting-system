const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  manifesto: { type: String, required: true },
  course: { type: String, required: true },
});

const positionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  candidates: [candidateSchema],
});

const electionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ["upcoming", "active", "completed", "results pending", "results published", "archived"],
    default: "upcoming",
  },
  opensAt: { type: String, required: true },
  closesAt: { type: String, required: true },
  positions: [positionSchema],
  organization: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("Election", electionSchema);
