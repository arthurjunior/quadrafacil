import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'

import { DataShieldSignature } from '@/components/brand'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { ADMIN_NAV, RESIDENT_NAV } from '@/components/layout/navItems'
import { useAuth } from '@/hooks/useAuth'
import { useCondominium } from '@/hooks/useCondominium'
import { APP_NAME, COMPANY_NAME, DEMO_CONDOMINIUM } from '@/utils/constants'

/**
 * Estrutura compartilhada por moradores e administradores.
 *
 * É a MESMA aplicação: o que muda é o conjunto de menus exibido, definido pelo
 * papel do usuário. No desktop aparece a barra lateral; no celular, a barra
 * inferior, com o menu completo acessível pelo botão do cabeçalho.
 */
export function AppLayout() {
  const { isAdmin } = useAuth()
  const { condominium } = useCondominium()
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = isAdmin ? ADMIN_NAV : RESIDENT_NAV
  const condominiumName = condominium?.name ?? DEMO_CONDOMINIUM.name

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const openMenu = useCallback(() => setMenuOpen(true), [])

  return (
    <div className="flex min-h-svh bg-surface-muted">
      <Sidebar items={navItems} condominiumName={condominiumName} open={menuOpen} onClose={closeMenu} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar condominiumName={condominiumName} onOpenMenu={openMenu} />

        <main className="flex-1 px-4 pt-5 pb-28 lg:px-8 lg:pt-6 lg:pb-10">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>

        <footer className="hidden items-center justify-between gap-4 border-t border-line px-8 py-4 lg:flex">
          <p className="text-xs text-navy-400">
            {APP_NAME} · {COMPANY_NAME}
          </p>
          <DataShieldSignature />
        </footer>
      </div>

      <MobileBottomNav items={navItems} />
    </div>
  )
}
