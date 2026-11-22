import { Clock, Trophy, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'

import { COURT_CATEGORY_ICONS, COURT_CATEGORY_TONES } from '@/components/courts/courtVisuals'
import { Card, ReservationStatusBadge } from '@/components/ui'
import type { ReservationView } from '@/types'
import { cn } from '@/utils/cn'
import { COURT_CATEGORY_LABELS, SPORT_LABELS } from '@/utils/constants'
import { formatDate, formatTime, formatWeekdayShort } from '@/utils/format'

export interface ReservationCardProps {
  reservation: ReservationView
  /** Exibe o nome do responsável (visão administrativa). */
  showResident?: boolean
  actions?: ReactNode
}

export function ReservationCard({ reservation, showResident = false, actions }: ReservationCardProps) {
  const { court, resident } = reservation
  const Icon = COURT_CATEGORY_ICONS[court.category]

  return (
    <Card className={cn('p-4', reservation.status === 'cancelled' && 'opacity-70')}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-control',
            COURT_CATEGORY_TONES[court.category],
          )}
        >
          <Icon className="size-5.5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-navy-900">{court.name}</h3>
            <span className="text-xs font-semibold text-navy-400">
              {COURT_CATEGORY_LABELS[court.category]}
            </span>
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-navy-600">
            <Clock className="size-3.5 shrink-0 text-navy-400" aria-hidden="true" />
            <span className="font-semibold capitalize">
              {formatWeekdayShort(reservation.start_at)}, {formatDate(reservation.start_at)}
            </span>
            <span className="text-navy-400">
              {formatTime(reservation.start_at)} às {formatTime(reservation.end_at)}
            </span>
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-600">
              <Trophy className="size-3" aria-hidden="true" />
              {SPORT_LABELS[reservation.sport]}
            </span>

            {showResident ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-600">
                <UserRound className="size-3" aria-hidden="true" />
                {resident.full_name}
                {resident.unit ? ` · ${resident.unit}` : ''}
              </span>
            ) : null}
          </div>
        </div>

        <ReservationStatusBadge status={reservation.status} />
      </div>

      {actions ? <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">{actions}</div> : null}
    </Card>
  )
}
