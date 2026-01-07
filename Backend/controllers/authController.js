const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { promisify } = require('util');

// Generate JWT Token
const signToken = id => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// Create and send token
const createSendToken = (admin, statusCode, res) => {
    const token = signToken(admin._id);
    
    // Remove password from output
    admin.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {
            admin
        }
    });
};

// @desc    Register admin
// @route   POST /api/auth/register
// @access  Public (changed to public for initial setup)
exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide name, email, and password'
            });
        }

        // Check if admin already exists
        const adminExists = await Admin.findOne({ email });
        if (adminExists) {
            return res.status(400).json({
                status: 'error',
                message: 'Admin already exists with this email'
            });
        }

        // Create new admin
        const admin = await Admin.create({
            name,
            email,
            password
        });

        console.log('Admin created successfully:', admin.email);
        createSendToken(admin, 201, res);
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Login admin
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1) Check if email and password exist
        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide email and password!'
            });
        }

        // 2) Check if admin exists
        const admin = await Admin.findOne({ email }).select('+password');

        if (!admin) {
            return res.status(401).json({
                status: 'error',
                message: 'Incorrect email or password'
            });
        }

        // 3) Check if password is correct
        const isPasswordCorrect = await admin.comparePassword(password);
        
        if (!isPasswordCorrect) {
            return res.status(401).json({
                status: 'error',
                message: 'Incorrect email or password'
            });
        }

        // 4) If everything ok, send token to client
        createSendToken(admin, 200, res);
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Protect routes
// @access  Private
exports.protect = async (req, res, next) => {
    try {
        // 1) Getting token and check if it's there
        let token;
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                status: 'error',
                message: 'You are not logged in! Please log in to get access.'
            });
        }

        // 2) Verification token
        const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

        // 3) Check if admin still exists
        const currentAdmin = await Admin.findById(decoded.id);
        if (!currentAdmin) {
            return res.status(401).json({
                status: 'error',
                message: 'The admin belonging to this token no longer exists.'
            });
        }

        // GRANT ACCESS TO PROTECTED ROUTE
        req.admin = currentAdmin;
        next();
    } catch (error) {
        res.status(401).json({
            status: 'error',
            message: 'You are not authorized to access this route.'
        });
    }
};

// @desc    Restrict to admin
// @access  Private
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        // roles ['admin']. role='user'
        if (!roles.includes(req.admin.role)) {
            return res.status(403).json({
                status: 'error',
                message: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};
