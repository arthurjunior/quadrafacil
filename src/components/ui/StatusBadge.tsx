import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import type { CourtStatus, ReservationStatus, TimeSlotState } from '@/types'
import { COURT_STATUS_LABELS, RESERVATION_STATUS_LABELS, SLOT_STATE_LABELS } from '@/utils/constants'

const COURT_VARIANTS: Record<CourtStatus, BadgeVariant> = {
  available: 'success',
  maintenance: 'warning',
  unavailable: 'danger',
}

const RESERVATION_VARIANTS: Record<ReservationStatus, BadgeVariant> = {
  confirmed: 'success',
  cancelled: 'neutral',
  completed: 'info',
}

const SLOT_VARIANTS: Record<TimeSlotState, BadgeVariant> = {
  available: 'success',
  reserved: 'info',
  blocked: 'warning',
  unavailable: 'neutral',
  past: 'neutral',
}

export function CourtStatusBadge({ status }: { status: CourtStatus }) {
  return <Badge variant={COURT_VARIANTS[status]}>{COURT_STATUS_LABELS[status]}</Badge>
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return <Badge variant={RESERVATION_VARIANTS[status]}>{RESERVATION_STATUS_LABELS[status]}</Badge>
}

export function SlotStateBadge({ state }: { state: TimeSlotState }) {
  return <Badge variant={SLOT_VARIANTS[state]}>{SLOT_STATE_LABELS[state]}</Badge>
}
