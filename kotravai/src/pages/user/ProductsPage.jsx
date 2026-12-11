import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, Leaf, ShoppingBag, Star, X } from 'lucide-react'
import { productService } from '../../services/productService'
import { useHamper } from '../../context/HamperContext'
import { useNotification } from '../../context/NotificationContext'
import { formatCurrency } from '../../utils/formatters'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import api, { IS_DEMO_MODE } from '../../services/api'
// Demo-mode fallback categories (only used when IS_DEMO_MODE)
import { categories as mockCategories } from '../../data/mockProducts'

const SORT_OPTIONS = [
  { label: 'Most Popular', value: 'popular' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
]

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('popular')
  const [sustainability, setSustainability] = useState(false)
  const [inStock, setInStock] = useState(false)
  const [maxPrice, setMaxPrice] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [liveCategories, setLiveCategories] = useState([])

  const { addItem } = useHamper()
  const { notify } = useNotification()

  // Fetch categories from backend (fall back to mock in demo mode)
  useEffect(() => {
    if (IS_DEMO_MODE) {
      setLiveCategories(mockCategories)
      return
    }
    api.get('/categories')
      .then(({ data }) => {
        const cats = (data.data?.categories || data.categories || []).map(c => ({
          id: c._id || c.id,
          name: c.name,
          icon: c.icon || '🎁',
          slug: c.slug,
        }))
        setLiveCategories(cats)
      })
      .catch(() => setLiveCategories(mockCategories))
  }, [])

  const categories = liveCategories

  useEffect(() => {
    setLoading(true)
    productService.getAll({ search, category, sort, sustainable: sustainability, inStock, maxPrice })
      .then(r => setProducts(r.products))
      .finally(() => setLoading(false))
  }, [search, category, sort, sustainability, inStock, maxPrice])

  function handleAddToHamper(product, e) {
    e.preventDefault()
    addItem(product)
    notify.success('Added!', `${product.name} added to hamper.`)
  }

  const activeFilterCount = [
    category !== 'all',
    sustainability,
    inStock,
    maxPrice,
  ].filter(Boolean).length

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Product Catalogue</h1>
        <p className="text-muted">Discover 500+ sustainable corporate gifts.</p>
      </div>

      {/* Search + Sort toolbar */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products…"
            className="input-field pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="input-field w-auto"
        >
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setFiltersOpen(v => !v)}
          className={`gap-2 relative ${filtersOpen ? 'bg-sage border-forest' : ''}`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-forest text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* Filter panel */}
      {filtersOpen && (
        <motion.div
          className="card p-5"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-700 text-charcoal text-sm">Filter Products</h3>
            <button onClick={() => { setCategory('all'); setSustainability(false); setInStock(false); setMaxPrice('') }}
              className="text-xs text-muted hover:text-forest flex items-center gap-1">
              <X size={12} /> Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-4">
            <div>
              <p className="text-xs font-medium text-muted mb-2 uppercase tracking-wider">Max Price</p>
              <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="₹ Max" className="input-field w-32 text-sm" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted mb-2 uppercase tracking-wider">Options</p>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={sustainability} onChange={e => setSustainability(e.target.checked)} className="accent-forest rounded" />
                  Sustainable Only
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} className="accent-forest rounded" />
                  In Stock Only
                </label>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setCategory('all')}
          className={`shrink-0 px-4 py-2 text-sm font-medium rounded-full transition-all ${category === 'all' ? 'bg-forest text-white' : 'bg-cream border border-sage text-charcoal hover:bg-sage'}`}
        >
          All Products
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 px-4 py-2 text-sm font-medium rounded-full transition-all flex items-center gap-1.5 ${category === cat.id ? 'bg-forest text-white' : 'bg-cream border border-sage text-charcoal hover:bg-sage'}`}
          >
            <span>{cat.icon}</span> {cat.name}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-20"><Loader className="mx-auto" size="lg" /></div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Search size={28} />}
          title="No products found"
          description="Try adjusting your search or filters."
          action={() => { setSearch(''); setCategory('all') }}
          actionLabel="Clear filters"
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={`/user/products/${product.id}`} className="card-hover block group">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=60'}
                  />
                  {product.sustainability.length > 0 && (
                    <div className="absolute top-2 left-2">
                      <span className="badge-green text-[11px]"><Leaf size={10} /> Eco</span>
                    </div>
                  )}
                  {product.stock < 50 && product.stock > 0 && (
                    <div className="absolute top-2 right-2">
                      <Badge status="Low Stock" className="text-[11px]" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted mb-1">{product.categoryName}</p>
                  <h3 className="font-heading font-700 text-charcoal text-sm leading-tight mb-1 line-clamp-2">{product.name}</h3>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={10} className={j < 4 ? 'fill-gold text-gold' : 'text-muted'} />
                    ))}
                    <span className="text-xs text-muted ml-1">({product.popularity})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-heading font-800 text-charcoal">{formatCurrency(product.price)}</span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-muted line-through ml-1.5">{formatCurrency(product.originalPrice)}</span>
                      )}
                    </div>
                    <button
                      onClick={e => handleAddToHamper(product, e)}
                      className="p-1.5 bg-sage hover:bg-forest rounded-lg text-forest hover:text-white transition-all"
                      title="Add to hamper"
                    >
                      <ShoppingBag size={14} />
                    </button>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
