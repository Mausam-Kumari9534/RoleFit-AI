const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    getProfile, 
    logout,
    refreshToken,
    forgotPassword,
    verifyResetToken,
    resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');

// Rate Limiter for Login and Register
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // Limit each IP to 30 requests per windowMs for auth routes
    message: { success: false, message: 'Too many requests, please try again later.' }
});

// Rate Limiter for Password Reset
const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs for password reset
    message: { success: false, message: 'Too many password reset requests from this IP. Please try again after 15 minutes.' }
});

// Authentication Routes
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.route('/refresh-token')
    .get(refreshToken)
    .post(refreshToken);
router.get('/profile', protect, getProfile);

// Password Reset Routes
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.get('/verify-reset-token/:token', passwordResetLimiter, verifyResetToken);
router.post('/reset-password', passwordResetLimiter, resetPassword);

module.exports = router;
