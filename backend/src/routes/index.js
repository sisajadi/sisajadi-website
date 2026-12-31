const express = require('express');
const authRoutes = require('./authRoutes');
const materialRoutes = require('./materialRoutes');
const orderRoutes = require('./orderRoutes');
const chatRoutes = require('./chatRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'SisaJadi API v1 OK' });
});

router.use('/auth', authRoutes);
router.use('/materials', materialRoutes);
router.use('/orders', orderRoutes);
router.use('/chats', chatRoutes);

module.exports = router;
