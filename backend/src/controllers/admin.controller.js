const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Quotation = require('../models/Quotation');

/**
 * Get dashboard statistics
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      totalProducts,
      totalOrders,
      totalQuotations,
      recentOrders,
      lowStockProducts,
      revenueStats,
      ordersByMonth
    ] = await Promise.all([
      // Total customers
      User.countDocuments({ role: 'customer' }),

      // Total products
      Product.countDocuments(),

      // Total orders
      Order.countDocuments(),

      // Total quotations
      Quotation.countDocuments(),

      // Recent orders (last 10)
      Order.find()
        .populate('customer', 'name email company')
        .sort({ createdAt: -1 })
        .limit(10),

      // Low stock products (<10 units)
      Product.find({ stockQuantity: { $lt: 10 } })
        .select('name stockQuantity')
        .limit(10),

      // Revenue statistics
      Order.aggregate([
        {
          $match: {
            status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$pricing.total' },
            averageOrderValue: { $avg: '$pricing.total' }
          }
        }
      ]),

      // Orders by month (last 12 months)
      Order.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 12))
            }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            count: { $sum: 1 },
            revenue: { $sum: '$pricing.total' }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1 }
        }
      ])
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalCustomers,
          totalProducts,
          totalOrders,
          totalQuotations,
          totalRevenue: revenueStats[0]?.totalRevenue || 0,
          averageOrderValue: revenueStats[0]?.averageOrderValue || 0
        },
        recentOrders,
        lowStockProducts,
        ordersByMonth
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all customers with filtering and pagination
 */
exports.getCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const query = { role: 'customer' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [customers, total] = await Promise.all([
      User.find(query)
        .select('-password -refreshToken')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query)
    ]);

    // Get order counts for each customer
    const customersWithStats = await Promise.all(
      customers.map(async customer => {
        const orderCount = await Order.countDocuments({ customer: customer._id });
        const totalSpent = await Order.aggregate([
          {
            $match: {
              customer: customer._id,
              status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$pricing.total' }
            }
          }
        ]);

        return {
          ...customer.toObject(),
          orderCount,
          totalSpent: totalSpent[0]?.total || 0
        };
      })
    );

    res.json({
      success: true,
      data: {
        customers: customersWithStats,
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
 * Get single customer details
 */
exports.getCustomer = async (req, res, next) => {
  try {
    const customer = await User.findById(req.params.id).select('-password -refreshToken');

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get customer's orders
    const orders = await Order.find({ customer: customer._id })
      .populate('quotation', 'quotationNumber')
      .sort({ createdAt: -1 })
      .limit(10);

    // Get customer statistics
    const [orderCount, totalSpent] = await Promise.all([
      Order.countDocuments({ customer: customer._id }),
      Order.aggregate([
        {
          $match: {
            customer: customer._id,
            status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$pricing.total' }
          }
        }
      ])
    ]);

    res.json({
      success: true,
      data: {
        customer: {
          ...customer.toObject(),
          orderCount,
          totalSpent: totalSpent[0]?.total || 0
        },
        recentOrders: orders
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get inventory report
 */
exports.getInventoryReport = async (req, res, next) => {
  try {
    const [
      totalProducts,
      inStockProducts,
      lowStockProducts,
      outOfStockProducts,
      productsByCategory,
      topSellingProducts
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ stockQuantity: { $gt: 0 } }),
      Product.countDocuments({ stockQuantity: { $gt: 0, $lt: 10 } }),
      Product.countDocuments({ stockQuantity: 0 }),
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalStock: { $sum: '$stockQuantity' }
          }
        },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        {
          $unwind: '$categoryInfo'
        },
        {
          $project: {
            category: '$categoryInfo.name',
            count: 1,
            totalStock: 1
          }
        }
      ]),
      Product.find()
        .sort({ orderCount: -1 })
        .limit(10)
        .select('name orderCount stockQuantity basePrice')
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalProducts,
          inStockProducts,
          lowStockProducts,
          outOfStockProducts
        },
        productsByCategory,
        topSellingProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get sales report
 */
exports.getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = Object.keys(dateFilter).length > 0
      ? { createdAt: dateFilter }
      : {};

    const [
      salesByStatus,
      salesByMonth,
      topCustomers,
      topProducts
    ] = await Promise.all([
      // Sales by status
      Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            revenue: { $sum: '$pricing.total' }
          }
        }
      ]),

      // Sales by month
      Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            count: { $sum: 1 },
            revenue: { $sum: '$pricing.total' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      // Top customers
      Order.aggregate([
        {
          $match: {
            ...matchStage,
            status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
          }
        },
        {
          $group: {
            _id: '$customer',
            orderCount: { $sum: 1 },
            totalSpent: { $sum: '$pricing.total' }
          }
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'customerInfo'
          }
        },
        { $unwind: '$customerInfo' },
        {
          $project: {
            name: '$customerInfo.name',
            email: '$customerInfo.email',
            company: '$customerInfo.company',
            orderCount: 1,
            totalSpent: 1
          }
        }
      ]),

      // Top products
      Order.aggregate([
        { $match: matchStage },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            quantitySold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
          }
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 10 }
      ])
    ]);

    res.json({
      success: true,
      data: {
        salesByStatus,
        salesByMonth,
        topCustomers,
        topProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user role (Super Admin)
 */
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password -refreshToken');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};
