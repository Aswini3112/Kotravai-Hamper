import { cn } from '../../utils/cn'
import Button from './Button'

export default function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
  className,
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-sage flex items-center justify-center mb-4 text-forest">
          {icon}
        </div>
      )}
      <h3 className="font-heading text-xl font-700 text-charcoal mb-2">{title}</h3>
      {description && <p className="text-muted text-sm max-w-sm mb-6">{description}</p>}
      {action && actionLabel && (
        <Button onClick={action}>{actionLabel}</Button>
      )}
    </div>
  )
}
