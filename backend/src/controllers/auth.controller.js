const User = require("../models/User.model.js");
const Role = require("../models/Role.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.registerUser = async (req, res) => {
  try {
    const { name, userName, email, password } = req.body;

    // 1️⃣ Validate required fields
    if (!name || !userName || !email || !password) {
      return res.status(400).json({
        message: "All fields are required!",
      });
    }

    // 2️⃣ Check if email already exists (excluding soft-deleted users)
    const existingEmail = await User.findOne({
      email,
      isDeleted: false,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // 3️⃣ Check if username already exists (excluding soft-deleted users)
    const existingUsername = await User.findOne({
      userName,
      isDeleted: false,
    });

    if (existingUsername) {
      return res.status(400).json({
        message: "Username already registered",
      });
    }

    // 4️⃣ Hash the password before saving to database
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5️⃣ Get default user role
    const userRole = await Role.findOne({ role: "user" });
    if (!userRole) {
      return res.status(500).json({
        message: "User role not configured. Contact admin.",
      });
    }

    // 6️⃣ Create new user
    const user = await User.create({
      name,
      userName,
      email,
      password: hashedPassword,
      role: userRole._id,
    });

    // 7️⃣ Send success response (never send password)
    return res.status(201).json({
      message: "User registered successfully.",
      userId: user._id,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // 1️⃣ Validate required fields
    if (!identifier || !password) {
      return res.status(400).json({
        message: "Username or email and password are required",
      });
    }

    // 2️⃣ Find user by email or username (excluding soft-deleted users)
    const existingUser = await User.findOne({
      $or: [{ email: identifier }, { userName: identifier }],
      isDeleted: false,
    }).populate("role");

    // 3️⃣ If user does not exist
    if (!existingUser) {
      return res.status(401).json({
        message: "User not found. Please register first",
      });
    }

    // 4️⃣ Compare entered password with stored hashed password
    const isMatch = await bcrypt.compare(password, existingUser.password);

    // 5️⃣ If password does not match
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid login credentials",
      });
    }

    const token = jwt.sign(
      {
        userId: existingUser._id,
        name: existingUser.name,
        username: existingUser.userName,
        email: existingUser.email,
        role: existingUser.role.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      }
    );

    // 6️⃣ Successful login response
    return res.status(200).json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};
