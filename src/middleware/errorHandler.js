const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.isJoi) {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details.map(d => d.message)
    });
  }

  if (err.name === 'ValidationError') {
    // Mongoose validation error
    return res.status(400).json({
      error: 'Database Validation Error',
      details: Object.values(err.errors).map(e => e.message)
    });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = errorHandler;
