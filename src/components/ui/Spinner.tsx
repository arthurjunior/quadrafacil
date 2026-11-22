import { LoaderCircle } from 'lucide-react'

import { cn } from '@/utils/cn'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn('size-5 animate-spin text-navy-400', className)} aria-hidden="true" />
}

/** Bloco de carregamento com altura mínima para evitar "saltos" de layout. */
export function LoadingBlock({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-navy-400">
      <Spinner className="size-6" />
      <span>{label}</span>
    </div>
  )
}
