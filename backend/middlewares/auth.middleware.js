import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const createAppError = (message, statusCode) => {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.isOperational = true;

  return error;
};

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(createAppError("Access token is required", 401));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(createAppError("Invalid authorization header", 401));
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return next(createAppError("User no longer exists", 401));
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    return next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return next(createAppError("Invalid or expired access token", 401));
    }

    return next(error);
  }
};
