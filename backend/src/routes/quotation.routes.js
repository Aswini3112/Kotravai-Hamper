const express = require('express');
const router = express.Router();
const quotationController = require('../controllers/quotation.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All quotation routes require authentication
router.use(authenticate);

router.get('/', quotationController.getQuotations);
router.get('/:id', quotationController.getQuotation);
router.post('/', quotationController.createQuotation);
// Direct creation: items sent inline (no saved hamperId required)
router.post('/direct', quotationController.createQuotationDirect);
router.delete('/:id', quotationController.deleteQuotation);

// Customer actions
router.post('/:id/accept', quotationController.acceptQuotation);
router.post('/:id/reject', quotationController.rejectQuotation);

// PDF generation
router.get('/:id/pdf', quotationController.generatePDF);

// Admin routes
router.put('/:id', authorize('admin'), quotationController.updateQuotation);
router.post('/:id/send', authorize('admin'), quotationController.sendQuotation);

module.exports = router;
