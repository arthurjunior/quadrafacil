import { CalendarPlus, ClipboardList } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { ReservationCard } from '@/components/reservations/ReservationCard'
import { Alert, Button, EmptyState, LoadingBlock, PageHeader } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useAuth } from '@/hooks/useAuth'
import { reservationsService } from '@/services/reservations.service'
import { cn } from '@/utils/cn'
import { ROUTES } from '@/utils/constants'

type Tab = 'upcoming' | 'history'

const TABS: Array<{ value: Tab; label: string }> = [
  { value: 'upcoming', label: 'Próximas' },
  { value: 'history', label: 'Histórico' },
]

export function MyReservationsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('upcoming')

  const { data, loading } = useAsyncData(
    () => (user ? reservationsService.listReservationsByUser(user.id) : Promise.resolve([])),
    [user?.id],
  )

  const { upcoming, history } = useMemo(() => {
    const now = Date.now()
    const all = data ?? []
    return {
      upcoming: all
        .filter((item) => item.status === 'confirmed' && new Date(item.start_at).getTime() >= now)
        .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()),
      history: all
        .filter((item) => item.status !== 'confirmed' || new Date(item.start_at).getTime() < now)
        .sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime()),
    }
  }, [data])

  const list = tab === 'upcoming' ? upcoming : history

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Minhas reservas"
        title="Minhas reservas"
        description="Acompanhe seus agendamentos confirmados e o histórico de reservas anteriores."
        actions={
          <Link to={ROUTES.resident.courts}>
            <Button variant="accent" icon={<CalendarPlus className="size-4" aria-hidden="true" />}>
              Nova reserva
            </Button>
          </Link>
        }
      />

      <div className="flex gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
              tab === item.value
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-line bg-white text-navy-600 hover:bg-navy-50',
            )}
          >
            {item.label}
            <span className="ml-2 text-xs opacity-80">
              {item.value === 'upcoming' ? upcoming.length : history.length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingBlock label="Carregando reservas..." />
      ) : list.length > 0 ? (
        <div className="space-y-3">
          {list.map((reservation) => (
            <ReservationCard key={reservation.id} reservation={reservation} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title={tab === 'upcoming' ? 'Nenhuma reserva futura' : 'Sem histórico de reservas'}
          description={
            tab === 'upcoming'
              ? 'Você não possui reservas confirmadas. Escolha uma quadra para agendar.'
              : 'Suas reservas concluídas e canceladas aparecerão aqui.'
          }
          action={
            tab === 'upcoming' ? (
              <Link to={ROUTES.resident.courts}>
                <Button variant="accent">Ver quadras</Button>
              </Link>
            ) : undefined
          }
        />
      )}

      <Alert variant="info" title="Cancelamento na próxima etapa">
        O cancelamento pelo morador, com respeito à antecedência mínima configurada, será habilitado
        na <strong>ETAPA 5</strong>.
      </Alert>
    </div>
  )
}
