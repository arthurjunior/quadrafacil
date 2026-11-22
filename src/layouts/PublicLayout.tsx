import { Outlet } from 'react-router-dom'

/** Moldura das telas públicas (sem sessão). */
export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-surface-muted">
      <Outlet />
    </div>
  )
}
