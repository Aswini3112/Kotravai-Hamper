import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Leaf, Star, ShoppingBag, CheckCircle2, Package, Award } from 'lucide-react'
import { productService } from '../../services/productService'
import { useHamper } from '../../context/HamperContext'
import { useNotification } from '../../context/NotificationContext'
import { formatCurrency } from '../../utils/formatters'
import { getFeaturedProducts } from '../../data/mockProducts'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'

export default function ProductDetailPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const { addItem } = useHamper()
  const { notify } = useNotification()

  useEffect(() => {
    setLoading(true)
    productService.getById(id).then(setProduct).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="py-20"><Loader className="mx-auto" size="lg" /></div>
  if (!product) return <div className="text-center py-20 text-muted">Product not found.</div>

  const related = getFeaturedProducts().filter(p => p.id !== product.id).slice(0, 3)
  const stockStatus = product.stock > 100 ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock'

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
              src={product.images?.[selectedImage] || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80'}
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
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
              <span className="text-xs text-muted">{product.categoryName}</span>
              {product.sustainability.length > 0 && (
                <span className="badge-green text-xs"><Leaf size={10} /> Eco-Friendly</span>
              )}
            </div>
            <h1 className="font-heading text-3xl font-800 text-charcoal mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} className={i < 4 ? 'fill-gold text-gold' : 'text-muted'} />
              ))}
              <span className="text-sm text-muted">({product.popularity} reviews)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-heading text-3xl font-800 text-charcoal">{formatCurrency(product.price)}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-muted line-through">{formatCurrency(product.originalPrice)}</span>
                  <span className="text-sm font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% off
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-muted leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-3 flex-wrap">
            <Badge status={stockStatus} />
            <span className="text-xs text-muted">Min. order: {product.minOrderQty} units</span>
            <span className="text-xs text-muted">Available: {product.stock} units</span>
          </div>

          {/* Materials */}
          <div>
            <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Materials</p>
            <div className="flex flex-wrap gap-2">
              {product.materials.map(m => (
                <span key={m} className="px-3 py-1 bg-cream border border-sage rounded-full text-xs text-charcoal">{m}</span>
              ))}
            </div>
          </div>

          {/* Sustainability */}
          {product.sustainability.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Sustainability</p>
              <div className="grid grid-cols-2 gap-2">
                {product.sustainability.map(s => (
                  <div key={s} className="flex items-center gap-1.5 text-xs text-forest">
                    <CheckCircle2 size={13} className="shrink-0" /> {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {product.certifications?.length > 0 && (
            <div className="flex gap-2 items-center">
              <Award size={14} className="text-gold" />
              {product.certifications.map(c => (
                <span key={c} className="badge-gold text-xs">{c}</span>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button onClick={() => { addItem(product); notify.success('Added!', `${product.name} added to hamper.`) }} className="flex-1 gap-2">
              <ShoppingBag size={16} /> Add to Hamper
            </Button>
            <Link to="/user/hamper-builder" className="flex-1">
              <Button variant="secondary" className="w-full">Go to Builder</Button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <h2 className="font-heading text-xl font-800 text-charcoal mb-5">You may also like</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {related.map(p => (
              <Link key={p.id} to={`/user/products/${p.id}`} className="card-hover block group">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=60'} />
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted mb-1">{p.categoryName}</p>
                  <p className="font-heading font-700 text-charcoal text-sm mb-1 line-clamp-2">{p.name}</p>
                  <p className="font-700 text-charcoal">{formatCurrency(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
