import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShoppingCart, FileText, Package, TrendingUp,
  ArrowRight, Sparkles, Clock
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { orderService } from '../../services/orderService'
import { quotationService } from '../../services/quotationService'
import { productService } from '../../services/productService'
import { IS_DEMO_MODE } from '../../services/api'
import { userKpis, monthlySales } from '../../data/mockAnalytics'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Loader from '../../components/common/Loader'

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08 } }),
}

function StatCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div
      className="card p-5 flex items-start gap-4"
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      custom={index}
    >
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-muted text-xs font-medium mb-1">{label}</p>
        <p className="font-heading text-2xl font-800 text-charcoal">{value}</p>
      </div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [quotations, setQuotations] = useState([])
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(!IS_DEMO_MODE)

  useEffect(() => {
    if (IS_DEMO_MODE) {
      // Fall back to static mock data in demo mode
      import('../../data/mockOrders').then(m => setOrders(m.mockOrders.slice(0, 3)))
      import('../../data/mockQuotations').then(m => setQuotations(m.mockQuotations.slice(0, 2)))
      import('../../data/mockProducts').then(m => setFeatured(m.mockProducts.filter(p => p.isFeatured).slice(0, 3)))
      return
    }
    setLoading(true)
    Promise.all([
      orderService.getAll(false),
      quotationService.getAll(false),
      productService.getFeatured(3),
    ]).then(([allOrders, allQuotations, featuredProducts]) => {
      setOrders(Array.isArray(allOrders) ? allOrders.slice(0, 3) : [])
      setQuotations(
        (Array.isArray(allQuotations) ? allQuotations : [])
          .filter(q => q.status === 'Pending' || q.status === 'Draft')
          .slice(0, 2)
      )
      setFeatured(featuredProducts || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const totalOrders  = orders.length
  const pendingQuotes = quotations.length
  const activeOrders = orders.filter(o => ['Confirmed', 'Processing', 'Packed', 'Shipped'].includes(o.status)).length
  const totalSpending = orders.reduce((s, o) => s + (o.total || 0), 0)

  const stats = [
    { icon: ShoppingCart, label: 'Total Orders',      value: IS_DEMO_MODE ? userKpis.totalOrders : totalOrders,          color: 'bg-sage text-forest' },
    { icon: FileText,    label: 'Pending Quotations', value: IS_DEMO_MODE ? userKpis.pendingQuotations : pendingQuotes,  color: 'bg-gold/15 text-gold-dark' },
    { icon: Package,     label: 'Active Orders',      value: IS_DEMO_MODE ? userKpis.activeOrders : activeOrders,       color: 'bg-blue-50 text-blue-600' },
    { icon: TrendingUp,  label: 'Total Spending',     value: formatCurrency(IS_DEMO_MODE ? userKpis.totalSpending : totalSpending), color: 'bg-purple-50 text-purple-600' },
  ]

  if (loading) return <div className="py-20"><Loader className="mx-auto" size="lg" /></div>

  return (
    <div className="max-w-6xl space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">
            Good morning, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-muted mt-1">{user?.company} · Your gifting workspace</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/user/ai-gift-finder">
            <Button size="sm" className="gap-1.5"><Sparkles size={14} /> AI Gift Finder</Button>
          </Link>
          <Link to="/user/hamper-builder">
            <Button variant="secondary" size="sm">Build Hamper</Button>
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} index={i} />
        ))}
      </div>

      {/* Chart + recent orders */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div className="card p-5 lg:col-span-2" initial="hidden" animate="visible" variants={fadeUp} custom={4}>
          <h2 className="font-heading font-700 text-charcoal mb-4">Order Activity</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlySales.slice(-5)} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#354B3C" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#354B3C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE7D7" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#74776F' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
              <Area type="monotone" dataKey="revenue" stroke="#354B3C" strokeWidth={2} fill="url(#colorRev)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="card p-5" initial="hidden" animate="visible" variants={fadeUp} custom={5}>
          <h2 className="font-heading font-700 text-charcoal mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Find AI Gifts',   href: '/user/ai-gift-finder',  icon: Sparkles,     color: 'text-forest bg-sage' },
              { label: 'Browse Products', href: '/user/products',        icon: Package,      color: 'text-blue-600 bg-blue-50' },
              { label: 'Build Hamper',    href: '/user/hamper-builder',   icon: ShoppingCart, color: 'text-gold-dark bg-gold/15' },
              { label: 'View Quotations', href: '/user/quotations',      icon: FileText,     color: 'text-purple-600 bg-purple-50' },
            ].map(a => (
              <Link key={a.label} to={a.href}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-cream transition-colors group"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${a.color}`}>
                  <a.icon size={15} />
                </div>
                <span className="text-sm font-medium text-charcoal">{a.label}</span>
                <ArrowRight size={14} className="ml-auto text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent orders */}
      <motion.div className="card" initial="hidden" animate="visible" variants={fadeUp} custom={6}>
        <div className="p-5 border-b border-sage/30 flex items-center justify-between">
          <h2 className="font-heading font-700 text-charcoal">Recent Orders</h2>
          <Link to="/user/orders" className="text-sm text-forest font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          {orders.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No orders yet. Start by building a hamper!</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Order</th>
                  <th className="table-th">Products</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-cream/40 transition-colors">
                    <td className="table-td font-mono text-xs text-forest font-semibold">
                      <Link to={`/user/orders/${order.id}`} className="hover:underline">{order.orderNumber || order.id}</Link>
                    </td>
                    <td className="table-td text-xs">{order.products}</td>
                    <td className="table-td text-xs text-muted">{formatDate(order.date)}</td>
                    <td className="table-td font-semibold">{formatCurrency(order.total)}</td>
                    <td className="table-td"><Badge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>

      {/* Pending quotations + recommended */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div className="card p-5" initial="hidden" animate="visible" variants={fadeUp} custom={7}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-700 text-charcoal">Pending Quotations</h2>
            <Link to="/user/quotations" className="text-xs text-forest font-medium hover:underline">View all</Link>
          </div>
          {quotations.length === 0 ? (
            <p className="text-muted text-sm py-4 text-center">No pending quotations.</p>
          ) : (
            <div className="space-y-3">
              {quotations.map(q => (
                <div key={q.id} className="flex items-center justify-between p-3 bg-cream rounded-xl">
                  <div>
                    <p className="font-medium text-sm text-charcoal">{q.hamperName}</p>
                    <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                      <Clock size={11} /> Expires {formatDate(q.expiresOn)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-700 text-forest text-sm">{formatCurrency(q.total)}</p>
                    <Badge status={q.status} className="mt-1" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div className="card p-5" initial="hidden" animate="visible" variants={fadeUp} custom={8}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-700 text-charcoal">Recommended for You</h2>
            <Link to="/user/products" className="text-xs text-forest font-medium hover:underline">Browse all</Link>
          </div>
          {featured.length === 0 ? (
            <p className="text-muted text-sm py-4 text-center">Browse our catalogue to discover products.</p>
          ) : (
            <div className="space-y-3">
              {featured.map(p => (
                <Link key={p.id} to={`/user/products/${p.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-cream transition-colors"
                >
                  <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover shrink-0"
                    onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=100&q=60'} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-charcoal truncate">{p.name}</p>
                    <p className="text-xs text-muted">{p.categoryName}</p>
                  </div>
                  <span className="text-sm font-700 text-forest shrink-0">{formatCurrency(p.price)}</span>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
