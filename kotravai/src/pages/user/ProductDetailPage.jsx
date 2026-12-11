import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Leaf, Star, ShoppingBag, CheckCircle2, Award } from 'lucide-react'
import { productService } from '../../services/productService'
import { useHamper } from '../../context/HamperContext'
import { useNotification } from '../../context/NotificationContext'
import { formatCurrency } from '../../utils/formatters'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'

// Safely derive sustainability label array from backend object or array
function getSustainabilityLabels(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  // Backend returns { ecofriendly, recyclable, carbonNeutral, fairTrade }
  const MAP = {
    ecofriendly:  'Eco-Friendly',
    recyclable:   'Recyclable',
    carbonNeutral:'Carbon Neutral',
    fairTrade:    'Fair Trade',
  }
  return Object.entries(raw)
    .filter(([, v]) => v === true)
    .map(([k]) => MAP[k] || k)
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const { addItem } = useHamper()
  const { notify } = useNotification()

  useEffect(() => {
    setLoading(true)
    setError(null)
    productService.getById(id)
      .then(p => setProduct(p))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="py-20"><Loader className="mx-auto" size="lg" /></div>
  if (error)   return <div className="text-center py-20 text-red-500">Failed to load product: {error}</div>
  if (!product) return <div className="text-center py-20 text-muted">Product not found.</div>

  // Normalise fields safely — backend may use different names
  const images        = product.images?.length ? product.images : (product.image ? [product.image] : [])
  const stock         = product.stock ?? product.stockQuantity ?? 0
  const minOrderQty   = product.minOrderQty ?? product.minimumQuantity ?? 1
  const price         = product.price ?? product.basePrice ?? 0
  const tags          = Array.isArray(product.tags) ? product.tags : []
  const sustLabels    = getSustainabilityLabels(product.sustainability)
  const isEco         = sustLabels.length > 0
  const stockStatus   = stock > 100 ? 'In Stock' : stock > 0 ? 'Low Stock' : 'Out of Stock'

  return (
    <div className="max-w-5xl space-y-10">
      <Link to="/user/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest transition-colors">
        <ArrowLeft size={15} /> Back to Products
      </Link>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Images */}
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
          <div className="rounded-2xl overflow-hidden aspect-[4/3] mb-3 shadow-card">
            <img
              src={images[selectedImage] || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80'}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80' }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-forest' : 'border-sage/40'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-muted">{product.categoryName || 'Product'}</span>
              {isEco && (
                <span className="badge-green text-xs"><Leaf size={10} /> Eco-Friendly</span>
              )}
            </div>
            <h1 className="font-heading text-3xl font-800 text-charcoal mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} className={i < 4 ? 'fill-gold text-gold' : 'text-muted'} />
              ))}
              <span className="text-sm text-muted">({product.orderCount ?? 0} orders)</span>
            </div>
            <span className="font-heading text-3xl font-800 text-charcoal">{formatCurrency(price)}</span>
          </div>

          <p className="text-muted leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-3 flex-wrap">
            <Badge status={stockStatus} />
            <span className="text-xs text-muted">Min. order: {minOrderQty} units</span>
            <span className="text-xs text-muted">Available: {stock} units</span>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                {tags.map(t => (
                  <span key={t} className="px-3 py-1 bg-cream border border-sage rounded-full text-xs text-charcoal">{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* Sustainability */}
          {sustLabels.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Sustainability</p>
              <div className="grid grid-cols-2 gap-2">
                {sustLabels.map(s => (
                  <div key={s} className="flex items-center gap-1.5 text-xs text-forest">
                    <CheckCircle2 size={13} className="shrink-0" /> {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              onClick={() => {
                addItem({ ...product, price, stock })
                notify.success('Added!', `${product.name} added to hamper.`)
              }}
              className="flex-1 gap-2"
            >
              <ShoppingBag size={16} /> Add to Hamper
            </Button>
            <Link to="/user/hamper-builder" className="flex-1">
              <Button variant="secondary" className="w-full">Go to Builder</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
