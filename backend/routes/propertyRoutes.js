const express = require('express');
const {
  getProperties,
  getMyProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { uploadPropertyImages, validateImageMagicBytes } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Must come BEFORE '/:id' so 'mine' is not treated as a MongoDB ObjectId.
router.get('/mine', protect, authorize('owner', 'admin'), getMyProperties);

router.get('/', getProperties);
router.get('/:id', optionalAuth, getPropertyById);

router.post(
  '/',
  protect,
  authorize('owner', 'admin'),
  uploadPropertyImages.array('images', 8),
  validateImageMagicBytes,
  createProperty
);

router.put(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  uploadPropertyImages.array('images', 8),
  validateImageMagicBytes,
  updateProperty
);

router.delete('/:id', protect, authorize('owner', 'admin'), deleteProperty);

module.exports = router;
