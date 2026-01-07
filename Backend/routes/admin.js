const express = require('express');
const adminController = require('../controllers/adminController');
const authController = require('../controllers/authController');

const router = express.Router();

// Protect all routes after this middleware
router.use(authController.protect);
router.use(authController.restrictTo('admin'));

// Admin dashboard statistics
router.get('/stats', adminController.getDashboardStats);

// Admin profile management
router
    .route('/profile')
    .get(adminController.getProfile)
    .patch(adminController.updateProfile)
    .delete(adminController.deleteProfile);

// Admin password management
router.patch('/update-password', adminController.updatePassword);

// Admin management (only for super admin)
router
    .route('/')
    .get(adminController.getAllAdmins)
    .post(authController.restrictTo('super-admin'), adminController.createAdmin);

router
    .route('/:id')
    .get(adminController.getAdmin)
    .patch(authController.restrictTo('super-admin'), adminController.updateAdmin)
    .delete(authController.restrictTo('super-admin'), adminController.deleteAdmin);

module.exports = router;
