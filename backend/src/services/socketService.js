// backend/src/services/socketService.js
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const chatModel = require('../models/chatModel');

const initSocket = (httpServer, allowedOrigins = []) => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length ? allowedOrigins : '*',
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake?.auth?.token;
    if (!token) {
      return next(new Error('Token Socket.io tidak ditemukan.'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      return next();
    } catch {
      return next(new Error('Token Socket.io tidak valid.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    socket.join(`user:${userId}`);

    socket.on('chat:message', async (payload = {}) => {
      try {
        const conv = payload.conversation || {};
        const msg = payload.message || {};
        const receiverId = Number(
          msg.receiverId ??
            msg.receiver_id ??
            (Number(conv.buyer) === Number(userId) ? conv.seller : conv.buyer)
        );
        const body = String(msg.body || '').trim();
        if (!receiverId || !body) return;

        const saved = await chatModel.createMessage({
          senderId: userId,
          receiverId,
          materialId: msg.materialId ?? msg.material_id ?? conv.material ?? null,
          body,
          offerPrice: msg.offerPrice ?? msg.offer_price ?? null,
        });

        const outgoing = {
          conversation: {
            id: conv.id || `${Math.min(userId, receiverId)}-${Math.max(userId, receiverId)}`,
            buyer: conv.buyer ?? (socket.user.role === 'buyer' ? userId : receiverId),
            seller: conv.seller ?? (socket.user.role === 'seller' ? userId : receiverId),
            material: saved.materialId,
          },
          message: saved,
        };

        io.to(`user:${userId}`).emit('chat:message', outgoing);
        io.to(`user:${receiverId}`).emit('chat:message', outgoing);
      } catch (err) {
        console.error('[SOCKET chat:message]', err.message);
      }
    });

    socket.on('chat:offer', (payload = {}) => {
      const targetUserId = Number(payload.targetUserId || payload.partnerId);
      if (targetUserId) {
        io.to(`user:${targetUserId}`).emit('chat:offer', payload);
      }
      io.to(`user:${userId}`).emit('chat:offer', payload);
    });
  });

  return io;
};

module.exports = { initSocket };
