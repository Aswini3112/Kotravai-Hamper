import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream-off flex items-center justify-center p-6">
      <motion.div className="text-center max-w-md" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-8xl font-heading font-800 text-sage-dark mb-4">404</div>
        <h1 className="font-heading text-2xl font-800 text-charcoal mb-2">Page not found</h1>
        <p className="text-muted mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/">
            <button className="btn-primary gap-2"><Home size={16} /> Go Home</button>
          </Link>
          <button onClick={() => window.history.back()} className="btn-secondary gap-2">
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>
      </motion.div>
    </div>
  )
}
