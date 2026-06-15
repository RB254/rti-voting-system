const express = require("express");
const router = express.Router();
const { createElection, updateElection, deleteElection, getAuditLogs, getStudents } = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

router.use(protect, admin);

router.post("/elections", createElection);
router.put("/elections/:id", updateElection);
router.delete("/elections/:id", deleteElection);
router.get("/audit-logs", getAuditLogs);
router.get("/students", getStudents);

module.exports = router;
