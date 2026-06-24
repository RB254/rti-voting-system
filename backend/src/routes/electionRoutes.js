const express = require("express");
const router = express.Router();
const { getActiveElections, getAllElections, getElectionById } = require("../controllers/electionController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getAllElections);
router.get("/active", protect, getActiveElections);
router.get("/:id", protect, getElectionById);

module.exports = router;
