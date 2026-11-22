import { ArrowLeft, CalendarDays, Clock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { COURT_CATEGORY_ICONS, COURT_CATEGORY_TONES } from '@/components/courts/courtVisuals'
import { Alert, Card, CardContent, CourtStatusBadge, LoadingBlock, PageHeader } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useCondominium } from '@/hooks/useCondominium'
import { reservationsService } from '@/services/reservations.service'
import type { TimeSlotState } from '@/types'
import { cn } from '@/utils/cn'
import { COURT_CATEGORY_LABELS, ROUTES, SLOT_STATE_LABELS, SPORT_LABELS } from '@/utils/constants'
import { formatDateLong, formatWeekdayShort } from '@/utils/format'
import { buildDateRange, buildSlots, dateKeyToDate, todayKey } from '@/utils/slots'

const SLOT_CLASSES: Record<TimeSlotState, string> = {
  available:
    'border-accent-200 bg-accent-50 text-accent-800 hover:border-accent-400 hover:bg-accent-100',
  reserved: 'border-navy-200 bg-navy-100 text-navy-500 cursor-not-allowed',
  blocked: 'border-amber-200 bg-amber-50 text-amber-700 cursor-not-allowed',
  unavailable: 'border-line bg-navy-50 text-navy-300 cursor-not-allowed',
  past: 'border-line bg-navy-50 text-navy-300 line-through cursor-not-allowed',
}

export function CourtDetailPage() {
  const { courtId } = useParams<{ courtId: string }>()
  const { courts, rules, condominium, loading: loadingCourts } = useCondominium()

  const days = useMemo(
    () => buildDateRange(Math.min(rules.max_advance_days, 14)),
    [rules.max_advance_days],
  )
  const [selectedDay, setSelectedDay] = useState<string>(todayKey())

  const court = courts.find((item) => item.id === courtId)

  const { data: dayData, loading } = useAsyncData(async () => {
    const [allReservations, allBlocks] = await Promise.all([
      reservationsService.listReservationViews(condominium?.id ?? ''),
      reservationsService.listBlocks(condominium?.id ?? ''),
    ])
    return {
      reservations: allReservations.filter((item) => item.court_id === courtId),
      blocks: allBlocks.filter((item) => item.court_id === courtId),
    }
  }, [condominium?.id, courtId])

  const slots = useMemo(
    () => buildSlots(rules, selectedDay, dayData?.reservations ?? [], dayData?.blocks ?? []),
    [rules, selectedDay, dayData],
  )

  if (loadingCourts) return <LoadingBlock label="Carregando quadra..." />

  if (!court) {
    return (
      <div className="space-y-4">
        <PageHeader title="Quadra não encontrada" description="A quadra solicitada não está disponível." />
        <Link to={ROUTES.resident.courts} className="inline-flex items-center gap-2 text-sm font-semibold text-accent-600">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar para a lista de quadras
        </Link>
      </div>
    )
  }

  const Icon = COURT_CATEGORY_ICONS[court.category]

  return (
    <div className="space-y-5">
      <Link
        to={ROUTES.resident.courts}
        className="inline-flex items-center gap-2 text-sm font-semibold text-navy-500 hover:text-navy-800"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quadras
      </Link>

      <Card>
        <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={cn(
                'flex size-14 shrink-0 items-center justify-center rounded-card',
                COURT_CATEGORY_TONES[court.category],
              )}
            >
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-navy-900">{court.name}</h1>
              <p className="text-sm font-semibold text-navy-500">
                {COURT_CATEGORY_LABELS[court.category]}
              </p>
              {court.description ? (
                <p className="mt-2 max-w-xl text-sm text-navy-500">{court.description}</p>
              ) : null}
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {court.supported_sports.map((sport) => (
                  <li
                    key={sport}
                    className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-600"
                  >
                    {SPORT_LABELS[sport]}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <CourtStatusBadge status={court.status} />
            <p className="inline-flex items-center gap-1.5 text-xs text-navy-500">
              <Clock className="size-3.5" aria-hidden="true" />
              Funcionamento: {rules.opening_time} às {rules.closing_time}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs text-navy-500">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Reservas de {rules.slot_duration_minutes} minutos
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-navy-900">Escolha o dia</h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
          {days.map((day) => {
            const isSelected = day === selectedDay
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={cn(
                  'flex min-w-[68px] shrink-0 flex-col items-center rounded-control border px-3 py-2 transition-colors',
                  isSelected
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-line bg-white text-navy-600 hover:bg-navy-50',
                )}
              >
                <span className={cn('text-[11px] font-semibold uppercase', isSelected ? 'text-navy-200' : 'text-navy-400')}>
                  {formatWeekdayShort(dateKeyToDate(day))}
                </span>
                <span className="text-base font-bold">{day.slice(8, 10)}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-navy-900">Horários</h2>
            <p className="text-sm text-navy-500 capitalize">{formatDateLong(dateKeyToDate(selectedDay))}</p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {(['available', 'reserved', 'blocked'] as TimeSlotState[]).map((state) => (
              <li key={state} className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold', SLOT_CLASSES[state])}>
                {SLOT_STATE_LABELS[state]}
              </li>
            ))}
          </ul>
        </div>

        {loading ? (
          <LoadingBlock label="Consultando disponibilidade..." />
        ) : slots.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {slots.map((slot) => (
              <button
                key={slot.start}
                type="button"
                disabled={slot.state !== 'available'}
                aria-label={`${slot.label} — ${SLOT_STATE_LABELS[slot.state]}`}
                className={cn(
                  'h-12 rounded-control border text-sm font-bold transition-colors',
                  SLOT_CLASSES[slot.state],
                )}
              >
                {slot.label}
              </button>
            ))}
          </div>
        ) : (
          <Alert variant="info">
            Não há horários configurados para este dia. Ajuste o funcionamento em Configurações.
          </Alert>
        )}

        <Alert variant="info" title="Confirmação de reserva na próxima etapa">
          Esta tela já consulta a disponibilidade real das quadras. A confirmação da reserva e o
          bloqueio no banco de dados serão habilitados na <strong>ETAPA 4</strong>, junto com as
          regras de concorrência.
        </Alert>
      </section>
    </div>
  )
}
