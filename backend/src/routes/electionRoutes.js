const express = require("express");
const router = express.Router();
const { getActiveElections, getAllElections, getElectionById } = require("../controllers/electionController");

router.get("/", getAllElections);
router.get("/active", getActiveElections);
router.get("/:id", getElectionById);

module.exports = router;
