import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Minus, Trash2, ShoppingBag, AlertTriangle, FileText, Upload, ShoppingCart, X } from 'lucide-react'
import { useHamper } from '../../context/HamperContext'
import { useNotification } from '../../context/NotificationContext'
import { quotationService } from '../../services/quotationService'
import { orderService } from '../../services/orderService'
import { productService } from '../../services/productService'
import { formatCurrency, calcBudgetPercent } from '../../utils/formatters'
import Button from '../../components/common/Button'
import Input, { Textarea } from '../../components/common/Input'
import EmptyState from '../../components/common/EmptyState'

// ── Place Order Modal ─────────────────────────────────────────────────────────
function PlaceOrderModal({ items, hamperName, quantity, onClose, onSuccess }) {
  const { notify } = useNotification()
  const [placing, setPlacing] = useState(false)
  const [slowWarning, setSlowWarning] = useState(false)
  const [form, setForm] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India',
    paymentMethod: 'bank_transfer', deliveryDate: '',
  })

  function set(field, val) { setForm(p => ({ ...p, [field]: val })) }

  async function handleConfirm() {
    if (!form.street || !form.city || !form.state || !form.zipCode) {
      notify.error('Missing details', 'Please fill all delivery address fields.')
      return
    }
    setPlacing(true)
    setSlowWarning(false)
    const slowTimer = setTimeout(() => setSlowWarning(true), 8000)
    try {
      const order = await orderService.placeDirectOrder({
        hamperName,
        quantity,
        items: items.map(i => ({
          name: i.name, quantity: i.qty, price: i.price,
          product: i._id || i.id || undefined,
        })),
        deliveryAddress: {
          street: form.street, city: form.city,
          state: form.state, zipCode: form.zipCode, country: form.country,
        },
        deliveryDate: form.deliveryDate || undefined,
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
      <div className="bg-white rounded-2xl shadow-elevated w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-sage/30 sticky top-0 bg-white z-10">
          <h2 className="font-heading text-lg font-800 text-charcoal">Place Order</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-cream transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Summary */}
          <div className="bg-sage/20 rounded-xl p-4">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Order Summary</p>
            <p className="font-semibold text-charcoal">{hamperName}</p>
            <p className="text-xs text-muted mt-1">{quantity} hampers · {items.length} product type{items.length !== 1 ? 's' : ''}</p>
          </div>

          {/* Delivery Address */}
          <div>
            <p className="text-sm font-semibold text-charcoal mb-3">Delivery Address</p>
            <div className="space-y-3">
              <Input label="Street / Building" placeholder="123, MG Road, 2nd Floor" value={form.street} onChange={e => set('street', e.target.value)} required />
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
              <select className="input-field text-sm" value={form.paymentMethod} onChange={e => set('paymentMethod', e.target.value)}>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="upi">UPI</option>
                <option value="net_banking">Net Banking</option>
                <option value="credit_card">Credit Card</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal">Expected Delivery</label>
              <input type="date" className="input-field text-sm" value={form.deliveryDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => set('deliveryDate', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-sage/30 space-y-3 sticky bottom-0 bg-white">
          {slowWarning && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
              ⏳ Server is waking up — this can take up to 30 seconds. Please wait…
            </p>
          )}
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={onClose} disabled={placing}>Cancel</Button>
            <Button className="flex-1 gap-2" onClick={handleConfirm} loading={placing}>
              <ShoppingCart size={15} /> {placing ? 'Placing…' : 'Confirm Order'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function HamperBuilderPage() {
  const {
    items, hamperName, setHamperName, message, setMessage,
    budgetPerHamper, setBudgetPerHamper, quantity, setQuantity,
    addItem, removeItem, updateQty, clearHamper,
    totalCost, budgetRemaining, isOverBudget, itemCount,
  } = useHamper()
  const { notify } = useNotification()
  const navigate = useNavigate()
  const [generating, setGenerating] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const logoInputRef = useRef(null)

  const budgetPercent = calcBudgetPercent(totalCost, budgetPerHamper)

  function handleLogoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { notify.error('File too large', 'Logo must be under 2MB.'); return }
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    notify.success('Logo uploaded', file.name)
  }

  function handleLogoDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { notify.error('File too large', 'Logo must be under 2MB.'); return }
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    notify.success('Logo uploaded', file.name)
  }

  useEffect(() => {
    productService.getAll({ sort: 'popular', limit: 8 })
      .then(r => {
        const all = r.products || []
        setSuggestions(all.filter(p => !items.find(i => i.id === p.id)).slice(0, 4))
      })
      .catch(console.error)
  }, [items])

  function validateHamper() {
    if (items.length === 0) { notify.error('Empty hamper', 'Add at least one product.'); return false }
    if (!hamperName) { notify.error('Missing name', 'Enter a hamper name.'); return false }
    return true
  }

  async function handleGenerateQuotation() {
    if (!validateHamper()) return
    setGenerating(true)
    try {
      const quotation = await quotationService.create({
        hamperName, quantity,
        items: items.map(i => ({ name: i.name, qty: i.qty, price: i.price, customization: i.customization || '' })),
        message,
      })
      clearHamper()
      notify.success('Quotation created!', `${quotation.id} is ready for review.`)
      navigate('/user/quotations')
    } catch (err) {
      notify.error('Error', err.message || 'Could not generate quotation.')
    } finally {
      setGenerating(false)
    }
  }

  function handlePlaceOrder() {
    if (!validateHamper()) return
    setShowOrderModal(true)
  }

  function handleOrderSuccess() {
    clearHamper()
    setShowOrderModal(false)
    navigate('/user/orders')
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Hamper Builder</h1>
        <p className="text-muted">Build your custom hamper, then place an order or generate a quotation.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left — product selection */}
        <div className="lg:col-span-2 space-y-5">
          {/* Config */}
          <div className="card p-5 grid sm:grid-cols-3 gap-4">
            <Input label="Hamper Name" placeholder="Welcome Kit 2024" value={hamperName} onChange={e => setHamperName(e.target.value)} required />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal">Budget per Hamper (₹)<span className="text-red-500 ml-0.5">*</span></label>
              <input type="number" className="input-field" value={budgetPerHamper} onChange={e => setBudgetPerHamper(+e.target.value)} min={100} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-charcoal">Quantity<span className="text-red-500 ml-0.5">*</span></label>
              <input type="number" className="input-field" value={quantity} onChange={e => setQuantity(+e.target.value)} min={1} />
            </div>
          </div>

          {/* Selected items */}
          <div className="card">
            <div className="p-5 border-b border-sage/30">
              <h2 className="font-heading font-700 text-charcoal">Selected Products ({itemCount} items)</h2>
            </div>
            {items.length === 0 ? (
              <EmptyState icon={<ShoppingBag size={24} />} title="No products added" description="Browse products below or use the AI Gift Finder." className="py-10" />
            ) : (
              <div className="divide-y divide-sage/30">
                {items.map(item => (
                  <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-cream/40 transition-colors">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=100&q=60'} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-charcoal text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted">{formatCurrency(item.price)} each</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => updateQty(item.id, item.qty - 1)} className="w-7 h-7 rounded-lg bg-cream border border-sage flex items-center justify-center text-muted hover:text-charcoal hover:bg-sage transition-colors"><Minus size={12} /></button>
                      <span className="w-8 text-center text-sm font-semibold text-charcoal">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)} className="w-7 h-7 rounded-lg bg-cream border border-sage flex items-center justify-center text-muted hover:text-charcoal hover:bg-sage transition-colors"><Plus size={12} /></button>
                      <button onClick={() => removeItem(item.id)} className="w-7 h-7 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-500 hover:bg-red-100 transition-colors ml-1"><Trash2 size={12} /></button>
                    </div>
                    <div className="text-right shrink-0 w-20">
                      <p className="font-700 text-charcoal">{formatCurrency(item.price * item.qty)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personalisation */}
          <div className="card p-5 space-y-4">
            <h2 className="font-heading font-700 text-charcoal">Personalisation</h2>
            <Textarea label="Personal Message" placeholder="e.g. 'Welcome to the team!'" rows={3} value={message} onChange={e => setMessage(e.target.value)} />
            <div
              className="border-2 border-dashed border-sage rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-forest transition-colors"
              onClick={() => logoInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={handleLogoDrop}
            >
              <input ref={logoInputRef} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="hidden" onChange={handleLogoChange} />
              {logoPreview ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={logoPreview} alt="Logo" className="h-16 object-contain rounded-lg border border-sage" />
                  <p className="text-xs text-forest font-medium">{logoFile?.name}</p>
                  <button type="button" onClick={e => { e.stopPropagation(); setLogoFile(null); setLogoPreview(null) }} className="text-xs text-red-500 hover:underline">Remove</button>
                </div>
              ) : (
                <>
                  <Upload size={20} className="text-muted" />
                  <p className="text-sm font-medium text-charcoal">Upload Company Logo</p>
                  <p className="text-xs text-muted">PNG, SVG or JPG · max 2MB · click or drag & drop</p>
                </>
              )}
            </div>
          </div>

          {/* Quick add */}
          <div className="card p-5">
            <h2 className="font-heading font-700 text-charcoal mb-4">Add More Products</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {suggestions.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 border border-sage/40 rounded-xl hover:border-forest transition-colors">
                  <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover shrink-0" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&q=60'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-charcoal truncate">{p.name}</p>
                    <p className="text-xs text-forest font-700">{formatCurrency(p.price)}</p>
                  </div>
                  <button onClick={() => { addItem(p); notify.success('Added', p.name) }} className="w-7 h-7 rounded-lg bg-sage flex items-center justify-center text-forest hover:bg-forest hover:text-white transition-all shrink-0"><Plus size={13} /></button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <Link to="/user/products"><Button variant="ghost" size="sm" className="w-full">Browse all products</Button></Link>
            </div>
          </div>
        </div>

        {/* Right — Summary sidebar */}
        <div className="space-y-4">
          <motion.div className="card p-5 sticky top-20" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="font-heading font-700 text-charcoal mb-4">Hamper Summary</h2>

            {/* Budget bar */}
            <div className="mb-5">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted">Budget used</span>
                <span className={`font-semibold ${isOverBudget ? 'text-red-600' : 'text-forest'}`}>{budgetPercent}%</span>
              </div>
              <div className="w-full bg-cream rounded-full h-2.5">
                <div className={`h-2.5 rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : budgetPercent > 80 ? 'bg-gold' : 'bg-forest'}`} style={{ width: `${Math.min(budgetPercent, 100)}%` }} />
              </div>
              {isOverBudget && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertTriangle size={11} /> Over budget by {formatCurrency(Math.abs(budgetRemaining))}</p>
              )}
            </div>

            <div className="space-y-3 mb-5">
              {items.map(i => (
                <div key={i.id} className="flex justify-between text-sm">
                  <span className="text-charcoal truncate pr-2">{i.name} ×{i.qty}</span>
                  <span className="font-semibold shrink-0">{formatCurrency(i.price * i.qty)}</span>
                </div>
              ))}
              {items.length === 0 && <p className="text-xs text-muted text-center py-2">No products added yet.</p>}
            </div>

            <div className="border-t border-sage/30 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Cost per hamper</span>
                <span className={`font-700 ${isOverBudget ? 'text-red-600' : 'text-charcoal'}`}>{formatCurrency(totalCost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Budget per hamper</span>
                <span className="font-semibold text-muted">{formatCurrency(budgetPerHamper)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">{budgetRemaining >= 0 ? 'Remaining' : 'Overrun'}</span>
                <span className={`font-700 ${budgetRemaining >= 0 ? 'text-forest' : 'text-red-600'}`}>
                  {budgetRemaining >= 0 ? '' : '-'}{formatCurrency(Math.abs(budgetRemaining))}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Quantity</span>
                <span className="font-semibold">{quantity} units</span>
              </div>
              <div className="flex justify-between text-base font-800 border-t border-sage/30 pt-2 mt-2">
                <span className="text-charcoal">Order Estimate</span>
                <span className="text-charcoal">{formatCurrency(totalCost * quantity)}</span>
              </div>
            </div>

            {/* Primary action — Place Order */}
            <Button
              className="w-full mt-5 gap-2"
              onClick={handlePlaceOrder}
              disabled={items.length === 0}
            >
              <ShoppingCart size={16} /> Place Order
            </Button>

            {/* Secondary action — Generate Quotation */}
            <Button
              variant="secondary"
              className="w-full mt-2 gap-2"
              onClick={handleGenerateQuotation}
              loading={generating}
              disabled={items.length === 0}
            >
              <FileText size={16} /> Generate Quotation
            </Button>

            {items.length > 0 && (
              <button onClick={clearHamper} className="w-full mt-2 text-xs text-muted hover:text-red-600 transition-colors py-1">
                Clear hamper
              </button>
            )}
          </motion.div>
        </div>
      </div>

      {/* Place Order Modal */}
      {showOrderModal && (
        <PlaceOrderModal
          items={items}
          hamperName={hamperName}
          quantity={quantity}
          onClose={() => setShowOrderModal(false)}
          onSuccess={handleOrderSuccess}
        />
      )}
    </div>
  )
}
