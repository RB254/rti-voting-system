const mongoose = require("mongoose");
const Election = require("../models/Election");
const Vote = require("../models/Vote");
const User = require("../models/User");

const castBallot = async (req, res, next) => {
  const { electionId, selections } = req.body;
  const userId = req.user._id;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const election = await Election.findOne({ id: electionId }).session(session);
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }
    if (election.status !== "active") {
      res.status(400);
      throw new Error("Election is not active");
    }

    const user = await User.findById(userId).session(session);
    if (user.hasVotedIn.includes(electionId)) {
      res.status(400);
      throw new Error("User has already voted in this election");
    }

    const voteRecords = [];
    for (const position of election.positions) {
      const candidateId = selections[position.id];
      if (!candidateId) {
        res.status(400);
        throw new Error(`No selection for position ${position.title}`);
      }
      voteRecords.push({
        electionId,
        positionId: position.id,
        candidateId,
      });
    }

    const insertedVotes = await Vote.insertMany(voteRecords, { session });

    user.hasVotedIn.push(electionId);
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    const results = insertedVotes.map(v => ({
      id: v._id.toString(),
      electionId: v.electionId,
      positionId: v.positionId,
      candidateId: v.candidateId,
      timestamp: v.timestamp.toISOString()
    }));

    res.status(201).json({ success: true, message: "Ballot cast successfully", data: results });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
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
