// backend/src/routes/chatRoutes.js
const express = require('express');
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/conversations', chatController.getConversations);
router.get('/messages/:partnerId', chatController.getMessages);
router.post('/messages', chatController.sendMessage);

module.exports = router;
