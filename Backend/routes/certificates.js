const express = require('express');
const multer = require('multer');
const path = require('path');
const certificateController = require('../controllers/certificateController');
const authController = require('../controllers/authController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `cert-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
            file.mimetype === 'application/vnd.ms-excel') {
            cb(null, true);
        } else {
            cb(new Error('Please upload only Excel files (.xlsx, .xls)'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Public routes
router.get('/:id', certificateController.getCertificate);
router.get('/:id/download', certificateController.downloadCertificate);

// Protected routes (require authentication and admin role)
router.use(authController.protect);
router.use(authController.restrictTo('admin'));

router
    .route('/')
    .get(certificateController.getAllCertificates)
    .post(certificateController.createCertificate);

router.post('/upload', upload.single('file'), certificateController.uploadCertificates);
router.patch('/:id/verify', certificateController.verifyCertificate);

module.exports = router;
