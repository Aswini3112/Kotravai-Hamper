import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Download, FileText } from 'lucide-react'
import { quotationService } from '../../services/quotationService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import Button from '../../components/common/Button'

export default function QuotationDetailPage() {
  const { id } = useParams()
  const [q, setQ] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    quotationService.getById(id).then(setQ).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>
  if (!q) return <div className="py-20 text-center text-muted">Quotation not found.</div>

  const rows = [
    { label: 'Product Subtotal', value: q.productSubtotal },
    { label: 'Bulk Discount', value: -q.bulkDiscount, negative: true },
    { label: 'Customisation', value: q.customization },
    { label: 'Shipping & Handling', value: q.shipping },
    { label: 'GST (18%)', value: q.gst },
  ]

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/user/quotations" className="p-2 rounded-xl bg-cream hover:bg-sage transition-colors">
          <ArrowLeft size={16} className="text-charcoal" />
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">{q.hamperName}</h1>
          <p className="text-muted text-sm font-mono">{q.id}</p>
        </div>
        <Badge status={q.status} className="ml-auto" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Date', value: formatDate(q.date) },
          { label: 'Valid Until', value: formatDate(q.expiresOn) },
          { label: 'Quantity', value: `${q.quantity} hampers` },
        ].map(d => (
          <div key={d.label} className="card p-4">
            <p className="text-xs text-muted mb-1">{d.label}</p>
            <p className="font-semibold text-charcoal">{d.value}</p>
          </div>
        ))}
      </div>

      {/* Items */}
      <div className="card">
        <div className="p-5 border-b border-sage/30">
          <h2 className="font-heading font-700 text-charcoal">Products</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Product</th>
              <th className="table-th text-right">Qty</th>
              <th className="table-th text-right">Unit Price</th>
              <th className="table-th text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {q.items.map(item => (
              <tr key={item.name}>
                <td className="table-td">{item.name}</td>
                <td className="table-td text-right">{item.qty}</td>
                <td className="table-td text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="table-td text-right font-semibold">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cost breakdown */}
      <div className="card p-5">
        <h2 className="font-heading font-700 text-charcoal mb-4">Cost Breakdown</h2>
        <div className="space-y-3">
          {rows.map(row => (
            row.value !== 0 && (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-muted">{row.label}</span>
                <span className={`font-semibold ${row.negative && row.value < 0 ? 'text-green-700' : 'text-charcoal'}`}>
                  {row.negative && row.value < 0 ? '-' : ''}{formatCurrency(Math.abs(row.value))}
                </span>
              </div>
            )
          ))}
          <div className="border-t border-sage/30 pt-3 flex justify-between font-800 text-lg">
            <span className="font-heading text-charcoal">Total</span>
            <span className="font-heading text-charcoal">{formatCurrency(q.total)}</span>
          </div>
        </div>
      </div>

      {/* Admin remarks */}
      {q.adminRemarks && (
        <div className="card p-5 bg-sage/20">
          <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Admin Remarks</p>
          <p className="text-sm text-charcoal">{q.adminRemarks}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button className="gap-2"><Download size={15} /> Download PDF</Button>
        {q.status === 'Approved' && (
          <Button variant="gold" className="gap-2"><FileText size={15} /> Convert to Order</Button>
        )}
      </div>
    </div>
  )
}
