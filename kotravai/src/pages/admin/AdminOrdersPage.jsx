import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { orderService } from '../../services/orderService'
import { formatCurrency, formatDate } from '../../utils/formatters'
const orderStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
import { useNotification } from '../../context/NotificationContext'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import { Select } from '../../components/common/Input'
import Loader from '../../components/common/Loader'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [filter, setFilter] = useState('all')
  const { notify } = useNotification()

  useEffect(() => {
    orderService.getAll(true).then(setOrders).finally(() => setLoading(false))
  }, [])

  async function handleStatusUpdate() {
    if (!newStatus) return
    setUpdating(true)
    try {
      // Use _id (raw MongoDB id) if available, else fall back to normalised id
      const orderId = selected._id || selected.id
      await orderService.updateStatus(orderId, newStatus)
      setOrders(prev => prev.map(o => o.id === selected.id ? { ...o, status: newStatus } : o))
      setSelected(prev => ({ ...prev, status: newStatus }))
      notify.success('Status updated', `Order → ${newStatus}`)
    } catch (err) {
      notify.error('Error', err.message || 'Could not update status.')
    } finally {
      setUpdating(false)
    }
  }

  const statuses = ['all', ...orderStatuses]
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Orders</h1>
        <p className="text-muted">Manage and track all customer orders.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filter === s ? 'bg-forest text-white' : 'bg-cream border border-sage text-charcoal hover:bg-sage'}`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Order ID</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Products</th>
                <th className="table-th">Date</th>
                <th className="table-th">Total</th>
                <th className="table-th">Status</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o, i) => (
                <motion.tr key={o.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td className="table-td font-mono text-xs text-forest font-semibold">{o.id}</td>
                  <td className="table-td text-xs">
                    <p className="font-medium text-charcoal">{o.customerName}</p>
                    <p className="text-muted">{o.company}</p>
                  </td>
                  <td className="table-td text-xs max-w-[180px] truncate">{o.products}</td>
                  <td className="table-td text-xs text-muted">{formatDate(o.date)}</td>
                  <td className="table-td font-semibold">{formatCurrency(o.total)}</td>
                  <td className="table-td"><Badge status={o.status} /></td>
                  <td className="table-td">
                    <button onClick={() => { setSelected(o); setNewStatus(o.status) }}
                      className="p-2 rounded-xl bg-cream border border-sage/40 hover:bg-sage transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Order ${selected?.id}`} size="md">
        {selected && (
          <div className="p-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Customer', value: selected.customerName },
                { label: 'Company', value: selected.company },
                { label: 'Date', value: formatDate(selected.date) },
                { label: 'Quantity', value: selected.quantity },
                { label: 'Total', value: formatCurrency(selected.total) },
                { label: 'Address', value: selected.address },
              ].map(d => (
                <div key={d.label} className={`bg-cream rounded-xl p-3 ${d.label === 'Address' ? 'sm:col-span-2' : ''}`}>
                  <p className="text-xs text-muted mb-0.5">{d.label}</p>
                  <p className="font-semibold text-charcoal text-sm">{d.value}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium text-charcoal block mb-1.5">Update Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="input-field">
                  {orderStatuses.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <Button onClick={handleStatusUpdate} loading={updating}>Update</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
