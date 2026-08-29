// Centralized error handler — controllers call next(err) to land here
function errorHandler(err, req, res, next) {
  console.error(err.stack);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server error';

  // Mongoose duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || { field: 'value' })[0];
    message = `That ${field} is already in use`;
  }

  // Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
  }

  // Malformed ObjectId, etc.
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier';
  }

  res.status(statusCode).json({ success: false, message });
}

module.exports = errorHandler;
