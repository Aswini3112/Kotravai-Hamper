import { Info } from 'lucide-react'

export default function DemoBanner({ message = 'This feature is running in demo mode. Connect the backend to enable live data.' }) {
  return (
    <div className="flex items-start gap-2 bg-gold/10 border border-gold/30 rounded-xl px-4 py-3 text-sm text-earth-dark">
      <Info size={16} className="shrink-0 mt-0.5 text-gold-dark" />
      <span>{message}</span>
    </div>
  )
}
