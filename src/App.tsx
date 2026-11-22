import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'

import { ProtectedRoute, PublicOnlyRoute, RequireAdmin } from '@/components/common/guards'
import { useAuth } from '@/hooks/useAuth'
import { AppLayout } from '@/layouts/AppLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AdminBlocksPage } from '@/pages/admin/AdminBlocksPage'
import { AdminCourtsPage } from '@/pages/admin/AdminCourtsPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminReservationsPage } from '@/pages/admin/AdminReservationsPage'
import { AdminResidentsPage } from '@/pages/admin/AdminResidentsPage'
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage'
import { CourtDetailPage } from '@/pages/resident/CourtDetailPage'
import { CourtsPage } from '@/pages/resident/CourtsPage'
import { MyReservationsPage } from '@/pages/resident/MyReservationsPage'
import { ProfilePage } from '@/pages/resident/ProfilePage'
import { ResidentDashboard } from '@/pages/resident/ResidentDashboard'
import { ROUTES } from '@/utils/constants'

/**
 * Página inicial da área do morador.
 *
 * O administrador que abrir a rota `/app` é encaminhado ao painel: ele usa a
 * mesma aplicação, mas o ponto de partida natural é o dashboard administrativo.
 */
function ResidentHome() {
  const { isAdmin } = useAuth()
  if (isAdmin) return <Navigate to={ROUTES.admin.root} replace />
  return <ResidentDashboard />
}

/**
 * Mapa de rotas da aplicação.
 *
 * A MESMA aplicação atende moradores e administradores: o `AppLayout` é
 * compartilhado e o menu muda conforme o papel do usuário (`RESIDENT_NAV` /
 * `ADMIN_NAV`). As barreiras de rota abaixo (`ProtectedRoute`, `RequireAdmin`)
 * são de experiência; a autorização efetiva é aplicada pelo RLS no banco.
 */
const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <PublicLayout />,
        children: [{ path: ROUTES.login, element: <LoginPage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.resident.root, element: <ResidentHome /> },
          { path: ROUTES.resident.courts, element: <CourtsPage /> },
          { path: ROUTES.resident.courtDetail, element: <CourtDetailPage /> },
          { path: ROUTES.resident.reservations, element: <MyReservationsPage /> },
          { path: ROUTES.resident.profile, element: <ProfilePage /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: ROUTES.admin.root, element: <AdminDashboardPage /> },
              { path: ROUTES.admin.reservations, element: <AdminReservationsPage /> },
              { path: ROUTES.admin.courts, element: <AdminCourtsPage /> },
              { path: ROUTES.admin.residents, element: <AdminResidentsPage /> },
              { path: ROUTES.admin.blocks, element: <AdminBlocksPage /> },
              { path: ROUTES.admin.settings, element: <AdminSettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to={ROUTES.resident.root} replace /> },
  { path: '*', element: <NotFoundPage /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
