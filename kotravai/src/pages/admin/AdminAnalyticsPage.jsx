import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts'
import { Sparkles } from 'lucide-react'
import { popularProducts, budgetTrends, sustainabilityPrefs, categoryDistribution } from '../../data/mockAnalytics'
import DemoBanner from '../../components/common/DemoBanner'

export default function AdminAnalyticsPage() {
  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal flex items-center gap-2">
          <Sparkles size={22} className="text-forest" /> AI Analytics
        </h1>
        <p className="text-muted">Insights derived from AI recommendation engine usage.</p>
      </div>

      <DemoBanner message="Analytics are based on demo data. Connect the AI service to see real recommendation statistics." />

      {/* Popular products */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="font-heading font-700 text-charcoal mb-4">Most Recommended Products</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={popularProducts} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE7D7" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#74776F' }} width={120} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
              <Bar dataKey="recommendations" fill="#354B3C" radius={[0, 4, 4, 0]} name="Recommendations" />
              <Bar dataKey="orders" fill="#DCE7D7" radius={[0, 4, 4, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Budget trends */}
        <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="font-heading font-700 text-charcoal mb-4">Customer Budget Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={budgetTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE7D7" />
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#74776F' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Bar dataKey="count" fill="#C69A63" radius={[6, 6, 0, 0]} name="Requests" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Sustainability preferences */}
      <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="font-heading font-700 text-charcoal mb-4">Sustainability Preferences</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {sustainabilityPrefs.map(p => (
            <div key={p.pref} className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-3">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#DCE7D7" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="#354B3C" strokeWidth="3"
                    strokeDasharray={`${p.percentage} ${100 - p.percentage}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-800 text-charcoal">{p.percentage}%</span>
                </div>
              </div>
              <p className="text-xs font-medium text-charcoal">{p.pref}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Category stats */}
      <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="font-heading font-700 text-charcoal mb-4">Popular Gifting Categories</h2>
        <div className="space-y-3">
          {categoryDistribution.map(c => (
            <div key={c.name}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-charcoal font-medium">{c.name}</span>
                <span className="font-700 text-muted">{c.value}%</span>
              </div>
              <div className="w-full bg-cream rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-700"
                  style={{ width: `${c.value}%`, background: c.fill }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
