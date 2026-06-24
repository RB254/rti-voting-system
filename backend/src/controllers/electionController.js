const Election = require("../models/Election");

const getActiveElections = async (req, res, next) => {
  try {
    const user = req.user;
    let query = { status: "active" };

    const isAdmin = user && user.role && ["Super Admin", "Admin", "Election Manager"].includes(user.role);
    if (!isAdmin) {
      const userOrg = user ? user.organization : "";
      query = {
        status: "active",
        $or: [
          { organization: { $exists: false } },
          { organization: "" },
          { organization: userOrg }
        ]
      };
    }

    const elections = await Election.find(query).sort({ opensAt: 1 });
    res.json({ success: true, data: elections });
  } catch (error) {
    next(error);
  }
};

const getAllElections = async (req, res, next) => {
  try {
    const user = req.user;
    const { status } = req.query;
    let query = status ? { status } : {};

    const isAdmin = user && user.role && ["Super Admin", "Admin", "Election Manager"].includes(user.role);
    if (!isAdmin) {
      const userOrg = user ? user.organization : "";
      query = {
        ...query,
        $or: [
          { organization: { $exists: false } },
          { organization: "" },
          { organization: userOrg }
        ]
      };
    }

    const elections = await Election.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: elections });
  } catch (error) {
    next(error);
  }
};

const getElectionById = async (req, res, next) => {
  try {
    const election = await Election.findOne({ id: req.params.id });
    if (!election) {
      res.status(404);
      throw new Error("Election not found");
    }

    const user = req.user;
    const isAdmin = user && user.role && ["Super Admin", "Admin", "Election Manager"].includes(user.role);
    if (!isAdmin && election.organization && election.organization !== (user ? user.organization : "")) {
      res.status(403);
      throw new Error(`This election is restricted to members of the "${election.organization}".`);
    }

    res.json({ success: true, data: election });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActiveElections, getAllElections, getElectionById };
