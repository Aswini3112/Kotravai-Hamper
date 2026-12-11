import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { useNotification } from '../../context/NotificationContext'

const icons = {
  success: <CheckCircle size={18} className="text-green-600 shrink-0" />,
  error: <XCircle size={18} className="text-red-600 shrink-0" />,
  warning: <AlertCircle size={18} className="text-amber-600 shrink-0" />,
  info: <Info size={18} className="text-blue-600 shrink-0" />,
}

const borders = {
  success: 'border-l-4 border-green-500',
  error: 'border-l-4 border-red-500',
  warning: 'border-l-4 border-amber-500',
  info: 'border-l-4 border-blue-500',
}

export default function NotificationStack() {
  const { notifications, removeNotification } = useNotification()

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`bg-white rounded-xl shadow-elevated p-4 flex gap-3 items-start pointer-events-auto ${borders[n.type]}`}
          >
            {icons[n.type]}
            <div className="flex-1 min-w-0">
              {n.title && <p className="font-semibold text-charcoal text-sm">{n.title}</p>}
              {n.message && <p className="text-muted text-xs mt-0.5">{n.message}</p>}
            </div>
            <button
              onClick={() => removeNotification(n.id)}
              className="p-1 rounded-lg text-muted hover:text-charcoal hover:bg-cream transition-colors shrink-0"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
