import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Package } from 'lucide-react'
import { orderService } from '../../services/orderService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { orderStatuses } from '../../data/mockOrders'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getById(id).then(setOrder).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="py-20"><Loader className="mx-auto" /></div>
  if (!order) return <div className="py-20 text-center text-muted">Order not found.</div>

  const currentStepIndex = orderStatuses.indexOf(order.status)

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/user/orders" className="p-2 rounded-xl bg-cream hover:bg-sage transition-colors">
          <ArrowLeft size={16} className="text-charcoal" />
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">Order {order.id}</h1>
          <p className="text-muted text-sm">Placed on {formatDate(order.date)}</p>
        </div>
        <Badge status={order.status} className="ml-auto" />
      </div>

      {/* Order tracking */}
      <div className="card p-6">
        <h2 className="font-heading font-700 text-charcoal mb-6">Order Tracking</h2>
        <div className="relative">
          {/* Progress line */}
          <div className="absolute top-4 left-4 right-0 h-0.5 bg-sage" style={{ width: `calc(100% - 2rem)` }} />
          <div
            className="absolute top-4 left-4 h-0.5 bg-forest transition-all duration-500"
            style={{ width: `${(currentStepIndex / (orderStatuses.length - 1)) * 100}%` }}
          />
          <div className="relative flex justify-between overflow-x-auto pb-6">
            {orderStatuses.map((status, i) => {
              const done = i <= currentStepIndex
              const tracking = order.tracking?.find(t => t.status === status)
              return (
                <div key={status} className="flex flex-col items-center gap-2 min-w-[60px]">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold z-10 transition-all ${done ? 'bg-forest border-forest text-white' : 'bg-white border-sage text-muted'}`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <p className={`text-[10px] font-medium text-center ${done ? 'text-forest' : 'text-muted'}`}>{status}</p>
                  {tracking && <p className="text-[10px] text-muted text-center">{formatDate(tracking.date)}</p>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Latest update */}
        {order.tracking?.length > 0 && (
          <div className="bg-sage/30 rounded-xl p-3 mt-2">
            <p className="text-xs text-muted mb-0.5">Latest Update</p>
            <p className="text-sm font-medium text-charcoal">{order.tracking[order.tracking.length - 1].note}</p>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="card">
        <div className="p-5 border-b border-sage/30">
          <h2 className="font-heading font-700 text-charcoal">Order Items</h2>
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
            {order.items?.map(item => (
              <tr key={item.name}>
                <td className="table-td">{item.name}</td>
                <td className="table-td text-right">{item.qty}</td>
                <td className="table-td text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="table-td text-right font-semibold">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-5 border-t border-sage/30 flex justify-between font-800 text-lg">
          <span className="font-heading text-charcoal">Order Total</span>
          <span className="font-heading text-charcoal">{formatCurrency(order.total)}</span>
        </div>
      </div>

      {/* Delivery info */}
      <div className="card p-5">
        <h2 className="font-heading font-700 text-charcoal mb-3 flex items-center gap-2">
          <MapPin size={16} className="text-forest" /> Delivery Address
        </h2>
        <p className="text-sm text-charcoal">{order.address}</p>
        {order.deliveryDate && (
          <p className="text-xs text-muted mt-2 flex items-center gap-1">
            <Package size={11} /> Expected delivery: {formatDate(order.deliveryDate)}
          </p>
        )}
      </div>
    </div>
  )
}
