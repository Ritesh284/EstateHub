const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  getAllProperties,
  getAllInquiries,
  approveProperty,
  rejectProperty,
  adminDeleteProperty,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Every admin route requires authentication AND the admin role.
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/properties', getAllProperties);
router.get('/inquiries', getAllInquiries);
router.put('/properties/:id/approve', approveProperty);
router.put('/properties/:id/reject', rejectProperty);
router.delete('/properties/:id', adminDeleteProperty);

module.exports = router;
