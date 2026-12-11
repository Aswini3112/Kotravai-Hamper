import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Eye, CheckCircle, XCircle } from 'lucide-react'
import { quotationService } from '../../services/quotationService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { useNotification } from '../../context/NotificationContext'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import Loader from '../../components/common/Loader'

export default function AdminQuotationsPage() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [acting, setActing] = useState(false)
  const [filter, setFilter] = useState('all')
  const { notify } = useNotification()

  useEffect(() => {
    quotationService.getAll(true).then(setQuotations).finally(() => setLoading(false))
  }, [])

  async function handleStatus(id, status) {
    setActing(true)
    try {
      await quotationService.updateStatus(id, status, remarks)
      setQuotations(prev => prev.map(q => q.id === id ? { ...q, status, adminRemarks: remarks } : q))
      notify.success(`Quotation ${status.toLowerCase()}`, `${id} has been ${status.toLowerCase()}.`)
      setSelected(null)
    } catch {
      notify.error('Error', 'Could not update quotation.')
    } finally {
      setActing(false)
    }
  }

  const statuses = ['all', 'Pending', 'Approved', 'Rejected', 'Draft', 'Expired']
  const filtered = filter === 'all' ? quotations : quotations.filter(q => q.status === filter)

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Quotations</h1>
        <p className="text-muted">Review and approve customer quotation requests.</p>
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
                <th className="table-th">ID</th>
                <th className="table-th">Hamper</th>
                <th className="table-th">Date</th>
                <th className="table-th">Qty</th>
                <th className="table-th">Total</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q, i) => (
                <motion.tr key={q.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td className="table-td font-mono text-xs text-forest font-semibold">{q.id}</td>
                  <td className="table-td text-sm font-medium text-charcoal max-w-[200px] truncate">{q.hamperName}</td>
                  <td className="table-td text-xs text-muted">{formatDate(q.date)}</td>
                  <td className="table-td">{q.quantity}</td>
                  <td className="table-td font-semibold">{formatCurrency(q.total)}</td>
                  <td className="table-td"><Badge status={q.status} /></td>
                  <td className="table-td">
                    <div className="flex gap-1.5">
                      <button onClick={() => { setSelected(q); setRemarks(q.adminRemarks || '') }}
                        className="p-2 rounded-lg bg-cream hover:bg-sage border border-sage/40 text-muted hover:text-forest transition-colors">
                        <Eye size={13} />
                      </button>
                      {q.status === 'Pending' && (
                        <>
                          <button onClick={() => handleStatus(q.id, 'Approved')}
                            className="p-2 rounded-lg bg-green-50 border border-green-200 text-green-600 hover:bg-green-100 transition-colors">
                            <CheckCircle size={13} />
                          </button>
                          <button onClick={() => handleStatus(q.id, 'Rejected')}
                            className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 transition-colors">
                            <XCircle size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Quotation ${selected?.id}`} size="lg">
        {selected && (
          <div className="p-6 space-y-5">
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              {[
                { label: 'Hamper', value: selected.hamperName },
                { label: 'Date', value: formatDate(selected.date) },
                { label: 'Quantity', value: `${selected.quantity} units` },
                { label: 'Product Subtotal', value: formatCurrency(selected.productSubtotal) },
                { label: 'Discount', value: `-${formatCurrency(selected.bulkDiscount)}` },
                { label: 'Total', value: formatCurrency(selected.total) },
              ].map(d => (
                <div key={d.label} className="bg-cream rounded-xl p-3">
                  <p className="text-xs text-muted mb-0.5">{d.label}</p>
                  <p className="font-semibold text-charcoal">{d.value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-sm font-medium text-charcoal mb-2">Admin Remarks</p>
              <textarea
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                className="input-field resize-none"
                rows={3}
                placeholder="Add remarks for the customer…"
              />
            </div>

            {selected.status === 'Pending' && (
              <div className="flex gap-3">
                <Button onClick={() => handleStatus(selected.id, 'Approved')} loading={acting} className="flex-1 gap-2 bg-green-600 hover:bg-green-700">
                  <CheckCircle size={15} /> Approve
                </Button>
                <Button onClick={() => handleStatus(selected.id, 'Rejected')} loading={acting} variant="danger" className="flex-1">
                  <XCircle size={15} /> Reject
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
