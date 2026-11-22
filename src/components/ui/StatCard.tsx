import type { LucideIcon } from 'lucide-react'

import { cn } from '@/utils/cn'

export type StatTone = 'navy' | 'accent' | 'amber' | 'neutral'

const TONE_CLASSES: Record<StatTone, string> = {
  navy: 'bg-navy-50 text-navy-700',
  accent: 'bg-accent-50 text-accent-700',
  amber: 'bg-amber-50 text-amber-700',
  neutral: 'bg-navy-50 text-navy-500',
}

export interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  tone?: StatTone
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'navy' }: StatCardProps) {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-navy-500 uppercase">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-control', TONE_CLASSES[tone])}>
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold text-navy-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-navy-400">{hint}</p> : null}
    </div>
  )
}
