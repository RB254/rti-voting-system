const Election = require("../models/Election");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");

const createElection = async (req, res) => {
  try {
    const { title, description, opensAt, closesAt, positions } = req.body;
    
    const id = `el_${Date.now()}`;
    
    const election = await Election.create({
      id,
      title,
      description,
      status: "upcoming",
      opensAt,
      closesAt,
      positions,
      createdBy: req.user._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: "Create Election",
      metadata: { electionId: id }
    });

    res.status(201).json(election);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateElection = async (req, res) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndUpdate({ id }, req.body, { new: true });
    
    if (election) {
      await AuditLog.create({
        actor: req.user._id,
        action: "Update Election",
        metadata: { electionId: id, updates: req.body }
      });
      res.json(election);
    } else {
      res.status(404).json({ message: "Election not found" });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteElection = async (req, res) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndDelete({ id });
    
    if (election) {
      await AuditLog.create({
        actor: req.user._id,
        action: "Delete Election",
        metadata: { electionId: id }
      });
      res.json({ message: "Election removed" });
    } else {
      res.status(404).json({ message: "Election not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({}).populate("actor", "name studentId").sort({ timestamp: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-passwordHash");
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createElection, updateElection, deleteElection, getAuditLogs, getStudents };
