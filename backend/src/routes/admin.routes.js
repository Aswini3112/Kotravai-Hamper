const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require admin role
router.use(authenticate, authorize('admin'));

router.get('/dashboard', adminController.getDashboardStats);
router.get('/customers', adminController.getCustomers);
router.get('/customers/:id', adminController.getCustomer);
router.get('/inventory', adminController.getInventoryReport);
router.get('/sales', adminController.getSalesReport);
router.patch('/users/:id/role', adminController.updateUserRole);

module.exports = router;
