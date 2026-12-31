const jwt = require('jsonwebtoken');
const { sendError } = require('./responseHandler');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return sendError(res, 401, 'Akses ditolak. Token tidak ditemukan.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendError(res, 401, 'Akses ditolak. Token kosong.');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    return next();
  } catch (err) {
    return sendError(res, 401, 'Token tidak valid atau sudah kedaluwarsa.');
  }
};

module.exports = authMiddleware;
