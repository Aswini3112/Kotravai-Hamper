import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Download, Eye, Clock } from 'lucide-react'
import { quotationService } from '../../services/quotationService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    quotationService.getAll().then(setQuotations).finally(() => setLoading(false))
  }, [])

  const statuses = ['all', 'Draft', 'Pending', 'Approved', 'Rejected', 'Expired']
  const filtered = filter === 'all' ? quotations : quotations.filter(q => q.status === filter)

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">Quotations</h1>
          <p className="text-muted">Manage your hamper quotation requests.</p>
        </div>
        <Link to="/user/hamper-builder">
          <button className="btn-primary text-sm px-4 py-2">+ New Hamper</button>
        </Link>
      </div>

      {/* Status filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${filter === s ? 'bg-forest text-white' : 'bg-cream border border-sage text-charcoal hover:bg-sage'}`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText size={28} />}
          title="No quotations found"
          description="Build a hamper to generate your first quotation."
          action={() => {}}
          actionLabel="Build a Hamper"
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((q, i) => (
            <motion.div
              key={q.id}
              className="card p-5 flex items-start justify-between gap-4 flex-wrap"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-sage flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-forest" />
                </div>
                <div>
                  <p className="font-heading font-700 text-charcoal">{q.hamperName}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted flex-wrap">
                    <span className="font-mono">{q.id}</span>
                    <span>·</span>
                    <span>{formatDate(q.date)}</span>
                    <span>·</span>
                    <span>{q.quantity} hampers</span>
                    {q.status !== 'Approved' && q.status !== 'Rejected' && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1"><Clock size={10} /> Expires {formatDate(q.expiresOn)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="text-right">
                  <p className="font-heading font-800 text-charcoal">{formatCurrency(q.total)}</p>
                  <p className="text-xs text-muted mt-0.5">{q.quantity} × {formatCurrency(q.total / q.quantity)}</p>
                </div>
                <Badge status={q.status} />
                <div className="flex gap-2">
                  <Link to={`/user/quotations/${q.id}`}>
                    <button className="p-2 rounded-xl bg-cream border border-sage hover:bg-sage transition-colors" title="View details">
                      <Eye size={15} className="text-charcoal" />
                    </button>
                  </Link>
                  <button className="p-2 rounded-xl bg-cream border border-sage hover:bg-sage transition-colors" title="Download PDF">
                    <Download size={15} className="text-charcoal" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
