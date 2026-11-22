import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

import { cn } from '@/utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string | null
  leadingIcon?: ReactNode
}

export function Input({ label, hint, error, leadingIcon, className, id, ...rest }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-semibold text-navy-800">
          {label}
        </label>
      ) : null}

      <div className="relative">
        {leadingIcon ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-navy-400">
            {leadingIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ?? hint ? `${inputId}-help` : undefined}
          className={cn(
            'h-11 w-full rounded-control border bg-white px-3 text-sm text-navy-900 transition-colors',
            'placeholder:text-navy-300 disabled:bg-navy-50 disabled:text-navy-400',
            leadingIcon && 'pl-10',
            error ? 'border-red-300 focus:border-red-400' : 'border-line focus:border-navy-500',
            className,
          )}
          {...rest}
        />
      </div>

      {error ? (
        <p id={`${inputId}-help`} className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-help`} className="text-xs text-navy-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
