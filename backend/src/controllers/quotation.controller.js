const Quotation = require('../models/Quotation');
const Hamper = require('../models/Hamper');
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const { sendEmail } = require('../config/email');

/**
 * Calculate pricing with bulk discounts, customization, shipping, and GST
 */
const calculatePricing = (items, customizationFee = 0) => {
  // Calculate subtotal
  let subtotal = 0;
  let totalQuantity = 0;

  for (const item of items) {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    totalQuantity += item.quantity;
  }

  // Bulk discount (5% for orders >= 50 units)
  const bulkDiscountThreshold = 50;
  const bulkDiscountRate = 0.05;
  let bulkDiscount = 0;

  if (totalQuantity >= bulkDiscountThreshold) {
    bulkDiscount = subtotal * bulkDiscountRate;
  }

  // Customization fee
  const customization = customizationFee;

  // Shipping (₹2500 flat rate for now)
  const shipping = 2500;

  // Calculate subtotal after discount
  const subtotalAfterDiscount = subtotal - bulkDiscount + customization;

  // GST (18%)
  const gstRate = 0.18;
  const gst = subtotalAfterDiscount * gstRate;

  // Total
  const total = subtotalAfterDiscount + shipping + gst;

  return {
    subtotal,
    bulkDiscount,
    customization,
    shipping,
    gst,
    total,
    totalQuantity
  };
};

/**
 * Get user's quotations
 */
exports.getQuotations = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { customer: req.user._id };

    const quotations = await Quotation.find(query)
      .populate('customer', 'name email company')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { quotations }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single quotation
 */
exports.getQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('customer', 'name email company phone address');

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check access
    if (
      req.user.role !== 'admin' &&
      quotation.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { quotation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create quotation from hamper
 */
exports.createQuotation = async (req, res, next) => {
  try {
    const { hamperId, notes, customizationFee } = req.body;

    // Find hamper
    const hamper = await Hamper.findById(hamperId).populate('products.product');

    if (!hamper) {
      return res.status(400).json({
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

    // Build items array
    const items = hamper.products.map(item => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.basePrice,
      customization: item.customization
    }));

    // Calculate pricing
    const pricing = calculatePricing(items, customizationFee || 0);

    // Create quotation
    const quotation = await Quotation.create({
      customer: hamper.user,
      items,
      pricing,
      notes,
      status: 'draft'
    });

    await quotation.populate('customer', 'name email company');

    res.status(201).json({
      success: true,
      message: 'Quotation created successfully',
      data: { quotation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create quotation directly from items array (no saved hamperId required).
 * Used by the HamperBuilder when the user clicks "Generate Quotation" directly.
 */
exports.createQuotationDirect = async (req, res, next) => {
  try {
    const { hamperName, quantity, items, notes, customizationFee } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Items array is required' });
    }

    // Build items — we look up each product to get the canonical price
    const builtItems = [];
    for (const item of items) {
      // item may have a product id or just a name + price from AI recommendations
      let price = item.price;
      if (item.product) {
        const p = await Product.findById(item.product);
        if (p) price = p.basePrice;
      }
      builtItems.push({
        product:      item.product || undefined,
        name:         item.name,
        quantity:     item.quantity,
        price:        price || 0,
        customization: item.customization || '',
      });
    }

    // Multiply per-hamper items by quantity for pricing (bulk order)
    const orderItems = builtItems.map(i => ({ ...i, quantity: i.quantity * (quantity || 1) }));
    const pricing = calculatePricing(orderItems, customizationFee || 0);

    const quotation = await Quotation.create({
      customer: req.user._id,
      items:    orderItems,
      pricing,
      notes:    hamperName || notes || '',
      status:   'draft',
    });

    await quotation.populate('customer', 'name email company');

    res.status(201).json({
      success: true,
      message: 'Quotation created successfully',
      data: { quotation },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update quotation (Admin only)
 */
exports.updateQuotation = async (req, res, next) => {
  try {
    const { items, notes, status, customizationFee } = req.body;

    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Update items if provided
    if (items) {
      quotation.items = items;
      // Recalculate pricing
      quotation.pricing = calculatePricing(items, customizationFee || 0);
    }

    if (notes !== undefined) quotation.notes = notes;
    if (status) quotation.status = status;

    await quotation.save();
    await quotation.populate('customer', 'name email company');

    res.json({
      success: true,
      message: 'Quotation updated successfully',
      data: { quotation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete quotation
 */
exports.deleteQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check access
    if (
      req.user.role !== 'admin' &&
      quotation.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await quotation.deleteOne();

    res.json({
      success: true,
      message: 'Quotation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send quotation via email (Admin only)
 */
exports.sendQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('customer', 'name email company');

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Update status to sent
    quotation.status = 'sent';
    await quotation.save();

    // Send email with quotation details
    try {
      await sendEmail({
        to: quotation.customer.email,
        subject: `Quotation ${quotation.quotationNumber} from Kotravai Hamper`,
        template: 'quotation',
        data: {
          customerName: quotation.customer.name,
          quotationNumber: quotation.quotationNumber,
          items: quotation.items,
          pricing: quotation.pricing,
          validUntil: quotation.validUntil,
          notes: quotation.notes
        }
      });

      res.json({
        success: true,
        message: 'Quotation sent successfully'
      });
    } catch (emailError) {
      console.error('Email error:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send quotation email'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Generate PDF for quotation
 */
exports.generatePDF = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('customer', 'name email company phone address');

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check access
    if (
      req.user.role !== 'admin' &&
      quotation.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=quotation-${quotation.quotationNumber}.pdf`
    );

    // Pipe PDF to response
    doc.pipe(res);

    // Add content
    // Header
    doc.fontSize(20).text('Kotravai Hamper', { align: 'center' });
    doc.fontSize(10).text('AI-Powered Corporate Gifting Platform', { align: 'center' });
    doc.moveDown();

    // Quotation details
    doc.fontSize(16).text(`Quotation ${quotation.quotationNumber}`, { underline: true });
    doc.moveDown();

    doc.fontSize(10);
    doc.text(`Date: ${quotation.createdAt.toLocaleDateString()}`);
    doc.text(`Valid Until: ${quotation.validUntil.toLocaleDateString()}`);
    doc.text(`Status: ${quotation.status.toUpperCase()}`);
    doc.moveDown();

    // Customer details
    doc.fontSize(12).text('Bill To:', { underline: true });
    doc.fontSize(10);
    doc.text(quotation.customer.name);
    if (quotation.customer.company) {
      doc.text(quotation.customer.company);
    }
    doc.text(quotation.customer.email);
    if (quotation.customer.phone) {
      doc.text(quotation.customer.phone);
    }
    doc.moveDown();

    // Items table
    doc.fontSize(12).text('Items:', { underline: true });
    doc.moveDown(0.5);

    // Table header
    const tableTop = doc.y;
    const col1 = 50;
    const col2 = 250;
    const col3 = 350;
    const col4 = 450;

    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Item', col1, tableTop);
    doc.text('Qty', col2, tableTop);
    doc.text('Price', col3, tableTop);
    doc.text('Total', col4, tableTop);

    doc.font('Helvetica');

    // Table rows
    let y = tableTop + 20;
    quotation.items.forEach(item => {
      doc.text(item.name, col1, y, { width: 190 });
      doc.text(item.quantity.toString(), col2, y);
      doc.text(`₹${item.price.toLocaleString('en-IN')}`, col3, y);
      doc.text(`₹${(item.price * item.quantity).toLocaleString('en-IN')}`, col4, y);
      y += 20;
      if (item.customization) {
        doc.fontSize(8).fillColor('gray');
        doc.text(`Customization: ${item.customization}`, col1, y, { width: 190 });
        doc.fontSize(10).fillColor('black');
        y += 15;
      }
    });

    doc.moveDown(2);

    // Pricing summary
    const summaryX = 350;
    y = doc.y;

    doc.text('Subtotal:', summaryX, y);
    doc.text(`₹${quotation.pricing.subtotal.toLocaleString('en-IN')}`, 450, y);
    y += 20;

    if (quotation.pricing.bulkDiscount > 0) {
      doc.text('Bulk Discount:', summaryX, y);
      doc.text(`-₹${quotation.pricing.bulkDiscount.toLocaleString('en-IN')}`, 450, y);
      y += 20;
    }

    if (quotation.pricing.customization > 0) {
      doc.text('Customization:', summaryX, y);
      doc.text(`₹${quotation.pricing.customization.toLocaleString('en-IN')}`, 450, y);
      y += 20;
    }

    doc.text('Shipping:', summaryX, y);
    doc.text(`₹${quotation.pricing.shipping.toLocaleString('en-IN')}`, 450, y);
    y += 20;

    doc.text('GST (18%):', summaryX, y);
    doc.text(`₹${quotation.pricing.gst.toLocaleString('en-IN')}`, 450, y);
    y += 20;

    doc.font('Helvetica-Bold').fontSize(12);
    doc.text('Total:', summaryX, y);
    doc.text(`₹${quotation.pricing.total.toLocaleString('en-IN')}`, 450, y);

    // Notes
    if (quotation.notes) {
      doc.moveDown(2);
      doc.font('Helvetica').fontSize(10);
      doc.text('Notes:', { underline: true });
      doc.text(quotation.notes);
    }

    // Footer
    doc.moveDown(2);
    doc.fontSize(8).fillColor('gray');
    doc.text('Thank you for your business!', { align: 'center' });
    doc.text('Kotravai Hamper - Sustainable Corporate Gifting', { align: 'center' });

    // Finalize PDF
    doc.end();
  } catch (error) {
    next(error);
  }
};

/**
 * Accept quotation (Customer)
 */
exports.acceptQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check ownership
    if (quotation.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if expired
    if (new Date() > quotation.validUntil) {
      return res.status(400).json({
        success: false,
        message: 'Quotation has expired'
      });
    }

    quotation.status = 'accepted';
    await quotation.save();

    res.json({
      success: true,
      message: 'Quotation accepted successfully',
      data: { quotation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject quotation (Customer)
 */
exports.rejectQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check ownership
    if (quotation.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    quotation.status = 'rejected';
    await quotation.save();

    res.json({
      success: true,
      message: 'Quotation rejected',
      data: { quotation }
    });
  } catch (error) {
    next(error);
  }
};
