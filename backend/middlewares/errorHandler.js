export const errorHandler = (err, req, res, _next) => {
  console.error(`[Error] ${req.method} ${req.url}`);
  console.error(err.stack || err);
  const status = err.status || 500;
  res.status(status).json({ 
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
