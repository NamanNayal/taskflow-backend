export const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    code,
    details: err.details || {}
  });
};

// Provide a default export as a safety fallback
export default errorMiddleware;