const Election = require("../models/Election");

const getActiveElections = async (req, res) => {
  try {
    const elections = await Election.find({ status: "active" });
    res.json(elections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllElections = async (req, res) => {
  try {
    const elections = await Election.find({});
    res.json(elections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getElectionById = async (req, res) => {
  try {
    const election = await Election.findOne({ id: req.params.id });
    if (election) {
      res.json(election);
    } else {
      res.status(404).json({ message: "Election not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getActiveElections, getAllElections, getElectionById };
