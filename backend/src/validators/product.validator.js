const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'),
  basePrice: z.number().positive('Base price must be positive'),
  minimumQuantity: z.number().int().positive('Minimum quantity must be positive').optional(),
  stockQuantity: z.number().int().nonnegative('Stock quantity cannot be negative'),
  tags: z.array(z.string()).optional(),
  customizationOptions: z.array(z.object({
    name: z.string(),
    description: z.string().optional(),
    priceModifier: z.number().optional()
  })).optional(),
  sustainability: z.object({
    ecofriendly: z.boolean().optional(),
    recyclable: z.boolean().optional(),
    carbonNeutral: z.boolean().optional(),
    fairTrade: z.boolean().optional()
  }).optional(),
  bulkPricing: z.array(z.object({
    minQuantity: z.number().int().positive(),
    pricePerUnit: z.number().positive()
  })).optional()
});

const updateProductSchema = createProductSchema.partial();

const searchProductsSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  tags: z.string().optional(), // comma-separated
  ecofriendly: z.string().optional(),
  inStock: z.string().optional(),
  sortBy: z.enum(['name', 'price', 'createdAt', 'popularity']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string().optional(),
  limit: z.string().optional()
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  searchProductsSchema
};
