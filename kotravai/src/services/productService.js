import api, { simulateDelay, IS_DEMO_MODE } from './api'
import { mockProducts, getProductById, getProductsByCategory } from '../data/mockProducts'

// ── Normalise a product record from the backend ──────────────────────────────
// Backend uses: basePrice, stockQuantity, _id, minimumQuantity
// Frontend uses: price, stock, id, minOrderQty
export function normaliseProduct(p) {
  if (!p) return null
  return {
    ...p,
    id: p._id || p.id,
    price: p.basePrice ?? p.price ?? 0,
    stock: p.stockQuantity ?? p.stock ?? 0,
    minOrderQty: p.minimumQuantity ?? p.minOrderQty ?? 1,
    // categoryName from populated category or existing field
    categoryName: p.category?.name ?? p.categoryName ?? '',
    categorySlug: p.category?.slug ?? p.categorySlug ?? '',
    // sustainability: convert object to array of active flags for display
    sustainability: Array.isArray(p.sustainability)
      ? p.sustainability
      : Object.entries(p.sustainability || {})
          .filter(([, v]) => v === true)
          .map(([k]) => k),
    // isFeatured approximation: top ordered products
    isFeatured: (p.orderCount ?? 0) > 5,
    // Keep original fields too so the backend ID works for mutations
    basePrice: p.basePrice ?? p.price ?? 0,
    stockQuantity: p.stockQuantity ?? p.stock ?? 0,
  }
}

// ── Map frontend sort values to backend sortBy params ────────────────────────
function mapSort(sort) {
  if (sort === 'popular') return { sortBy: 'popularity', sortOrder: 'desc' }
  if (sort === 'price-asc') return { sortBy: 'price', sortOrder: 'asc' }
  if (sort === 'price-desc') return { sortBy: 'price', sortOrder: 'desc' }
  return { sortBy: 'createdAt', sortOrder: 'desc' }
}

// ── Map frontend filter names to backend query names ─────────────────────────
function mapParams(params) {
  const { sort, sustainable, inStock, minPrice, maxPrice, category, search, page, limit } = params
  const sorted = mapSort(sort)
  return {
    ...sorted,
    ...(search ? { search } : {}),
    ...(category && category !== 'all' ? { category } : {}),
    ...(minPrice ? { minPrice } : {}),
    ...(maxPrice ? { maxPrice } : {}),
    ...(sustainable ? { ecofriendly: 'true' } : {}),
    ...(inStock ? { inStock: 'true' } : {}),
    ...(page ? { page } : {}),
    ...(limit ? { limit } : {}),
  }
}

export const productService = {
  async getAll(params = {}) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      let products = [...mockProducts]
      if (params.category && params.category !== 'all') {
        products = products.filter(p => p.category === params.category)
      }
      if (params.search) {
        const q = params.search.toLowerCase()
        products = products.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.tags || []).some(t => t.toLowerCase().includes(q))
        )
      }
      if (params.minPrice) products = products.filter(p => p.price >= +params.minPrice)
      if (params.maxPrice) products = products.filter(p => p.price <= +params.maxPrice)
      if (params.sustainable) products = products.filter(p => (p.sustainability || []).length > 0)
      if (params.inStock) products = products.filter(p => (p.stock ?? 0) > 0)
      if (params.sort === 'price-asc') products.sort((a, b) => a.price - b.price)
      else if (params.sort === 'price-desc') products.sort((a, b) => b.price - a.price)
      else products.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      return { products, total: products.length }
    }

    const { data } = await api.get('/products', { params: mapParams(params) })
    const raw = data.data?.products || data.products || []
    return {
      products: raw.map(normaliseProduct),
      total: data.data?.pagination?.total ?? raw.length,
      pagination: data.data?.pagination,
    }
  },

  async getById(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      const product = getProductById(id)
      if (!product) throw new Error('Product not found')
      return product
    }
    const { data } = await api.get(`/products/${id}`)
    return normaliseProduct(data.data?.product || data.product)
  },

  async getFeatured(limit = 8) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      return mockProducts.filter(p => p.isFeatured).slice(0, limit)
    }
    const { data } = await api.get('/products/featured', { params: { limit } })
    return (data.data?.products || []).map(normaliseProduct)
  },

  // ── Admin mutations ──────────────────────────────────────────────────────

  async create(productData) {
    if (IS_DEMO_MODE) {
      await simulateDelay(900)
      return normaliseProduct({ ...productData, _id: `p${Date.now()}`, isActive: true })
    }
    // Map frontend field names → backend schema names
    const payload = mapToBackend(productData)
    const { data } = await api.post('/products', payload)
    return normaliseProduct(data.data?.product || data.product)
  },

  async update(id, productData) {
    if (IS_DEMO_MODE) {
      await simulateDelay(700)
      return normaliseProduct({ ...productData, _id: id })
    }
    const payload = mapToBackend(productData)
    const { data } = await api.put(`/products/${id}`, payload)
    return normaliseProduct(data.data?.product || data.product)
  },

  async delete(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return { success: true }
    }
    const { data } = await api.delete(`/products/${id}`)
    return data
  },

  async updateStock(id, stockQuantity) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      return { success: true }
    }
    const { data } = await api.patch(`/products/${id}/stock`, { stockQuantity })
    return normaliseProduct(data.data?.product || data.product)
  },
}

// Map frontend admin form fields → backend MongoDB schema fields
function mapToBackend(d) {
  const out = { ...d }
  // price → basePrice
  if (d.price !== undefined) { out.basePrice = Number(d.price); delete out.price }
  // stock → stockQuantity
  if (d.stock !== undefined) { out.stockQuantity = Number(d.stock); delete out.stock }
  // minOrderQty → minimumQuantity
  if (d.minOrderQty !== undefined) { out.minimumQuantity = Number(d.minOrderQty); delete out.minOrderQty }
  return out
}
