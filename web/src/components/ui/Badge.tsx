import { clsx } from 'clsx'

interface BadgeProps {
  variant: 'success' | 'danger' | 'warning' | 'neutral'
  children: React.ReactNode
}

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        {
          'bg-success/10 text-success': variant === 'success',
          'bg-danger/10 text-danger': variant === 'danger',
          'bg-warning/10 text-warning': variant === 'warning',
          'bg-surface-light text-text-muted': variant === 'neutral',
        }
      )}
    >
      {children}
    </span>
  )
}
