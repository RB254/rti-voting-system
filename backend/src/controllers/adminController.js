const Election = require("../models/Election");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");
const Vote = require("../models/Vote");
const Settings = require("../models/Settings");

// ─── ELECTION MANAGEMENT ────────────────────────────────────────────────────

const createElection = async (req, res, next) => {
  try {
    const { title, description, opensAt, closesAt, positions } = req.body;
    if (!title || !description || !opensAt || !closesAt) {
      res.status(400);
      throw new Error("title, description, opensAt, and closesAt are required");
    }

    const id = `el_${Date.now()}`;
    const election = await Election.create({
      id,
      title,
      description,
      status: "upcoming",
      opensAt,
      closesAt,
      positions: positions || [],
      createdBy: req.user._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: "Create Election",
      metadata: { electionId: id, title },
    });

    res.status(201).json({ success: true, message: "Election created successfully", data: election });
  } catch (error) {
    next(error);
  }
};

const updateElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndUpdate({ id }, req.body, { new: true, runValidators: true });
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Update Election",
      metadata: { electionId: id, updates: Object.keys(req.body) },
    });
    res.json({ success: true, message: "Election updated successfully", data: election });
  } catch (error) {
    next(error);
  }
};

const updateElectionStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ["upcoming", "active", "completed", "archived"];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    }
    const election = await Election.findOneAndUpdate({ id }, { status }, { new: true });
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: `Election Status Changed to ${status}`,
      metadata: { electionId: id, status },
    });
    res.json({ success: true, message: `Election status changed to ${status}`, data: election });
  } catch (error) {
    next(error);
  }
};

const deleteElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findOneAndDelete({ id });
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    // Also delete associated votes
    await Vote.deleteMany({ electionId: id });
    await AuditLog.create({
      actor: req.user._id,
      action: "Delete Election",
      metadata: { electionId: id, title: election.title },
    });
    res.json({ success: true, message: "Election removed", data: {} });
  } catch (error) {
    next(error);
  }
};

// ─── POSITION & CANDIDATE MANAGEMENT ────────────────────────────────────────

const addPosition = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    if (!title) {
      res.status(400);
      throw new Error("Position title is required");
    }
    const positionId = `pos_${Date.now()}`;
    const election = await Election.findOneAndUpdate(
      { id },
      { $push: { positions: { id: positionId, title, candidates: [] } } },
      { new: true }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Add Position",
      metadata: { electionId: id, positionId, title },
    });
    res.status(201).json({ success: true, message: "Position added", data: election });
  } catch (error) {
    next(error);
  }
};

const updatePosition = async (req, res, next) => {
  try {
    const { id, positionId } = req.params;
    const { title } = req.body;
    const election = await Election.findOneAndUpdate(
      { id, "positions.id": positionId },
      { $set: { "positions.$.title": title } },
      { new: true }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election or position not found");
    }
    res.json({ success: true, message: "Position updated", data: election });
  } catch (error) {
    next(error);
  }
};

const deletePosition = async (req, res, next) => {
  try {
    const { id, positionId } = req.params;
    const election = await Election.findOneAndUpdate(
      { id },
      { $pull: { positions: { id: positionId } } },
      { new: true }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Delete Position",
      metadata: { electionId: id, positionId },
    });
    res.json({ success: true, message: "Position removed", data: election });
  } catch (error) {
    next(error);
  }
};

const addCandidate = async (req, res, next) => {
  try {
    const { id, positionId } = req.params;
    const { name, manifesto, course } = req.body;
    if (!name || !manifesto || !course) {
      res.status(400);
      throw new Error("name, manifesto, and course are required");
    }

    const electionDoc = await Election.findOne({ id });
    if (!electionDoc) {
      res.status(404);
      throw new Error("Election not found");
    }

    const position = electionDoc.positions.find((p) => p.id === positionId);
    if (!position) {
      res.status(404);
      throw new Error("Position not found");
    }

    let maxCandidatesSetting = await Settings.findOne({ key: "maxCandidatesPerPosition" });
    const maxAllowed = maxCandidatesSetting ? Number(maxCandidatesSetting.value) : 10;

    if (position.candidates.length >= maxAllowed) {
      res.status(400);
      throw new Error(`Cannot add candidate. The maximum number of candidates allowed per position is ${maxAllowed}.`);
    }

    const candidateId = `cand_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const election = await Election.findOneAndUpdate(
      { id, "positions.id": positionId },
      {
        $push: {
          "positions.$.candidates": { id: candidateId, name, manifesto, course },
        },
      },
      { new: true }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election or position not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Add Candidate",
      metadata: { electionId: id, positionId, candidateId, name },
    });
    res.status(201).json({ success: true, message: "Candidate added", data: election });
  } catch (error) {
    next(error);
  }
};

const updateCandidate = async (req, res, next) => {
  try {
    const { id, positionId, candidateId } = req.params;
    const { name, manifesto, course } = req.body;
    const updateFields = {};
    if (name) updateFields["positions.$[pos].candidates.$[cand].name"] = name;
    if (manifesto) updateFields["positions.$[pos].candidates.$[cand].manifesto"] = manifesto;
    if (course) updateFields["positions.$[pos].candidates.$[cand].course"] = course;

    const election = await Election.findOneAndUpdate(
      { id },
      { $set: updateFields },
      {
        new: true,
        arrayFilters: [{ "pos.id": positionId }, { "cand.id": candidateId }],
      }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election, position, or candidate not found");
    }
    res.json({ success: true, message: "Candidate updated", data: election });
  } catch (error) {
    next(error);
  }
};

const deleteCandidate = async (req, res, next) => {
  try {
    const { id, positionId, candidateId } = req.params;
    const election = await Election.findOneAndUpdate(
      { id, "positions.id": positionId },
      { $pull: { "positions.$.candidates": { id: candidateId } } },
      { new: true }
    );
    if (!election) {
      res.status(404);
      throw new Error("Election or position not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Delete Candidate",
      metadata: { electionId: id, positionId, candidateId },
    });
    res.json({ success: true, message: "Candidate removed", data: election });
  } catch (error) {
    next(error);
  }
};

// ─── USER MANAGEMENT ────────────────────────────────────────────────────────

const getAuditLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const total = await AuditLog.countDocuments();
    const logs = await AuditLog.find({})
      .populate("actor", "name studentId role")
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { status, role, search, page = 1, limit = 100 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ["Pending Approval", "Active", "Suspended", "Blocked"];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    }
    const user = await User.findByIdAndUpdate(id, { status }, { new: true }).select("-passwordHash");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Update User Status",
      metadata: { targetUser: id, targetName: user.name, status },
    });
    res.json({ success: true, message: `User status updated to ${status}`, data: user });
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const validRoles = ["Super Admin", "Admin", "Election Manager", "Observer", "Voter", "student", "staff", "organization user"];
    if (!validRoles.includes(role)) {
      res.status(400);
      throw new Error(`Invalid role`);
    }
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-passwordHash");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Update User Role",
      metadata: { targetUser: id, targetName: user.name, role },
    });
    res.json({ success: true, message: `User role updated to ${role}`, data: user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) {
      res.status(400);
      throw new Error("You cannot delete your own account");
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await AuditLog.create({
      actor: req.user._id,
      action: "Delete User",
      metadata: { deletedUser: id, deletedName: user.name, deletedStudentId: user.studentId },
    });
    res.json({ success: true, message: "User deleted successfully", data: {} });
  } catch (error) {
    next(error);
  }
};

// ─── STATS & DASHBOARD ──────────────────────────────────────────────────────

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalElections,
      activeElections,
      completedElections,
      upcomingElections,
      totalUsers,
      activeUsers,
      pendingUsers,
      suspendedUsers,
      blockedUsers,
      totalVotes,
      recentLogs,
    ] = await Promise.all([
      Election.countDocuments(),
      Election.countDocuments({ status: "active" }),
      Election.countDocuments({ status: "completed" }),
      Election.countDocuments({ status: "upcoming" }),
      User.countDocuments(),
      User.countDocuments({ status: "Active" }),
      User.countDocuments({ status: "Pending Approval" }),
      User.countDocuments({ status: "Suspended" }),
      User.countDocuments({ status: "Blocked" }),
      Vote.countDocuments(),
      AuditLog.find({}).populate("actor", "name studentId").sort({ timestamp: -1 }).limit(10),
    ]);

    // Calculate turnout
    const turnoutPct = activeUsers > 0
      ? Math.round(((await User.countDocuments({ hasVotedIn: { $ne: [] } })) / activeUsers) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        elections: { total: totalElections, active: activeElections, completed: completedElections, upcoming: upcomingElections },
        users: { total: totalUsers, active: activeUsers, pending: pendingUsers, suspended: suspendedUsers, blocked: blockedUsers },
        votes: { total: totalVotes },
        turnout: turnoutPct,
        recentActivity: recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── REPORTS ────────────────────────────────────────────────────────────────

const getElectionReport = async (req, res, next) => {
  try {
    const { electionId } = req.params;
    const election = await Election.findOne({ id: electionId }).populate("createdBy", "name studentId");
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }

    const votes = await Vote.find({ electionId });
    const totalVotes = votes.length;

    // Build per-position per-candidate tallies with enriched data
    const positionResults = election.positions.map((pos) => {
      const posTallies = {};
      votes.filter((v) => v.positionId === pos.id).forEach((v) => {
        posTallies[v.candidateId] = (posTallies[v.candidateId] || 0) + 1;
      });
      const posTotal = Object.values(posTallies).reduce((a, b) => a + b, 0);

      const candidates = pos.candidates.map((c) => ({
        id: c.id,
        name: c.name,
        course: c.course,
        manifesto: c.manifesto,
        votes: posTallies[c.id] || 0,
        percentage: posTotal ? Math.round(((posTallies[c.id] || 0) / posTotal) * 100) : 0,
      }));
      candidates.sort((a, b) => b.votes - a.votes);
      const winner = candidates[0] || null;

      return {
        id: pos.id,
        title: pos.title,
        totalVotes: posTotal,
        candidates,
        winner,
      };
    });

    const approvedVoters = await User.countDocuments({ status: "Active" });
    const votersWhoVoted = await User.countDocuments({ hasVotedIn: electionId });
    const turnout = approvedVoters > 0 ? Math.round((votersWhoVoted / approvedVoters) * 100) : 0;

    const votersWhoVotedDocs = await User.find({ hasVotedIn: electionId });
    const maleVoters = votersWhoVotedDocs.filter((v) => v.gender === "Male").length;
    const femaleVoters = votersWhoVotedDocs.filter((v) => v.gender === "Female").length;
    const otherVoters = votersWhoVotedDocs.filter((v) => v.gender !== "Male" && v.gender !== "Female").length;

    await AuditLog.create({
      actor: req.user._id,
      action: "Generate Election Report",
      metadata: { electionId, title: election.title },
    });

    res.json({
      success: true,
      data: {
        election: {
          id: election.id,
          title: election.title,
          description: election.description,
          status: election.status,
          opensAt: election.opensAt,
          closesAt: election.closesAt,
          createdBy: election.createdBy,
          createdAt: election.createdAt,
        },
        statistics: {
          totalVotes,
          approvedVoters,
          votersWhoVoted,
          turnout,
          gender: {
            male: maleVoters,
            female: femaleVoters,
            other: otherVoters,
          }
        },
        positions: positionResults,
        generatedAt: new Date().toISOString(),
        generatedBy: { name: req.user.name, studentId: req.user.studentId },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUsersReport = async (req, res, next) => {
  try {
    const users = await User.find({}).select("-passwordHash").sort({ createdAt: -1 });
    const stats = {
      total: users.length,
      active: users.filter((u) => u.status === "Active").length,
      pending: users.filter((u) => u.status === "Pending Approval").length,
      suspended: users.filter((u) => u.status === "Suspended").length,
      blocked: users.filter((u) => u.status === "Blocked").length,
      gender: {
        male: users.filter((u) => u.gender === "Male").length,
        female: users.filter((u) => u.gender === "Female").length,
        other: users.filter((u) => u.gender !== "Male" && u.gender !== "Female").length,
      }
    };

    await AuditLog.create({
      actor: req.user._id,
      action: "Generate Users Report",
      metadata: { totalUsers: users.length },
    });

    res.json({
      success: true,
      data: { users, stats, generatedAt: new Date().toISOString(), generatedBy: { name: req.user.name } },
    });
  } catch (error) {
    next(error);
  }
};

const getSettings = async (req, res, next) => {
  try {
    let maxCandidates = await Settings.findOne({ key: "maxCandidatesPerPosition" });
    if (!maxCandidates) {
      maxCandidates = await Settings.create({ key: "maxCandidatesPerPosition", value: 10 });
    }
    res.json({
      success: true,
      data: {
        maxCandidatesPerPosition: Number(maxCandidates.value)
      }
    });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const { maxCandidatesPerPosition } = req.body;
    if (maxCandidatesPerPosition === undefined || isNaN(Number(maxCandidatesPerPosition))) {
      res.status(400);
      throw new Error("Invalid maximum candidates value");
    }
    let maxCandidates = await Settings.findOne({ key: "maxCandidatesPerPosition" });
    if (!maxCandidates) {
      maxCandidates = await Settings.create({ key: "maxCandidatesPerPosition", value: Number(maxCandidatesPerPosition) });
    } else {
      maxCandidates.value = Number(maxCandidatesPerPosition);
      await maxCandidates.save();
    }
    
    await AuditLog.create({
      actor: req.user._id,
      action: "Update System Settings",
      metadata: { maxCandidatesPerPosition: Number(maxCandidatesPerPosition) },
    }).catch(() => {});

    res.json({
      success: true,
      message: "Settings updated successfully",
      data: {
        maxCandidatesPerPosition: Number(maxCandidates.value)
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createElection,
  updateElection,
  updateElectionStatus,
  deleteElection,
  addPosition,
  updatePosition,
  deletePosition,
  addCandidate,
  updateCandidate,
  deleteCandidate,
  getAuditLogs,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getDashboardStats,
  getElectionReport,
  getUsersReport,
  getSettings,
  updateSettings,
};
