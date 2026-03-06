const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register a new user
exports.register = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user
        const newUser = new User({
            username,
            email,
            password: passwordHash,
            role: role || 'student'
        });

        await newUser.save();

        // Audit Log
        await AuditLog.create({
            userId: newUser._id,
            action: 'USER_REGISTER',
            details: `User ${username} registered as ${newUser.role}`,
            ipAddress: req.ip
        });

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const user = await User.findOne({ email });
        if (!user) {
            // Log failed attempt (Security)
            await AuditLog.create({
                action: 'LOGIN_FAILED',
                details: `Failed login attempt for email: ${email}`,
                ipAddress: req.ip,
                severity: 'warning'
            });
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            await AuditLog.create({
                userId: user._id,
                action: 'LOGIN_FAILED',
                details: `Invalid password for user: ${user.username}`,
                ipAddress: req.ip,
                severity: 'warning'
            });
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user._id, role: user.role, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Audit Log
        await AuditLog.create({
            userId: user._id,
            action: 'USER_LOGIN',
            details: `User ${user.username} logged in`,
            ipAddress: req.ip
        });

        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                trustScore: user.trustScore
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during login' });
    }
};
