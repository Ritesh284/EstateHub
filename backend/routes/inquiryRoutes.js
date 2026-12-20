const express = require('express');
const {
  createInquiry,
  getMyInquiries,
  getReceivedInquiries,
  updateInquiryStatus,
} = require('../controllers/inquiryController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { createRateLimiter } = require('../middleware/securityMiddleware');

const inquiryLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 25,
  message: 'Too many inquiries submitted. Please try again later.',
});

const router = express.Router();

router.use(protect);

router.post('/', authorize('customer'), inquiryLimiter, createInquiry);
router.get('/my', getMyInquiries);
router.get('/received', authorize('owner', 'admin'), getReceivedInquiries);
router.put('/:id/status', authorize('owner', 'admin'), updateInquiryStatus);

module.exports = router;
