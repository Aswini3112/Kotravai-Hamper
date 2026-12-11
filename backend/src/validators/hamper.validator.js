const { z } = require('zod');

const createHamperSchema = z.object({
  name: z.string().min(2, 'Hamper name must be at least 2 characters'),
  occasion: z.string().min(2, 'Occasion is required'),
  budget: z.number().positive('Budget must be positive').optional(),
  products: z.array(z.object({
    product: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
    quantity: z.number().int().positive('Quantity must be positive'),
    customization: z.string().optional()
  })).min(1, 'At least one product is required'),
  customization: z.object({
    message: z.string().optional(),
    packaging: z.string().optional(),
    branding: z.boolean().optional()
  }).optional()
});

const updateHamperSchema = z.object({
  name: z.string().min(2, 'Hamper name must be at least 2 characters').optional(),
  occasion: z.string().min(2, 'Occasion is required').optional(),
  budget: z.number().positive('Budget must be positive').optional(),
  products: z.array(z.object({
    product: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
    quantity: z.number().int().positive('Quantity must be positive'),
    customization: z.string().optional()
  })).optional(),
  customization: z.object({
    message: z.string().optional(),
    packaging: z.string().optional(),
    branding: z.boolean().optional()
  }).optional()
});

module.exports = {
  createHamperSchema,
  updateHamperSchema
};
