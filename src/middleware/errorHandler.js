const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Validation errors from express-validator
  if (err.array && typeof err.array === 'function') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.array()
    });
  }

  // Knex/Database errors
  if (err.code) {
    switch (err.code) {
      case '23505': // Unique violation
        return res.status(409).json({
          error: 'Resource already exists',
          detail: err.detail
        });
      case '23503': // Foreign key violation
        return res.status(400).json({
          error: 'Referenced resource not found',
          detail: err.detail
        });
      case '22P02': // Invalid text representation
        return res.status(400).json({
          error: 'Invalid input format'
        });
    }
  }

  // Custom application errors
  if (err.status) {
    return res.status(err.status).json({
      error: err.message
    });
  }

  // Default server error
  res.status(500).json({
    error: 'Internal server error'
  });
};

module.exports = errorHandler;
