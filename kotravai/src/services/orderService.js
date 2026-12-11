import api, { simulateDelay, IS_DEMO_MODE } from './api'
import { mockOrders, allMockOrders } from '../data/mockOrders'

// ── Normalise an order record from backend ───────────────────────────────────
// Backend status values: pending | confirmed | processing | shipped | delivered | cancelled
// Frontend displays:     Pending | Confirmed | Processing | Packed | Shipped | Delivered
const STATUS_DISPLAY = {
  pending:    'Pending',
  confirmed:  'Confirmed',
  processing: 'Processing',
  packed:     'Packed',
  shipped:    'Shipped',
  delivered:  'Delivered',
  cancelled:  'Cancelled',
}

export function normaliseOrder(o) {
  if (!o) return null
  const items = o.items || []
  const products = items
    .slice(0, 3)
    .map(i => i.name || '')
    .filter(Boolean)
    .join(', ')

  return {
    ...o,
    id: o._id || o.id || o.orderNumber,
    orderNumber: o.orderNumber || o._id,
    date: o.createdAt ? o.createdAt.split('T')[0] : o.date,
    status: STATUS_DISPLAY[o.status] ?? o.status,
    // Flattened display fields
    customerName: o.customer?.name ?? o.customerName ?? '',
    company:      o.customer?.company ?? o.company ?? '',
    products:     products || o.products || '',
    quantity:     o.pricing?.totalQuantity ?? o.quantity ?? items.reduce((s, i) => s + (i.quantity || 0), 0),
    total:        o.pricing?.total ?? o.total ?? 0,
    address:      o.deliveryAddress
      ? `${o.deliveryAddress.street || ''}, ${o.deliveryAddress.city || ''}`
      : (o.address || ''),
    // Tracking events
    tracking: (o.tracking || []).map(t => ({
      status:      STATUS_DISPLAY[t.status] ?? t.status,
      date:        t.timestamp ? t.timestamp.split('T')[0] : t.date,
      description: t.description || t.note || '',
      location:    t.location || '',
    })),
  }
}

// Map frontend status display → backend status enum for updates
const BACKEND_STATUS = {
  Pending:    'pending',
  Confirmed:  'confirmed',
  Processing: 'processing',
  Packed:     'processing',
  Shipped:    'shipped',
  Delivered:  'delivered',
  Cancelled:  'cancelled',
}

export const orderService = {
  async getAll(isAdmin = false) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return isAdmin ? allMockOrders : mockOrders
    }
    const { data } = await api.get('/orders')
    const raw = data.data?.orders || data.orders || []
    return raw.map(normaliseOrder)
  },

  async getById(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      const order = allMockOrders.find(o => o.id === id)
      if (!order) throw new Error('Order not found')
      return order
    }
    const { data } = await api.get(`/orders/${id}`)
    return normaliseOrder(data.data?.order || data.order)
  },

  /**
   * Create order from an accepted quotation.
   * @param {object} orderData – { quotationId, deliveryAddress, deliveryDate, paymentMethod }
   */
  async create(orderData) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1000)
      return {
        id: `ORD-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
        tracking: [
          { status: 'Pending', date: new Date().toISOString().split('T')[0], note: 'Order placed' },
        ],
        ...orderData,
      }
    }
    const { data } = await api.post('/orders', orderData)
    return normaliseOrder(data.data?.order || data.order)
  },

  /**
   * Place an order directly from hamper items — no quotation needed.
   * Used by HamperBuilder "Place Order" button.
   */
  async placeDirectOrder({ hamperName, quantity, items, deliveryAddress, deliveryDate, paymentMethod }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1200)
      return {
        id: `ORD-${Date.now()}`,
        orderNumber: `ORD-${new Date().getFullYear()}-00001`,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
      }
    }
    const { data } = await api.post('/orders/direct', {
      hamperName, quantity, items, deliveryAddress, deliveryDate, paymentMethod,
    })
    return normaliseOrder(data.data?.order || data.order)
  },

  async cancel(id, reason = '') {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return { id, status: 'Cancelled' }
    }
    const { data } = await api.post(`/orders/${id}/cancel`, { reason })
    return normaliseOrder(data.data?.order || data.order)
  },

  // Admin only
  async updateStatus(id, status, notes = '') {
    if (IS_DEMO_MODE) {
      await simulateDelay(700)
      return { id, status }
    }
    const backendStatus = BACKEND_STATUS[status] ?? status.toLowerCase()
    const { data } = await api.patch(`/orders/${id}/status`, { status: backendStatus, notes })
    return normaliseOrder(data.data?.order || data.order)
  },

  async addTracking(id, { status, description, location }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return { success: true }
    }
    const backendStatus = BACKEND_STATUS[status] ?? status.toLowerCase()
    const { data } = await api.post(`/orders/${id}/tracking`, { status: backendStatus, description, location })
    return normaliseOrder(data.data?.order || data.order)
  },
}
