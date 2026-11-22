import { X } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import { DataShieldSignature, Logo } from '@/components/brand'
import type { NavItem } from '@/components/layout/navItems'
import { cn } from '@/utils/cn'

export interface SidebarProps {
  items: NavItem[]
  condominiumName: string
  open: boolean
  onClose: () => void
}

export function Sidebar({ items, condominiumName, open, onClose }: SidebarProps) {
  const location = useLocation()

  // Fecha o menu ao navegar (importante no celular).
  useEffect(() => {
    onClose()
  }, [location.pathname, onClose])

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-navy-950/60 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy-900 transition-transform duration-200 ease-out',
          'lg:static lg:z-auto lg:w-64 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Menu principal"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
          <Logo variant="light" size="md" subtitle={condominiumName} />
          <button
            type="button"
            onClick={onClose}
            className="rounded-control p-1.5 text-navy-200 hover:bg-navy-800 lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-navy-800 text-white shadow-[inset_3px_0_0_0_var(--color-accent-500)]'
                    : 'text-navy-200 hover:bg-navy-800/60 hover:text-white',
                )
              }
            >
              <item.icon className="size-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-800 px-5 py-4">
          <DataShieldSignature variant="onDark" />
          <p className="mt-1 text-[11px] text-navy-400">Versão MVP 1.0 · demonstração</p>
        </div>
      </aside>
    </>
  )
}
