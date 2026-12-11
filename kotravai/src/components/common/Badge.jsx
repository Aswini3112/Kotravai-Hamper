import { cn } from '../../utils/cn'

const statusConfig = {
  // Order statuses
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-700 border border-blue-200',
  Processing: 'bg-purple-50 text-purple-700 border border-purple-200',
  Packed: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  Shipped: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
  Delivered: 'bg-green-50 text-green-700 border border-green-200',
  // Quotation statuses
  Draft: 'bg-gray-100 text-gray-600 border border-gray-200',
  Approved: 'bg-green-50 text-green-700 border border-green-200',
  Rejected: 'bg-red-50 text-red-700 border border-red-200',
  Expired: 'bg-orange-50 text-orange-700 border border-orange-200',
  // Generic
  Active: 'bg-green-50 text-green-700 border border-green-200',
  Inactive: 'bg-gray-100 text-gray-600 border border-gray-200',
  // Stock
  'In Stock': 'bg-green-50 text-green-700 border border-green-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border border-red-200',
}

export default function Badge({ status, children, className }) {
  const label = children || status
  const style = statusConfig[label] || 'bg-gray-100 text-gray-600 border border-gray-200'
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', style, className)}>
      {label}
    </span>
  )
}

export function EcoBadge({ label, className }) {
  return (
    <span className={cn('badge-green', className)}>
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      {label}
    </span>
  )
}
