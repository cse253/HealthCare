const express = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, setupMFA, verifyMFA, logout } = require('../controllers/authController');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts from this IP, please try again after 15 minutes'
});

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.post('/mfa/setup', setupMFA);
router.post('/mfa/verify', verifyMFA);
router.post('/logout', logout);

module.exports = router;
