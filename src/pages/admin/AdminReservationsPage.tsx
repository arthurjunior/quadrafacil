import { CalendarDays, ClipboardList, ListFilter } from 'lucide-react'
import { useMemo, useState } from 'react'

import { ReservationCard } from '@/components/reservations/ReservationCard'
import { Alert, Button, Card, CardContent, EmptyState, LoadingBlock, PageHeader } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useCondominium } from '@/hooks/useCondominium'
import { reservationsService } from '@/services/reservations.service'
import { SPORT_LABELS } from '@/utils/constants'
import { formatDate, formatTime, toDateKey } from '@/utils/format'
import { todayKey } from '@/utils/slots'

export function AdminReservationsPage() {
  const { courts, condominium } = useCondominium()
  const [courtFilter, setCourtFilter] = useState('all')
  const [dayFilter, setDayFilter] = useState(todayKey())
  const [onlyActive, setOnlyActive] = useState(false)

  const { data, loading } = useAsyncData(
    () => reservationsService.listReservationViews(condominium?.id ?? ''),
    [condominium?.id],
  )

  const filtered = useMemo(() => {
    return (data ?? [])
      .filter((item) => (courtFilter === 'all' ? true : item.court_id === courtFilter))
      .filter((item) => (dayFilter ? toDateKey(item.start_at) === dayFilter : true))
      .filter((item) => (onlyActive ? item.status === 'confirmed' : true))
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
  }, [data, courtFilter, dayFilter, onlyActive])

  function clearFilters() {
    setCourtFilter('all')
    setDayFilter(todayKey())
    setOnlyActive(false)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administração"
        title="Reservas"
        description="Visualize as reservas por dia e por quadra e consulte o responsável por cada horário."
      />

      <Card>
        <CardContent className="grid gap-3 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-navy-800">Quadra</span>
            <select
              value={courtFilter}
              onChange={(event) => setCourtFilter(event.target.value)}
              className="h-11 rounded-control border border-line bg-white px-3 text-sm font-medium text-navy-900"
            >
              <option value="all">Todas as quadras</option>
              {courts.map((court) => (
                <option key={court.id} value={court.id}>
                  {court.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-navy-800">Dia</span>
            <input
              type="date"
              value={dayFilter}
              onChange={(event) => setDayFilter(event.target.value)}
              className="h-11 rounded-control border border-line bg-white px-3 text-sm font-medium text-navy-900"
            />
          </label>

          <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium text-navy-700">
            <input
              type="checkbox"
              checked={onlyActive}
              onChange={(event) => setOnlyActive(event.target.checked)}
              className="size-4 rounded border-line accent-[var(--color-accent-600)]"
            />
            Somente confirmadas
          </label>

          <div className="flex items-end pb-3">
            <Button
              variant="secondary"
              onClick={clearFilters}
              icon={<ListFilter className="size-4" aria-hidden="true" />}
            >
              Limpar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingBlock label="Carregando reservas..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma reserva encontrada"
          description="Ajuste os filtros de data ou quadra para ver outros períodos."
        />
      ) : (
        <>
          {/* Tabela (desktop) */}
          <Card className="hidden overflow-hidden lg:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-navy-50/60 text-left text-xs font-bold tracking-wide text-navy-600 uppercase">
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Horário</th>
                  <th className="px-4 py-3">Quadra</th>
                  <th className="px-4 py-3">Modalidade</th>
                  <th className="px-4 py-3">Responsável</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((reservation) => (
                  <tr key={reservation.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 font-medium text-navy-700">{formatDate(reservation.start_at)}</td>
                    <td className="px-4 py-3 text-navy-700">
                      {formatTime(reservation.start_at)} – {formatTime(reservation.end_at)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-navy-900">{reservation.court.name}</td>
                    <td className="px-4 py-3 text-navy-700">{SPORT_LABELS[reservation.sport]}</td>
                    <td className="px-4 py-3 text-navy-700">
                      {reservation.resident.full_name}
                      {reservation.resident.unit ? (
                        <span className="block text-xs text-navy-400">{reservation.resident.unit}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          reservation.status === 'confirmed'
                            ? 'font-semibold text-accent-700'
                            : 'font-semibold text-navy-400'
                        }
                      >
                        {reservation.status === 'confirmed'
                          ? 'Confirmada'
                          : reservation.status === 'cancelled'
                            ? 'Cancelada'
                            : 'Concluída'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Cards (celular/tablet) */}
          <div className="space-y-3 lg:hidden">
            {filtered.map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} showResident />
            ))}
          </div>
        </>
      )}

      <Alert variant="info" title="Cancelamento administrativo na próxima etapa">
        O bloqueio de horários e o cancelamento administrativo serão habilitados nas{' '}
        <strong>ETAPAS 6</strong>, com registro de auditoria de quem executou a ação.
      </Alert>

      <p className="inline-flex items-center gap-2 text-xs text-navy-400">
        <ClipboardList className="size-3.5" aria-hidden="true" />
        {filtered.length} reserva(s) listada(s).
      </p>
    </div>
  )
}
