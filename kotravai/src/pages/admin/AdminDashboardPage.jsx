import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  TrendingUp, ShoppingCart, Users, FileText,
  Package, AlertTriangle, ArrowRight
} from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { adminService } from '../../services/adminService'
import { IS_DEMO_MODE } from '../../services/api'
import { adminKpis, monthlySales, categoryDistribution } from '../../data/mockAnalytics'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService.getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="py-20"><Loader className="mx-auto" size="lg" /></div>

  // Use real data when available, fall back to mock for charts
  const summary = stats?.summary || {}
  const recentOrders = stats?.recentOrders || []
  const lowStockProducts = stats?.lowStockProducts || []
  const ordersByMonth = stats?.ordersByMonth?.length
    ? stats.ordersByMonth.map(m => ({
        month: `${m._id?.year}-${String(m._id?.month).padStart(2,'0')}`,
        revenue: m.revenue || 0,
        orders: m.count || 0,
      }))
    : monthlySales

  const kpiCards = [
    { label: 'Total Revenue',       value: formatCurrency(summary.totalRevenue ?? adminKpis.totalRevenue),  change: 'lifetime',      icon: TrendingUp, color: 'bg-sage text-forest' },
    { label: 'Total Orders',        value: summary.totalOrders    ?? adminKpis.totalOrders,                 change: 'placed',        icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
    { label: 'Customers',           value: summary.totalCustomers ?? adminKpis.totalCustomers,              change: 'registered',    icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Pending Quotations',  value: summary.totalQuotations ?? adminKpis.pendingQuotations,          change: 'Need review',   icon: FileText, color: 'bg-gold/15 text-gold-dark' },
    { label: 'Products',            value: summary.totalProducts  ?? adminKpis.productsInStock,            change: 'in catalogue',  icon: Package, color: 'bg-green-50 text-green-600' },
    { label: 'Low Stock Alerts',    value: lowStockProducts.length,                                         change: 'Products',      icon: AlertTriangle, color: 'bg-red-50 text-red-500' },
  ]

  return (
    <div className="max-w-7xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Admin Overview</h1>
        <p className="text-muted">Platform health and business metrics.</p>
      </motion.div>

      {/* KPI cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            className="card p-5 flex items-start gap-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${kpi.color}`}>
              <kpi.icon size={20} />
            </div>
            <div>
              <p className="text-xs text-muted mb-1">{kpi.label}</p>
              <p className="font-heading text-2xl font-800 text-charcoal">{kpi.value}</p>
              <p className="text-xs text-muted mt-0.5">{kpi.change}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div className="card p-5 lg:col-span-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h2 className="font-heading font-700 text-charcoal mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={ordersByMonth} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#354B3C" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#354B3C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE7D7" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
              <Area type="monotone" dataKey="revenue" stroke="#354B3C" strokeWidth={2} fill="url(#rev)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="card p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <h2 className="font-heading font-700 text-charcoal mb-4">By Category</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                {categoryDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={v => [`${v}%`, 'Share']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {categoryDistribution.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.fill }} />
                  <span className="text-muted truncate max-w-[130px]">{d.name}</span>
                </div>
                <span className="font-semibold text-charcoal">{d.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent orders + Alerts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div className="card lg:col-span-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="p-5 border-b border-sage/30 flex items-center justify-between">
            <h2 className="font-heading font-700 text-charcoal">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-forest hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <p className="text-muted text-sm text-center py-8">No orders yet.</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">Order</th>
                    <th className="table-th">Customer</th>
                    <th className="table-th">Total</th>
                    <th className="table-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(o => (
                    <tr key={o.id} className="hover:bg-cream/40 transition-colors">
                      <td className="table-td font-mono text-xs text-forest">{o.orderNumber || o.id}</td>
                      <td className="table-td text-xs">
                        <p className="font-medium text-charcoal">{o.customerName}</p>
                        <p className="text-muted">{o.company}</p>
                      </td>
                      <td className="table-td font-semibold text-sm">{formatCurrency(o.total)}</td>
                      <td className="table-td"><Badge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>

        <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          {/* Low stock */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading font-700 text-charcoal text-sm flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-500" /> Low Stock
              </h2>
              <Link to="/admin/inventory" className="text-xs text-forest hover:underline">View all</Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-muted text-xs text-center py-3">All products well-stocked.</p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 5).map(p => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-cream rounded-xl">
                    <p className="text-xs font-medium text-charcoal truncate pr-2">{p.name}</p>
                    <span className="text-xs text-amber-700 font-semibold shrink-0">{p.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="card p-5">
            <h2 className="font-heading font-700 text-charcoal text-sm mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'Review Quotations', href: '/admin/quotations' },
                { label: 'Manage Orders',     href: '/admin/orders' },
                { label: 'View Customers',    href: '/admin/customers' },
                { label: 'Add Products',      href: '/admin/products' },
              ].map(a => (
                <Link key={a.label} to={a.href}
                  className="flex items-center justify-between text-sm text-charcoal hover:text-forest p-2.5 rounded-xl hover:bg-cream transition-colors"
                >
                  {a.label}
                  <ArrowRight size={12} className="text-muted" />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
