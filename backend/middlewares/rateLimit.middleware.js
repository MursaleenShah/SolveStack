import rateLimit from "express-rate-limit";

const rateLimitErrorHandler = (req, res, next, options) => {
  const error = new Error("Too many requests. Please try again later.");

  error.statusCode = 429;
  error.isOperational = true;

  return next(error);
};

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler: rateLimitErrorHandler,
});

export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler: rateLimitErrorHandler,
});

export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler: rateLimitErrorHandler,
});
