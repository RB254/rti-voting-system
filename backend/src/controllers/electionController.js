const Election = require("../models/Election");

const getActiveElections = async (req, res, next) => {
  try {
    const elections = await Election.find({ status: "active" });
    res.json({ success: true, data: elections });
  } catch (error) {
    next(error);
  }
};

const getAllElections = async (req, res, next) => {
  try {
    const elections = await Election.find({});
    res.json({ success: true, data: elections });
  } catch (error) {
    next(error);
  }
};

const getElectionById = async (req, res, next) => {
  try {
    const election = await Election.findOne({ id: req.params.id });
    if (election) {
      res.json({ success: true, data: election });
    } else {
      res.status(404);
      throw new Error("Election not found");
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getActiveElections, getAllElections, getElectionById };
