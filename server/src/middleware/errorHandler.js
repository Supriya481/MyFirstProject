function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : error.name === "ValidationError"
      ? 400
      : error.name === "CastError"
        ? 400
        : 500;

  const response = {
    error:
      statusCode === 500
        ? "Internal server error"
        : error.message || "Invalid request",
  };

  if (statusCode !== 500 && error.details) {
    response.details = error.details;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
