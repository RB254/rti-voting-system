const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });
};

const loginUser = async (req, res) => {
  try {
    const { studentId, password } = req.body;
    const user = await User.findOne({ studentId });

    if (user && (await user.matchPassword(password))) {
      if (user.role === "admin") {
        await AuditLog.create({
          actor: user._id,
          action: "Admin Login",
          metadata: { ip: req.ip }
        });
      }
      res.json({
        token: generateToken(user._id),
        user: {
          id: user._id.toString(),
          studentId: user.studentId,
          name: user.name,
          email: user.email,
          role: user.role,
          hasVotedIn: user.hasVotedIn,
        }
      });
    } else {
      res.status(401).json({ message: "Invalid student ID or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json({
        id: user._id.toString(),
        studentId: user.studentId,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVotedIn: user.hasVotedIn,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logoutUser = (req, res) => {
  res.json({ message: "Logged out successfully" });
};

module.exports = { loginUser, getProfile, logoutUser };
