import api, { simulateDelay, IS_DEMO_MODE } from './api'
import { mockQuotations, allMockQuotations } from '../data/mockQuotations'

// ── Normalise a quotation record from backend ────────────────────────────────
// Backend status values: draft | sent | accepted | rejected | expired | converted
// Frontend displays:     Draft | Pending | Approved | Rejected | Expired
const STATUS_MAP = {
  draft:     'Draft',
  sent:      'Pending',
  accepted:  'Approved',
  rejected:  'Rejected',
  expired:   'Expired',
  converted: 'Approved',
}

export function normaliseQuotation(q) {
  if (!q) return null
  return {
    ...q,
    id: q._id || q.id || q.quotationNumber,
    hamperName: q.notes?.split('\n')[0] || q.hamperName || `Quotation ${q.quotationNumber || q._id}`,
    date: q.createdAt ? q.createdAt.split('T')[0] : q.date,
    expiresOn: q.validUntil ? q.validUntil.split('T')[0] : q.expiresOn,
    status: STATUS_MAP[q.status] ?? q.status,
    quantity: q.pricing?.totalQuantity ?? q.quantity ?? 0,
    // Pricing breakdown
    productSubtotal: q.pricing?.subtotal ?? q.productSubtotal ?? 0,
    bulkDiscount:    q.pricing?.bulkDiscount ?? q.bulkDiscount ?? 0,
    customization:   q.pricing?.customization ?? q.customization ?? 0,
    shipping:        q.pricing?.shipping ?? q.shipping ?? 0,
    gst:             q.pricing?.gst ?? q.gst ?? 0,
    total:           q.pricing?.total ?? q.total ?? 0,
    // Customer info
    customerName: q.customer?.name ?? q.customerName ?? '',
    company:      q.customer?.company ?? q.company ?? '',
  }
}

export const quotationService = {
  async getAll(isAdmin = false) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return isAdmin ? allMockQuotations : mockQuotations
    }
    const { data } = await api.get('/quotations')
    const raw = data.data?.quotations || data.quotations || []
    return raw.map(normaliseQuotation)
  },

  async getById(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      const q = allMockQuotations.find(q => q.id === id)
      if (!q) throw new Error('Quotation not found')
      return q
    }
    const { data } = await api.get(`/quotations/${id}`)
    return normaliseQuotation(data.data?.quotation || data.quotation)
  },

  /**
   * Create a quotation directly from items (no hamperId required).
   * The backend `createQuotation` normally needs a hamperId, but we now
   * use `createQuotationDirect` which accepts items + notes directly.
   *
   * hamperData: { hamperId, hamperName, quantity, items, message }
   *   – hamperId:  optional. When present, backend looks up the hamper.
   *   – items:     used when hamperId is not provided (direct path).
   */
  async create(hamperData) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1200)
      const subtotal = hamperData.items?.reduce((s, i) => s + (i.total ?? i.price * i.qty), 0) ?? 0
      return {
        id: `QT-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        expiresOn: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        status: 'Draft',
        productSubtotal: subtotal,
        bulkDiscount: subtotal >= 50000 ? subtotal * 0.05 : 0,
        customization: 1500,
        shipping: 2500,
        gst: subtotal * 0.18,
        total: subtotal * 1.18 + 1500 + 2500,
        hamperName: hamperData.hamperName,
        quantity: hamperData.quantity,
        ...hamperData,
      }
    }

    // If we have a saved hamperId, use the standard backend route
    if (hamperData.hamperId) {
      const { data } = await api.post('/quotations', {
        hamperId:         hamperData.hamperId,
        notes:            hamperData.hamperName,
        customizationFee: 1500,
      })
      return normaliseQuotation(data.data?.quotation || data.quotation)
    }

    // Otherwise use the direct-items route
    const { data } = await api.post('/quotations/direct', {
      hamperName:       hamperData.hamperName,
      quantity:         hamperData.quantity,
      items:            (hamperData.items || []).map(i => ({
        name:     i.name,
        quantity: i.qty,
        price:    i.price,
        customization: i.customization || '',
      })),
      notes:            hamperData.message || '',
      customizationFee: 1500,
    })
    return normaliseQuotation(data.data?.quotation || data.quotation)
  },

  // Admin: approve / reject
  async updateStatus(id, status, remarks = '') {
    if (IS_DEMO_MODE) {
      await simulateDelay(700)
      return { id, status, adminRemarks: remarks }
    }
    // Map frontend display status → backend enum
    const backendStatus = {
      Approved: 'accepted',
      Rejected: 'rejected',
      Pending:  'sent',
      Draft:    'draft',
    }[status] ?? status.toLowerCase()

    const { data } = await api.put(`/quotations/${id}`, {
      status: backendStatus,
      adminRemarks: remarks,
    })
    return normaliseQuotation(data.data?.quotation || data.quotation)
  },

  // Customer: accept
  async accept(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return { id, status: 'Approved' }
    }
    const { data } = await api.post(`/quotations/${id}/accept`)
    return normaliseQuotation(data.data?.quotation || data.quotation)
  },

  // Customer: reject
  async reject(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return { id, status: 'Rejected' }
    }
    const { data } = await api.post(`/quotations/${id}/reject`)
    return normaliseQuotation(data.data?.quotation || data.quotation)
  },

  // Download PDF
  getPdfUrl(id) {
    return `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'}/quotations/${id}/pdf`
  },
}
