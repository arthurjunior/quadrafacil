import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { LoadingBlock } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/utils/constants'

function FullScreenLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-surface-muted">
      <LoadingBlock label={label} />
    </div>
  )
}

/** Exige sessão ativa. Rotas filhas só são montadas para usuários logados. */
export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullScreenLoading label="Verificando acesso..." />
  if (status !== 'authenticated') {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

/**
 * Exige papel de administrador.
 * É uma barreira de experiência: a autorização real é feita pelo RLS no banco.
 */
export function RequireAdmin() {
  const { isAdmin } = useAuth()

  if (!isAdmin) return <Navigate to={ROUTES.resident.root} replace />
  return <Outlet />
}

/** Impede que usuários já autenticados vejam a tela de login. */
export function PublicOnlyRoute() {
  const { status, user } = useAuth()

  if (status === 'loading') return <FullScreenLoading label="Carregando..." />
  if (status === 'authenticated') {
    return <Navigate to={user?.role === 'admin' ? ROUTES.admin.root : ROUTES.resident.root} replace />
  }
  return <Outlet />
}

/** Página inicial padrão conforme o papel do usuário. */
export function defaultRouteFor(role: 'resident' | 'admin' | undefined): string {
  return role === 'admin' ? ROUTES.admin.root : ROUTES.resident.root
}
