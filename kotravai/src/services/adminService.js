import api, { simulateDelay, IS_DEMO_MODE } from './api'
import { adminKpis, monthlySales, categoryDistribution, popularProducts } from '../data/mockAnalytics'
import { normaliseProduct } from './productService'
import { normaliseOrder } from './orderService'
import { normaliseQuotation } from './quotationService'

export const adminService = {
  async getDashboardStats() {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return {
        summary: {
          totalCustomers: adminKpis.totalCustomers,
          totalProducts:  adminKpis.productsInStock,
          totalOrders:    adminKpis.totalOrders,
          totalQuotations: adminKpis.pendingQuotations,
          totalRevenue:   adminKpis.totalRevenue,
          averageOrderValue: 0,
        },
        recentOrders:     [],
        lowStockProducts: [],
        ordersByMonth:    monthlySales,
      }
    }
    const { data } = await api.get('/admin/dashboard')
    const d = data.data || {}
    return {
      summary:          d.summary || {},
      recentOrders:     (d.recentOrders || []).map(normaliseOrder),
      lowStockProducts: (d.lowStockProducts || []).map(p => ({
        id:    p._id || p.id,
        name:  p.name,
        stock: p.stockQuantity ?? 0,
      })),
      ordersByMonth:    d.ordersByMonth || [],
    }
  },

  async getCustomers(params = {}) {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return { customers: [], total: 0 }
    }
    const { data } = await api.get('/admin/customers', { params })
    return {
      customers: data.data?.customers || [],
      total:     data.data?.pagination?.total || 0,
      pagination: data.data?.pagination,
    }
  },

  async getCustomer(id) {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      return null
    }
    const { data } = await api.get(`/admin/customers/${id}`)
    return data.data
  },

  async getInventoryReport() {
    if (IS_DEMO_MODE) {
      await simulateDelay(500)
      return { summary: {}, productsByCategory: [], topSellingProducts: [] }
    }
    const { data } = await api.get('/admin/inventory')
    return data.data || {}
  },

  async getSalesReport(params = {}) {
    if (IS_DEMO_MODE) {
      await simulateDelay(600)
      return { salesByStatus: [], salesByMonth: monthlySales, topCustomers: [], topProducts: popularProducts }
    }
    const { data } = await api.get('/admin/sales', { params })
    return data.data || {}
  },
}
