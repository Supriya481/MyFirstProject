const jwt = require("jsonwebtoken");
const User = require("../models/User");

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
}

async function register(req, res, next) {
  try {
    if (await User.exists({ email: req.body.email })) {
      const error = new Error("An account with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    const user = new User({
      email: req.body.email,
      password: req.body.password,
    });
    await user.save();

    res.status(201).json({
      token: createToken(user._id),
      user: { id: user._id, email: user.email },
    });
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409;
      error.message = "An account with this email already exists";
    }
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password");
    if (!user || !(await user.comparePassword(req.body.password))) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    res.status(200).json({
      token: createToken(user._id),
      user: { id: user._id, email: user.email },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login };
