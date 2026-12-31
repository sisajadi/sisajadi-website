// backend/src/routes/materialRoutes.js
const express = require('express');
const materialController = require('../controllers/materialController');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/categories', materialController.getCategories);
router.get('/', materialController.getMaterials);
router.get('/:id', materialController.getMaterialById);

router.post(
  '/',
  authMiddleware,
  requireRole('seller'),
  upload.array('images', 5),
  materialController.createMaterial
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('seller'),
  upload.array('images', 5),
  materialController.updateMaterial
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('seller'),
  materialController.deleteMaterial
);

module.exports = router;
