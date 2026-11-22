import { NavLink } from 'react-router-dom'

import type { NavItem } from '@/components/layout/navItems'
import { cn } from '@/utils/cn'

export interface MobileBottomNavProps {
  items: NavItem[]
  /** Quantidade máxima de itens exibidos na barra inferior. */
  maxItems?: number
}

/**
 * Navegação inferior para celular. Mantém os destinos principais ao alcance
 * do polegar e libera a área superior para o conteúdo.
 */
export function MobileBottomNav({ items, maxItems = 4 }: MobileBottomNavProps) {
  const visibleItems = items.slice(0, maxItems)

  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden"
      aria-label="Navegação rápida"
    >
      <ul className="flex items-stretch">
        {visibleItems.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                  isActive ? 'text-accent-600' : 'text-navy-400',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-full transition-colors',
                      isActive ? 'bg-accent-50' : 'bg-transparent',
                    )}
                  >
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="truncate px-1">{item.shortLabel}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
