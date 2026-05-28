/**
 * Global centralized error handler middleware for the Express application.
 * Captures thrown errors and sends a formatted JSON response.
 *
 * @param {Error} err - The error object.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - The next middleware function.
 */
const errorHandler = (err, req, res, next) => {
  // If response headers have already been sent, delegate to the default Express error handler
  if (res.headersSent) {
    return next(err);
  }

  // If the status code has not been set or is 200, default to 500 (Internal Server Error)
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  console.error(`[Error Handler] Error occurred on ${req.method} ${req.url}:`, {
    message: err.message,
    status: statusCode,
    stack: err.stack
  });

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};

export default errorHandler;
