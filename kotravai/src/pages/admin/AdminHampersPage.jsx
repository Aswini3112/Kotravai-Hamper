import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingBag, Eye } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { allMockQuotations } from '../../data/mockQuotations'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'

export default function AdminHampersPage() {
  const [selected, setSelected] = useState(null)

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Hampers</h1>
        <p className="text-muted">View and manage customer-created hampers.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Hamper</th>
                <th className="table-th">Quotation</th>
                <th className="table-th">Items</th>
                <th className="table-th">Total</th>
                <th className="table-th">Status</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {allMockQuotations.map((q, i) => (
                <motion.tr key={q.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sage flex items-center justify-center shrink-0">
                        <ShoppingBag size={15} className="text-forest" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-charcoal">{q.hamperName}</p>
                        <p className="text-xs text-muted">{q.quantity} units</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td font-mono text-xs text-forest">{q.id}</td>
                  <td className="table-td text-sm">{q.items?.length} products</td>
                  <td className="table-td font-semibold">{formatCurrency(q.total)}</td>
                  <td className="table-td"><Badge status={q.status} /></td>
                  <td className="table-td">
                    <button onClick={() => setSelected(q)} className="p-2 rounded-xl bg-cream border border-sage/40 hover:bg-sage transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.hamperName} size="md">
        {selected && (
          <div className="p-6 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Quotation ID</span>
              <span className="font-mono font-semibold">{selected.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Quantity</span>
              <span className="font-semibold">{selected.quantity} units</span>
            </div>
            <div className="border-t border-sage/30 pt-4">
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Products</p>
              {selected.items?.map(item => (
                <div key={item.name} className="flex justify-between py-2 border-b border-sage/20 last:border-0 text-sm">
                  <span className="text-charcoal">{item.name} ×{item.qty}</span>
                  <span className="font-semibold">{formatCurrency(item.total)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-800 text-lg border-t border-sage/30 pt-3">
              <span className="font-heading text-charcoal">Total</span>
              <span className="font-heading text-charcoal">{formatCurrency(selected.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
