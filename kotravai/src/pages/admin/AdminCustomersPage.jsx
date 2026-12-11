import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Eye } from 'lucide-react'
import { mockCustomers } from '../../data/mockCustomers'
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'

export default function AdminCustomersPage() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const filtered = mockCustomers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Customers</h1>
        <p className="text-muted">{mockCustomers.length} registered companies.</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers…" className="input-field pl-9" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Customer</th>
                <th className="table-th">Email</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Registered</th>
                <th className="table-th">Orders</th>
                <th className="table-th">Total Spend</th>
                <th className="table-th">Status</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <motion.tr key={c.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-forest text-white flex items-center justify-center font-semibold text-xs shrink-0">
                        {getInitials(c.name)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-charcoal">{c.name}</p>
                        <p className="text-xs text-muted">{c.company}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td text-xs text-muted">{c.email}</td>
                  <td className="table-td text-xs">{c.phone}</td>
                  <td className="table-td text-xs text-muted">{formatDate(c.registeredOn)}</td>
                  <td className="table-td">{c.totalOrders}</td>
                  <td className="table-td font-semibold">{formatCurrency(c.totalSpend)}</td>
                  <td className="table-td"><Badge status={c.status} /></td>
                  <td className="table-td">
                    <button onClick={() => setSelected(c)} className="p-2 rounded-xl bg-cream border border-sage/40 hover:bg-sage transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Customer Details" size="md">
        {selected && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-forest text-white flex items-center justify-center font-heading font-800 text-xl">
                {getInitials(selected.name)}
              </div>
              <div>
                <h3 className="font-heading text-xl font-800 text-charcoal">{selected.name}</h3>
                <p className="text-muted">{selected.company}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Email', value: selected.email },
                { label: 'Phone', value: selected.phone },
                { label: 'Member Since', value: formatDate(selected.registeredOn) },
                { label: 'Status', value: selected.status },
                { label: 'Total Orders', value: selected.totalOrders },
                { label: 'Total Spend', value: formatCurrency(selected.totalSpend) },
              ].map(d => (
                <div key={d.label} className="bg-cream rounded-xl p-3">
                  <p className="text-xs text-muted mb-0.5">{d.label}</p>
                  <p className="font-semibold text-charcoal text-sm">{d.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
