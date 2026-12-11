const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createProductSchema,
  updateProductSchema,
  searchProductsSchema
} = require('../validators/product.validator');
const { upload } = require('../config/cloudinary');

// Public routes (with optional auth for personalization)
router.get('/', optionalAuth, validate(searchProductsSchema, 'query'), productController.getProducts);
router.get('/featured', optionalAuth, productController.getFeaturedProducts);
router.get('/category/:slug', optionalAuth, productController.getProductsByCategory);
router.get('/:id', optionalAuth, productController.getProduct);

// Admin routes
router.use(authenticate, authorize('admin'));

router.post(
  '/',
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 5 }]),
  validate(createProductSchema),
  productController.createProduct
);

router.put(
  '/:id',
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 5 }]),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete('/:id', productController.deleteProduct);
router.patch('/:id/stock', productController.updateStock);

module.exports = router;
