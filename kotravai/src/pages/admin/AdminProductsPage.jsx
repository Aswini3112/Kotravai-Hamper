import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import { productService } from '../../services/productService'
import { formatCurrency } from '../../utils/formatters'
import { useNotification } from '../../context/NotificationContext'
import api, { IS_DEMO_MODE } from '../../services/api'
import { categories as mockCategories } from '../../data/mockProducts'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Loader from '../../components/common/Loader'
import Input, { Select, Textarea } from '../../components/common/Input'
import { useForm } from 'react-hook-form'

function ProductForm({ initial, onSave, onClose, categories }) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: initial
      ? {
          name:        initial.name,
          description: initial.description,
          category:    initial.categoryId || initial.category?._id || initial.category,
          price:       initial.price ?? initial.basePrice,
          stock:       initial.stock ?? initial.stockQuantity,
          minOrderQty: initial.minOrderQty ?? initial.minimumQuantity ?? 1,
          image:       initial.image,
        }
      : {}
  })
  async function onSubmit(data) {
    await onSave(data)
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Product Name" required {...register('name', { required: true })} placeholder="Bamboo Wellness Kit" />
        <Select label="Category" {...register('category')}>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </div>
      <Textarea label="Description" rows={3} {...register('description')} placeholder="Product description…" />
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal">Price (₹)<span className="text-red-500 ml-0.5">*</span></label>
          <input type="number" className="input-field" {...register('price', { required: true })} placeholder="850" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal">Stock</label>
          <input type="number" className="input-field" {...register('stock')} placeholder="200" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-charcoal">Min. Order Qty</label>
          <input type="number" className="input-field" {...register('minOrderQty')} placeholder="25" />
        </div>
      </div>
      <Input label="Image URL" {...register('image')} placeholder="https://…" hint="Paste a direct image URL" />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>
          {initial ? 'Save Changes' : 'Add Product'}
        </Button>
      </div>
    </form>
  )
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [liveCategories, setLiveCategories] = useState(mockCategories)
  const { notify } = useNotification()

  // Load categories from backend
  useEffect(() => {
    if (IS_DEMO_MODE) return
    api.get('/categories')
      .then(({ data }) => {
        const cats = (data.data?.categories || data.categories || []).map(c => ({
          id: c._id || c.id,
          name: c.name,
          slug: c.slug,
        }))
        if (cats.length) setLiveCategories(cats)
      })
      .catch(console.error)
  }, [])

  function load() {
    setLoading(true)
    productService.getAll({ search, category, sort: 'popular' }).then(r => setProducts(r.products)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search, category])

  async function handleAdd(data) {
    try {
      await productService.create({ ...data, price: +data.price, stock: +data.stock, minOrderQty: +data.minOrderQty })
      notify.success('Product added', data.name)
      setAddOpen(false)
      load()
    } catch {
      notify.error('Error', 'Could not add product.')
    }
  }

  async function handleEdit(data) {
    try {
      await productService.update(editProduct.id, data)
      notify.success('Product updated', data.name)
      setEditProduct(null)
      load()
    } catch {
      notify.error('Error', 'Could not update product.')
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await productService.delete(deleteId)
      notify.success('Deleted', 'Product removed.')
      setDeleteId(null)
      load()
    } catch {
      notify.error('Error', 'Could not delete product.')
    } finally {
      setDeleting(false)
    }
  }

  const stockBadge = s => s > 100 ? 'In Stock' : s > 0 ? 'Low Stock' : 'Out of Stock'

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">Products</h1>
          <p className="text-muted">Manage your product catalogue.</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-1.5"><Plus size={16} /> Add Product</Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-56">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" className="input-field pl-9" />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)} className="input-field w-auto">
          <option value="all">All Categories</option>
          {liveCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-20"><Loader className="mx-auto" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Product</th>
                  <th className="table-th">Category</th>
                  <th className="table-th">Price</th>
                  <th className="table-th">Stock</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <motion.tr key={p.id} className="hover:bg-cream/40 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover shrink-0" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&q=60'} />
                        <div>
                          <p className="font-medium text-sm text-charcoal">{p.name}</p>
                          <p className="text-xs text-muted">Min: {p.minOrderQty} units</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td text-xs text-muted">{p.categoryName}</td>
                    <td className="table-td font-semibold">{formatCurrency(p.price)}</td>
                    <td className="table-td">{p.stock}</td>
                    <td className="table-td"><Badge status={stockBadge(p.stock)} /></td>
                    <td className="table-td">
                      <div className="flex gap-1.5">
                        <button onClick={() => setEditProduct(p)} className="p-2 rounded-lg bg-cream hover:bg-sage border border-sage/40 text-muted hover:text-forest transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setDeleteId(p.id)} className="p-2 rounded-lg bg-cream hover:bg-red-50 border border-sage/40 text-muted hover:text-red-500 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Product" size="lg">
        <ProductForm onSave={handleAdd} onClose={() => setAddOpen(false)} categories={liveCategories} />
      </Modal>

      <Modal isOpen={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product" size="lg">
        <ProductForm initial={editProduct} onSave={handleEdit} onClose={() => setEditProduct(null)} categories={liveCategories} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete product?"
        message="This will permanently remove the product from your catalogue."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  )
}
