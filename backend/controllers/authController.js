const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const emailService = require('../services/emailService');

// Generate JWT Access Token (Short-lived: 15 minutes)
const generateAccessToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '15m',
    });
};

// Generate JWT Refresh Token (Long-lived: 7 days or 30 days)
const generateRefreshToken = (id, rememberMe = false) => {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret', {
        expiresIn: rememberMe ? '30d' : '7d',
    });
};

// Helper to set refresh token in secure HTTP-only cookie
const setRefreshCookie = (res, token, rememberMe = false) => {
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    res.cookie('refreshToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: maxAge
    });
};

// Validate Password: minimum 8 characters
const isValidPassword = (password) => {
    return typeof password === 'string' && password.length >= 8;
};

// Validate Email format
const isValidEmail = (email) => {
    const regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/;
    return regex.test(email);
};

// @desc    Register a new user with Email and Password
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        let { fullName, email, password, confirmPassword } = req.body || {};

        if (!fullName || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields (Full Name, Email, Password)' 
            });
        }

        fullName = fullName.trim();
        email = email.trim().toLowerCase();

        if (fullName.length < 2) {
            return res.status(400).json({ 
                success: false, 
                message: 'Full name must be at least 2 characters' 
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide a valid email address' 
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 8 characters long' 
            });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password and Confirm Password do not match' 
            });
        }

        // Check if user already exists with this email
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ 
                success: false, 
                message: 'An account with this email address already exists. Please sign in instead.' 
            });
        }

        // Create new user (password is encrypted by pre-save hook in User model)
        const user = await User.create({
            fullName,
            email,
            password,
            authProvider: 'local',
            isPasswordSet: true,
            emailVerified: true
        });

        // Generate tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id, false);

        setRefreshCookie(res, refreshToken, false);

        return res.status(201).json({
            success: true,
            message: 'Account created successfully!',
            token: accessToken,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                avatar: user.avatar || '',
                authProvider: 'local'
            }
        });
    } catch (error) {
        console.error('[Register Error]:', error);
        return res.status(500).json({ 
            success: false, 
            message: error.message || 'Server error during registration' 
        });
    }
};

// @desc    Login user with Email and Password
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        let { email, password, rememberMe } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide both email address and password' 
            });
        }

        email = email.trim().toLowerCase();

        // Query user with password hash included
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ 
                success: false, 
                code: 'INVALID_CREDENTIALS', 
                message: 'Invalid email or password' 
            });
        }

        if (!user.password) {
            return res.status(401).json({ 
                success: false, 
                code: 'INVALID_CREDENTIALS', 
                message: 'Invalid email or password' 
            });
        }

        // Compare entered password with hashed password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                code: 'INVALID_CREDENTIALS', 
                message: 'Invalid email or password' 
            });
        }

        // Generate session tokens
        const shouldRemember = Boolean(rememberMe);
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id, shouldRemember);

        setRefreshCookie(res, refreshToken, shouldRemember);

        return res.json({
            success: true,
            message: 'Login successful',
            token: accessToken,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                avatar: user.avatar || '',
                authProvider: user.authProvider || 'local'
            }
        });
    } catch (error) {
        console.error('[Login Error]:', error);
        return res.status(500).json({ 
            success: false, 
            message: error.message || 'Server error during login' 
        });
    }
};

// @desc    Refresh session token using HTTP-only cookie
// @route   GET & POST /api/auth/refresh-token
// @access  Public (checks refreshToken cookie if present)
exports.refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;
        if (!token) {
            // Gracefully handle unauthenticated visitor without throwing a noisy 401
            return res.status(200).json({ 
                success: false, 
                authenticated: false, 
                message: 'No active session' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret');
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ success: false, message: 'Session user not found' });
        }

        const accessToken = generateAccessToken(user._id);
        const newRefreshToken = generateRefreshToken(user._id);

        setRefreshCookie(res, newRefreshToken);

        return res.json({
            success: true,
            token: accessToken,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                avatar: user.avatar || '',
                authProvider: user.authProvider || 'local'
            }
        });
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Session expired or invalid' });
    }
};

// @desc    Logout user and invalidate refresh cookie
// @route   POST /api/auth/logout
// @access  Public
exports.logout = (req, res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });
    return res.json({ success: true, message: 'Logged out successfully' });
};

// @desc    Initiate Password Reset (Send reset link to registered email)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        let { email } = req.body;
        if (!email || typeof email !== 'string') {
            return res.status(400).json({ success: false, message: 'Please provide an email address' });
        }

        email = email.trim().toLowerCase();
        if (!isValidEmail(email)) {
            return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
        }

        const user = await User.findOne({ email });

        // Generic response prevents account enumeration
        const genericSuccessMessage = 'If an account exists for this email, a password reset link has been sent.';

        if (!user) {
            return res.json({ success: true, message: genericSuccessMessage });
        }

        // Generate cryptographically secure reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.passwordResetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.passwordResetExpires = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes expiration
        await user.save();

        try {
            await emailService.sendPasswordResetEmail(user.email, resetToken);
        } catch (emailErr) {
            // Roll back reset token if email delivery failed
            user.passwordResetTokenHash = undefined;
            user.passwordResetExpires = undefined;
            await user.save();

            console.error('[ForgotPassword] Email delivery failed:', emailErr.message);
            return res.status(503).json({
                success: false,
                code: 'EMAIL_DELIVERY_FAILED',
                message: 'Unable to deliver the password reset email at this time. Please check your email configuration or try again later.'
            });
        }

        return res.json({ success: true, message: genericSuccessMessage });
    } catch (error) {
        console.error('[ForgotPassword Error]:', error.message);
        return res.status(500).json({ success: false, message: 'Server error during password reset request' });
    }
};

// @desc    Verify Reset Token validity
// @route   GET /api/auth/verify-reset-token/:token
// @access  Public
exports.verifyResetToken = async (req, res) => {
    try {
        const { token } = req.params;
        if (!token || typeof token !== 'string') {
            return res.status(400).json({
                success: false,
                code: 'INVALID_TOKEN',
                message: 'Invalid password reset token.'
            });
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const user = await User.findOne({
            passwordResetTokenHash: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_OR_EXPIRED_TOKEN',
                message: 'This password reset link is invalid or has expired. Please request a new link.'
            });
        }

        return res.json({
            success: true,
            message: 'Password reset token is valid.'
        });
    } catch (error) {
        console.error('[VerifyResetToken Error]:', error.message);
        return res.status(500).json({ success: false, message: 'Server error verifying reset token' });
    }
};

// @desc    Set new password using reset token
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;

        if (!token || !password || !confirmPassword) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match' });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const user = await User.findOne({
            passwordResetTokenHash: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        }).select('+password');

        if (!user) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_OR_EXPIRED_TOKEN',
                message: 'This password reset link is invalid or has expired. Please request a new link.'
            });
        }

        // Set new password (encrypted by pre-save hook in User model)
        user.password = password;
        user.isPasswordSet = true;
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        // Clear existing session cookies
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
        });

        return res.json({
            success: true,
            message: 'Your password has been reset successfully. You can now log in with your new password.'
        });
    } catch (error) {
        console.error('[ResetPassword Error]:', error.message);
        return res.status(500).json({ success: false, message: 'Server error resetting password' });
    }
};

// @desc    Get user profile for authenticated session
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.json({
            success: true,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                avatar: user.avatar || '',
                authProvider: user.authProvider || 'local'
            }
        });
    } catch (error) {
        console.error('[Profile Error]:', error);
        return res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};
