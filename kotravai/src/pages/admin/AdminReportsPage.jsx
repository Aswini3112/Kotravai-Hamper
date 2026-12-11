import { motion } from 'framer-motion'
import { Download, TrendingUp, ShoppingCart, Users, Package } from 'lucide-react'
import { monthlySales } from '../../data/mockAnalytics'
import { formatCurrency } from '../../utils/formatters'
import Button from '../../components/common/Button'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

const REPORT_TYPES = [
  { name: 'Revenue Report', desc: 'Monthly revenue breakdown with trends', icon: TrendingUp, color: 'bg-sage text-forest' },
  { name: 'Orders Report', desc: 'Order volume and fulfillment rates', icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
  { name: 'Customer Report', desc: 'New registrations and spending patterns', icon: Users, color: 'bg-purple-50 text-purple-600' },
  { name: 'Inventory Report', desc: 'Stock levels and low-stock alerts', icon: Package, color: 'bg-amber-50 text-amber-600' },
]

export default function AdminReportsPage() {
  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Reports</h1>
        <p className="text-muted">Download detailed business reports.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {REPORT_TYPES.map((r, i) => (
          <motion.div key={r.name} className="card p-5 flex items-start justify-between gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${r.color}`}>
                <r.icon size={18} />
              </div>
              <div>
                <h3 className="font-heading font-700 text-charcoal">{r.name}</h3>
                <p className="text-muted text-xs mt-0.5">{r.desc}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="shrink-0 gap-1.5">
              <Download size={14} /> Export
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Monthly summary chart */}
      <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-700 text-charcoal">Monthly Performance</h2>
          <Button variant="ghost" size="sm" className="gap-1.5"><Download size={14} /> Export</Button>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthlySales} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DCE7D7" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={v => [formatCurrency(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: 'none' }} />
            <Bar dataKey="revenue" fill="#354B3C" radius={[6, 6, 0, 0]} name="Revenue" />
          </BarChart>
        </ResponsiveContainer>

        {/* Summary row */}
        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-sage/30">
          {[
            { label: 'Total Revenue', value: formatCurrency(monthlySales.reduce((s, m) => s + m.revenue, 0)) },
            { label: 'Total Orders', value: monthlySales.reduce((s, m) => s + m.orders, 0) },
            { label: 'Avg Order Value', value: formatCurrency(monthlySales.reduce((s, m) => s + m.revenue, 0) / monthlySales.reduce((s, m) => s + m.orders, 0)) },
          ].map(d => (
            <div key={d.label} className="text-center">
              <p className="font-heading text-xl font-800 text-charcoal">{d.value}</p>
              <p className="text-xs text-muted mt-0.5">{d.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
