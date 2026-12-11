import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles, Package, FileText, ShoppingCart,
  Leaf, Recycle, Award, Heart,
  Star, ArrowRight, CheckCircle2, ChevronRight
} from 'lucide-react'
import Button from '../../components/common/Button'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
}

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-Powered Gift Discovery',
    desc: 'Tell us your occasion, budget and recipient. Our AI curates the ideal sustainable hampers in seconds.',
  },
  {
    icon: Package,
    title: 'Personalised Hamper Creation',
    desc: 'Mix and match products from our curated catalogue. Add custom messages and your company branding.',
  },
  {
    icon: FileText,
    title: 'Smart Quotations',
    desc: 'Itemised quotes with bulk discounts, GST breakdowns and PDF export. Approve in one click.',
  },
  {
    icon: ShoppingCart,
    title: 'Simplified Bulk Orders',
    desc: 'Manage orders across multiple delivery addresses. Real-time tracking for your entire fleet.',
  },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Tell us your requirements', desc: 'Share your occasion, budget, quantity and preferences through our intuitive form.' },
  { step: '02', title: 'Discover AI-curated gifts', desc: 'Our AI analyses 1000+ sustainable products to surface the most relevant hampers for your needs.' },
  { step: '03', title: 'Customise your hampers', desc: 'Build the perfect hamper, add your logo and personalised message, and preview it live.' },
  { step: '04', title: 'Request quotations and order', desc: 'Get a detailed quote instantly. Approve and place bulk orders with tracked delivery.' },
]

const SUSTAINABILITY = [
  { icon: Recycle, label: 'Reusable Materials', desc: 'All packaging is reusable, returnable or compostable.' },
  { icon: Leaf, label: 'Eco-Friendly Packaging', desc: 'No single-use plastics. We use kraft paper, jute and cotton.' },
  { icon: Award, label: 'Sustainable Products', desc: 'Every product meets our strict sustainability audit criteria.' },
  { icon: Heart, label: 'Responsible Gifting', desc: 'Supporting artisan cooperatives and fair-trade suppliers.' },
]

const CATEGORIES = [
  { name: 'Eco-Friendly Hampers', emoji: '🌿', products: 24, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=80' },
  { name: 'Employee Welcome Kits', emoji: '👜', products: 18, image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80' },
  { name: 'Executive Gifts', emoji: '✨', products: 15, image: 'https://images.unsplash.com/photo-1544816565-aa8c1166648f?w=400&q=80' },
  { name: 'Sustainable Stationery', emoji: '📓', products: 22, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80' },
  { name: 'Personalised Accessories', emoji: '🎁', products: 19, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80' },
  { name: 'Festive Collections', emoji: '🪔', products: 28, image: 'https://images.unsplash.com/photo-1604076913837-52ab5629fba9?w=400&q=80' },
]

const WHY_US = [
  'Saves 80% of procurement time with AI recommendations',
  'Budget-optimised hamper combinations',
  'Bulk order support from 10 to 10,000 units',
  'Transparent, itemised quotations',
  '100% sustainable product catalogue',
  'Dedicated account management',
]

const TESTIMONIALS = [
  {
    name: 'Priya Mehra',
    role: 'HR Director, TechNova Solutions',
    text: 'Kotravai Hamper transformed our employee gifting. What used to take 3 weeks of procurement now takes 20 minutes. The AI recommendations are uncannily good.',
    rating: 5,
  },
  {
    name: 'Rahul Verma',
    role: 'Procurement Head, GreenLeaf Consulting',
    text: 'The sustainable product range is exceptional. Our clients genuinely appreciate receiving thoughtful eco-friendly gifts. The quotation system saves us hours.',
    rating: 5,
  },
  {
    name: 'Anita Krishnan',
    role: 'Admin Manager, FinServe India',
    text: 'Managing 500 Diwali hampers across 8 offices was seamless. The order tracking and bulk delivery coordination is exactly what a large enterprise needs.',
    rating: 5,
  },
]

export default function LandingPage() {
  return (
    <div className="bg-cream-off">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-16 md:py-24 lg:py-32">
        <div className="absolute inset-0 gradient-cream opacity-70" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-sage/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
              <div className="inline-flex items-center gap-2 bg-sage px-3 py-1.5 rounded-full text-xs font-semibold text-forest mb-6">
                <Leaf size={12} /> AI-Powered Sustainable Gifting
              </div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-800 text-charcoal leading-tight mb-6 text-balance">
                Thoughtful Gifting.{' '}
                <span className="text-forest">Intelligently</span>{' '}
                Delivered.
              </h1>
              <p className="text-muted text-lg leading-relaxed mb-8 max-w-lg">
                Discover sustainable corporate gifts, create personalised hampers and simplify bulk gifting with intelligent recommendations.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/user/products">
                  <Button size="lg" className="gap-2">
                    <Package size={18} /> Explore Gifts
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="lg" className="gap-2">
                    <Sparkles size={18} /> Create Your Gift
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-muted">
                <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-forest" /> 500+ Products</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-forest" /> 1,200+ Companies</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-forest" /> 100% Eco-Friendly</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-elevated">
                <img
                  src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&q=80"
                  alt="Sustainable corporate gift hampers"
                  className="w-full h-full object-cover"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 to-transparent" />
              </div>
              {/* Floating badge */}
              <motion.div
                className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-card p-4 flex items-center gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="w-10 h-10 rounded-xl bg-sage flex items-center justify-center">
                  <Sparkles size={18} className="text-forest" />
                </div>
                <div>
                  <p className="text-xs text-muted">AI Generated</p>
                  <p className="text-sm font-700 text-charcoal">3 Hamper Options</p>
                </div>
              </motion.div>
              <motion.div
                className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-card p-3 flex items-center gap-2"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <div className="w-8 h-8 rounded-xl bg-green-50 flex items-center justify-center">
                  <Leaf size={15} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-700 text-charcoal">100% Eco</p>
                  <p className="text-xs text-muted">Certified</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="badge-green mb-3 inline-block">Core Features</span>
            <h2 className="section-title mb-4">Everything you need for thoughtful gifting</h2>
            <p className="section-subtitle max-w-2xl mx-auto">From discovery to delivery, Kotravai Hamper handles the entire corporate gifting workflow with intelligence.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="card-hover p-6"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
              >
                <div className="w-11 h-11 rounded-2xl bg-sage flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-forest" />
                </div>
                <h3 className="font-heading text-lg font-700 text-charcoal mb-2">{f.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="badge-green mb-3 inline-block">Process</span>
            <h2 className="section-title mb-4">How Kotravai Hamper works</h2>
            <p className="section-subtitle max-w-xl mx-auto">From brief to delivery in four simple steps.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={step.step}
                className="relative"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
              >
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full border-t-2 border-dashed border-sage-dark z-0 -translate-x-1/2" />
                )}
                <div className="card p-6 relative z-10">
                  <div className="text-4xl font-800 text-sage-dark mb-3 font-heading">{step.step}</div>
                  <h3 className="font-heading text-base font-700 text-charcoal mb-2">{step.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sustainability ─────────────────────────────────────────────────── */}
      <section id="sustainability" className="py-20 bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <span className="inline-flex items-center gap-1.5 text-gold text-sm font-semibold mb-4">
                <Leaf size={14} /> Our Commitment
              </span>
              <h2 className="font-heading text-4xl font-800 leading-tight mb-6 text-white">
                Gifting that respects the planet
              </h2>
              <p className="text-white/70 text-lg leading-relaxed mb-8">
                Every product on Kotravai Hamper undergoes a rigorous sustainability audit. We partner only with manufacturers who share our commitment to responsible sourcing, fair wages and minimal environmental impact.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {SUSTAINABILITY.map(item => (
                  <div key={item.label} className="flex gap-3 p-4 bg-white/10 rounded-xl">
                    <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <item.icon size={16} className="text-gold" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-white mb-0.5">{item.label}</p>
                      <p className="text-white/60 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div
              className="relative rounded-3xl overflow-hidden aspect-square"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <img
                src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80"
                alt="Sustainable packaging and eco-friendly products"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── AI Feature Showcase ───────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* AI Preview card */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="card p-6 shadow-elevated">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-forest text-white flex items-center justify-center">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-charcoal">Kotravai Hamper AI Assistant</p>
                    <p className="text-xs text-muted">Demo Preview</p>
                  </div>
                  <span className="ml-auto text-xs bg-gold/10 text-gold-dark px-2 py-0.5 rounded-full font-medium">Demo</span>
                </div>

                {/* User message */}
                <div className="bg-cream rounded-xl p-4 mb-4 border border-sage/40">
                  <p className="text-sm text-charcoal leading-relaxed">
                    "I need 200 sustainable employee welcome hampers within ₹1,200 each."
                  </p>
                </div>

                {/* AI response */}
                <div className="bg-sage/30 rounded-xl p-4 mb-4">
                  <p className="text-xs font-semibold text-forest mb-2">AI Recommendation</p>
                  <p className="text-sm text-charcoal leading-relaxed mb-3">
                    Based on your budget of ₹1,200 and 200 units, here are 3 curated sustainable welcome hampers:
                  </p>
                  {[
                    { name: 'Bamboo Wellness Kit', price: 850, eco: '94% Eco' },
                    { name: 'Artisan Seed Notebook', price: 320, eco: '98% Eco' },
                  ].map(p => (
                    <div key={p.name} className="flex items-center justify-between py-2 border-b border-sage/40 last:border-0">
                      <span className="text-sm text-charcoal">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs badge-green">{p.eco}</span>
                        <span className="text-sm font-semibold text-forest">₹{p.price}</span>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between mt-3 pt-2 border-t border-sage">
                    <span className="text-sm font-semibold text-charcoal">Total per hamper</span>
                    <span className="text-sm font-700 text-forest">₹1,170</span>
                  </div>
                </div>
                <Link to="/register">
                  <Button className="w-full" size="sm">Try AI Gift Finder <ArrowRight size={14} /></Button>
                </Link>
              </div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <span className="badge-green mb-4 inline-block">AI-Powered</span>
              <h2 className="section-title mb-4">Let AI do the gifting research for you</h2>
              <p className="section-subtitle mb-6">
                Describe your requirements in plain language. Kotravai Hamper's AI analyses 500+ sustainable products, your budget, the occasion and sustainability preferences to generate ready-to-order hamper combinations.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Natural language brief input',
                  'Three curated hamper options per request',
                  'Sustainability scoring for every recommendation',
                  'Budget compliance validation',
                  'One-click conversion to quotation',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-charcoal">
                    <CheckCircle2 size={16} className="text-forest shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <Link to="/register">
                <Button>Start Exploring <ChevronRight size={16} /></Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Product Categories ────────────────────────────────────────────── */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="badge-green mb-3 inline-block">Catalogue</span>
            <h2 className="section-title mb-4">Explore our gift categories</h2>
            <p className="section-subtitle max-w-xl mx-auto">Over 500 sustainable products across 6 carefully curated categories.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.name}
                className="card-hover overflow-hidden cursor-pointer group"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=80' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <p className="text-white font-heading font-700 text-base">{cat.name}</p>
                    <p className="text-white/70 text-xs">{cat.products} products</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/user/products">
              <Button variant="secondary">View All Products <ArrowRight size={16} /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <span className="badge-green mb-4 inline-block">Why Kotravai Hamper</span>
              <h2 className="section-title mb-6">Built for procurement teams who value time and planet</h2>
              <div className="grid gap-3">
                {WHY_US.map((item, i) => (
                  <motion.div
                    key={item}
                    className="flex items-start gap-3 p-4 rounded-xl hover:bg-cream transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <CheckCircle2 size={18} className="text-forest mt-0.5 shrink-0" />
                    <span className="text-charcoal text-sm leading-relaxed">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div
              className="rounded-3xl overflow-hidden aspect-[4/3]"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <img
                src="https://images.unsplash.com/photo-1556228578-626de57dbe79?w=600&q=80"
                alt="Corporate gifting workspace"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="badge-green mb-3 inline-block">Testimonials · Demo</span>
            <h2 className="section-title mb-4">Loved by procurement teams</h2>
            <p className="text-xs text-muted">The testimonials below are sample/demo content until genuine customer reviews are available.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                className="card p-6"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={14} className="fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-charcoal text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm text-charcoal">{t.name}</p>
                  <p className="text-xs text-muted">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-20 gradient-forest">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <Leaf size={32} className="text-gold mx-auto mb-6" />
            <h2 className="font-heading text-4xl md:text-5xl font-800 text-white mb-4 text-balance">
              Make every corporate gift meaningful.
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
              Join 1,200+ companies who trust Kotravai Hamper for sustainable, AI-curated corporate gifting.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register">
                <Button variant="gold" size="lg">Get Started Free <ArrowRight size={16} /></Button>
              </Link>
              <Link to="/user/products">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-forest">
                  Explore Gifts
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
