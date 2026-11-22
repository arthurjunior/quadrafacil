/**
 * Junta classes condicionais em uma única string.
 *
 * Aceita qualquer valor e considera apenas strings não vazias, o que permite
 * expressões curtas do tipo `cn('base', isActive && 'ativo', className)`.
 */
export function cn(...classes: unknown[]): string {
  return classes.filter((value): value is string => typeof value === 'string' && value !== '').join(' ')
}
