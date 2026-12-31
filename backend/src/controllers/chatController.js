// backend/src/controllers/chatController.js
const chatModel = require('../models/chatModel');
const { sendSuccess, sendError } = require('../middlewares/responseHandler');

const getConversations = async (req, res, next) => {
  try {
    const conversations = await chatModel.findConversationsByUser(req.user.id);
    return sendSuccess(res, 200, 'Daftar percakapan berhasil diambil.', conversations);
  } catch (err) {
    return next(err);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const partnerId = Number(req.params.partnerId);
    const materialId = req.query.materialId || req.query.material_id || null;

    if (!partnerId) {
      return sendError(res, 400, 'partnerId tidak valid.');
    }

    const messages = await chatModel.findMessagesWithPartner({
      userId: req.user.id,
      partnerId,
      materialId,
    });

    return sendSuccess(res, 200, 'Riwayat pesan berhasil diambil.', messages);
  } catch (err) {
    return next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, receiver_id, materialId, material_id, body, offerPrice, offer_price } =
      req.body || {};
    const targetReceiverId = Number(receiverId || receiver_id);

    if (!targetReceiverId || !body || !String(body).trim()) {
      return sendError(res, 400, 'receiverId dan isi pesan wajib diisi.');
    }

    const message = await chatModel.createMessage({
      senderId: req.user.id,
      receiverId: targetReceiverId,
      materialId: materialId || material_id || null,
      body: String(body),
      offerPrice: offerPrice ?? offer_price ?? null,
    });

    const io = req.app.get('io');
    if (io) {
      const payload = {
        conversation: {
          id: `${Math.min(req.user.id, targetReceiverId)}-${Math.max(req.user.id, targetReceiverId)}`,
          buyer: req.user.role === 'buyer' ? req.user.id : targetReceiverId,
          seller: req.user.role === 'seller' ? req.user.id : targetReceiverId,
          material: message.materialId,
        },
        message,
      };
      io.to(`user:${req.user.id}`).emit('chat:message', payload);
      io.to(`user:${targetReceiverId}`).emit('chat:message', payload);
    }

    return sendSuccess(res, 201, 'Pesan berhasil dikirim.', message);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
};
