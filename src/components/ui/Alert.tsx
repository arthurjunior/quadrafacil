import { CircleCheck, CircleX, Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

const VARIANT_STYLES: Record<AlertVariant, { wrapper: string; icon: ReactNode }> = {
  info: {
    wrapper: 'border-navy-200 bg-navy-50 text-navy-800',
    icon: <Info className="size-4 shrink-0" aria-hidden="true" />,
  },
  success: {
    wrapper: 'border-accent-200 bg-accent-50 text-accent-800',
    icon: <CircleCheck className="size-4 shrink-0" aria-hidden="true" />,
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: <Info className="size-4 shrink-0" aria-hidden="true" />,
  },
  danger: {
    wrapper: 'border-red-200 bg-red-50 text-red-800',
    icon: <CircleX className="size-4 shrink-0" aria-hidden="true" />,
  },
}

export interface AlertProps {
  variant?: AlertVariant
  title?: string
  children?: ReactNode
  className?: string
}

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  const styles = VARIANT_STYLES[variant]
  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-control border p-3 text-sm', styles.wrapper, className)}
    >
      <span className="mt-0.5">{styles.icon}</span>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && 'mt-0.5', 'leading-relaxed')}>{children}</div> : null}
      </div>
    </div>
  )
}
