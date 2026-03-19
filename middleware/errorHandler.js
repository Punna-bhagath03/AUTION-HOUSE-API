const { AppError } = require("../utils/errors");

function notFoundHandler(_req, _res, next) {
  next(new AppError("Route not found", 404));
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message || "Bad request" });
  }

  return res.status(500).json({ error: "Internal server error" });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
