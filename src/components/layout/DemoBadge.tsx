import { Lightbulb } from 'lucide-react'

import { cn } from '@/utils/cn'

/** Sinaliza, em qualquer tela, que os dados exibidos são fictícios. */
export function DemoBadge({ className, label = 'Modo demonstração' }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 ring-inset',
        className,
      )}
    >
      <Lightbulb className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
