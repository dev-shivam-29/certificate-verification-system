const Certificate = require('../models/Certificate');
const fs = require('fs');
const xlsx = require('xlsx');
const path = require('path');
const PDFDocument = require('pdfkit');

// @desc    Get all certificates
// @route   GET /api/certificates
// @access  Private/Admin
exports.getAllCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find().sort('-createdAt');
        
        res.status(200).json({
            status: 'success',
            results: certificates.length,
            data: {
                certificates
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Get certificate by ID
// @route   GET /api/certificates/:id
// @access  Public
exports.getCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({ certificateId: req.params.id });
        
        if (!certificate) {
            return res.status(404).json({
                status: 'error',
                message: 'No certificate found with that ID'
            });
        }
        
        res.status(200).json({
            status: 'success',
            data: {
                certificate
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Create certificate
// @route   POST /api/certificates
// @access  Private/Admin
exports.createCertificate = async (req, res) => {
    try {
        const newCertificate = await Certificate.create(req.body);
        
        res.status(201).json({
            status: 'success',
            data: {
                certificate: newCertificate
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Upload certificates via Excel
// @route   POST /api/certificates/upload
// @access  Private/Admin
exports.uploadCertificates = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                status: 'error',
                message: 'Please upload an Excel file'
            });
        }
        
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet);
        
        // Process and validate data
        const certificates = [];
        const errors = [];
        
        for (let i = 0; i < data.length; i++) {
            try {
                const certData = {
                    certificateId: data[i].certificateId,
                    studentName: data[i].studentName,
                    email: data[i].email,
                    internshipDomain: data[i].internshipDomain,
                    startDate: new Date(data[i].startDate),
                    endDate: new Date(data[i].endDate),
                    status: 'verified',
                    verifiedBy: req.admin._id,
                    verifiedAt: Date.now()
                };
                
                // Validate required fields
                if (!certData.certificateId || !certData.studentName || !certData.email || 
                    !certData.internshipDomain || !certData.startDate || !certData.endDate) {
                    throw new Error(`Row ${i + 2}: Missing required fields`);
                }
                
                // Check if certificate ID already exists
                const exists = await Certificate.findOne({ certificateId: certData.certificateId });
                if (exists) {
                    throw new Error(`Row ${i + 2}: Certificate ID ${certData.certificateId} already exists`);
                }
                
                certificates.push(certData);
            } catch (error) {
                errors.push(`Row ${i + 2}: ${error.message}`);
            }
        }
        
        if (certificates.length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'No valid certificates to import',
                errors
            });
        }
        
        // Save to database
        const createdCertificates = await Certificate.insertMany(certificates);
        
        // Delete the uploaded file
        fs.unlinkSync(req.file.path);
        
        res.status(201).json({
            status: 'success',
            message: `${certificates.length} certificates imported successfully`,
            data: {
                certificates: createdCertificates
            },
            errors: errors.length > 0 ? errors : undefined
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Download certificate as PDF
// @route   GET /api/certificates/:id/download
// @access  Public
exports.downloadCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({ certificateId: req.params.id });
        
        if (!certificate) {
            return res.status(404).json({
                status: 'error',
                message: 'No certificate found with that ID'
            });
        }
        
        // Create PDF document
        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
        });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificate.certificateId}.pdf`);
        
        // Pipe PDF to response
        doc.pipe(res);
        
        // Add decorative border
        doc.rect(50, 50, 742, 500).stroke();
        doc.rect(60, 60, 722, 480).stroke();
        
        // Add content to PDF
        doc
            .fontSize(48)
            .font('Helvetica-Bold')
            .fillColor('#1a237e')
            .text('CERTIFICATE OF COMPLETION', 0, 120, { align: 'center' })
            .fontSize(24)
            .font('Helvetica')
            .fillColor('#000000')
            .text('This is to certify that', 0, 220, { align: 'center' })
            .fontSize(36)
            .font('Helvetica-Bold')
            .fillColor('#1976d2')
            .text(certificate.studentName, 0, 260, { align: 'center' })
            .fontSize(18)
            .font('Helvetica')
            .fillColor('#000000')
            .text(`has successfully completed the ${certificate.internshipDomain} internship program`, 0, 320, { align: 'center' })
            .text(`from ${certificate.startDate.toLocaleDateString()} to ${certificate.endDate.toLocaleDateString()}`, 0, 360, { align: 'center' })
            .fontSize(14)
            .fillColor('#666666')
            .text(`Certificate ID: ${certificate.certificateId}`, 0, 450, { align: 'center' })
            .fontSize(12)
            .text('This certificate is digitally verified and can be verified online', 0, 480, { align: 'center' });
        
        // Finalize the PDF and end the stream
        doc.end();
        
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Verify certificate
// @route   PATCH /api/certificates/:id/verify
// @access  Private/Admin
exports.verifyCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOneAndUpdate(
            { certificateId: req.params.id },
            {
                status: 'verified',
                verifiedBy: req.admin._id,
                verifiedAt: Date.now()
            },
            { new: true, runValidators: true }
        );
        
        if (!certificate) {
            return res.status(404).json({
                status: 'error',
                message: 'No certificate found with that ID'
            });
        }
        
        res.status(200).json({
            status: 'success',
            data: {
                certificate
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};
