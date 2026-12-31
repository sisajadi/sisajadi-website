const { sendError } = require('./responseHandler');

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Akses ditolak. Endpoint ini khusus untuk role: ${allowedRoles.join(', ')}.`
      );
    }
    return next();
  };
};

module.exports = { requireRole };
