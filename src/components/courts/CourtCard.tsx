import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { COURT_CATEGORY_ICONS, COURT_CATEGORY_TONES } from '@/components/courts/courtVisuals'
import { Card, CourtStatusBadge } from '@/components/ui'
import type { Court } from '@/types'
import { cn } from '@/utils/cn'
import { COURT_CATEGORY_LABELS, SPORT_LABELS, courtDetailPath } from '@/utils/constants'

export interface CourtCardProps {
  court: Court
}

export function CourtCard({ court }: CourtCardProps) {
  const Icon = COURT_CATEGORY_ICONS[court.category]

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-start gap-3 p-5 pb-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-control',
            COURT_CATEGORY_TONES[court.category],
          )}
        >
          <Icon className="size-5.5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-navy-900">{court.name}</h3>
          <p className="text-xs font-semibold text-navy-500">{COURT_CATEGORY_LABELS[court.category]}</p>
        </div>

        <CourtStatusBadge status={court.status} />
      </div>

      <div className="flex-1 px-5">
        {court.description ? (
          <p className="text-sm leading-relaxed text-navy-500">{court.description}</p>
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

      <Link
        to={courtDetailPath(court.id)}
        className="mt-4 flex items-center justify-between gap-2 border-t border-line px-5 py-3.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-50"
      >
        Ver horários disponíveis
        <ChevronRight className="size-4 shrink-0 text-navy-400" aria-hidden="true" />
      </Link>
    </Card>
  )
}
