function notFoundHandler(req, res, next) {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.status = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  const statusCode = Number(error.statusCode || error.status) || 500;

  if (statusCode >= 500) {
    console.error('Server error:', error.message);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500
      ? 'Internal server error.'
      : error.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};