const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const OTP = require('../models/OTP');
const router = express.Router();

// ─── Helper: Generate 6-digit OTP ───────────────────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─── STEP 1: SEND OTP (Mock — logs to console in dev) ───────────────────────
router.post('/send-otp', [
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const { mobile } = req.body;

        // Delete any existing OTP for this mobile
        await OTP.deleteMany({ mobile });

        // Generate and save new OTP
        const otp = generateOTP();
        await OTP.create({ mobile, otp });

        const mode = process.env.OTP_MODE || 'mock';

        if (mode === 'twilio') {
            const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
            await client.messages.create({
                body: `Your Gayu Cars verification code is: ${otp}`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: `+91${mobile}`
            });
        } else if (mode === 'fast2sms') {
            const axios = require('axios');
            await axios.get('https://www.fast2sms.com/dev/bulkV2', {
                params: {
                    authorization: process.env.FAST2SMS_API_KEY,
                    variables_values: otp,
                    route: 'otp',
                    numbers: mobile
                }
            });
        } else {
            // MOCK MODE
            console.log(`\n==============================`);
            console.log(`  [MOCK OTP] Mobile: ${mobile}`);
            console.log(`  [MOCK OTP] Your OTP is: ${otp}`);
            console.log(`==============================\n`);
        }

        res.json({ message: 'OTP sent successfully (check server console for mock OTP)' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while sending OTP' });
    }
});

// ─── STEP 2: VERIFY OTP & REGISTER USER ─────────────────────────────────────
router.post('/verify-otp', [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number')
        .matches(/[^A-Za-z0-9]/).withMessage('Password must contain at least one special character'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const { email, mobile, password, otp } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
        if (existingUser) return res.status(400).json({ message: 'User with this email or mobile already exists' });

        // Verify OTP
        const otpRecord = await OTP.findOne({ mobile });
        if (!otpRecord) return res.status(400).json({ message: 'OTP expired or not found. Please request a new one.' });
        if (otpRecord.otp !== otp) return res.status(400).json({ message: 'Invalid OTP. Please try again.' });

        // Delete OTP after successful verification
        await OTP.deleteMany({ mobile });

        // Hash password and create user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = new User({ email, mobile, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: 'Account created successfully! Please login.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// ─── LOGIN ROUTE ─────────────────────────────────────────────────────────────
router.post('/login', [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const payload = { userId: user._id, role: user.role, email: user.email };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, role: user.role, email: user.email, message: 'Logged in successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;