// backend/src/routes/index.js
const express = require('express');
const authRoutes = require('./authRoutes');
const materialRoutes = require('./materialRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'SisaJadi API v1 OK' });
});

router.use('/auth', authRoutes);
router.use('/materials', materialRoutes);

// Route Tahap 3 akan dipasang di sini:
// router.use('/orders', orderRoutes);
// router.use('/chats', chatRoutes);

module.exports = router;
