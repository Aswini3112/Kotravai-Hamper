const Order = require('../models/Order');
const Order = require('../models/Order');
const Quotation = require('../models/Quotation');
const Product = require('../models/Product');
const { sendEmail } = require('../config/email');

/**
 * Get user's orders
 */
exports.getOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = req.user.role === 'admin' ? {} : { customer: req.user._id };

    if (status) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('customer', 'name email company')
        .populate('quotation', 'quotationNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        orders,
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
 * Get single order
 */
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email company phone address')
      .populate('quotation');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check access
    if (
      req.user.role !== 'admin' &&
      order.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create order from quotation
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { quotationId, deliveryAddress, deliveryDate, paymentMethod } = req.body;

    // Find quotation
    const quotation = await Quotation.findById(quotationId);

    if (!quotation) {
      return res.status(400).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check ownership
    if (quotation.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check quotation status — allow draft or accepted (not converted/rejected/expired)
    if (['converted', 'rejected', 'expired'].includes(quotation.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot place order on a ${quotation.status} quotation`
      });
    }

    // Check if expired
    if (new Date() > quotation.validUntil) {
      return res.status(400).json({
        success: false,
        message: 'Quotation has expired'
      });
    }

    // Check product stock (only for items that have a product reference)
    for (const item of quotation.items) {
      if (!item.product) continue;
      const product = await Product.findById(item.product);
      if (product && product.stockQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${item.name}. Available: ${product.stockQuantity}`
        });
      }
    }

    // Create order
    const order = await Order.create({
      customer: quotation.customer,
      quotation: quotationId,
      items: quotation.items,
      pricing: quotation.pricing,
      deliveryAddress,
      deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
      paymentMethod,
      status: 'pending'
    });

    // Update product stock and order counts
    for (const item of quotation.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stockQuantity: -item.quantity,
          orderCount: 1
        }
      });
    }

    // Update quotation status
    quotation.status = 'converted';
    await quotation.save();

    await order.populate('customer', 'name email company');

    // Send confirmation email
    try {
      await sendEmail({
        to: order.customer.email,
        subject: `Order Confirmation ${order.orderNumber}`,
        template: 'orderConfirmation',
        data: {
          customerName: order.customer.name,
          orderNumber: order.orderNumber,
          items: order.items,
          pricing: order.pricing,
          deliveryDate: order.deliveryDate
        }
      });
    } catch (emailError) {
      console.error('Failed to send order confirmation:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update order status (Admin only)
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const order = await Order.findById(req.params.id).populate('customer', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const oldStatus = order.status;
    order.status = status;

    // Add tracking event
    order.tracking.push({
      status,
      description: notes || `Order status updated to ${status}`,
      timestamp: new Date()
    });

    await order.save();

    // Send email notification on status change
    try {
      const statusMessages = {
        confirmed: 'Your order has been confirmed and is being prepared.',
        processing: 'Your order is now being processed.',
        shipped: 'Your order has been shipped!',
        delivered: 'Your order has been delivered. Thank you for your business!',
        cancelled: 'Your order has been cancelled.'
      };

      if (statusMessages[status]) {
        await sendEmail({
          to: order.customer.email,
          subject: `Order ${order.orderNumber} - Status Update`,
          template: 'orderStatus',
          data: {
            customerName: order.customer.name,
            orderNumber: order.orderNumber,
            status,
            message: statusMessages[status],
            notes
          }
        });
      }
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add tracking event (Admin only)
 */
exports.addTracking = async (req, res, next) => {
  try {
    const { status, description, location } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.tracking.push({
      status: status || order.status,
      description,
      location,
      timestamp: new Date()
    });

    await order.save();

    res.json({
      success: true,
      message: 'Tracking event added successfully',
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel order
 */
exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check access
    if (
      req.user.role !== 'admin' &&
      order.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Can only cancel pending or confirmed orders
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status: ${order.status}`
      });
    }

    order.status = 'cancelled';
    order.tracking.push({
      status: 'cancelled',
      description: reason || 'Order cancelled',
      timestamp: new Date()
    });

    await order.save();

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stockQuantity: item.quantity }
      });
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get order statistics (Admin only)
 */
exports.getOrderStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      revenueStats
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'confirmed' }),
      Order.countDocuments({ status: 'shipped' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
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
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        ordersByStatus: {
          pending: pendingOrders,
          confirmed: confirmedOrders,
          shipped: shippedOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        revenue: {
          total: revenueStats[0]?.totalRevenue || 0,
          averageOrderValue: revenueStats[0]?.averageOrderValue || 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create order directly from items (no quotation required).
 * Used by HamperBuilder "Place Order" button.
 */
exports.createOrderDirect = async (req, res, next) => {
  try {
    const {
      hamperName, quantity, items,
      deliveryAddress, deliveryDate, paymentMethod, notes,
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Items are required' });
    }
    if (!deliveryAddress?.street || !deliveryAddress?.city || !deliveryAddress?.state || !deliveryAddress?.zipCode) {
      return res.status(400).json({ success: false, message: 'Complete delivery address is required' });
    }

    const qty = Number(quantity) || 1;

    // Build order items — multiply per-hamper qty by number of hampers
    const orderItems = items.map(item => ({
      product:      item.product || undefined,
      name:         item.name,
      quantity:     (item.quantity ?? item.qty ?? 1) * qty,
      price:        item.price || 0,
      customization: item.customization || '',
    }));

    // Calculate pricing
    const subtotal    = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const bulkDiscount = qty >= 50 ? subtotal * 0.05 : 0;
    const customization = 1500;
    const shipping    = 2500;
    const gst         = (subtotal - bulkDiscount + customization) * 0.18;
    const total       = subtotal - bulkDiscount + customization + shipping + gst;

    const pricing = { subtotal, bulkDiscount, customization, shipping, gst, total };

    const order = new Order({
      customer:     req.user._id,
      items:        orderItems,
      pricing,
      deliveryAddress,
      deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
      paymentMethod: paymentMethod || 'bank_transfer',
      notes:        hamperName || notes || '',
      status:       'pending',
    });

    await order.save();
    await order.populate('customer', 'name email company');

    // Send confirmation email (non-blocking)
    sendEmail({
      to:       order.customer.email,
      subject:  `Order Confirmed — ${order.orderNumber}`,
      template: 'orderConfirmation',
      data: {
        customerName: order.customer.name,
        orderNumber:  order.orderNumber,
        items:        order.items,
        pricing:      order.pricing,
        deliveryDate: order.deliveryDate,
      },
    }).catch(err => console.error('Email error:', err));

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};
