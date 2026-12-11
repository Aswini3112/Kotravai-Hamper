const Hamper = require('../models/Hamper');
const Product = require('../models/Product');

/**
 * Get user's hampers
 */
exports.getHampers = async (req, res, next) => {
  try {
    const hampers = await Hamper.find({ user: req.user._id })
      .populate('products.product', 'name image basePrice')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { hampers }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single hamper
 */
exports.getHamper = async (req, res, next) => {
  try {
    const hamper = await Hamper.findById(req.params.id)
      .populate('products.product', 'name image basePrice category');

    if (!hamper) {
      return res.status(404).json({
        success: false,
        message: 'Hamper not found'
      });
    }

    // Check ownership
    if (hamper.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { hamper }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create hamper
 */
exports.createHamper = async (req, res, next) => {
  try {
    const { name, occasion, budget, products, customization } = req.body;

    // Verify all products exist and have stock
    const productIds = products.map(p => p.product);
    const foundProducts = await Product.find({ _id: { $in: productIds } });

    if (foundProducts.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more products not found'
      });
    }

    // Check stock availability
    for (const item of products) {
      const product = foundProducts.find(p => p._id.toString() === item.product);
      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
        });
      }
    }

    // Create hamper
    const hamper = await Hamper.create({
      user: req.user._id,
      name,
      occasion,
      budget,
      products,
      customization
    });

    // Populate products
    await hamper.populate('products.product', 'name image basePrice');

    res.status(201).json({
      success: true,
      message: 'Hamper created successfully',
      data: { hamper }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update hamper
 */
exports.updateHamper = async (req, res, next) => {
  try {
    const hamper = await Hamper.findById(req.params.id);

    if (!hamper) {
      return res.status(404).json({
        success: false,
        message: 'Hamper not found'
      });
    }

    // Check ownership
    if (hamper.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { name, occasion, budget, products, customization } = req.body;

    // If products are being updated, verify them
    if (products) {
      const productIds = products.map(p => p.product);
      const foundProducts = await Product.find({ _id: { $in: productIds } });

      if (foundProducts.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more products not found'
        });
      }

      // Check stock
      for (const item of products) {
        const product = foundProducts.find(p => p._id.toString() === item.product);
        if (product.stockQuantity < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
          });
        }
      }

      hamper.products = products;
    }

    if (name) hamper.name = name;
    if (occasion) hamper.occasion = occasion;
    if (budget !== undefined) hamper.budget = budget;
    if (customization) hamper.customization = { ...hamper.customization, ...customization };

    await hamper.save();
    await hamper.populate('products.product', 'name image basePrice');

    res.json({
      success: true,
      message: 'Hamper updated successfully',
      data: { hamper }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete hamper
 */
exports.deleteHamper = async (req, res, next) => {
  try {
    const hamper = await Hamper.findById(req.params.id);

    if (!hamper) {
      return res.status(404).json({
        success: false,
        message: 'Hamper not found'
      });
    }

    // Check ownership
    if (hamper.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await hamper.deleteOne();

    res.json({
      success: true,
      message: 'Hamper deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add product to hamper
 */
exports.addProduct = async (req, res, next) => {
  try {
    const { productId, quantity, customization } = req.body;

    const hamper = await Hamper.findById(req.params.id);

    if (!hamper) {
      return res.status(404).json({
        success: false,
        message: 'Hamper not found'
      });
    }

    // Check ownership
    if (hamper.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock
    if (product.stockQuantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stockQuantity}`
      });
    }

    // Check if product already in hamper
    const existingIndex = hamper.products.findIndex(
      p => p.product.toString() === productId
    );

    if (existingIndex > -1) {
      // Update quantity
      hamper.products[existingIndex].quantity += quantity;
      if (customization) {
        hamper.products[existingIndex].customization = customization;
      }
    } else {
      // Add new product
      hamper.products.push({
        product: productId,
        quantity,
        customization
      });
    }

    await hamper.save();
    await hamper.populate('products.product', 'name image basePrice');

    res.json({
      success: true,
      message: 'Product added to hamper',
      data: { hamper }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove product from hamper
 */
exports.removeProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const hamper = await Hamper.findById(req.params.id);

    if (!hamper) {
      return res.status(404).json({
        success: false,
        message: 'Hamper not found'
      });
    }

    // Check ownership
    if (hamper.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Remove product
    hamper.products = hamper.products.filter(
      p => p.product.toString() !== productId
    );

    await hamper.save();
    await hamper.populate('products.product', 'name image basePrice');

    res.json({
      success: true,
      message: 'Product removed from hamper',
      data: { hamper }
    });
  } catch (error) {
    next(error);
  }
};
