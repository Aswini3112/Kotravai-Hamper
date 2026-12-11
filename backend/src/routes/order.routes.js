const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All order routes require authentication
router.use(authenticate);

router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrder);
router.post('/', orderController.createOrder);
router.post('/direct', orderController.createOrderDirect);
router.post('/:id/cancel', orderController.cancelOrder);

// Admin routes
router.patch('/:id/status', authorize('admin'), orderController.updateOrderStatus);
router.post('/:id/tracking', authorize('admin'), orderController.addTracking);
router.get('/stats/overview', authorize('admin'), orderController.getOrderStats);

module.exports = router;
