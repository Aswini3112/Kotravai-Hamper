import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, ShoppingCart, CheckCircle2, X } from 'lucide-react'
import { quotationService } from '../../services/quotationService'
import { orderService } from '../../services/orderService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { useNotification } from '../../context/NotificationContext'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'

// ── Place Order Modal ─────────────────────────────────────────────────────────
function PlaceOrderModal({ quotation, onClose, onSuccess }) {
  const { notify } = useNotification()
  const [placing, setPlacing] = useState(false)
  const [slowWarning, setSlowWarning] = useState(false)
  const [form, setForm] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India',
    paymentMethod: 'bank_transfer',
    deliveryDate: '',
  })

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handlePlace() {
    if (!form.street || !form.city || !form.state || !form.zipCode) {
      notify.error('Missing details', 'Please fill in all delivery address fields.')
      return
    }
    setPlacing(true)
    setSlowWarning(false)
    const slowTimer = setTimeout(() => setSlowWarning(true), 8000)
    try {
      // Always use direct order — avoids "converted quotation" error
      const order = await orderService.placeDirectOrder({
        hamperName: quotation.hamperName,
        quantity:   quotation.quantity || 1,
        items: (quotation.items || []).map(i => ({
          name:     i.name,
          quantity: i.qty ?? i.quantity ?? 1,
          price:    i.unitPrice ?? i.price ?? 0,
          product:  i.product || undefined,
        })),
        deliveryAddress: {
          street:  form.street,
          city:    form.city,
          state:   form.state,
          zipCode: form.zipCode,
          country: form.country,
        },
        deliveryDate:  form.deliveryDate || undefined,
        paymentMethod: form.paymentMethod,
      })
      notify.success('Order placed!', `Order ${order.orderNumber || order.id} confirmed.`)
      onSuccess(order)
    } catch (err) {
      notify.error('Order failed', err.message || 'Could not place order.')
    } finally {
      clearTimeout(slowTimer)
      setSlowWarning(false)
      setPlacing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-charcoal/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-elevated w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-sage/30">
          <h2 className="font-heading text-lg font-800 text-charcoal">Place Order</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-cream transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Order summary */}
          <div className="bg-sage/20 rounded-xl p-4">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Order Summary</p>
            <div className="flex justify-between text-sm">
              <span className="text-charcoal">{quotation.hamperName}</span>
              <span className="font-700 text-charcoal">{formatCurrency(quotation.total)}</span>
            </div>
            <p className="text-xs text-muted mt-1">{quotation.quantity} hampers · includes GST & shipping</p>
          </div>

          {/* Delivery Address */}
          <div>
            <p className="text-sm font-semibold text-charcoal mb-3">Delivery Address</p>
            <div className="space-y-3">
              <Input
                label="Street / Building"
                placeholder="123, MG Road, 2nd Floor"
                value={form.street}
                onChange={e => set('street', e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input label="City" placeholder="Bangalore" value={form.city} onChange={e => set('city', e.target.value)} required />
                <Input label="State" placeholder="Karnataka" value={form.state} onChange={e => set('state', e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="PIN Code" placeholder="560001" value={form.zipCode} onChange={e => set('zipCode', e.target.value)} required />
                <Input label="Country" value={form.country} onChange={e => set('country', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Payment & Delivery */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal">Payment Method</label>
              <select
                className="input-field text-sm"
                value={form.paymentMethod}
                onChange={e => set('paymentMethod', e.target.value)}
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="upi">UPI</option>
                <option value="net_banking">Net Banking</option>
                <option value="credit_card">Credit Card</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal">Expected Delivery</label>
              <input
                type="date"
                className="input-field text-sm"
                value={form.deliveryDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => set('deliveryDate', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-sage/30 space-y-3">
          {slowWarning && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
              ⏳ Server is waking up — this may take up to 30 seconds on first request. Please wait…
            </p>
          )}
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={onClose} disabled={placing}>Cancel</Button>
            <Button className="flex-1 gap-2" onClick={handlePlace} loading={placing}>
              <ShoppingCart size={15} /> {placing ? 'Placing Order…' : 'Confirm Order'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function QuotationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useNotification()
  const [q, setQ] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    quotationService.getById(id).then(setQ).finally(() => setLoading(false))
  }, [id])

  async function handleAccept() {
    setAccepting(true)
    try {
      const updated = await quotationService.accept(id)
      setQ(prev => ({ ...prev, ...updated, status: 'Approved' }))
      notify.success('Quotation accepted', 'You can now place your order.')
    } catch (err) {
      notify.error('Error', err.message)
    } finally {
      setAccepting(false)
    }
  }

  function handleOrderSuccess(order) {
    setShowOrderModal(false)
    navigate('/user/orders')
  }

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>
  if (!q) return <div className="py-20 text-center text-muted">Quotation not found.</div>

  // Allow placing order on any status except Rejected/Expired
  const canPlaceOrder = !['Rejected', 'Expired'].includes(q.status)
  const rows = [
    { label: 'Product Subtotal',   value: q.productSubtotal },
    { label: 'Bulk Discount',      value: q.bulkDiscount > 0 ? -q.bulkDiscount : 0, negative: true },
    { label: 'Customisation',      value: q.customization },
    { label: 'Shipping & Handling',value: q.shipping },
    { label: 'GST (18%)',          value: q.gst },
  ]

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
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

      {/* Meta cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Date',       value: formatDate(q.date) },
          { label: 'Valid Until',value: formatDate(q.expiresOn) },
          { label: 'Quantity',   value: `${q.quantity} hampers` },
        ].map(d => (
          <div key={d.label} className="card p-4">
            <p className="text-xs text-muted mb-1">{d.label}</p>
            <p className="font-semibold text-charcoal">{d.value}</p>
          </div>
        ))}
      </div>

      {/* Items table */}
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
            {(q.items || []).map((item, i) => (
              <tr key={i}>
                <td className="table-td">{item.name}</td>
                <td className="table-td text-right">{item.qty ?? item.quantity}</td>
                <td className="table-td text-right">{formatCurrency(item.unitPrice ?? item.price)}</td>
                <td className="table-td text-right font-semibold">{formatCurrency(item.total ?? (item.price * (item.qty ?? item.quantity)))}</td>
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

      {/* Action buttons */}
      <div className="flex gap-3 flex-wrap">
        <a
          href={quotationService.getPdfUrl(q._id || q.id)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex"
        >
          <Button variant="secondary" className="gap-2">
            <Download size={15} /> Download PDF
          </Button>
        </a>

        {/* Accept quotation if still Draft/Pending */}
        {['Draft', 'Pending'].includes(q.status) && (
          <Button
            variant="secondary"
            className="gap-2"
            onClick={handleAccept}
            loading={accepting}
          >
            <CheckCircle2 size={15} /> Accept Quotation
          </Button>
        )}

        {/* Place Order button — available for Draft, Pending and Approved */}
        {canPlaceOrder && (
          <Button
            className="gap-2 flex-1 sm:flex-none"
            onClick={() => setShowOrderModal(true)}
          >
            <ShoppingCart size={15} /> Place Order
          </Button>
        )}

        {q.status === 'Converted' && (
          <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
            <CheckCircle2 size={14} /> Previously ordered — you can place a new order above.
          </div>
        )}
      </div>

      {/* Place Order Modal */}
      {showOrderModal && (
        <PlaceOrderModal
          quotation={q}
          onClose={() => setShowOrderModal(false)}
          onSuccess={handleOrderSuccess}
        />
      )}
    </div>
  )
}
