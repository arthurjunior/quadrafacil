import { LogOut, Menu } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { DemoBadge } from '@/components/layout/DemoBadge'
import { Button } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { ROLE_LABELS, ROUTES } from '@/utils/constants'

export interface TopBarProps {
  condominiumName: string
  onOpenMenu: () => void
}

export function TopBar({ condominiumName, onOpenMenu }: TopBarProps) {
  const { user, isAdmin, signOut, demoMode } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4 lg:h-16 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-control p-2 text-navy-700 hover:bg-navy-50 lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-navy-900 lg:text-base">{condominiumName}</p>
          <p className="hidden text-xs text-navy-400 sm:block">
            {isAdmin ? 'Painel administrativo' : 'Área do morador'}
          </p>
        </div>

        {demoMode ? <DemoBadge className="hidden md:inline-flex" /> : null}

        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-navy-900">{user?.fullName}</p>
          <p className="text-xs text-navy-400">{user ? ROLE_LABELS[user.role] : ''}</p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          icon={<LogOut className="size-4" aria-hidden="true" />}
          aria-label="Sair da conta"
        >
          <span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </header>
  )
}
