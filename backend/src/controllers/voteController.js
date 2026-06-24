const Election = require("../models/Election");
const Vote = require("../models/Vote");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

const castBallot = async (req, res, next) => {
  const { electionId, selections } = req.body;
  const userId = req.user._id;

  if (!electionId || !selections || typeof selections !== "object") {
    res.status(400);
    return next(new Error("electionId and selections are required"));
  }

  try {
    // No mongoose session/transaction — works in both online and offline fallback mode
    const election = await Election.findOne({ id: electionId });
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    if (election.status !== "active") {
      res.status(400);
      throw new Error("This election is not currently active. Voting is closed.");
    }

    const now = new Date();
    if (new Date(election.opensAt) > now) {
      res.status(400);
      throw new Error("Voting has not started yet for this election.");
    }
    if (new Date(election.closesAt) < now) {
      res.status(400);
      throw new Error("Voting has closed for this election.");
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(401);
      throw new Error("User not found");
    }
    if (user.status !== "Active") {
      res.status(403);
      throw new Error("Your account must be active to vote.");
    }
    // Organization election access validation
    if (election.organization && election.organization.trim() !== "") {
      const isAdmin = ["Super Admin", "Admin", "Election Manager"].includes(user.role);
      if (!isAdmin && user.organization !== election.organization) {
        res.status(403);
        throw new Error(`Access Denied. Only members of "${election.organization}" can vote in this election.`);
      }
    }
    if (user.hasVotedIn && user.hasVotedIn.includes(electionId)) {
      res.status(400);
      throw new Error("You have already cast your ballot in this election. Each voter may only vote once.");
    }

    if (election.positions.length === 0) {
      res.status(400);
      throw new Error("This election has no positions configured.");
    }

    const voteRecords = [];
    for (const position of election.positions) {
      const candidateId = selections[position.id];
      if (!candidateId) {
        res.status(400);
        throw new Error(`Please select a candidate for position: ${position.title}`);
      }
      const candidateExists = position.candidates.some((c) => c.id === candidateId);
      if (!candidateExists) {
        res.status(400);
        throw new Error(`Invalid candidate selection for position: ${position.title}`);
      }
      voteRecords.push({ electionId, positionId: position.id, candidateId });
    }

    // Insert votes one by one (compatible with offline mock DB)
    const insertedVotes = [];
    for (const record of voteRecords) {
      const v = await Vote.create(record);
      insertedVotes.push(v);
    }

    // Mark user as having voted — update in store
    if (!user.hasVotedIn) user.hasVotedIn = [];
    user.hasVotedIn.push(electionId);
    await user.save();

    // Audit log (non-blocking)
    AuditLog.create({
      actor: userId,
      action: "Vote Cast",
      metadata: { electionId, electionTitle: election.title, positionsVoted: voteRecords.length },
    }).catch(() => {});

    const results = insertedVotes.map((v) => ({
      id: v._id ? v._id.toString() : String(Date.now()),
      electionId: v.electionId,
      positionId: v.positionId,
      candidateId: v.candidateId,
      timestamp: v.createdAt || new Date().toISOString(),
    }));

    res.status(201).json({
      success: true,
      message: "Your ballot has been cast successfully. Thank you for voting!",
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

const getResults = async (req, res, next) => {
  try {
    const { electionId } = req.params;
    const votes = await Vote.find({ electionId });

    const results = {};
    for (const v of votes) {
      if (!results[v.positionId]) results[v.positionId] = {};
      if (!results[v.positionId][v.candidateId]) results[v.positionId][v.candidateId] = 0;
      results[v.positionId][v.candidateId]++;
    }

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

module.exports = { castBallot, getResults };
