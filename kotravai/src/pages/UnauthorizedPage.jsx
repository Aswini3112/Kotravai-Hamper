import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldAlert, Home } from 'lucide-react'

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-cream-off flex items-center justify-center p-6">
      <motion.div className="text-center max-w-md" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert size={28} className="text-red-500" />
        </div>
        <h1 className="font-heading text-2xl font-800 text-charcoal mb-2">Access Denied</h1>
        <p className="text-muted mb-8">You don't have permission to access this page.</p>
        <Link to="/">
          <button className="btn-primary gap-2"><Home size={16} /> Return Home</button>
        </Link>
      </motion.div>
    </div>
  )
}
