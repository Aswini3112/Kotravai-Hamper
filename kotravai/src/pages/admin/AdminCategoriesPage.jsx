import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { categories, mockProducts } from '../../data/mockProducts'
import { useNotification } from '../../context/NotificationContext'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Input from '../../components/common/Input'

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState(categories)
  const [addOpen, setAddOpen] = useState(false)
  const [editCat, setEditCat] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ name: '', icon: '' })
  const { notify } = useNotification()

  function productCount(id) {
    return mockProducts.filter(p => p.category === id).length
  }

  function handleAdd() {
    if (!form.name) return
    setCats(prev => [...prev, { id: form.name.toLowerCase().replace(/\s+/g, '-'), ...form }])
    notify.success('Category added', form.name)
    setAddOpen(false)
    setForm({ name: '', icon: '' })
  }

  function handleEdit() {
    setCats(prev => prev.map(c => c.id === editCat.id ? { ...c, name: form.name, icon: form.icon } : c))
    notify.success('Updated', form.name)
    setEditCat(null)
  }

  function handleDelete() {
    setCats(prev => prev.filter(c => c.id !== deleteId))
    notify.success('Deleted', 'Category removed.')
    setDeleteId(null)
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">Categories</h1>
          <p className="text-muted">Manage product categories.</p>
        </div>
        <Button onClick={() => { setForm({ name: '', icon: '' }); setAddOpen(true) }} className="gap-1.5">
          <Plus size={16} /> Add Category
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map((cat, i) => (
          <motion.div key={cat.id} className="card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className="flex items-start justify-between mb-3">
              <div className="text-3xl">{cat.icon}</div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => { setEditCat(cat); setForm({ name: cat.name, icon: cat.icon }); }}
                  className="p-1.5 rounded-lg text-muted hover:text-forest hover:bg-sage/40"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => setDeleteId(cat.id)}
                  className="p-1.5 rounded-lg text-muted hover:text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            <h3 className="font-heading font-700 text-charcoal mb-1">{cat.name}</h3>
            <p className="text-xs text-muted">{productCount(cat.id)} products</p>
          </motion.div>
        ))}
      </div>

      <Modal isOpen={addOpen || !!editCat} onClose={() => { setAddOpen(false); setEditCat(null) }} title={editCat ? 'Edit Category' : 'Add Category'} size="sm">
        <div className="p-6 space-y-4">
          <Input label="Category Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Sustainable Stationery" />
          <Input label="Icon (Emoji)" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="🌿" />
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => { setAddOpen(false); setEditCat(null) }}>Cancel</Button>
            <Button onClick={editCat ? handleEdit : handleAdd}>{editCat ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete category?"
        message="Existing products in this category will not be deleted, but will be uncategorised."
        confirmLabel="Delete"
      />
    </div>
  )
}
