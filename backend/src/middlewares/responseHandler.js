const sendSuccess = (res, statusCode = 200, message = 'OK', data = null, extra = {}) => {
  const payload = {
    success: true,
    message,
    ...extra,
  };

  if (data !== null) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

const sendError = (res, statusCode = 500, message = 'Terjadi kesalahan server', errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = { sendSuccess, sendError };
