import api, { simulateDelay, IS_DEMO_MODE } from './api'

// ── Normalise a hamper record from the backend ───────────────────────────────
function normaliseHamper(h) {
  if (!h) return null
  return {
    ...h,
    id: h._id || h.id,
    // Flatten products.product → { id, name, price, image }
    items: (h.products || []).map(item => {
      const p = item.product || {}
      return {
        id: p._id || p.id || item.product,
        name: p.name || item.name || '',
        price: p.basePrice ?? p.price ?? 0,
        image: p.image || '',
        qty: item.quantity,
        customization: item.customization || '',
      }
    }),
  }
}

export const hamperService = {
  async getAll() {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return { hampers: [] }
    }
    const { data } = await api.get('/hampers')
    const raw = data.data?.hampers || data.hampers || []
    return { hampers: raw.map(normaliseHamper) }
  },

  async getById(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      return null
    }
    const { data } = await api.get(`/hampers/${id}`)
    return normaliseHamper(data.data?.hamper || data.hamper)
  },

  /**
   * Create a hamper in the DB from the in-memory HamperContext state.
   * items: Array<{ id, name, price, qty, image }>
   * Returns the created hamper record (with _id).
   */
  async create({ name, occasion, budget, quantity, items, message, branding }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(900)
      return {
        id: `hamp_${Date.now()}`,
        name,
        occasion: occasion || 'General',
        budget,
        items,
        createdAt: new Date().toISOString(),
      }
    }
    // Map frontend items → backend Hamper.products schema
    const products = items.map(i => ({
      product: i.id,
      quantity: i.qty,
      customization: i.customization || '',
    }))

    const { data } = await api.post('/hampers', {
      name,
      occasion: occasion || 'General',
      budget,
      products,
      customization: { message: message || '', branding: branding || false },
    })
    return normaliseHamper(data.data?.hamper || data.hamper)
  },

  async update(id, payload) {
    if (IS_DEMO_MODE) {
      await simulateDelay(700)
      return { ...payload, id }
    }
    const { data } = await api.put(`/hampers/${id}`, payload)
    return normaliseHamper(data.data?.hamper || data.hamper)
  },

  async delete(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return { success: true }
    }
    const { data } = await api.delete(`/hampers/${id}`)
    return data
  },
}
