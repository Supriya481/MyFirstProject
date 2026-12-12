const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function authenticate(req, res, next) {
  const authorization = req.get("authorization");
  const [scheme, token] = authorization ? authorization.split(" ") : [];

  if (scheme !== "Bearer" || !token) {
    const error = new Error("Authentication required");
    error.statusCode = 401;
    return next(error);
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is required"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof payload.sub !== "string" || !mongoose.isValidObjectId(payload.sub)) {
      const error = new Error("Invalid authentication token");
      error.statusCode = 401;
      throw error;
    }

    req.user = { id: payload.sub };
    next();
  } catch (error) {
    error.statusCode = 401;
    next(error);
  }
}

module.exports = authenticate;
