// backend/src/controllers/orderController.js
const orderModel = require('../models/orderModel');
const { sendSuccess, sendError } = require('../middlewares/responseHandler');

const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, shipping_address, shippingNotes, shipping_notes, items } = req.body || {};
    const address = shippingAddress || shipping_address;

    if (!address) {
      return sendError(res, 400, 'Alamat pengiriman wajib diisi.');
    }

    const orders = await orderModel.createOrderFromItems({
      buyerId: req.user.id,
      shippingAddress: address,
      shippingNotes: shippingNotes || shipping_notes || null,
      items,
    });

    return sendSuccess(res, 201, 'Pesanan berhasil dibuat.', orders);
  } catch (err) {
    return next(err);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const scope = req.query.scope || 'all';
    const orders = await orderModel.findOrdersByUser({
      userId: req.user.id,
      role: req.user.role,
      scope,
    });
    return sendSuccess(res, 200, 'Daftar pesanan berhasil diambil.', orders);
  } catch (err) {
    return next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderModel.findOrderById(req.params.id);
    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    const isOwner =
      Number(order.buyerId) === Number(req.user.id) ||
      Number(order.sellerId) === Number(req.user.id);
    if (!isOwner) {
      return sendError(res, 403, 'Kamu tidak berhak mengakses pesanan ini.');
    }

    return sendSuccess(res, 200, 'Detail pesanan berhasil diambil.', order);
  } catch (err) {
    return next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const status = req.body?.shippingStatus || req.body?.shipping_status || req.body?.status;
    if (!status) {
      return sendError(res, 400, 'Status pengiriman wajib diisi.');
    }

    const updated = await orderModel.updateOrderStatus({
      orderId: req.params.id,
      actorId: req.user.id,
      actorRole: req.user.role,
      nextStatus: status,
    });

    return sendSuccess(res, 200, 'Status pesanan berhasil diperbarui.', updated);
  } catch (err) {
    return next(err);
  }
};

const getEcoSummary = async (req, res, next) => {
  try {
    const summary = await orderModel.getEcoSummaryByUser(req.user.id);
    return sendSuccess(res, 200, 'Ringkasan eco-impact berhasil diambil.', summary);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getEcoSummary,
};
