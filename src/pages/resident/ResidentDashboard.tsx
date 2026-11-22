import { CalendarPlus, ClipboardList, Clock, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { CourtCard } from '@/components/courts/CourtCard'
import { ReservationCard } from '@/components/reservations/ReservationCard'
import { Alert, Button, EmptyState, LoadingBlock, PageHeader, StatCard } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useAuth } from '@/hooks/useAuth'
import { useCondominium } from '@/hooks/useCondominium'
import { reservationsService } from '@/services/reservations.service'
import { DEMO_SETTINGS_NOTICE, ROUTES } from '@/utils/constants'
import { firstName, formatDate, formatTime, greetingForNow } from '@/utils/format'

export function ResidentDashboard() {
  const { user, demoMode } = useAuth()
  const { courts, condominium, loading: loadingCourts } = useCondominium()

  const { data: reservations, loading } = useAsyncData(
    () => (user ? reservationsService.listReservationsByUser(user.id) : Promise.resolve([])),
    [user?.id],
  )

  const upcoming = useMemo(() => {
    const now = Date.now()
    return (reservations ?? [])
      .filter((item) => item.status === 'confirmed' && new Date(item.start_at).getTime() >= now)
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
  }, [reservations])

  const availableCourts = courts.filter((court) => court.status === 'available').length
  const nextReservation = upcoming[0]

  return (
    <div className="space-y-6">
      {/* Saudação */}
      <section className="overflow-hidden rounded-card bg-gradient-to-br from-navy-900 to-navy-800 px-5 py-6 text-white sm:px-7 sm:py-8">
        <p className="text-xs font-bold tracking-widest text-accent-300 uppercase">
          {condominium?.name ?? 'Condomínio'}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {greetingForNow()}, {firstName(user?.fullName ?? 'morador')}!
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-navy-200 sm:text-base">
          {nextReservation
            ? `Sua próxima reserva é ${formatDate(nextReservation.start_at)} às ${formatTime(nextReservation.start_at)}, na ${nextReservation.court.name}.`
            : 'Você ainda não tem reservas agendadas. Escolha uma quadra e garanta seu horário.'}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link to={ROUTES.resident.courts}>
            <Button
              variant="accent"
              size="lg"
              icon={<CalendarPlus className="size-4.5" aria-hidden="true" />}
            >
              Reservar quadra
            </Button>
          </Link>
          <Link to={ROUTES.resident.reservations}>
            <Button
              size="lg"
              className="bg-navy-700 text-white hover:bg-navy-600"
              icon={<ClipboardList className="size-4.5" aria-hidden="true" />}
            >
              Minhas reservas
            </Button>
          </Link>
        </div>
      </section>

      {demoMode ? <Alert variant="warning">{DEMO_SETTINGS_NOTICE}</Alert> : null}

      {/* Indicadores */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          label="Reservas ativas"
          value={upcoming.length}
          icon={ClipboardList}
          tone="navy"
          hint="Confirmadas e futuras"
        />
        <StatCard
          label="Quadras livres"
          value={`${availableCourts}/${courts.length || 0}`}
          icon={Trophy}
          tone="accent"
          hint="Disponíveis para reserva"
        />
        <StatCard
          label="Próximo horário"
          value={nextReservation ? formatTime(nextReservation.start_at) : '—'}
          icon={Clock}
          tone="amber"
          hint={nextReservation ? formatDate(nextReservation.start_at) : 'Sem agendamentos'}
        />
      </section>

      {/* Próximas reservas */}
      <section className="space-y-3">
        <PageHeader
          title="Próximas reservas"
          actions={
            <Link to={ROUTES.resident.reservations} className="text-sm font-semibold text-accent-600">
              Ver histórico
            </Link>
          }
        />

        {loading ? (
          <LoadingBlock label="Carregando suas reservas..." />
        ) : upcoming.length > 0 ? (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarPlus}
            title="Nenhuma reserva agendada"
            description="Consulte a disponibilidade das quadras e escolha o melhor horário para você."
            action={
              <Link to={ROUTES.resident.courts}>
                <Button variant="accent">Reservar quadra</Button>
              </Link>
            }
          />
        )}
      </section>

      {/* Quadras */}
      <section className="space-y-3">
        <PageHeader title="Quadras do condomínio" description="Toque em uma quadra para consultar os horários livres." />

        {loadingCourts ? (
          <LoadingBlock label="Carregando quadras..." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courts.map((court) => (
              <CourtCard key={court.id} court={court} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
