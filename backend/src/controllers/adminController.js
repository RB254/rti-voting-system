const Election = require("../models/Election");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");

const createElection = async (req, res, next) => {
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

    res.status(201).json({ success: true, message: "Election created successfully", data: election });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

const updateElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndUpdate({ id }, req.body, { new: true });
    
    if (election) {
      await AuditLog.create({
        actor: req.user._id,
        action: "Update Election",
        metadata: { electionId: id, updates: req.body }
      });
      res.json({ success: true, message: "Election updated successfully", data: election });
    } else {
      res.status(404);
      throw new Error("Election not found");
    }
  } catch (error) {
    res.status(400);
    next(error);
  }
};

const deleteElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndDelete({ id });
    
    if (election) {
      await AuditLog.create({
        actor: req.user._id,
        action: "Delete Election",
        metadata: { electionId: id }
      });
      res.json({ success: true, message: "Election removed", data: {} });
    } else {
      res.status(404);
      throw new Error("Election not found");
    }
  } catch (error) {
    res.status(500);
    next(error);
  }
};

const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({}).populate("actor", "name studentId").sort({ timestamp: -1 });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500);
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select("-passwordHash");
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500);
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["Pending Approval", "Active", "Suspended"].includes(status)) {
      res.status(400);
      throw new Error("Invalid status");
    }
    const user = await User.findByIdAndUpdate(id, { status }, { new: true }).select("-passwordHash");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await AuditLog.create({ actor: req.user._id, action: "Update User Status", metadata: { targetUser: id, status } });
    res.json({ success: true, message: `User status updated to ${status}`, data: user });
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-passwordHash");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await AuditLog.create({ actor: req.user._id, action: "Update User Role", metadata: { targetUser: id, role } });
    res.json({ success: true, message: `User role updated to ${role}`, data: user });
  } catch (error) {
    next(error);
  }
};

module.exports = { createElection, updateElection, deleteElection, getAuditLogs, getAllUsers, updateUserStatus, updateUserRole };
