const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { sendSuccess, sendError } = require('../middlewares/responseHandler');

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, address, city, storeName, store_name } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 400, 'Nama, email, dan password wajib diisi.');
    }

    const normalizedRole = role === 'seller' ? 'seller' : 'buyer';
    const existing = await userModel.findUserByEmail(email);
    if (existing) {
      return sendError(res, 409, 'Email sudah terdaftar.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser({
      name,
      email,
      passwordHash,
      role: normalizedRole,
      phone,
      address,
      city,
      storeName: storeName || store_name || null,
    });

    const token = signToken(user);

    // Top-level { token, user } agar kompatibel langsung dengan authService.js FE
    return sendSuccess(res, 201, 'Registrasi berhasil.', { token, user }, { token, user });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email dan password wajib diisi.');
    }

    const rawUser = await userModel.findUserByEmail(email);
    if (!rawUser) {
      return sendError(res, 401, 'Email atau password salah.');
    }

    const isMatch = await bcrypt.compare(password, rawUser.password_hash);
    if (!isMatch) {
      return sendError(res, 401, 'Email atau password salah.');
    }

    if (!rawUser.is_active) {
      return sendError(res, 403, 'Akun tidak aktif.');
    }

    const user = userModel.formatUser(rawUser);
    const token = signToken(user);

    return sendSuccess(res, 200, 'Login berhasil.', { token, user }, { token, user });
  } catch (err) {
    return next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await userModel.findUserById(req.user.id);
    if (!user) {
      return sendError(res, 404, 'User tidak ditemukan.');
    }

    return sendSuccess(res, 200, 'Profil berhasil diambil.', { user }, { user });
  } catch (err) {
    return next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email, phone, address, city, storeName, store_name, avatarUrl, avatar_url } =
      req.body;

    if (email) {
      const existing = await userModel.findUserByEmail(email);
      if (existing && existing.id !== req.user.id) {
        return sendError(res, 409, 'Email sudah dipakai akun lain.');
      }
    }

    const user = await userModel.updateUserById(req.user.id, {
      name,
      email,
      phone,
      address,
      city,
      storeName: storeName || store_name,
      avatarUrl: avatarUrl || avatar_url,
    });

    if (!user) {
      return sendError(res, 404, 'User tidak ditemukan.');
    }

    return sendSuccess(res, 200, 'Profil berhasil diperbarui.', { user }, { user });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
