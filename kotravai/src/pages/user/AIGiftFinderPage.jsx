import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Leaf, ArrowRight, ShoppingBag, Loader2, Info } from 'lucide-react'
import { aiService } from '../../services/aiService'
import { useHamper } from '../../context/HamperContext'
import { useNotification } from '../../context/NotificationContext'
import { formatCurrency } from '../../utils/formatters'
import Button from '../../components/common/Button'
import { Select, Textarea } from '../../components/common/Input'
import DemoBanner from '../../components/common/DemoBanner'

const OCCASIONS = ['Employee Onboarding', 'Diwali', 'Christmas', 'Client Appreciation', 'Work Anniversary', 'Product Launch', 'Team Outing', 'Year-End Celebration', 'Other']
const RECIPIENT_TYPES = ['Employees', 'Clients', 'Partners', 'Executives', 'Remote Team', 'Mixed']
const CATEGORIES = ['All Categories', 'Eco-Friendly Hampers', 'Stationery', 'Wellness', 'Accessories', 'Festive', 'Executive']
const SUSTAINABILITY = ['High – 90%+ eco-friendly', 'Medium – 60%+ eco-friendly', 'Any sustainability level']

export default function AIGiftFinderPage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const { addItem } = useHamper()
  const { notify } = useNotification()
  const { register, handleSubmit } = useForm({
    defaultValues: {
      occasion: 'Employee Onboarding',
      budget: '1200',
      quantity: '100',
      recipient: 'Employees',
      category: 'All Categories',
      sustainability: 'High – 90%+ eco-friendly',
      notes: '',
    },
  })

  async function onSubmit(data) {
    setLoading(true)
    setResults(null)
    try {
      const recs = await aiService.getRecommendations(data)
      setResults(recs)
    } catch {
      notify.error('AI Error', 'Could not generate recommendations.')
    } finally {
      setLoading(false)
    }
  }

  function handleAddToHamper(rec) {
    rec.products.forEach(p => addItem(p))
    notify.success('Added to hamper!', `${rec.title} products added.`)
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-xl bg-sage flex items-center justify-center">
            <Sparkles size={16} className="text-forest" />
          </div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">AI Gift Finder</h1>
        </div>
        <p className="text-muted">Describe your gifting needs and get curated sustainable hamper recommendations.</p>
      </div>

      <DemoBanner message="AI Gift Finder uses your live product catalogue. Connect the Python AI service for smarter AI-powered recommendations." />

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Form */}
        <motion.div
          className="card p-6 lg:col-span-2"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 className="font-heading font-700 text-charcoal mb-5">Your Requirements</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Select label="Occasion" {...register('occasion')}>
              {OCCASIONS.map(o => <option key={o}>{o}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Budget per Hamper (₹) <span className="text-red-500">*</span></label>
                <input type="number" min={100} placeholder="1200" className="input-field" {...register('budget')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Total Quantity <span className="text-red-500">*</span></label>
                <input type="number" min={10} placeholder="100" className="input-field" {...register('quantity')} />
              </div>
            </div>
            <Select label="Recipient Type" {...register('recipient')}>
              {RECIPIENT_TYPES.map(r => <option key={r}>{r}</option>)}
            </Select>
            <Select label="Product Category" {...register('category')}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </Select>
            <Select label="Sustainability Level" {...register('sustainability')}>
              {SUSTAINABILITY.map(s => <option key={s}>{s}</option>)}
            </Select>
            <Textarea
              label="Additional Notes"
              placeholder="e.g. 'Include branded packaging, avoid nuts, prefer natural fragrances…'"
              rows={3}
              {...register('notes')}
            />
            <Button type="submit" className="w-full" loading={loading}>
              <Sparkles size={16} /> Generate Recommendations
            </Button>
          </form>
        </motion.div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {loading && (
            <div className="card p-12 flex flex-col items-center gap-4">
              <div className="relative">
                <Loader2 size={32} className="animate-spin text-forest" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Leaf size={14} className="text-forest" />
                </div>
              </div>
              <div className="text-center">
                <p className="font-semibold text-charcoal">Analysing your requirements…</p>
                <p className="text-muted text-sm mt-1">Matching 500+ sustainable products to your needs</p>
              </div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-forest rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}

          {!loading && !results && (
            <div className="card p-12 flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-sage flex items-center justify-center">
                <Sparkles size={24} className="text-forest" />
              </div>
              <h3 className="font-heading text-lg font-700 text-charcoal">Ready to find your perfect gifts</h3>
              <p className="text-muted text-sm max-w-xs">Fill in your requirements on the left and click Generate Recommendations to see curated hamper options.</p>
            </div>
          )}

          <AnimatePresence>
            {results && results.map((rec, i) => (
              <motion.div
                key={rec.id}
                className="card p-5"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-heading font-700 text-charcoal">{rec.title}</h3>
                    <p className="text-muted text-xs mt-0.5">{rec.description}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
                    <Leaf size={12} className="text-green-600" />
                    <span className="text-xs font-700 text-green-700">{rec.sustainabilityScore}% Eco</span>
                  </div>
                </div>

                {/* Products in this hamper */}
                <div className="space-y-2 mb-4">
                  {rec.products.map(p => (
                    <div key={p.id} className="flex items-center gap-3 p-3 bg-cream rounded-xl">
                      <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover shrink-0" onError={e => e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&q=60'} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-charcoal truncate">{p.name}</p>
                        <p className="text-xs text-muted">Qty: {p.qty}</p>
                      </div>
                      <span className="text-sm font-700 text-forest shrink-0">{formatCurrency(p.price)}</span>
                    </div>
                  ))}
                </div>

                {/* Cost summary */}
                <div className="bg-sage/30 rounded-xl p-3 mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted">Total per hamper</span>
                    <span className="font-700 text-forest">{formatCurrency(rec.totalCost)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted">Budget remaining</span>
                    <span className={`font-semibold ${rec.budgetLeft >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {rec.budgetLeft >= 0 ? '+' : ''}{formatCurrency(rec.budgetLeft)}
                    </span>
                  </div>
                </div>

                {/* AI explanation */}
                <div className="flex gap-2 bg-gold/10 border border-gold/20 rounded-xl p-3 mb-4">
                  <Info size={14} className="shrink-0 mt-0.5 text-gold-dark" />
                  <p className="text-xs text-earth-dark leading-relaxed">{rec.aiExplanation}</p>
                </div>

                {/* Tags */}
                <div className="flex gap-1.5 flex-wrap mb-4">
                  {rec.tags.map(t => (
                    <span key={t} className="badge-green text-xs">{t}</span>
                  ))}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => handleAddToHamper(rec)} className="gap-1.5">
                    <ShoppingBag size={14} /> Add to Hamper
                  </Button>
                  <Link to="/user/hamper-builder">
                    <Button variant="secondary" size="sm" className="gap-1.5">
                      Customise <ArrowRight size={13} />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
