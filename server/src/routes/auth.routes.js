const express = require('express');
const { login, register, getMe, requestOtp } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', protect, getMe);
router.post('/request-otp', protect, requestOtp);

module.exports = router;
