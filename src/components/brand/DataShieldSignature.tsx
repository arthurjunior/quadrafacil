import { ShieldCheck } from 'lucide-react'

import { COMPANY_SIGNATURE } from '@/utils/constants'
import { cn } from '@/utils/cn'

export interface DataShieldSignatureProps {
  className?: string
  variant?: 'default' | 'onDark'
}

/** Assinatura discreta do produto: "Uma solução DataShield". */
export function DataShieldSignature({ className, variant = 'default' }: DataShieldSignatureProps) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        variant === 'onDark' ? 'text-navy-200' : 'text-navy-400',
        className,
      )}
    >
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      {COMPANY_SIGNATURE}
    </p>
  )
}
