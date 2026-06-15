const mongoose = require("mongoose");
const Election = require("../models/Election");
const Vote = require("../models/Vote");
const User = require("../models/User");

const castBallot = async (req, res) => {
  const { electionId, selections } = req.body;
  const userId = req.user._id;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const election = await Election.findOne({ id: electionId }).session(session);
    if (!election) {
      throw new Error("Election not found");
    }
    if (election.status !== "active") {
      throw new Error("Election is not active");
    }

    const user = await User.findById(userId).session(session);
    if (user.hasVotedIn.includes(electionId)) {
      throw new Error("User has already voted in this election");
    }

    const voteRecords = [];
    for (const position of election.positions) {
      const candidateId = selections[position.id];
      if (!candidateId) {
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

    res.status(201).json(results);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: error.message });
  }
};

const getResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const votes = await Vote.find({ electionId });

    const results = {};
    for (const v of votes) {
      if (!results[v.positionId]) results[v.positionId] = {};
      if (!results[v.positionId][v.candidateId]) results[v.positionId][v.candidateId] = 0;
      results[v.positionId][v.candidateId]++;
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { castBallot, getResults };
