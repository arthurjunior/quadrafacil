import { cn } from '@/utils/cn'

type LogoSize = 'sm' | 'md' | 'lg'
type LogoVariant = 'navy' | 'light'

const SIZE_CLASSES: Record<LogoSize, { box: string; title: string; subtitle: string }> = {
  sm: { box: 'size-8', title: 'text-sm', subtitle: 'text-[10px]' },
  md: { box: 'size-10', title: 'text-base', subtitle: 'text-xs' },
  lg: { box: 'size-14', title: 'text-2xl', subtitle: 'text-sm' },
}

export interface LogoProps {
  size?: LogoSize
  variant?: LogoVariant
  showWordmark?: boolean
  subtitle?: string | null
  className?: string
}

/** Marca do QuadraFácil: quadra estilizada (linhas) + bola em destaque. */
export function Logo({
  size = 'md',
  variant = 'navy',
  showWordmark = true,
  subtitle = null,
  className,
}: LogoProps) {
  const sizes = SIZE_CLASSES[size]
  const tileFill = variant === 'navy' ? 'var(--color-navy-900)' : '#ffffff'
  const lineStroke = variant === 'navy' ? '#ffffff' : 'var(--color-navy-900)'

  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <svg className={cn(sizes.box, 'shrink-0')} viewBox="0 0 48 48" role="img" aria-label="QuadraFácil">
        <rect width="48" height="48" rx="12" fill={tileFill} />
        <rect
          x="9.5"
          y="12.5"
          width="29"
          height="23"
          rx="2.5"
          fill="none"
          stroke={lineStroke}
          strokeWidth="2"
        />
        <line x1="24" y1="12.5" x2="24" y2="35.5" stroke={lineStroke} strokeWidth="2" />
        <line x1="9.5" y1="24" x2="39" y2="24" stroke={lineStroke} strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="31.5" cy="18" r="5" fill="var(--color-accent-500)" />
      </svg>

      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-extrabold tracking-tight',
              sizes.title,
              variant === 'navy' ? 'text-navy-900' : 'text-white',
            )}
          >
            Quadra<span className="text-accent-500">Fácil</span>
          </span>
          {subtitle ? (
            <span
              className={cn(
                'mt-0.5 font-medium',
                sizes.subtitle,
                variant === 'navy' ? 'text-navy-400' : 'text-navy-200',
              )}
            >
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}
