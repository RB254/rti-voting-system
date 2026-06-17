const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { studentId, name, email, password, role } = req.body;

    const userExists = await User.findOne({ $or: [{ studentId }, { email }] });
    if (userExists) {
      res.status(400);
      throw new Error("User with that Student ID or Email already exists");
    }

    const assignedRole = ["student", "staff", "organization user"].includes(role) ? role : "student";

    const user = await User.create({
      studentId,
      name,
      email,
      passwordHash: password,
      role: assignedRole,
      status: "Pending Approval"
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Please wait for administrator approval.",
      data: {
        id: user._id.toString(),
        studentId: user.studentId,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { studentId, password } = req.body;
    const user = await User.findOne({ studentId });

    if (user && (await user.matchPassword(password))) {
      if (user.status === "Pending Approval") {
        res.status(403);
        throw new Error("Your account is awaiting administrator approval.");
      }
      if (user.status === "Suspended") {
        res.status(403);
        throw new Error("Your account has been suspended.");
      }

      if (["Super Admin", "Admin"].includes(user.role)) {
        await AuditLog.create({
          actor: user._id,
          action: "Admin Login",
          metadata: { ip: req.ip }
        });
      }
      res.json({
        success: true,
        message: "Login successful",
        data: {
          token: generateToken(user._id),
          user: {
            id: user._id.toString(),
            studentId: user.studentId,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            hasVotedIn: user.hasVotedIn,
          }
        }
      });
    } else {
      res.status(401);
      throw new Error("Invalid student ID or password");
    }
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json({
        success: true,
        data: {
          id: user._id.toString(),
          studentId: user.studentId,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          hasVotedIn: user.hasVotedIn,
        }
      });
    } else {
      res.status(404);
      throw new Error("User not found");
    }
  } catch (error) {
    next(error);
  }
};

const logoutUser = (req, res) => {
  res.json({ success: true, message: "Logged out successfully" });
};

module.exports = { registerUser, loginUser, getProfile, logoutUser };
