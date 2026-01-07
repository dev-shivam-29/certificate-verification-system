const Admin = require('../models/Admin');
const Certificate = require('../models/Certificate');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
exports.getDashboardStats = async (req, res) => {
    try {
        const [totalCertificates, verifiedCertificates, pendingCertificates, totalAdmins] = await Promise.all([
            Certificate.countDocuments(),
            Certificate.countDocuments({ status: 'verified' }),
            Certificate.countDocuments({ status: 'pending' }),
            Admin.countDocuments()
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                stats: {
                    totalCertificates,
                    verifiedCertificates,
                    pendingCertificates,
                    totalAdmins
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Get admin profile
 * @route   GET /api/admin/profile
 * @access  Private/Admin
 */
exports.getProfile = async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin._id).select('-password');
        
        if (!admin) {
            return res.status(404).json({
                status: 'error',
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                admin
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Update admin profile
 * @route   PATCH /api/admin/profile
 * @access  Private/Admin
 */
exports.updateProfile = async (req, res) => {
    try {
        // Filter out unwanted fields
        const filteredBody = {};
        const allowedFields = ['name', 'email'];
        
        Object.keys(req.body).forEach(key => {
            if (allowedFields.includes(key)) {
                filteredBody[key] = req.body[key];
            }
        });

        const updatedAdmin = await Admin.findByIdAndUpdate(
            req.admin._id,
            filteredBody,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedAdmin) {
            return res.status(404).json({
                status: 'error',
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                admin: updatedAdmin
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                status: 'error',
                message: 'Email already in use'
            });
        }
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Update admin password
 * @route   PATCH /api/admin/update-password
 * @access  Private/Admin
 */
exports.updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // 1) Get admin from the collection
        const admin = await Admin.findById(req.admin._id).select('+password');

        // 2) Check if current password is correct
        if (!(await admin.comparePassword(currentPassword))) {
            return res.status(401).json({
                status: 'error',
                message: 'Your current password is wrong.'
            });
        }

        // 3) Check if new password matches confirm password
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                status: 'error',
                message: 'New password and confirm password do not match.'
            });
        }

        // 4) Update password
        admin.password = newPassword;
        await admin.save();

        // 5) Log the admin in, send JWT
        const jwt = require('jsonwebtoken');
        const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE
        });

        res.status(200).json({
            status: 'success',
            token,
            data: {
                admin: {
                    _id: admin._id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Delete admin profile
 * @route   DELETE /api/admin/profile
 * @access  Private/Admin
 */
exports.deleteProfile = async (req, res) => {
    try {
        // Prevent deletion of the last admin
        const adminCount = await Admin.countDocuments();
        if (adminCount <= 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot delete the last admin account'
            });
        }

        await Admin.findByIdAndDelete(req.admin._id);

        res.status(204).json({
            status: 'success',
            data: null
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Get all admins (only for super admin)
 * @route   GET /api/admin
 * @access  Private/SuperAdmin
 */
exports.getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.find().select('-password');

        res.status(200).json({
            status: 'success',
            results: admins.length,
            data: {
                admins
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Create admin (only for super admin)
 * @route   POST /api/admin
 * @access  Private/SuperAdmin
 */
exports.createAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if admin already exists
        const adminExists = await Admin.findOne({ email });
        if (adminExists) {
            return res.status(400).json({
                status: 'error',
                message: 'Admin with this email already exists'
            });
        }

        // Create new admin
        const admin = await Admin.create({
            name,
            email,
            password,
            role: role || 'admin' // Default to 'admin' role if not specified
        });

        // Remove password from output
        admin.password = undefined;

        res.status(201).json({
            status: 'success',
            data: {
                admin
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                status: 'error',
                message: 'Email already in use'
            });
        }
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Get admin by ID (only for super admin)
 * @route   GET /api/admin/:id
 * @access  Private/SuperAdmin
 */
exports.getAdmin = async (req, res) => {
    try {
        const admin = await Admin.findById(req.params.id).select('-password');

        if (!admin) {
            return res.status(404).json({
                status: 'error',
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                admin
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Update admin (only for super admin)
 * @route   PATCH /api/admin/:id
 * @access  Private/SuperAdmin
 */
exports.updateAdmin = async (req, res) => {
    try {
        // Filter out unwanted fields
        const { password, ...filteredBody } = req.body;

        const updatedAdmin = await Admin.findByIdAndUpdate(
            req.params.id,
            filteredBody,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedAdmin) {
            return res.status(404).json({
                status: 'error',
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                admin: updatedAdmin
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                status: 'error',
                message: 'Email already in use'
            });
        }
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

/**
 * @desc    Delete admin (only for super admin)
 * @route   DELETE /api/admin/:id
 * @access  Private/SuperAdmin
 */
exports.deleteAdmin = async (req, res) => {
    try {
        // Prevent deletion of self
        if (req.params.id === req.admin._id.toString()) {
            return res.status(400).json({
                status: 'error',
                message: 'You cannot delete your own account'
            });
        }

        // Prevent deletion of the last admin
        const adminCount = await Admin.countDocuments();
        if (adminCount <= 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot delete the last admin account'
            });
        }

        const admin = await Admin.findByIdAndDelete(req.params.id);

        if (!admin) {
            return res.status(404).json({
                status: 'error',
                message: 'Admin not found'
            });
        }

        res.status(204).json({
            status: 'success',
            data: null
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};
