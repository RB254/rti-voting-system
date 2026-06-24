const express = require("express");
const router = express.Router();
const {
  createElection,
  updateElection,
  updateElectionStatus,
  deleteElection,
  addPosition,
  updatePosition,
  deletePosition,
  addCandidate,
  updateCandidate,
  deleteCandidate,
  getAuditLogs,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getDashboardStats,
  getElectionReport,
  getUsersReport,
  getSettings,
  updateSettings,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

router.use(protect, admin);

// Dashboard
router.get("/stats", getDashboardStats);

// Settings
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

// Elections
router.post("/elections", createElection);
router.put("/elections/:id", updateElection);
router.put("/elections/:id/status", updateElectionStatus);
router.delete("/elections/:id", deleteElection);

// Positions
router.post("/elections/:id/positions", addPosition);
router.put("/elections/:id/positions/:positionId", updatePosition);
router.delete("/elections/:id/positions/:positionId", deletePosition);

// Candidates
router.post("/elections/:id/positions/:positionId/candidates", addCandidate);
router.put("/elections/:id/positions/:positionId/candidates/:candidateId", updateCandidate);
router.delete("/elections/:id/positions/:positionId/candidates/:candidateId", deleteCandidate);

// Users
router.get("/users", getAllUsers);
router.put("/users/:id/status", updateUserStatus);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

// Audit Logs
router.get("/audit-logs", getAuditLogs);

// Reports
router.get("/reports/election/:electionId", getElectionReport);
router.get("/reports/users", getUsersReport);

module.exports = router;
