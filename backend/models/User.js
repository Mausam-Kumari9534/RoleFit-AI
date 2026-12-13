const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please add a full name'],
        trim: true,
        minlength: [2, 'Full name must be at least 2 characters']
    },
    email: {
        type: String,
        required: [true, 'Please add an email address'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/,
            'Please add a valid email address',
        ],
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false, // Don't return password hash by default
    },
    avatar: {
        type: String,
        default: '',
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local',
    },
    emailVerified: {
        type: Boolean,
        default: true,
    },
    // Retain legacy fields so existing records remain intact
    googleId: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
    },
    isPasswordSet: {
        type: Boolean,
        default: true,
    },
    passwordResetTokenHash: String,
    passwordResetExpires: Date
}, {
    timestamps: true
});

// Encrypt password using bcrypt before saving
userSchema.pre('save', async function () {
    if (!this.password || !this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    if (!this.password || !enteredPassword || typeof enteredPassword !== 'string') {
        return false;
    }
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
