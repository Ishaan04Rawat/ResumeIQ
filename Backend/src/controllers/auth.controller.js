const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl || "",
  };
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
  const { username, email, password } = req.body;
  const trimmedUsername = (username || "").trim();
  const trimmedEmail = (email || "").trim();

  if (!trimmedUsername || !trimmedEmail || !password) {
    return res.status(400).json({
      message: "Please provide username, email and password",
    });
  }

  if (trimmedUsername.length < 3) {
    return res.status(400).json({
      message: "Username must be at least 3 characters long",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return res.status(400).json({
      message: "Email must contain '@' and '.' and be in a valid format",
    });
  }

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username: trimmedUsername }, { email: trimmedEmail }],
  });

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "Account already exists with this email address or username",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hash,
  });

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day in ms
    secure: process.env.NODE_ENV === "production",
  });

  res.status(201).json({
    message: "User registered successfully",
    user: serializeUser(user),
  });
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day in ms
    secure: process.env.NODE_ENV === "production",
  });

  res.status(200).json({
    message: "User loggedIn successfully.",
    user: serializeUser(user),
  });
}

/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
  const token = req.cookies.token;

  if (token) {
    await tokenBlacklistModel.create({ token });
  }

  res.clearCookie("token");

  res.status(200).json({
    message: "User logged out successfully",
  });
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {
  const user = await userModel.findById(req.user.id);

  res.status(200).json({
    message: "User details fetched successfully",
    user: serializeUser(user),
  });
}

async function updateProfileController(req, res) {
  const { username, email, avatarUrl } = req.body;
  const user = await userModel.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      message: "User not found.",
    });
  }

  if (username && username !== user.username) {
    const existing = await userModel.findOne({
      username,
      _id: { $ne: user._id },
    });
    if (existing) {
      return res.status(400).json({ message: "Username already taken." });
    }
    user.username = username;
  }

  if (email && email !== user.email) {
    const existing = await userModel.findOne({ email, _id: { $ne: user._id } });
    if (existing) {
      return res.status(400).json({ message: "Email already in use." });
    }
    user.email = email;
  }

  if (typeof avatarUrl === "string") {
    user.avatarUrl = avatarUrl;
  }

  await user.save();

  res.status(200).json({
    message: "Profile updated successfully.",
    user: serializeUser(user),
  });
}

async function changePasswordController(req, res) {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ message: "Current and new password are required." });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: "New password must be at least 6 characters." });
  }

  const user = await userModel.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) {
    return res.status(400).json({ message: "Current password is incorrect." });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.status(200).json({ message: "Password changed successfully." });
}

module.exports = {
  registerUserController,
  loginUserController,
  logoutUserController,
  getMeController,
  updateProfileController,
  changePasswordController,
};
