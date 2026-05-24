import { clsx } from 'clsx'
import type { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean
}

export function Card({ className, glow, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border border-border bg-surface p-6',
        glow && 'hover:border-accent/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] transition-all duration-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
