const errorHandler = (err, req, res, next) => {
  
  console.error("Error:", err);

  const statusCode = err.statusCode || err.status || 500;

  const message =
    err.isOperational || statusCode < 500
      ? err.message
      : "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;