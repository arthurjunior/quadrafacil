import type { HTMLAttributes } from 'react'

import { cn } from '@/utils/cn'

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'accent'

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-navy-50 text-navy-600 ring-navy-200',
  info: 'bg-navy-100 text-navy-800 ring-navy-200',
  success: 'bg-accent-50 text-accent-700 ring-accent-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  accent: 'bg-accent-500 text-white ring-accent-500',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ variant = 'neutral', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    />
  )
}
