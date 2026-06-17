const express = require("express");
const router = express.Router();
const { createElection, updateElection, deleteElection, getAuditLogs, getAllUsers, updateUserStatus, updateUserRole } = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

router.use(protect, admin);

router.post("/elections", createElection);
router.put("/elections/:id", updateElection);
router.delete("/elections/:id", deleteElection);
router.get("/audit-logs", getAuditLogs);
router.get("/users", getAllUsers);
router.put("/users/:id/status", updateUserStatus);
router.put("/users/:id/role", updateUserRole);

module.exports = router;
