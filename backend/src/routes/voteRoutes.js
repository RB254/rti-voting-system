const express = require("express");
const router = express.Router();
const { castBallot, getResults } = require("../controllers/voteController");
const { protect } = require("../middleware/authMiddleware");

router.post("/cast", protect, castBallot);
router.get("/results/:electionId", getResults);

module.exports = router;
