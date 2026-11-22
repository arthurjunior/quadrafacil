import { Ban, CalendarDays, ClipboardList, Trophy, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { ReservationCard } from '@/components/reservations/ReservationCard'
import { Alert, Card, CardContent, CardHeader, CardTitle, EmptyState, LoadingBlock, PageHeader, StatCard } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useCondominium } from '@/hooks/useCondominium'
import { profilesService } from '@/services/profiles.service'
import { reservationsService } from '@/services/reservations.service'
import { DEMO_SETTINGS_NOTICE, ROUTES } from '@/utils/constants'
import { formatTime, toDateKey } from '@/utils/format'
import { todayKey } from '@/utils/slots'

const QUICK_LINKS = [
  { to: ROUTES.admin.reservations, label: 'Gerenciar reservas', icon: ClipboardList },
  { to: ROUTES.admin.courts, label: 'Gerenciar quadras', icon: Trophy },
  { to: ROUTES.admin.residents, label: 'Consultar moradores', icon: Users },
  { to: ROUTES.admin.blocks, label: 'Bloquear horários', icon: Ban },
]

export function AdminDashboardPage() {
  const { courts, condominium } = useCondominium()

  const { data: reservations, loading } = useAsyncData(
    () => reservationsService.listReservationViews(condominium?.id ?? ''),
    [condominium?.id],
  )
  const { data: blocks } = useAsyncData(
    () => reservationsService.listBlocks(condominium?.id ?? ''),
    [condominium?.id],
  )
  const { data: residents } = useAsyncData(
    () => profilesService.listProfiles(condominium?.id ?? '', 'resident'),
    [condominium?.id],
  )

  const today = todayKey()

  const { todayReservations, upcomingCount } = useMemo(() => {
    const all = reservations ?? []
    const now = Date.now()
    return {
      todayReservations: all
        .filter((item) => toDateKey(item.start_at) === today && item.status === 'confirmed')
        .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()),
      upcomingCount: all.filter(
        (item) => item.status === 'confirmed' && new Date(item.start_at).getTime() >= now,
      ).length,
    }
  }, [reservations, today])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administração"
        title="Visão geral"
        description="Resumo operacional das quadras e reservas do condomínio."
      />

      <Alert variant="warning">{DEMO_SETTINGS_NOTICE}</Alert>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Quadras" value={courts.length} icon={Trophy} tone="navy" />
        <StatCard label="Reservas hoje" value={todayReservations.length} icon={CalendarDays} tone="accent" />
        <StatCard label="Próximas reservas" value={upcomingCount} icon={ClipboardList} tone="navy" />
        <StatCard label="Moradores" value={residents?.length ?? 0} icon={Users} tone="neutral" />
        <StatCard label="Horários bloqueados" value={blocks?.length ?? 0} icon={Ban} tone="amber" />
      </section>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Reservas de hoje</CardTitle>
            <span className="text-sm font-semibold text-navy-400">{todayReservations.length} no total</span>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <LoadingBlock label="Carregando reservas..." />
            ) : todayReservations.length > 0 ? (
              todayReservations.map((reservation) => (
                <ReservationCard key={reservation.id} reservation={reservation} showResident />
              ))
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="Nenhuma reserva para hoje"
                description="Assim que os moradores agendarem horários, eles aparecerão aqui."
              />
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Ações rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center gap-3 rounded-control border border-line px-3 py-3 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-50"
              >
                <link.icon className="size-4.5 shrink-0 text-navy-500" aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-navy-900">Ocupação das quadras hoje</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {courts.map((court) => {
            const courtReservations = todayReservations.filter((item) => item.court_id === court.id)
            return (
              <Card key={court.id} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-navy-900">{court.name}</p>
                  <span className="text-xs font-semibold text-navy-400">
                    {courtReservations.length} reserva(s)
                  </span>
                </div>
                {courtReservations.length > 0 ? (
                  <ul className="mt-2 space-y-1">
                    {courtReservations.map((item) => (
                      <li key={item.id} className="text-xs text-navy-500">
                        {formatTime(item.start_at)} às {formatTime(item.end_at)} · {item.resident.full_name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-navy-400">Nenhum horário reservado hoje.</p>
                )}
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
