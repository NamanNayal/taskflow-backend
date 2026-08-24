export const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    code,
    details: err.details || {}
  });
};

export default errorMiddleware;