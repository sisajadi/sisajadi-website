const { sendError } = require('./responseHandler');

const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err);

  // Error Multer (ukuran/jumlah file)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 400, 'Ukuran file melebihi batas maksimal 5 MB.');
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return sendError(res, 400, 'Jumlah foto melebihi batas maksimal 5 file.');
  }

  // Error PostgreSQL umum
  if (err.code === '23505') {
    return sendError(res, 409, 'Data sudah terdaftar (duplikat).');
  }
  if (err.code === '22P02') {
    return sendError(res, 400, 'Format parameter atau ID tidak valid.');
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan pada server.';
  return sendError(res, statusCode, message, err.errors || []);
};

module.exports = errorHandler;
