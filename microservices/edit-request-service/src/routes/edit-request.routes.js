const express = require('express');
const {
  createRequest,
  verifyRequestOtp,
  getRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
} = require('../controllers/edit-request.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', protect, createRequest);
router.post('/:id/verify', protect, verifyRequestOtp);
router.get('/', protect, getRequests);
router.get('/:id', protect, getRequestById);
router.post('/:id/approve', protect, adminOnly, approveRequest);
router.post('/:id/reject', protect, adminOnly, rejectRequest);

module.exports = router;
