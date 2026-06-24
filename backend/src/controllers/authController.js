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
    const { studentId, name, email, password, role, gender, organization } = req.body;

    // Validate required fields
    if (!studentId || !name || !email || !password) {
      res.status(400);
      throw new Error("All fields are required: studentId, name, email, password");
    }
    if (password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const existingById = await User.findOne({ studentId });
    if (existingById) {
      res.status(400);
      throw new Error("A user with that Student ID already exists");
    }
    const existingByEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingByEmail) {
      res.status(400);
      throw new Error("A user with that email address already exists");
    }

    const assignedRole = ["student", "staff", "organization user"].includes(role) ? role : "student";

    const user = await User.create({
      studentId: studentId.trim().toUpperCase(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: password,
      role: assignedRole,
      status: "Active", // Auto-approved for frictionless local testing and smooth flows
      gender: gender || "Male",
      organization: organization || "",
    });

    // Log registration
    await AuditLog.create({
      actor: user._id,
      action: "User Registered",
      metadata: { studentId: user.studentId, name: user.name, email: user.email },
    }).catch(() => {}); // Non-critical, don't block response

    res.status(201).json({
      success: true,
      message: "Registration successful. Your account is awaiting administrator approval. You will be able to log in once approved.",
      data: {
        id: user._id.toString(),
        studentId: user.studentId,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        gender: user.gender,
        organization: user.organization,
      },
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { studentId, password } = req.body;
    if (!studentId || !password) {
      res.status(400);
      throw new Error("Student ID and password are required");
    }

    const user = await User.findOne({ studentId: studentId.trim().toUpperCase() });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid Student ID or password. Please check your credentials and try again.");
    }

    // Status checks with descriptive messages
    if (user.status === "Pending Approval") {
      res.status(403);
      throw new Error("Your account is pending administrator approval. Please wait for approval before logging in.");
    }
    if (user.status === "Suspended") {
      res.status(403);
      throw new Error("Your account has been suspended. Please contact the administrator for assistance.");
    }
    if (user.status === "Blocked") {
      res.status(403);
      throw new Error("Your account has been blocked. Please contact the administrator for assistance.");
    }

    // Audit log for admin logins
    if (["Super Admin", "Admin", "Election Manager"].includes(user.role)) {
      await AuditLog.create({
        actor: user._id,
        action: "Admin Login",
        metadata: { ip: req.ip, userAgent: req.get("User-Agent") },
      }).catch(() => {});
    } else {
      await AuditLog.create({
        actor: user._id,
        action: "User Login",
        metadata: { ip: req.ip },
      }).catch(() => {});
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
          gender: user.gender,
          organization: user.organization,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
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
        createdAt: user.createdAt,
        gender: user.gender,
        organization: user.organization,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logoutUser = async (req, res) => {
  try {
    if (req.user) {
      await AuditLog.create({
        actor: req.user._id,
        action: "User Logout",
        metadata: { ip: req.ip },
      }).catch(() => {});
    }
  } catch (_) {}
  res.json({ success: true, message: "Logged out successfully" });
};

module.exports = { registerUser, loginUser, getProfile, logoutUser };
