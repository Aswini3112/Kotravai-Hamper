const Product = require('../models/Product');
const Category = require('../models/Category');

/**
 * Get all products with filtering, sorting, and pagination
 */
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      tags,
      ecofriendly,
      inStock,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    // Build query
    const query = {};

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range
    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = Number(minPrice);
      if (maxPrice) query.basePrice.$lte = Number(maxPrice);
    }

    // Tags filter
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    // Sustainability filter
    if (ecofriendly === 'true') {
      query['sustainability.ecofriendly'] = true;
    }

    // Stock filter
    if (inStock === 'true') {
      query.stockQuantity = { $gt: 0 };
    }

    // Build sort
    const sort = {};
    if (sortBy === 'price') {
      sort.basePrice = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'name') {
      sort.name = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'popularity') {
      sort.orderCount = -1; // Most popular first
    } else {
      sort.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    // Add text score for text search
    if (search) {
      sort.score = { $meta: 'textScore' };
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single product by ID
 */
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new product (Admin only)
 */
exports.createProduct = async (req, res, next) => {
  try {
    const productData = req.body;

    // Verify category exists
    const category = await Category.findById(productData.category);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    // Handle image upload
    if (req.file) {
      productData.image = req.file.path;
    }

    // Handle multiple images
    if (req.files?.images) {
      productData.images = req.files.images.map(file => file.path);
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update product (Admin only)
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const updates = req.body;

    // Verify category if being updated
    if (updates.category) {
      const category = await Category.findById(updates.category);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category'
        });
      }
    }

    // Handle image upload
    if (req.file) {
      updates.image = req.file.path;
    }

    // Handle multiple images
    if (req.files?.images) {
      updates.images = req.files.images.map(file => file.path);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete product (Admin only)
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update product stock (Admin only)
 */
exports.updateStock = async (req, res, next) => {
  try {
    const { stockQuantity } = req.body;

    if (typeof stockQuantity !== 'number' || stockQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid stock quantity'
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stockQuantity },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get featured/popular products
 */
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 8;

    const products = await Product.find({ stockQuantity: { $gt: 0 } })
      .populate('category', 'name slug')
      .sort({ orderCount: -1, createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get products by category
 */
exports.getProductsByCategory = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // Find category
    const category = await Category.findOne({ slug });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find({ category: category._id })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments({ category: category._id })
    ]);

    res.json({
      success: true,
      data: {
        category,
        products,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
