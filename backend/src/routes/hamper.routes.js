const express = require('express');
const router = express.Router();
const hamperController = require('../controllers/hamper.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createHamperSchema,
  updateHamperSchema
} = require('../validators/hamper.validator');

// All hamper routes require authentication
router.use(authenticate);

router.get('/', hamperController.getHampers);
router.get('/:id', hamperController.getHamper);
router.post('/', validate(createHamperSchema), hamperController.createHamper);
router.put('/:id', validate(updateHamperSchema), hamperController.updateHamper);
router.delete('/:id', hamperController.deleteHamper);

// Product management within hamper
router.post('/:id/products', hamperController.addProduct);
router.delete('/:id/products/:productId', hamperController.removeProduct);

module.exports = router;
