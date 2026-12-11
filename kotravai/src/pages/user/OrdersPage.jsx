import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Eye } from 'lucide-react'
import { orderService } from '../../services/orderService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    orderService.getAll().then(setOrders).finally(() => setLoading(false))
  }, [])

  const statuses = ['all', 'Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered']
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">My Orders</h1>
        <p className="text-muted">Track your corporate gift orders.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filter === s ? 'bg-forest text-white' : 'bg-cream border border-sage text-charcoal hover:bg-sage'}`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<ShoppingCart size={28} />} title="No orders found" description="Your orders will appear here once you place one." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Order ID</th>
                  <th className="table-th">Products</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Qty</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order, i) => (
                  <motion.tr
                    key={order.id}
                    className="hover:bg-cream/40 transition-colors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <td className="table-td font-mono text-xs text-forest font-semibold">{order.id}</td>
                    <td className="table-td text-xs max-w-xs truncate">{order.products}</td>
                    <td className="table-td text-xs text-muted">{formatDate(order.date)}</td>
                    <td className="table-td">{order.quantity}</td>
                    <td className="table-td font-semibold">{formatCurrency(order.total)}</td>
                    <td className="table-td"><Badge status={order.status} /></td>
                    <td className="table-td">
                      <Link to={`/user/orders/${order.id}`}
                        className="p-2 rounded-xl bg-cream border border-sage hover:bg-sage transition-colors inline-flex">
                        <Eye size={14} className="text-charcoal" />
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
