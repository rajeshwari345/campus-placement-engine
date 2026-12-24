export const errorHandler = (err, req, res, next) => {
  console.error('[Error Log]', err);

  // Postgres invalid UUID syntax
  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier format provided.',
    });
  }

  // Postgres unique constraint violation
  if (err.code === '23505') {
    return res.status(400).json({
      success: false,
      message: err.details || 'Duplicate record already exists. Value must be unique.',
    });
  }

  // Postgres check constraint violation
  if (err.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'One or more values violate validation constraints (check CGPA 0-10, percentages 0-100, backlogs >= 0).',
    });
  }

  // Postgres foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Referenced record does not exist.',
    });
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum allowed size exceeded.',
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};
