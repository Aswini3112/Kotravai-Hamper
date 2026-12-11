import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, TrendingDown, Package } from 'lucide-react'
import { mockProducts } from '../../data/mockProducts'
import { formatDate } from '../../utils/formatters'
import Badge from '../../components/common/Badge'

export default function AdminInventoryPage() {
  const [products, setProducts] = useState(mockProducts.map(p => ({ ...p, lastUpdated: '2024-12-01', minStock: 50 })))
  const [updating, setUpdating] = useState(null)
  const [newStock, setNewStock] = useState('')

  const lowStock = products.filter(p => p.stock <= 100)
  const stockBadge = s => s > 100 ? 'In Stock' : s > 0 ? 'Low Stock' : 'Out of Stock'

  function handleUpdate(id) {
    if (!newStock) return
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: +newStock, lastUpdated: new Date().toISOString().split('T')[0] } : p))
    setUpdating(null)
    setNewStock('')
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Inventory</h1>
        <p className="text-muted">Monitor and manage product stock levels.</p>
      </div>

      {/* Alert strip */}
      {lowStock.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 text-sm">{lowStock.length} products running low on stock</p>
            <p className="text-amber-700 text-xs mt-0.5">{lowStock.map(p => p.name).join(', ')}</p>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">Current Stock</th>
                <th className="table-th">Min Stock</th>
                <th className="table-th">Status</th>
                <th className="table-th">Last Updated</th>
                <th className="table-th">Update Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <motion.tr key={p.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover shrink-0" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=60&q=60'} />
                      <div>
                        <p className="text-sm font-medium text-charcoal">{p.name}</p>
                        <p className="text-xs text-muted">{p.categoryName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className={`font-semibold ${p.stock <= 50 ? 'text-red-600' : p.stock <= 100 ? 'text-amber-600' : 'text-charcoal'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="table-td text-sm text-muted">{p.minStock}</td>
                  <td className="table-td"><Badge status={stockBadge(p.stock)} /></td>
                  <td className="table-td text-xs text-muted">{formatDate(p.lastUpdated)}</td>
                  <td className="table-td">
                    {updating === p.id ? (
                      <div className="flex gap-2 items-center">
                        <input
                          type="number"
                          className="input-field w-20 text-sm py-1.5"
                          value={newStock}
                          onChange={e => setNewStock(e.target.value)}
                          autoFocus
                          placeholder={p.stock}
                        />
                        <button onClick={() => handleUpdate(p.id)} className="text-xs bg-forest text-white px-2 py-1 rounded-lg">Save</button>
                        <button onClick={() => setUpdating(null)} className="text-xs text-muted hover:text-charcoal">Cancel</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setUpdating(p.id); setNewStock(p.stock) }}
                        className="text-xs text-forest hover:underline font-medium"
                      >
                        Update
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
